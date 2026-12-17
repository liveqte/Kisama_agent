package middleware

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"math"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/crypto"
	"github.com/liveqte/kisama_agent/go/logger"
	"github.com/liveqte/kisama_agent/go/tempkey"
)

// mcpInternalContextKey 标记进程内 MCP 工具调用 (docs/mcp.MD)。
// 外部 HTTP 请求无法设置 Go context value, 因此该标记不可被请求头/路径伪造。
type mcpInternalContextKey struct{}

// WithInternalMCP 返回带 MCP 内部调用标记的 context。
func WithInternalMCP(ctx context.Context) context.Context {
	return context.WithValue(ctx, mcpInternalContextKey{}, true)
}

// IsInternalMCPRequest 判断请求是否为进程内 MCP 工具调用。
func IsInternalMCPRequest(r *http.Request) bool {
	if r == nil {
		return false
	}
	v, _ := r.Context().Value(mcpInternalContextKey{}).(bool)
	return v
}

// responseBufferWriter 负责拦截并缓存下游路由输出的全部明文数据，防止其提前泄露给网络流
type responseBufferWriter struct {
	gin.ResponseWriter
	bodyBuffer *bytes.Buffer
}

// Write 拦截底层的二进制字节流写入
func (w *responseBufferWriter) Write(b []byte) (int, error) {
	return w.bodyBuffer.Write(b)
}

// WriteString 拦截字符串写入
func (w *responseBufferWriter) WriteString(s string) (int, error) {
	return w.bodyBuffer.WriteString(s)
}

