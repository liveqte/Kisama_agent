package config

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/liveqte/kisama_agent/go/logger"
	"golang.org/x/crypto/curve25519"
)

// NoiseKeyPair represents a single Noise key pair
type NoiseKeyPair struct {
	PrivateB64 string
	PublicB64  string
}

// NoiseKeys represents both controller and agent keys
type NoiseKeys struct {
	Control NoiseKeyPair
	Agent   NoiseKeyPair
}

// Config holds all configuration
type Config struct {
	// Execution
	ExecTimeout     int
	ExecShellMode   bool
	Debug           bool
	TimestampWindow int
	LogLevel        int

	// Crypto
	ECDSAPublicKey    string
	ECIESPublicKeyB64 string

	// File Management
	FileRoot       string
	MaxUploadSize  int64
	FollowSymlinks bool
	FileAuditLog   bool
	// DownloadEncryptMax: 下载加密契约阈值(字节), 见 docs/API.MD 端点 9 下载加密契约 (0=恒明文)
	DownloadEncryptMax int64

	// Tasks
	TaskTimeout       int
	CronCheckInterval int
	MaxTaskLogSize    int

	// Server
	Host         string
	Port         int
	AgentVersion string
	SessionKey   string
	NoiseKeys    NoiseKeys

	// TempKey
	TempKeyDefaultTTL int
	TempKeyMaxTTL     int

	// Internal
	OneTimeTasks []string
	CronTasks    map[string]string
}

var globalConfig *Config

// Generate X25519 key pair using crypto/rand
func generateX25519KeyPair() (privateB64, publicB64 string, err error) {
	// 1. 安全生成 32 字节的随机私钥
	privateKey := make([]byte, 32)
	if _, err := rand.Read(privateKey); err != nil {
		return "", "", err
	}
	privateB64 = base64.StdEncoding.EncodeToString(privateKey)

	// 2. 🚀 核心修复：使用 curve25519 标准基点乘法，从私钥计算出合法的公钥
	publicKey := make([]byte, 32)
	curve25519.ScalarBaseMult((*[32]byte)(publicKey), (*[32]byte)(privateKey))
	publicB64 = base64.StdEncoding.EncodeToString(publicKey)

	return privateB64, publicB64, nil
}

// GenerateNoiseKeyPair generates a Noise protocol key pair
func GenerateNoiseKeyPair() (NoiseKeyPair, error) {
	priv, pub, err := generateX25519KeyPair()
	if err != nil {
		return NoiseKeyPair{}, err
	}
	return NoiseKeyPair{
		PrivateB64: priv,
		PublicB64:  pub,
	}, nil
}

// GenerateNoiseKeys generates the full noise key structure
func GenerateNoiseKeys() (NoiseKeys, error) {
	control, err := GenerateNoiseKeyPair()
	if err != nil {
		return NoiseKeys{}, err
	}

	agent, err := GenerateNoiseKeyPair()
	if err != nil {
		return NoiseKeys{}, err
	}

	return NoiseKeys{
		Control: control,
		Agent:   agent,
	}, nil
}

// GenerateSessionKey generates a random session key
func GenerateSessionKey() (string, error) {
	key := make([]byte, 32)
	if _, err := rand.Read(key); err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(key), nil
}

// RotateOperationalSecrets 🔐 凭证生命周期: tempkey 过期后轮换会话级长期密钥。
// 仅轮换 SESSION_KEY 与控制端 Noise 密钥对 (终端身份校验的预期对端)；agent Noise
// 密钥对保持稳定, 客户端缓存的 agent 公钥继续有效。临时授权有效期内经 baseinfo
// 下发到外部的长期凭据由此全部失效。注意: 读取方未加锁, 轮换为低频一次性操作。
func (c *Config) RotateOperationalSecrets() error {
	control, err := GenerateNoiseKeyPair()
	if err != nil {
		return fmt.Errorf("rotate control noise keypair: %w", err)
	}
	sk, err := GenerateSessionKey()
	if err != nil {
		return fmt.Errorf("rotate session key: %w", err)
	}
	c.NoiseKeys.Control = control
	c.SessionKey = sk
	return nil
}

// getConfigValue gets a config value from env or file
func getConfigValue(envKey, filePath string) string {
	if val := os.Getenv(envKey); val != "" {
		return val
	}

	// Try to read from file if it exists
	data, err := os.ReadFile(filePath)
	if err == nil {
		return strings.TrimSpace(string(data))
	}

	return ""
}

