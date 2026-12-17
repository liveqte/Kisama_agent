package tempkey

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/subtle"
	"crypto/x509"
	"encoding/base64"
	"encoding/hex"
	"encoding/pem"
	"fmt"
	"sync"
	"time"

	ecies "github.com/ecies/go/v2"
	"github.com/liveqte/kisama_agent/go/logger"
)

// Entry 临时密钥对 (与 Python/JS/Java 版语义一致)
type Entry struct {
	KeyID      string
	TTLSeconds int64
	CreatedAt  int64
	ExpiresAt  int64

	// 下发字段 (缺省全格式)
	EcdsaPrivatePEM string
	EcdsaPublicPEM  string
	EciesPrivateHex string
	EciesPublicHex  string

	// 下发字段 (format=short 短格式, 0.5.8 docs/API.MD 9.1):
	// ECDSA 私钥标量 hex(64) + 双曲线 33 字节压缩公钥 Base64
	EcdsaPrivateHex string
	EcdsaPublicB64  string
	EciesPublicB64  string

	// MCP Streamable HTTP Bearer Token (与临时密钥共用 TTL/生命周期; 扁平字段下发)
	McpToken string

	// 内存字段 (不下发)
	EcdsaVK  *ecdsa.PublicKey
	EciesPub *ecies.PublicKey
}

// Manager 临时密钥管理器: 同一时刻仅维护一份有效密钥对, 有效期内且 ttl 一致时幂等,
// ttl 变更或过期自动轮换
type Manager struct {
	mu  sync.Mutex
	key *Entry

	// OnExpired 🔐 凭证生命周期钩子: tempkey 过期被检测到时触发一次长期密钥轮换
	// (SESSION_KEY + 控制端 Noise 密钥对)。回调在管理器锁内执行, 不得回头调用本管理器。
	OnExpired func()
}

func New() *Manager {
	return &Manager{}
}

// expireLockedIfNeeded tempkey 过期即作废并触发轮换回调。调用方需持有 m.mu。
func (m *Manager) expireLockedIfNeeded() {
	if m.key != nil && time.Now().Unix() >= m.key.ExpiresAt {
		logger.Infof("🔄 [TempKey] 临时密钥已过期: key_id=%s", m.key.KeyID)
		m.key = nil
		if m.OnExpired != nil {
			m.OnExpired()
		}
	}
}

// GetOrCreate 有效期内且 ttl 与当前密钥一致时幂等返回同一密钥对;
// ttl 变更或过期/不存在则重新生成 (旧密钥立即作废)
func (m *Manager) GetOrCreate(ttlHours int) (*Entry, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.expireLockedIfNeeded()
	if m.key != nil {
		if m.key.TTLSeconds == int64(ttlHours)*3600 {
			return m.key, nil
		}
		// 🔐 ttl 变更: 旧密钥提前作废, 与自然过期同一安全依据触发轮换回调
		changedID := m.key.KeyID
		m.key = nil
		logger.Infof("🔄 [TempKey] 请求 ttl 变更, 旧临时密钥提前作废: key_id=%s", changedID)
		if m.OnExpired != nil {
			m.OnExpired()
		}
	}
	entry, err := generate(ttlHours)
	if err != nil {
		return nil, err
	}
	m.key = entry
	logger.Infof("🔑 [TempKey] 新临时密钥已生成: key_id=%s, 有效期 %d 小时", entry.KeyID, ttlHours)
	return entry, nil
}

// ActiveEcdsaVK 当前有效临时密钥的 ECDSA 验签公钥 (无则返回 nil)
func (m *Manager) ActiveEcdsaVK() *ecdsa.PublicKey {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.expireLockedIfNeeded()
	if m.key != nil {
		return m.key.EcdsaVK
	}
	return nil
}

// ActiveEciesPub 当前有效临时密钥的 ECIES 公钥 (无则返回 nil)
func (m *Manager) ActiveEciesPub() *ecies.PublicKey {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.expireLockedIfNeeded()
	if m.key != nil {
		return m.key.EciesPub
	}
	return nil
}

// ValidateMcpToken 校验 MCP Bearer Token (与临时密钥共用生命周期, 常量时间比较)。
// 过期时走与临时密钥相同的过期处理 (触发 OnExpired 轮换)。
func (m *Manager) ValidateMcpToken(token string) bool {
	if token == "" {
		return false
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	m.expireLockedIfNeeded()
	if m.key == nil || m.key.McpToken == "" {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(m.key.McpToken), []byte(token)) == 1
}

func generate(ttlHours int) (*Entry, error) {
	// 1. ECDSA P-256 (secp256r1): PKCS#8 私钥 + SPKI 公钥 PEM
	priv, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return nil, fmt.Errorf("generate ecdsa key: %w", err)
	}
	privDER, err := x509.MarshalPKCS8PrivateKey(priv)
	if err != nil {
		return nil, fmt.Errorf("marshal pkcs8 private key: %w", err)
	}
	privPEM := pem.EncodeToMemory(&pem.Block{Type: "PRIVATE KEY", Bytes: privDER})
	pubDER, err := x509.MarshalPKIXPublicKey(&priv.PublicKey)
	if err != nil {
		return nil, fmt.Errorf("marshal spki public key: %w", err)
	}
	pubPEM := pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: pubDER})

	// 2. ECIES secp256k1: 32字节私钥 hex(64) + 65字节未压缩公钥 hex(130)
	ep, err := ecies.GenerateKey()
	if err != nil {
		return nil, fmt.Errorf("generate ecies key: %w", err)
	}
	eciesPrivHex := fmt.Sprintf("%064x", ep.D)

	// 3. 短格式下发字段 (0.5.8): ECDSA 私钥标量定长 32 字节 hex + 压缩公钥 Base64
	privScalar := make([]byte, 32)
	priv.D.FillBytes(privScalar)

	keyIDBytes := make([]byte, 8)
	if _, err := rand.Read(keyIDBytes); err != nil {
		return nil, fmt.Errorf("generate key_id: %w", err)
	}

	// 4. MCP Bearer Token: CSPRNG 32 字节 base64url 无填充 (43 字符)
	mcpTokenBytes := make([]byte, 32)
	if _, err := rand.Read(mcpTokenBytes); err != nil {
		return nil, fmt.Errorf("generate mcp token: %w", err)
	}

	now := time.Now().Unix()
	return &Entry{
		KeyID:           hex.EncodeToString(keyIDBytes),
		TTLSeconds:      int64(ttlHours) * 3600,
		CreatedAt:       now,
		ExpiresAt:       now + int64(ttlHours)*3600,
		EcdsaPrivatePEM: string(privPEM),
		EcdsaPublicPEM:  string(pubPEM),
		EciesPrivateHex: eciesPrivHex,
		EciesPublicHex:  hex.EncodeToString(ep.PublicKey.Bytes(false)),
		EcdsaPrivateHex: hex.EncodeToString(privScalar),
		EcdsaPublicB64:  base64.StdEncoding.EncodeToString(elliptic.MarshalCompressed(elliptic.P256(), priv.X, priv.Y)),
		EciesPublicB64:  base64.StdEncoding.EncodeToString(ep.PublicKey.Bytes(true)),
		McpToken:        base64.RawURLEncoding.EncodeToString(mcpTokenBytes),
		EcdsaVK:         &priv.PublicKey,
		EciesPub:        ep.PublicKey,
	}, nil
}