// AuthEncryptMiddleware provides authentication and encryption for API endpoints
func AuthEncryptMiddleware(cm *crypto.CryptoManager, cfg *config.Config, tk *tempkey.Manager) gin.HandlerFunc {
	return func(c *gin.Context) {
		// 🔌 MCP 内部工具调用 (进程内 router.ServeHTTP 重入, context 标记不可由外部伪造):
		// 复用既有路由处理函数与参数校验, 响应保持明文由 MCP 层包装。
		if IsInternalMCPRequest(c.Request) {
			c.Set("is_authenticated", true)
			c.Set("key_source", "temp")
			c.Next()
			return
		}

		// Phase 0: Skip WebSocket, preflight and pure-forwarder (kisamaproxy) requests
		// 仅按路径前缀 /api/ws/ 放行；不可依据 Upgrade 头判断，否则普通请求伪造该头即可绕过全部认证
		if strings.HasPrefix(c.Request.URL.Path, "/api/ws/") ||
			strings.HasPrefix(c.Request.URL.Path, "/kisamaproxy") {
			c.Next()
			return
		}

		// 🔌 MCP Streamable HTTP (docs/mcp.MD): Bearer Token 仅在 /mcp 与 /api/mcp 有效。
		// 不进入原有 ECDSA 验签 / AES 请求解密 / 响应加密链路; DEBUG 下同样要求有效 Token。
		if c.Request.URL.Path == "/mcp" || c.Request.URL.Path == "/api/mcp" {
			if c.Request.Method != "POST" {
				c.Header("Allow", "POST, OPTIONS")
				c.JSON(http.StatusMethodNotAllowed, gin.H{"error": "Method Not Allowed"})
				c.Abort()
				return
			}
			valid := false
			authHeader := c.GetHeader("Authorization")
			if len(authHeader) >= 7 && strings.EqualFold(authHeader[:7], "Bearer ") {
				token := strings.TrimSpace(authHeader[7:])
				if tk != nil && tk.ValidateMcpToken(token) {
					valid = true
				}
			}
			if !valid {
				c.Header("WWW-Authenticate", `Bearer realm="kisama-mcp"`)
				c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized: invalid or expired MCP bearer token"})
				c.Abort()
				return
			}
			c.Set("is_authenticated", true)
			c.Set("key_source", "temp")
			c.Next()
			return
		}

		if c.Request.Method == "OPTIONS" || c.Request.Method == "HEAD" {
			// 🌟 x-encrypted 模式位规范：DEBUG 模式预检响应也恒 false（生产不发送该头）
			if cfg.Debug {
				c.Writer.Header().Set("x-encrypted", "false")
			}
			c.Next()
			return
		}

		// 🌟 核心修复 1：零信任原则，一进来默认将状态锁定为未认证（false）
		c.Set("is_authenticated", false)
		path := c.Request.URL.Path
		isBypassPath := path == "/api/baseinfo" || path == "/api/status"

		// 🚀 0.5.6 性能: 请求体只完整读取一次 (此前 Phase 1 读一遍算摘要、Phase 1.5 再
		// 读一遍, 每个 POST/PUT/DELETE 双倍内存拷贝); 读取结果供两阶段共用
		var rawBodyBytes []byte
		if c.Request.Body != nil && c.Request.URL.Path != "/api/fileraw" &&
			(c.Request.Method == "POST" || c.Request.Method == "PUT" || c.Request.Method == "DELETE") {
			bodyBytes, err := io.ReadAll(c.Request.Body)
			if err != nil {
				logger.Errorf("Failed to read body: %v", err)
				c.JSON(400, gin.H{"error": "Failed to read body"})
				c.Abort()
				return
			}
			_ = c.Request.Body.Close()
			c.Request.Body = io.NopCloser(bytes.NewReader(bodyBytes))
			rawBodyBytes = bodyBytes
		}

		// 🌟 核心修复 2：优先判断 Config.DEBUG 状态，且剔除客户端伪造 x-debug 的隐患
		if cfg.Debug {
			// 如果为 true 则全量让其认证通过，赋予最高信任身份并跳过后续验证
			c.Set("is_authenticated", true)
		} else {
			// 🔐 安全修复：提前读取请求体并计算 SHA256，将 method/path/body 摘要纳入签名消息，
			// 防止捕获的签名头被改换请求体后重放。/api/fileraw (大文件裸流) 不在此缓冲，
			// 客户端与服务端统一按空请求体计算摘要 (与下方 Phase 1.5 的 body 边界一致)。
			requestBodyHash := ""
			if len(rawBodyBytes) > 0 {
				sum := sha256.Sum256(rawBodyBytes)
				requestBodyHash = hex.EncodeToString(sum[:])
			}

			// 生产模式：执行极度严苛的验证逻辑
			nonce := c.GetHeader("x-nonce")
			timestamp := c.GetHeader("x-timestamp")
			authToken := c.GetHeader("x-auth-token")

			if nonce == "" || timestamp == "" || authToken == "" {
				// 如果缺失认证头，且不是匿名白名单路由，直接打回拦截
				if !isBypassPath {
					c.JSON(401, gin.H{"error": "Missing auth headers"})
					c.Abort()
					return
				}
			} else {
				// 认证头完整，执行真正的密码学签名校验 (静态密钥优先, 无果再尝试有效期内临时密钥)
				keySource, err := cm.IdentifySigner(c.Request.Method, path, requestBodyHash, nonce, timestamp, authToken, tk.ActiveEcdsaVK())
				if err != nil {
					logger.Debugf("Signature verification failed: %v", err)
					// 如果验签失败且不是匿名白名单路由，直接打回拦截
					if !isBypassPath {
						c.JSON(401, gin.H{"error": "Signature verification failed"})
						c.Abort()
						return
					}
				} else {
					// 验签彻底成功，继续执行时间戳审计
					var ts int64
					if _, err := time.Parse("2006-01-02T15:04:05Z07:00", timestamp); err == nil {
						parsedTime, _ := time.Parse(time.RFC3339, timestamp)
						ts = parsedTime.Unix()
					} else {
						fmt.Sscanf(timestamp, "%d", &ts)
					}

					now := time.Now().Unix()
					timeDiff := math.Abs(float64(now - ts))

					timeWindow := int64(cfg.TimestampWindow)
					if timeWindow < 300 {
						timeWindow = 300 // 至少 5 分钟
					}

					if timeDiff > float64(timeWindow) {
						logger.Debugf("Timestamp validation - now: %d, ts: %d, diff: %.0f, window: %d", now, ts, timeDiff, timeWindow)
						// 时间戳超出窗口直接拒绝 (与 Python/JS/Java 版一致)
						if !isBypassPath {
							c.JSON(401, gin.H{"error": "Timestamp expired"})
							c.Abort()
							return
						}
					} else {
						// ✨ 唯一步骤：只有成功熬过所有安全劫难的合法请求，才配拥有 true 身份
						c.Set("is_authenticated", true)
						c.Set("key_source", keySource)
					}
				}
			}
		}

		// Phase 1.5: Parse request body (完全保留并堵住大文件 OOM 隐患)
		if c.Request.Body != nil && c.Request.URL.Path != "/api/fileraw" &&
			(c.Request.Method == "POST" || c.Request.Method == "PUT" || c.Request.Method == "DELETE") {

			// 🚀 0.5.6 性能: 直接复用 Phase 1 已读取的请求体, 不再二次 ReadAll
			bodyStr := string(rawBodyBytes)
			logger.Debugf("Raw request body: %s (length: %d)", bodyStr[:min(len(bodyStr), 100)], len(bodyStr))

			// Check if AES encrypted
			isEncrypted := strings.ToLower(c.GetHeader("x-aes-encrypted")) == "true"
			isAuth, _ := c.Get("is_authenticated")

			// 🌟 只有在真正通过认证（为 true）的请求下，才执行请求体解密
			if isEncrypted && isAuth == true {
				logger.Debugf("Request is AES encrypted, attempting decryption...")
				decryptedStr, err := cm.DecryptData(bodyStr, cfg.SessionKey)
				if err != nil {
					logger.Errorf("Decryption failed: %v", err)
					c.JSON(400, gin.H{"error": "Decryption failed: " + err.Error()})
					c.Abort()
					return
				}
				logger.Debugf("Decryption successful: %s", decryptedStr[:min(len(decryptedStr), 100)])
				bodyStr = decryptedStr
			} else if strings.HasPrefix(strings.TrimSpace(bodyStr), "eyJ") {
				// Base64 encoded JSON
				logger.Debugf("Request body is base64 encoded, attempting decode...")
				decodedBytes, err := crypto.Base64Decode(bodyStr)
				if err == nil {
					bodyStr = string(decodedBytes)
					logger.Debugf("Base64 decode successful: %s", bodyStr[:min(len(bodyStr), 100)])
				} else {
					logger.Debugf("Base64 decode failed: %v", err)
				}
			}

			// Reset body for later use by handlers
			c.Request.Body = io.NopCloser(strings.NewReader(bodyStr))

			// Store decrypted body in context
			c.Set("_rawRequestBody", bodyStr)
		}

		// Store context data
		c.Set("nonce", c.GetHeader("x-nonce"))
		c.Set("timestamp", c.GetHeader("x-timestamp"))
		c.Set("authToken", c.GetHeader("x-auth-token"))
		c.Set("startTime", time.Now())

		// 🌟 核心修复 3：使用自定义的双向缓冲桶接管 Gin 的原版 Writer
		bufferWriter := &responseBufferWriter{
			ResponseWriter: c.Writer,
			bodyBuffer:     bytes.NewBuffer(nil),
		}
		c.Writer = bufferWriter

		// ===================================================
		// 🚀 往下游投递请求，触发控制器业务逻辑
		// ===================================================
		c.Next()

		// ============================================================================
		// 🌟 核心修复 4：业务层执行结束，在出口网关统一收网进行响应体加密
		// 🔐 0.5.6 分流 (docs/API.MD 2.4): /api/baseinfo 恒走 ECIES (密钥分发握手,
		// 静态签名->静态公钥 / 临时签名->临时公钥); 其余认证端点用 session_key 对
		// 原始响应字节做 AES-256-GCM 加密
		// ============================================================================
		if strings.Contains(bufferWriter.Header().Get("Content-Type"), "application/json") {
			isAuth, _ := c.Get("is_authenticated")

			// 只有在【已认证】且【非 DEBUG】状态下，才将其转化为强加密密文
			if isAuth == true && !cfg.Debug {
				var encrypted string
				var encErr error
				if c.Request.URL.Path == "/api/baseinfo" {
					// 按验签来源选择对应 ECIES 公钥: 静态密钥->静态公钥, 临时密钥->临时公钥
					targetPub := cm.ECIESPublicKey()
					if keySource, _ := c.Get("key_source"); keySource == "temp" {
						if tempPub := tk.ActiveEciesPub(); tempPub != nil {
							targetPub = tempPub
						}
					}
					encrypted, encErr = cm.EncryptResponseBytesTo(bufferWriter.bodyBuffer.Bytes(), cfg.Debug, targetPub)
				} else {
					encrypted, encErr = crypto.EncryptAES256GCM(bufferWriter.bodyBuffer.String(), cfg.SessionKey)
				}
				if encErr == nil {
					// 写入标准高强度加密响应头
					bufferWriter.ResponseWriter.Header().Set("x-encrypted", "true")
					bufferWriter.ResponseWriter.Header().Set("x-agent-version", cfg.AgentVersion)
					bufferWriter.ResponseWriter.Header().Set("Content-Length", fmt.Sprintf("%d", len(encrypted)))

					// 将密文数据合法刷入外部真实网络 Socket 流中
					bufferWriter.ResponseWriter.Write([]byte(encrypted))
					return
				}
				// 🌟 x-encrypted 模式位规范 (docs/API.MD 2.3)：生产加密失败禁止明文回退
				// → 500 且不发送 x-encrypted（false 仅属于 DEBUG 模式）
				logger.Errorf("Failed to encrypt response: %v", encErr)
				bufferWriter.ResponseWriter.Header().Del("x-encrypted")
				bufferWriter.ResponseWriter.Header().Set("Content-Type", "application/json")
				bufferWriter.ResponseWriter.Header().Set("Content-Length", "34")
				bufferWriter.ResponseWriter.WriteHeader(http.StatusInternalServerError)
				bufferWriter.ResponseWriter.Write([]byte(`{"error":"Response encryption failed"}`))
				return
			}
		}

		// 🌟 x-encrypted 模式位规范：仅 DEBUG 模式补盖 false（生产模式未加密响应——
		// 匿名免密白名单放行等——不发送该头，杜绝生产误报 debug）
		if cfg.Debug && bufferWriter.Header().Get("x-encrypted") == "" {
			bufferWriter.ResponseWriter.Header().Set("x-encrypted", "false")
		}
		bufferWriter.ResponseWriter.Write(bufferWriter.bodyBuffer.Bytes())
	}
}