// resolveFileRoot 校验 FILE_ROOT 候选目录真实存在，全部无效时降级到当前工作目录 (不自动创建)；
// 同时避免 UserHomeDir 失败时产生空 FileRoot 导致路径前缀防护失效。
// 一律返回绝对路径: 相对 FileRoot (含降级得到的 ".") 会让 A-1 守卫的 filepath.Rel
// 无法把绝对目标算成它的子路径，文件接口将逐请求 403。
func resolveFileRoot() string {
	home, _ := os.UserHomeDir()
	candidates := []string{os.Getenv("FILE_ROOT"), home}
	for _, dir := range candidates {
		if dir == "" {
			continue
		}
		if info, err := os.Stat(dir); err == nil && info.IsDir() {
			return absOrRaw(dir)
		}
		logger.Warnf("FILE_ROOT 候选目录不存在, 已跳过: %s", dir)
	}
	logger.Warnf("FILE_ROOT 全部候选无效, 降级到当前工作目录")
	if wd, err := os.Getwd(); err == nil && wd != "" {
		return absOrRaw(wd)
	}
	return absOrRaw(".")
}

// absOrRaw 把路径绝对化; 失败时原样返回 (交由守卫的 Abs 兜底)
func absOrRaw(dir string) string {
	if abs, err := filepath.Abs(dir); err == nil {
		return abs
	}
	return dir
}

// New creates and returns a new Config instance
func New() (*Config, error) {
	// .env 自举 (0.7.3 管理器起不再挂包 init: 管理器进程不固化 .env, 由子进程每次启动重读)
	LoadDotEnv()
	// Generate Noise keys
	noiseKeys, err := GenerateNoiseKeys()
	if err != nil {
		logger.Errorf("Failed to generate Noise keys: %v", err)
		return nil, err
	}

	// Generate session key
	sessionKey, err := GenerateSessionKey()
	if err != nil {
		logger.Errorf("Failed to generate session key: %v", err)
		return nil, err
	}

	// Read environment variables
	execTimeout := 30
	if val := os.Getenv("EXEC_TIMEOUT"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			execTimeout = n
		}
	}

	execShellMode := true
	if val := os.Getenv("EXEC_SHELL"); val != "" {
		execShellMode = strings.ToLower(val) == "true"
	}

	debug := os.Getenv("DEBUG") == "true"
	timestampWindow := 3600
	if val := os.Getenv("TIMESTAMP_WINDOW"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			timestampWindow = n
		}
	}

	// 日志级别 (0=DEBUG/1=INFO/2=WARN/3=ERROR): LOG_LEVEL 环境变量控制, 缺省 3=只输出错误;
	// 未显式设置且 DEBUG=true 时接管为 0 (调试全量输出)
	logLevel := 3
	if val := os.Getenv("LOG_LEVEL"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			logLevel = n
		}
	} else if debug {
		logLevel = 0
	}

	maxUploadSize := int64(104857600)
	if val := os.Getenv("MAX_UPLOAD_SIZE"); val != "" {
		if n, err := strconv.ParseInt(val, 10, 64); err == nil {
			maxUploadSize = n
		}
	}

	followSymlinks := os.Getenv("FOLLOW_SYMLINKS") == "true"
	fileAuditLog := os.Getenv("FILE_AUDIT_LOG") != "false"

	// 🔐 0.6.1 M10 下载加密契约 (docs/API.MD 端点 9 下载加密契约): x-dl-enc:1 且文件 ≤ 此值(字节)时,
	// /api/file/download 响应走 0.5.6 AES-256-GCM(session_key) 容器并盖 x-encrypted: true;
	// 其余 (无 opt-in 头/超阈值) 保持原始字节流——旧客户端零适配, 大文件不付 Base64+33% 与
	// 整读内存的代价。0 = 关闭加密 (恒明文)。
	downloadEncryptMax := int64(4194304)
	if val := os.Getenv("DOWNLOAD_ENCRYPT_MAX"); val != "" {
		if n, err := strconv.ParseInt(val, 10, 64); err == nil {
			downloadEncryptMax = n
		}
	}

	taskTimeout := 300
	if val := os.Getenv("TASK_TIMEOUT"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			taskTimeout = n
		}
	}

	cronCheckInterval := 30
	if val := os.Getenv("CRON_INTERVAL"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			cronCheckInterval = n
		}
	}

	maxTaskLogSize := 100
	if val := os.Getenv("MAX_TASK_LOG"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			maxTaskLogSize = n
		}
	}

	host := os.Getenv("HOST")
	if host == "" {
		host = "0.0.0.0"
	}

	port := 8000

	// 按优先级从高到低排列
	envs := []string{"KPORT", "PORT", "SERVER_PORT"}

	for _, env := range envs {
		if val := os.Getenv(env); val != "" {
			if n, err := strconv.Atoi(val); err == nil {
				port = n
				break // 成功获取并解析后，立刻跳出循环
			}
		}
	}

	agentVersion := os.Getenv("AGENT_VERSION")
	if agentVersion == "" {
		agentVersion = "0.7.5-go"
	}

	// 0.6.9: 默认/上限 24→8760 小时 (365 天, docs/API.MD 端点 25); 幂等/ttl 变更轮换语义不变
	tempKeyDefaultTTL := 8760
	if val := os.Getenv("TEMPKEY_TTL"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			tempKeyDefaultTTL = n
		}
	}

	tempKeyMaxTTL := 8760
	if val := os.Getenv("TEMPKEY_MAX_TTL"); val != "" {
		if n, err := strconv.Atoi(val); err == nil {
			tempKeyMaxTTL = n
		}
	}

	fileRoot := resolveFileRoot()

	cfg := &Config{
		ExecTimeout:        execTimeout,
		ExecShellMode:      execShellMode,
		Debug:              debug,
		TimestampWindow:    timestampWindow,
		LogLevel:           logLevel,
		ECDSAPublicKey:     getConfigValue("ECDSA_PUBKEY", "keys/agent_ecdsa_pub.pem"),
		ECIESPublicKeyB64:  getConfigValue("ECIES_PUBKEY", "keys/agent_ecies_pub.b64"),
		FileRoot:           fileRoot,
		MaxUploadSize:      maxUploadSize,
		FollowSymlinks:     followSymlinks,
		FileAuditLog:       fileAuditLog,
		DownloadEncryptMax: downloadEncryptMax,
		TaskTimeout:        taskTimeout,
		CronCheckInterval:  cronCheckInterval,
		MaxTaskLogSize:     maxTaskLogSize,
		Host:               host,
		Port:               port,
		AgentVersion:       agentVersion,
		SessionKey:         sessionKey,
		NoiseKeys:          noiseKeys,
		TempKeyDefaultTTL:  tempKeyDefaultTTL,
		TempKeyMaxTTL:      tempKeyMaxTTL,
		OneTimeTasks:       []string{},
		CronTasks:          make(map[string]string),
	}

	globalConfig = cfg
	return cfg, nil
}

