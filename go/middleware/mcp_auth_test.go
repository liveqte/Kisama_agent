package middleware

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/x509"
	"encoding/base64"
	"encoding/pem"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/crypto"
	"github.com/liveqte/kisama_agent/go/tempkey"
)

func newMCPAuthTestRouter(t *testing.T, debug bool) (*gin.Engine, *tempkey.Manager) {
	t.Helper()
	gin.SetMode(gin.TestMode)

	priv, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatalf("generate ecdsa key: %v", err)
	}
	der, err := x509.MarshalPKIXPublicKey(&priv.PublicKey)
	if err != nil {
		t.Fatalf("marshal public key: %v", err)
	}
	pemStr := string(pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: der}))
	cm, err := crypto.NewCryptoManager(pemStr, "")
	if err != nil {
		t.Fatalf("create crypto manager: %v", err)
	}
	cfg := &config.Config{
		Debug:           debug,
		TimestampWindow: 300,
		SessionKey:      base64.StdEncoding.EncodeToString([]byte("0123456789abcdef0123456789abcdef")),
	}
	tk := tempkey.New()
	router := gin.New()
	router.Use(CORSMiddleware())
	router.Use(AuthEncryptMiddleware(cm, cfg, tk))
	router.POST("/mcp", func(c *gin.Context) {
		auth, _ := c.Get("is_authenticated")
		c.JSON(http.StatusOK, gin.H{"ok": true, "authenticated": auth})
	})
	router.POST("/api/mcp", func(c *gin.Context) {
		auth, _ := c.Get("is_authenticated")
		c.JSON(http.StatusOK, gin.H{"ok": true, "authenticated": auth})
	})
	router.POST("/api/exec", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})
	return router, tk
}

func TestMCPBearerOnlyValidOnMCPRoutes(t *testing.T) {
	for _, debug := range []bool{false, true} {
		router, tk := newMCPAuthTestRouter(t, debug)
		entry, err := tk.GetOrCreate(24)
		if err != nil {
			t.Fatalf("GetOrCreate: %v", err)
		}
		token := entry.McpToken

		// 有效 Bearer 在 MCP 路由放行, 明文响应, 不盖 x-encrypted
		for _, route := range []string{"/mcp", "/api/mcp"} {
			req := httptest.NewRequest(http.MethodPost, route, strings.NewReader(`{}`))
			req.Header.Set("Authorization", "Bearer "+token)
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)
			if rec.Code != http.StatusOK {
				t.Fatalf("debug=%v %s valid bearer status = %d body=%s", debug, route, rec.Code, rec.Body.String())
			}
			if rec.Header().Get("x-encrypted") != "" {
				t.Fatalf("debug=%v %s MCP response must be plaintext without x-encrypted", debug, route)
			}
			if !strings.Contains(rec.Body.String(), `"authenticated":true`) {
				t.Fatalf("debug=%v %s handler should see authenticated=true: %s", debug, route, rec.Body.String())
			}
		}

		// Bearer 不能用于普通 /api/* 路由: 生产模式 401; DEBUG 模式虽放行但也不会因为 Bearer 被加密
		req := httptest.NewRequest(http.MethodPost, "/api/exec", strings.NewReader(`{}`))
		req.Header.Set("Authorization", "Bearer "+token)
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, req)
		if !debug && rec.Code != http.StatusUnauthorized {
			t.Fatalf("bearer on /api/exec (production) status = %d, want 401", rec.Code)
		}

		// 缺失/错误 Bearer 在 DEBUG 与生产模式都必须 401
		for _, authHeader := range []string{"", "Bearer wrong", "Basic " + token, "Bearer "} {
			req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(`{}`))
			if authHeader != "" {
				req.Header.Set("Authorization", authHeader)
			}
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)
			if rec.Code != http.StatusUnauthorized {
				t.Fatalf("debug=%v /mcp auth=%q status = %d, want 401", debug, authHeader, rec.Code)
			}
			if !strings.Contains(rec.Header().Get("WWW-Authenticate"), "Bearer") {
				t.Fatalf("debug=%v missing WWW-Authenticate", debug)
			}
		}

		// 非 POST 方法: 405 + Allow
		for _, method := range []string{http.MethodGet, http.MethodDelete, http.MethodPut} {
			req := httptest.NewRequest(method, "/mcp", nil)
			req.Header.Set("Authorization", "Bearer "+token)
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)
			if rec.Code != http.StatusMethodNotAllowed {
				t.Fatalf("debug=%v %s /mcp status = %d, want 405", debug, method, rec.Code)
			}
			if allow := rec.Header().Get("Allow"); allow != "POST, OPTIONS" {
				t.Fatalf("debug=%v %s /mcp Allow = %q", debug, method, allow)
			}
		}

		// OPTIONS 预检不要求 Bearer
		req = httptest.NewRequest(http.MethodOptions, "/mcp", nil)
		rec = httptest.NewRecorder()
		router.ServeHTTP(rec, req)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("debug=%v OPTIONS /mcp status = %d, want 204", debug, rec.Code)
		}
		if rec.Header().Get("Access-Control-Allow-Origin") != "*" {
			t.Fatalf("OPTIONS /mcp CORS origin = %q", rec.Header().Get("Access-Control-Allow-Origin"))
		}
		if rec.Header().Get("Access-Control-Allow-Credentials") != "" {
			t.Fatalf("OPTIONS /mcp must not set credentials")
		}
		if allowHeaders := rec.Header().Get("Access-Control-Allow-Headers"); allowHeaders != "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host" {
			t.Fatalf("OPTIONS /mcp Allow-Headers = %q", allowHeaders)
		}
	}
}

func TestInternalMCPContextCannotBeForgedExternally(t *testing.T) {
	router, _ := newMCPAuthTestRouter(t, false)
	// 外部请求即使带常见伪头也无法获得内部 MCP 标记
	req := httptest.NewRequest(http.MethodPost, "/api/exec", strings.NewReader(`{}`))
	req.Header.Set("X-Kisama-Internal-MCP", "true")
	req.Header.Set("X-Internal", "true")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("forged internal headers status = %d, want 401", rec.Code)
	}
}