// CORSMiddleware 用于跨域请求策略配置
func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// /kisamaproxy 转发器由 handler 自行管理 CORS 与 OPTIONS（与 kpng 语义一致）
		if strings.HasPrefix(c.Request.URL.Path, "/kisamaproxy") {
			c.Next()
			return
		}

		// 🔌 MCP 预检: 仅 POST + Bearer, 不使用 Cookie/凭证语义 (docs/mcp.MD)
		if c.Request.URL.Path == "/mcp" || c.Request.URL.Path == "/api/mcp" {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
			c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
			c.Writer.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host")
			c.Writer.Header().Set("Access-Control-Max-Age", "600")
			if c.Request.Method == "OPTIONS" {
				c.AbortWithStatus(http.StatusNoContent)
				return
			}
			c.Next()
			return
		}

		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		// 与 Java/JS 版本的 CORS 允许头对齐（含 user-agent 与 x-debug），保留原有扩展保证兼容
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With, User-Agent, X-Nonce, X-Timestamp, X-Auth-Token, X-AES-Encrypted, X-Debug, X-File-Path, X-File-Name, X-Chunk-Id, X-Total-Chunks, MCP-Protocol-Version, Mcp-Method, Mcp-Name")
		c.Writer.Header().Set("Access-Control-Expose-Headers", "x-encrypted, x-agent-version, x-file-size, x-original-path")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

// LoggingMiddleware 统一记录请求与系统资源响应审计
func LoggingMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		startTime := time.Now()

		c.Next()

		duration := time.Since(startTime)
		statusCode := c.Writer.Status()
		path := c.Request.URL.Path
		method := c.Request.Method

		if statusCode >= 400 {
			logger.Warnf("%s %s [%d] took %dms", method, path, statusCode, duration.Milliseconds())
		} else {
			logger.Infof("%s %s [%d] took %dms", method, path, statusCode, duration.Milliseconds())
		}
	}
}

// Helper function for min
func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