// Get returns the global config instance
func Get() *Config {
	return globalConfig
}

// Validate validates the configuration
func (c *Config) Validate() error {
	if !c.Debug {
		var errors []string

		if c.ECDSAPublicKey == "" {
			errors = append(errors, "ECDSA_PUBKEY: environment variable not set and file keys/agent_ecdsa_pub.pem not found")
		}

		if c.ECIESPublicKeyB64 == "" {
			errors = append(errors, "ECIES_PUBKEY: environment variable not set and file keys/agent_ecies_pub.b64 not found")
		}

		if len(errors) > 0 {
			logger.Error("❌ Configuration validation failed (non-DEBUG mode requires keys):")
			for _, err := range errors {
				logger.Errorf("   • %s", err)
			}
			logger.Debug("💡 Solution:")
			logger.Debug("   1. Set environment variable: export ECDSA_PUBKEY='-----BEGIN PUBLIC KEY-----'...")
			logger.Debug("   2. Or place key files in ./keys/ directory (run generate_keys.py to generate)")
			return ErrConfigValidationFailed
		}
	}

	return nil
}

// Custom error
type ConfigError string

const ErrConfigValidationFailed ConfigError = "configuration validation failed"

func (e ConfigError) Error() string {
	return string(e)
}

// SetDebug sets debug mode
func (c *Config) SetDebug(debug bool) {
	c.Debug = debug
}

// GetRandomBytes generates random bytes and returns as hex string
func GetRandomBytes(length int) (string, error) {
	b := make([]byte, length)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}
