package handlers

import (
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/tempkey"
)

// tempKeyECDSA 临时 ECDSA 密钥响应结构
type tempKeyECDSA struct {
	PrivateKey string `json:"private_key"`
	PublicKey  string `json:"public_key"`
}

// tempKeyECIES 临时 ECIES 密钥响应结构
type tempKeyECIES struct {
	PrivateKey string `json:"private_key"`
	PublicKey  string `json:"public_key"`
}

// tempKeyPayload /api/tempkey 响应 (与 Python/JS/Java 版结构一致)
type tempKeyPayload struct {
	Status       string       `json:"status"`
	KeyID        string       `json:"key_id"`
	TTLSeconds   int64        `json:"ttl_seconds"`
	CreatedAt    string       `json:"created_at"`
	ExpiresAt    string       `json:"expires_at"`
	ECDSA        tempKeyECDSA `json:"ecdsa"`
	ECIES        tempKeyECIES `json:"ecies"`
	McpToken     string       `json:"mcp_token"`
	McpExpiresAt string       `json:"mcp_expires_at"`
}

// GetTempKey GET /api/tempkey?ttl=<小时>&format=<full|short> (1~8760, 默认8760=365天, 超范围422)
// - 有效期内重复请求返回同一密钥对 (幂等, 不重复生成)
// - 过期后自动生成新的密钥对, 旧密钥立即作废
// - 响应按验签来源加密: 静态密钥->控制端静态公钥, 临时密钥->当前临时 ECIES 公钥
// - format=short 返回短格式 (0.5.8, AI 友好): ECDSA 私钥 64位hex、双公钥 33字节压缩点 Base64
func GetTempKey(tk *tempkey.Manager, cfg *config.Config) gin.HandlerFunc {
	return func(c *gin.Context) {
		ttl := cfg.TempKeyDefaultTTL
		if q := c.Query("ttl"); q != "" {
			n, err := strconv.Atoi(q)
			if err != nil || n < 1 || n > cfg.TempKeyMaxTTL {
				c.JSON(422, gin.H{"error": fmt.Sprintf("ttl must be an integer between 1 and %d", cfg.TempKeyMaxTTL)})
				return
			}
			ttl = n
		}

		keyFormat := "full"
		if q := c.Query("format"); q != "" {
			switch q {
			case "full":
				keyFormat = "full"
			case "short":
				keyFormat = "short"
			default:
				c.JSON(422, gin.H{"error": "format must be 'full' or 'short'"})
				return
			}
		}

		entry, err := tk.GetOrCreate(ttl)
		if err != nil {
			c.JSON(500, gin.H{"error": "TempKey generation failed: " + err.Error()})
			return
		}

		ecdsaPair := tempKeyECDSA{
			PrivateKey: strings.TrimSpace(entry.EcdsaPrivatePEM),
			PublicKey:  strings.TrimSpace(entry.EcdsaPublicPEM),
		}
		eciesPair := tempKeyECIES{
			PrivateKey: entry.EciesPrivateHex,
			PublicKey:  entry.EciesPublicHex,
		}
		if keyFormat == "short" {
			ecdsaPair = tempKeyECDSA{
				PrivateKey: entry.EcdsaPrivateHex,
				PublicKey:  entry.EcdsaPublicB64,
			}
			eciesPair = tempKeyECIES{
				PrivateKey: entry.EciesPrivateHex,
				PublicKey:  entry.EciesPublicB64,
			}
		}

		expiresISO := time.Unix(entry.ExpiresAt, 0).UTC().Format("2006-01-02T15:04:05Z")
		c.JSON(200, tempKeyPayload{
			Status:       "ok",
			KeyID:        entry.KeyID,
			TTLSeconds:   entry.TTLSeconds,
			CreatedAt:    time.Unix(entry.CreatedAt, 0).UTC().Format("2006-01-02T15:04:05Z"),
			ExpiresAt:    expiresISO,
			ECDSA:        ecdsaPair,
			ECIES:        eciesPair,
			McpToken:     entry.McpToken,
			McpExpiresAt: expiresISO,
		})
	}
}
