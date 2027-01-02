// Package manager 实现单文件双模式的管理器一侧, 以及管理器协议的 agent 一侧
// (0.7.3 起, docs/API.MD 十五)。py/js/java/java11 的同名实现与之逐项对齐。
//
// 不带 --alone 启动时本进程是管理器: 只做三件事 —— 看护 agent 子进程 (崩溃退避重启)、
// 健康门控的版本切换与回滚、停止时回收子进程。业务逻辑一律在子进程里, 子进程怎么坏都
// 连累不到管理器, 所以本包只依赖标准库, 不 import 任何 agent 业务包。
//
// go 二进制运行期间被系统锁住 (Windows 下不可覆盖), 所以实际执行的载荷是数据目录子目录里
// 的副本: 启动文件只在冷启动时读取, 升级只替换副本, 子进程退出后副本即可原子替换。
//
// 管理器数据目录 = KSTORE 根目录 (默认 $HOME/.tmp; 兼容旧语义 store.enc 文件路径取所在目录; 口径同 handlers.initTaskStore); 协议文件一律以
// kisama-agent-<端> 为前缀, 同机多端共存互不冲突。文件名 / 退出码 / 环境变量即协议:
//
//	<DATA>/kisama-agent-<端>.pid      {"manager_pid","manager_start","agent_pid","agent_start"} 管理器写, 兼单实例锁
//	<DATA>/kisama-agent-<端>.ready    {"version","pid"}                        agent 在监听建立后写
//	<DATA>/kisama-agent-<端>.switch   {"from","to","at"}                       agent 写; 存在即处于切换窗口
//	<DATA>/kisama-agent-<端>.last     {"result":"ok|rolled_back|failed",...}   管理器写
//	<DATA>/kisama-agent-<端>.new      待安装的新版本 (path 模式上传落点 / url 模式下载落点)
//	<DATA>/kisama-agent-<端>.bak      上一版, 回滚用
//	<DATA>/kisama-agent-<端>/<载荷>   go/java/java11 实际执行的载荷
//
// 子进程退出码 80 = 请求重启, 81 = 请求切换 (已写 .new 与 .switch); 环境变量 KISAMA_HOME =
// 启动文件所在目录 (.env / keys 的解析基准), KISAMA_MANAGED = <DATA> (存在即 managed 语义)。
// 改动以上任一项即协议变更。
package manager

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"math"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"
)

const (
	ExitRestart = 80 // 子进程退出码: 请求重启
	ExitSwitch  = 81 // 子进程退出码: 请求切换版本 (已写 .new 与 .switch)

	AloneFlag    = "--alone"
	managedEnv   = "KISAMA_MANAGED"
	homeEnv      = "KISAMA_HOME"
	endName      = "go"      // 协议文件名的端后缀 (同机多端共存时互不冲突)
	MaxPayload   = 256 << 20 // 升级包上限 256 MiB
	maxRedirects = 5

	// payloadPerm 是载荷及其暂存 (.new) / 备份 (.bak) 的权限: 类 Unix 执行需要 x 位 —— 0600 的文件
	// exec 直接 EACCES, 升级与回滚都会卡死在"无法拉起子进程"。Windows 上 chmod 只影响只读位, 无副作用。
	payloadPerm fs.FileMode = 0o700
)

// 看护时序 (协议常量)。声明为 var 仅为让单测能临时缩短等待, 业务代码不改动它们。
var (
	readyTimeout = 120 * time.Second // 拉起后多久没写 .ready 视为启动失败
	stableWindow = 30 * time.Second  // 切换后新版本需就绪并存活多久才算切换成功
	stableReset  = 60 * time.Second  // 子进程就绪并存活多久后清零崩溃计数
	backoffMax   = 60.0              // 崩溃重启退避上限 (秒, 1s 起倍增)
	stopGrace    = 10 * time.Second  // 停止时给子进程的退出宽限, 超时强杀
)

var (
	versionRe   = regexp.MustCompile(`^[0-9A-Za-z._-]{1,32}$`)
	sha256Re    = regexp.MustCompile(`^[0-9a-f]{64}$`)
	storeOffKey = regexp.MustCompile(`^(|off|0|none|false)$`)
)

// PayloadName 返回数据目录子目录内的载荷文件名。
func PayloadName() string {
	if runtime.GOOS == "windows" {
		return "agent.exe"
	}
	return "agent"
}

type protocolFiles struct {
	pid, ready, switchMark, last, newF, bak, payload string
}

func protocolAt(dataDir string) protocolFiles {
	base := filepath.Join(dataDir, "kisama-agent-"+endName)
	return protocolFiles{
		pid: base + ".pid", ready: base + ".ready", switchMark: base + ".switch",
		last: base + ".last", newF: base + ".new", bak: base + ".bak",
		payload: filepath.Join(base, PayloadName()),
	}
}

type logLevel int

const (
	logLevelDebug logLevel = iota
	logLevelInfo
	logLevelWarn
	logLevelError
)

// currentLogLevel 管理器日志阈值: 缺省 ERROR (仅错误日志, 对齐 LOG_LEVEL=3), start 时按环境变量 /
// 启动文件同目录 .env 解析后写入 (管理器为单进程单实例)。
var currentLogLevel = logLevelError

func parseLogLevel(raw string, debug bool) logLevel {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "":
		if debug {
			return logLevelDebug
		}
		return logLevelError
	case "0", "debug":
		return logLevelDebug
	case "1", "info":
		return logLevelInfo
	case "2", "warn":
		return logLevelWarn
	case "3", "error":
		return logLevelError
	default:
		return logLevelError
	}
}

// resolveLogLevel 解析管理器日志阈值: 真实环境变量存在即以其为准 (含空值, 此时 .env 不填补),
// 否则读启动文件同目录 .env; LOG_LEVEL 显式 0~3 (或 debug/info/warn/error) 优先, 非法/越界回退 3;
// 未设置时 DEBUG=true 接管 0, 否则缺省 3。
func resolveLogLevel(launchPath string) logLevel {
	lookup := func(key string) string {
		if v, ok := os.LookupEnv(key); ok {
			return v
		}
		if launchPath != "" {
			return dotenvValue(filepath.Join(filepath.Dir(launchPath), ".env"), key)
		}
		return ""
	}
	return parseLogLevel(lookup("LOG_LEVEL"), lookup("DEBUG") == "true")
}

func logEnabled(level, threshold logLevel) bool { return level >= threshold }

func logAt(level logLevel, format string, args ...any) {
	if !logEnabled(level, currentLogLevel) {
		return
	}
	fmt.Fprintf(os.Stderr, "[kisama-manager] "+format+"\n", args...)
}

func logInfo(format string, args ...any)  { logAt(logLevelInfo, format, args...) }  // 正常生命周期
func logWarn(format string, args ...any)  { logAt(logLevelWarn, format, args...) }  // 可继续的降级
func logError(format string, args ...any) { logAt(logLevelError, format, args...) } // 启动与看护故障

func fileExists(path string) bool {
	info, err := os.Stat(path)
	return err == nil && info.Mode().IsRegular()
}

func readText(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		return ""
	}
	return string(data)
}

func writeJSON(path string, obj any) error {
	// 协议文件原子写 (同目录临时文件 + rename), 0600
	data, err := json.Marshal(obj)
	if err != nil {
		return err
	}
	tmp := fmt.Sprintf("%s.%d.tmp", path, os.Getpid())
	if err := os.WriteFile(tmp, data, 0o600); err != nil {
		return err
	}
	if err := renameReplacing(tmp, path); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}

// renameReplacing 以 rename 覆盖 dst。Windows 上目标文件正被别的进程打开读取时 (agent 回应状态查询时
// 就在读这些协议文件) rename 报拒绝访问 / 共享冲突, 属瞬时错误: 退避重试约 1s, 用尽仍失败才返回错误。
func renameReplacing(src, dst string) error {
	for attempt := 0; ; attempt++ {
		err := os.Rename(src, dst)
		if err == nil || attempt >= 12 || !isTransientReplaceError(err) {
			return err
		}
		time.Sleep(time.Duration(math.Min(25*float64(attempt+1), 100)) * time.Millisecond)
	}
}

func readMap(path string) map[string]any {
	var m map[string]any
	_ = json.Unmarshal([]byte(readText(path)), &m)
	return m
}

// ---------------------------------------------------------------------------
// 数据目录
// ---------------------------------------------------------------------------

// dotenvValue 只读 path 所指 .env 的单个键 (解析口径同 config.parseDotEnv)。
func dotenvValue(path, key string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		return ""
	}
	for _, raw := range strings.Split(string(data), "\n") {
		line := strings.TrimSpace(raw)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if strings.HasPrefix(line, "export ") {
			line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		}
		eq := strings.Index(line, "=")
		if eq <= 0 || strings.TrimSpace(line[:eq]) != key {
			continue
		}
		value := strings.TrimSpace(line[eq+1:])
		if len(value) >= 2 && (value[0] == '"' || value[0] == '\'') && value[len(value)-1] == value[0] {
			value = value[1 : len(value)-1]
		}
		return value
	}
	return ""
}

// DataDir 返回管理器数据目录 = KSTORE 根目录: KSTORE 取真实环境变量 → 启动文件同目录
// .env (与 config.LoadDotEnv 的合并结果同源); off/0/none/false 或未设置时取 $HOME/.tmp
// (HOME 不可用时降级当前工作目录, 同 handlers.defaultTaskStoreRoot)。KSTORE 是运行时数据
// 根目录, 协议文件与 kisama-agent-go/ 载荷目录都在其下; 兼容旧语义 (以 store.enc 结尾的
// 文件路径取所在目录)。
func DataDir(launchPath string) string {
	// 真实环境变量"存在"即以其为准 (哪怕为空, 此时 .env 不填补) —— 与 mergeDotEnv 的 LookupEnv 语义
	// 及 handlers.initTaskStore 的生效口径一致: 面板类环境常注入空值变量, 不能把它当成"未设置"
	raw, present := os.LookupEnv("KSTORE")
	if !present {
		raw = dotenvValue(filepath.Join(filepath.Dir(launchPath), ".env"), "KSTORE")
	}
	raw = strings.TrimSpace(raw)
	if !storeOffKey.MatchString(strings.ToLower(raw)) {
		abs, err := filepath.Abs(raw)
		if err != nil {
			abs = raw
		}
		return normalizeStoreRoot(abs)
	}
	home, err := os.UserHomeDir()
	if err != nil || home == "" {
		if home, err = os.Getwd(); err != nil {
			home = "."
		}
	}
	return filepath.Join(home, ".tmp")
}

// normalizeStoreRoot 把显式 KSTORE 取值归一为数据根目录: 新语义直接是目录; 旧语义的
// store.enc 文件路径取所在目录, 使既有部署的协议文件 / 任务库位置保持不变。
func normalizeStoreRoot(abs string) string {
	if strings.EqualFold(filepath.Base(abs), "store.enc") {
		if dir := filepath.Dir(abs); dir != "" {
			return dir
		}
	}
	return abs
}

// ---------------------------------------------------------------------------
// agent 一侧: managed 判定、就绪报到、状态查询、升级暂存
// ---------------------------------------------------------------------------

// Dir 返回协议目录 (管理器注入的 KISAMA_MANAGED); 非管理器拉起时为空。
func Dir() string { return os.Getenv(managedEnv) }

// Managed 报告本进程是否由管理器拉起。
func Managed() bool { return Dir() != "" }

// NotifyReady 在监听建立后调用: 写 .ready, 管理器据此判定启动成功 / 切换成功。
func NotifyReady(version string) {
	if !Managed() {
		return
	}
	_ = writeJSON(protocolAt(Dir()).ready, map[string]any{"version": version, "pid": os.Getpid()})
}

// RequestExit 在响应发出 1.5s 后以约定退出码结束进程, 由管理器重启 (ExitRestart) 或切换版本 (ExitSwitch)。
func RequestExit(code int) {
	time.AfterFunc(1500*time.Millisecond, func() { os.Exit(code) })
}

// Status 返回 GET /api/upgrade 的响应体。
func Status(version string) map[string]any {
	body := map[string]any{"status": "ok", "mode": "alone", "version": version,
		"pid": nil, "pending": nil, "last": nil, "data_dir": nil, "staging": nil}
	if !Managed() {
		body["message"] = "当前为 --alone 单进程模式, 不支持在线升级/重启"
		return body
	}
	f := protocolAt(Dir())
	body["mode"], body["data_dir"], body["staging"] = "managed", Dir(), f.newF
	body["pid"] = os.Getpid() // 控制端据此确认"进程确实换过了" (restart 的可靠判据)
	body["pending"], body["last"] = nilOrMap(readMap(f.switchMark)), nilOrMap(readMap(f.last))
	return body
}

func nilOrMap(m map[string]any) any {
	if m == nil {
		return nil
	}
	return m
}

// UpgradeRequest 是 POST /api/upgrade 的请求体。Env 只对 py/js 端有意义 (文件头注入), go 端忽略。
type UpgradeRequest struct {
	Version        string            `json:"version"`
	Sha256         string            `json:"sha256"`
	Path           string            `json:"path"`
	URL            string            `json:"url"`
	AllowDowngrade bool              `json:"allow_downgrade"`
	Env            map[string]string `json:"env"`
}

// Error 是升级被拒时的同步错误: HTTP 状态 + 机器可读 code。
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return e.Message }

func reject(status int, code, format string, args ...any) *Error {
	return &Error{Status: status, Code: code, Message: fmt.Sprintf(format, args...)}
}

// compareVersions 比较纯数字版本段 (0.7.10 > 0.7.9); 端后缀 (-go) 不参与, 相等返回 0。
func compareVersions(a, b string) int {
	part := func(v string) []string {
		return strings.Split(strings.SplitN(v, "-", 2)[0], ".")
	}
	ka, kb := part(a), part(b)
	for i := 0; i < len(ka) || i < len(kb); i++ {
		var x, y string
		if i < len(ka) {
			x = ka[i]
		}
		if i < len(kb) {
			y = kb[i]
		}
		if x == y {
			continue
		}
		xi, xErr := strconv.Atoi(x)
		yi, yErr := strconv.Atoi(y)
		if xErr == nil && yErr == nil {
			if xi < yi {
				return -1
			}
			if xi > yi {
				return 1
			}
			continue // "07" 与 "7" 数值相等, 继续比较后续段
		}
		if x < y {
			return -1
		}
		return 1
	}
	return 0
}

// resolveInData 校验 path 模式的目标: 必须是协议目录内的普通文件 (EvalSymlinks 防符号链接逃逸)。
func resolveInData(p string) (string, error) {
	if !filepath.IsAbs(p) {
		return "", reject(422, "invalid_path", "path 必须是数据目录内文件的绝对路径")
	}
	dataReal, err := filepath.EvalSymlinks(Dir())
	if err != nil {
		return "", reject(500, "stage_failed", "数据目录不可用: %v", err)
	}
	real, err := filepath.EvalSymlinks(p)
	if err != nil {
		return "", reject(422, "invalid_path", "path 不存在")
	}
	rel, err := filepath.Rel(dataReal, real)
	if err != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(os.PathSeparator)) || filepath.IsAbs(rel) {
		return "", reject(422, "invalid_path", "path 必须位于数据目录内: %s", Dir())
	}
	info, err := os.Stat(real)
	if err != nil || !info.Mode().IsRegular() {
		return "", reject(422, "invalid_path", "path 不是普通文件")
	}
	return real, nil
}

func download(rawURL string) ([]byte, error) {
	// url 模式: 跟随跳转 ≤5 次 (GitHub raw 会 302 到对象存储), 响应体受 MaxPayload 约束;
	// TLS 校验保持 net/http 默认开启。
	client := &http.Client{
		Timeout: 600 * time.Second,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= maxRedirects {
				return reject(502, "download_failed", "跳转次数超过 %d 次", maxRedirects)
			}
			if req.URL.Scheme != "http" && req.URL.Scheme != "https" {
				return reject(502, "download_failed", "跳转到了非 http/https 地址")
			}
			return nil
		},
	}
	resp, err := client.Get(rawURL)
	if err != nil {
		var rejected *Error
		if errors.As(err, &rejected) {
			return nil, rejected
		}
		return nil, reject(502, "download_failed", "下载失败: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, reject(502, "download_failed", "下载失败: HTTP %d", resp.StatusCode)
	}
	if resp.ContentLength > MaxPayload {
		return nil, reject(413, "too_large", "升级包超过大小上限")
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, MaxPayload+1))
	if err != nil {
		return nil, reject(502, "download_failed", "下载失败: %v", err)
	}
	if len(raw) > MaxPayload {
		return nil, reject(413, "too_large", "升级包超过大小上限")
	}
	return raw, nil
}

// Stage 校验升级请求并把新版本落到 .new、写 .switch 标记; 调用方随后响应并退出交棒,
// 由管理器负责落位、健康门控与失败回滚 (异步, 结果查 Status)。所有同步拒绝都返回 *Error。
func Stage(req UpgradeRequest, currentVersion string) (map[string]any, error) {
	if !Managed() {
		return nil, reject(409, "unsupported_mode", "当前为 --alone 单进程模式, 不支持在线升级/重启; 去掉 --alone 以管理器模式启动")
	}
	if !versionRe.MatchString(req.Version) {
		return nil, reject(422, "invalid_version", "version 仅允许 [0-9A-Za-z._-], 1~32 位")
	}
	expected := strings.ToLower(strings.TrimSpace(req.Sha256))
	if !sha256Re.MatchString(expected) {
		return nil, reject(422, "invalid_sha256", "sha256 必须是 64 位十六进制")
	}
	if (req.Path == "") == (req.URL == "") {
		return nil, reject(422, "invalid_request", "path 与 url 必须且只能提供一个")
	}
	switch compareVersions(req.Version, currentVersion) {
	case -1:
		if !req.AllowDowngrade {
			return nil, reject(422, "downgrade_not_allowed", "%s 低于当前 %s; 确需降级请带 allow_downgrade=true", req.Version, currentVersion)
		}
	case 0:
		return map[string]any{"status": "ok", "mode": "managed", "result": "already_current", "version": currentVersion}, nil
	}
	var raw []byte
	if req.Path != "" {
		src, err := resolveInData(req.Path)
		if err != nil {
			return nil, err
		}
		if info, err := os.Stat(src); err == nil && info.Size() > MaxPayload {
			return nil, reject(413, "too_large", "升级包超过大小上限")
		}
		if raw, err = os.ReadFile(src); err != nil {
			return nil, reject(500, "stage_failed", "读取升级包失败: %v", err)
		}
	} else {
		u, err := url.Parse(req.URL)
		if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
			return nil, reject(422, "invalid_url", "url 仅支持 http/https")
		}
		if raw, err = download(u.String()); err != nil {
			return nil, err
		}
	}
	sum := sha256.Sum256(raw)
	actual := hex.EncodeToString(sum[:])
	if !hmac.Equal([]byte(actual), []byte(expected)) {
		return nil, reject(422, "sha256_mismatch", "sha256 不符 (实际 %s)", actual)
	}
	// 架构预检: 可执行文件与当前进程架构不符时 exec 必然失败, 在写 .new / .switch 之前拒绝 (payload_arch.go)
	if why := payloadArchMismatch(raw, runtime.GOOS, runtime.GOARCH); why != "" {
		return nil, reject(422, "invalid_payload", "%s", why)
	}
	f := protocolAt(Dir())
	tmp := fmt.Sprintf("%s.%d.tmp", f.newF, os.Getpid())
	if err := os.WriteFile(tmp, raw, payloadPerm); err != nil {
		return nil, reject(500, "stage_failed", "写入升级包失败: %v", err)
	}
	if err := renameReplacing(tmp, f.newF); err != nil {
		_ = os.Remove(tmp)
		return nil, reject(500, "stage_failed", "写入升级包失败: %v", err)
	}
	if err := writeJSON(f.switchMark, map[string]any{"from": currentVersion, "to": req.Version, "at": time.Now().Unix()}); err != nil {
		return nil, reject(500, "stage_failed", "写入切换标记失败: %v", err)
	}
	return map[string]any{"status": "ok", "mode": "managed", "result": "switching",
		"from": currentVersion, "to": req.Version}, nil
}

// ---------------------------------------------------------------------------
// 管理器一侧
// ---------------------------------------------------------------------------

// Options 描述一次管理器运行。
type Options struct {
	LaunchPath string   // 用户执行的启动文件绝对路径
	ChildArgs  []string // 追加在 --alone 之后下传的用户参数
}

type pidState struct {
	ManagerPID   int    `json:"manager_pid"`
	ManagerStart string `json:"manager_start"`
	AgentPID     int    `json:"agent_pid"`
	AgentStart   string `json:"agent_start"`
}

// Run 是管理器主循环, 返回进程退出码。
func Run(opts Options) int {
	m, code, ok := start(opts)
	if !ok {
		return code
	}
	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGTERM, os.Interrupt, syscall.SIGHUP)
	go func() {
		<-sigCh // TERM / INT / HUP: 回收子进程后管理器退出
		m.halt()
	}()
	defer signal.Stop(sigCh)
	return m.loop()
}

// start 完成单实例检查、遗留子进程清理与载荷准备; ok=false 时 code 即应退出的退出码。
func start(opts Options) (*supervisor, int, bool) {
	launch := opts.LaunchPath
	currentLogLevel = resolveLogLevel(launch)
	data := DataDir(launch)
	if err := os.MkdirAll(data, 0o755); err != nil {
		logError("数据目录不可用: %s (%v); 请检查 KSTORE 目录, 或改用 --alone 启动", data, err)
		return nil, 2, false
	}
	f := protocolAt(data)

	// ---- 单实例 + 清理上一任管理器遗留的子进程 (先于载荷刷新: 残留子进程可能正占用载荷文件) ----
	var st pidState
	readJSONTo(f.pid, &st)
	if st.ManagerPID != 0 && st.ManagerPID != os.Getpid() && pidAlive(st.ManagerPID) &&
		sameProcess(st.ManagerPID, launch, st.ManagerStart) {
		logError("已有管理器在运行 (pid %d), 本次退出; 多实例请为各实例指定不同的 KSTORE 目录", st.ManagerPID)
		return nil, 2, false
	}
	if st.AgentPID != 0 && pidAlive(st.AgentPID) {
		if sameProcess(st.AgentPID, f.payload, st.AgentStart) {
			logInfo("清理上一任管理器遗留的子进程 (pid %d)", st.AgentPID)
			terminatePid(st.AgentPID, false)
			if !waitPidGone(st.AgentPID, 5*time.Second) {
				terminatePid(st.AgentPID, true)
			}
		} else {
			logWarn("登记的子进程 pid %d 已被其他进程复用, 不做清理", st.AgentPID)
		}
	}
	m := &supervisor{launch: launch, data: data, f: f, myStart: procStart(os.Getpid()), stop: make(chan struct{})}
	_ = writeJSON(f.pid, pidState{ManagerPID: os.Getpid(), ManagerStart: m.myStart})

	if err := ensurePayload(launch, f.payload); err != nil {
		logError("无法准备载荷 %s: %v", f.payload, err)
		_ = os.Remove(f.pid)
		return nil, 2, false
	}
	m.args = append([]string{f.payload, AloneFlag}, opts.ChildArgs...)
	m.env = append(os.Environ(), homeEnv+"="+filepath.Dir(launch), managedEnv+"="+data)
	return m, 0, true
}

func readJSONTo(path string, obj any) {
	_ = json.Unmarshal([]byte(readText(path)), obj)
}

// ensurePayload 在载荷缺失、或启动文件比载荷更新 (手工替换二进制后重启 / kisama_service.sh
// update) 时把启动文件复制为载荷; 热升级后载荷比启动文件新, 保持不动。
func ensurePayload(launch, payload string) error {
	src, err := os.Stat(launch)
	if err != nil {
		return err
	}
	if dst, err := os.Stat(payload); err == nil && !dst.ModTime().Before(src.ModTime()) {
		return nil
	}
	if err := os.MkdirAll(filepath.Dir(payload), 0o755); err != nil {
		return err
	}
	in, err := os.Open(launch)
	if err != nil {
		return err
	}
	defer in.Close()
	tmp := fmt.Sprintf("%s.%d.tmp", payload, os.Getpid())
	out, err := os.OpenFile(tmp, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, payloadPerm)
	if err != nil {
		return err
	}
	_, err = io.Copy(out, in)
	if closeErr := out.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return renameReplacing(tmp, payload)
}

// copyFile 复制 src → dst (经同目录临时文件, 原子落位); 用于载荷 → .bak, 权限同载荷。
func copyFile(src, dst string) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	tmp := fmt.Sprintf("%s.%d.tmp", dst, os.Getpid())
	out, err := os.OpenFile(tmp, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, payloadPerm)
	if err != nil {
		return err
	}
	_, err = io.Copy(out, in)
	if closeErr := out.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return renameReplacing(tmp, dst)
}

type supervisor struct {
	launch, data string
	f            protocolFiles
	args, env    []string
	myStart      string
	failDetail   string // 本轮拉起失败的具体原因 (拉起即败 / 未就绪超时), 只在切换窗口内写进 .last.reason
	fails        int
	switchOK     bool
	stop         chan struct{}
	stopOnce     sync.Once
	child        *childProc
}

func (m *supervisor) stopping() bool {
	select {
	case <-m.stop:
		return true
	default:
		return false
	}
}

func (m *supervisor) halt() { m.stopOnce.Do(func() { close(m.stop) }) }

// pause 可被停止信号立即打断的休眠。
func (m *supervisor) pause(d time.Duration) {
	select {
	case <-m.stop:
	case <-time.After(d):
	}
}

func (m *supervisor) readyPID() int {
	info := readMap(m.f.ready)
	if pid, ok := info["pid"].(float64); ok {
		return int(pid)
	}
	return 0
}

func (m *supervisor) killChild() {
	c := m.child
	if c == nil {
		return
	}
	if _, exited := c.exited(); exited {
		return
	}
	c.terminate()
	deadline := time.Now().Add(stopGrace)
	for {
		if _, exited := c.exited(); exited || time.Now().After(deadline) {
			break
		}
		time.Sleep(100 * time.Millisecond)
	}
	if _, exited := c.exited(); !exited {
		c.kill()
	}
	c.close()
}

func (m *supervisor) installNew() error {
	// 现载荷 → .bak, .new → 载荷 (rename 原子落位); 返回失败原因
	if err := copyFile(m.f.payload, m.f.bak); err != nil {
		return err
	}
	for attempt := 1; attempt <= 5; attempt++ {
		err := renameReplacing(m.f.newF, m.f.payload)
		if err == nil {
			// rename 保留源文件权限: 临时文件若是复用已有的旧文件 (同 pid 残留), 权限不受本次写入控制, 落位后统一校正
			_ = os.Chmod(m.f.payload, payloadPerm)
			return nil
		}
		if !isTransientReplaceError(err) {
			return err
		}
		time.Sleep(time.Duration(200*attempt) * time.Millisecond) // Windows: 刚退出的子进程句柄尚未释放
	}
	return errors.New("新版本无法落位 (载荷被占用?)")
}

func (m *supervisor) note(result, from, to, reason string) {
	entry := map[string]any{"result": result, "from": from, "to": to, "at": time.Now().Unix()}
	if reason != "" {
		entry["reason"] = reason
	}
	_ = writeJSON(m.f.last, entry)
}

func (m *supervisor) rollback(reason string) {
	// 回滚自身也不能 panic 外抛: 它会在 iterate 的异常兜底里被调用
	defer func() {
		if r := recover(); r != nil {
			logError("⚠️ 回滚过程出错: %v", r)
		}
	}()
	info := readMap(m.f.switchMark)
	from, to := fmt.Sprint(info["from"]), fmt.Sprint(info["to"])
	m.note("rolled_back", from, to, reason)
	if fileExists(m.f.bak) {
		if err := renameReplacing(m.f.bak, m.f.payload); err != nil {
			logError("⚠️ 回滚失败, 无法还原上一版: %v", err)
		} else {
			_ = os.Chmod(m.f.payload, payloadPerm)
		}
	}
	_ = os.Remove(m.f.switchMark)
	logError("⏪ 切换到 %s 失败 (%s), 已回滚到 %s", to, reason, from)
}

// switchFailReason 把切换窗口内的失败翻译成 .last.reason。控制端 (面板 / 技能) 只能读到协议文件,
// 管理器 stderr 在容器平台上通常拿不到, 所以原因必须自带诊断信息: 拉起即败带 OS 错误原文
// ("无法拉起: fork/exec …: exec format error"), 未就绪写超时秒数, 被信号杀死写信号号, 普通退出写退出码。
// 此前三种结局共用一句"未能在 120 秒内稳定运行", 与事实不符 (exited() 对信号致死返回负的信号号)。
func switchFailReason(code int, detail string) string {
	switch {
	case detail != "":
		return "新版本" + detail
	case code < 0:
		return fmt.Sprintf("新版本被信号终止 (signal %d: %s)", -code, syscall.Signal(-code))
	default:
		return fmt.Sprintf("新版本启动后退出 (code=%d)", code)
	}
}

// runChild 拉起并看护一次; 返回 outcome ∈ exit / not_ready / rollback / stop 及退出码。
func (m *supervisor) runChild(gated bool) (string, int) {
	m.switchOK = false
	m.failDetail = ""
	_ = os.Remove(m.f.ready)
	child, err := spawnChild(m.args, m.env)
	if err != nil {
		logError("无法拉起子进程: %v%s", err, execHint(err))
		// 原因留给切换窗口写进 .last.reason: 控制端只能读到协议文件, 管理器 stderr 在容器平台上拿不到
		m.failDetail = fmt.Sprintf("无法拉起: %v%s", err, execHint(err))
		return "not_ready", -1
	}
	m.child = child
	_ = writeJSON(m.f.pid, pidState{ManagerPID: os.Getpid(), ManagerStart: m.myStart, AgentPID: child.pid, AgentStart: child.start})
	started := time.Now()
	var readyAt time.Time
	for {
		if m.stopping() {
			m.killChild()
			return "stop", 0
		}
		if code, exited := child.exited(); exited {
			if readyAt.IsZero() {
				logError("子进程启动失败 (未就绪即退出, code=%d)", code)
				return "not_ready", code
			}
			if gated && !m.switchOK {
				return "rollback", code
			}
			return "exit", code
		}
		now := time.Now()
		if readyAt.IsZero() {
			if m.readyPID() == child.pid {
				readyAt = now
			} else if now.Sub(started) > readyTimeout {
				logError("子进程 %d 秒内未就绪, 终止后重试", int(now.Sub(started).Seconds()))
				m.failDetail = fmt.Sprintf("未能在 %d 秒内就绪", int(readyTimeout.Seconds()))
				m.killChild()
				return "not_ready", -1
			}
		} else {
			if gated && !m.switchOK && now.Sub(readyAt) >= stableWindow {
				m.switchOK = true
				info := readMap(m.f.switchMark)
				_ = os.Remove(m.f.switchMark)
				m.note("ok", fmt.Sprint(info["from"]), fmt.Sprint(info["to"]), "")
				m.fails = 0
				logInfo("✅ 已切换到 %v (原 %v)", info["to"], info["from"])
			}
			if now.Sub(readyAt) >= stableReset {
				m.fails = 0
			}
		}
		m.pause(250 * time.Millisecond)
	}
}

// iterate 是一轮看护: 落位 → 拉起 → 按结果处置; 返回 true 表示应当停止。
// panic 一律就地兜住: 看护循环不能被打断 (否则子进程失去看护)。切换窗口内出错一律回滚, 保证在役的
// 仍是经过验证的版本; 随后按崩溃退避重来。
func (m *supervisor) iterate() (stop bool) {
	gated := false
	defer func() {
		if r := recover(); r != nil {
			logError("管理器异常: %v", r)
			m.killChild()
			if gated && !m.switchOK {
				m.rollback(fmt.Sprintf("管理器异常: %v", r))
			}
			m.fails++
			delay := math.Min(backoffMax, math.Pow(2, float64(min(m.fails-1, 6))))
			m.pause(time.Duration(delay * float64(time.Second)))
		}
	}()
	gated = fileExists(m.f.switchMark)
	if gated {
		// 切换窗口: 新版本落位后拉起, 由 runChild 做健康门控。暂存文件缺失同样按安装失败处理 ——
		// 否则本轮会带着切换标记启动旧载荷, 稳定后被误记成一次成功的切换
		info := readMap(m.f.switchMark)
		var err error
		if fileExists(m.f.newF) {
			err = m.installNew()
		} else {
			err = errors.New("暂存文件 .new 缺失")
		}
		if err != nil {
			m.note("failed", fmt.Sprint(info["from"]), fmt.Sprint(info["to"]), err.Error())
			_ = os.Remove(m.f.switchMark)
			logError("❌ 安装 %v 失败: %v", info["to"], err)
		} else {
			logInfo("⬆️ 安装新版本 %v (原 %v 已备份)", info["to"], info["from"])
		}
		gated = fileExists(m.f.switchMark) // 安装失败时标记已清除, 本轮按普通启动处理
	}
	outcome, code := m.runChild(gated)
	if outcome == "stop" {
		return true
	}
	if gated && !m.switchOK {
		m.rollback(switchFailReason(code, m.failDetail))
		m.fails = 0
		m.pause(time.Second)
		return false
	}
	if code == ExitSwitch {
		return false // 子进程已备好 .new: 下一轮安装并门控
	}
	if code == ExitRestart {
		m.fails = 0
		m.pause(300 * time.Millisecond)
		return false
	}
	m.fails++
	delay := math.Min(backoffMax, math.Pow(2, float64(min(m.fails-1, 6))))
	logError("子进程已退出 (code=%d), %g 秒后重启", code, delay)
	m.pause(time.Duration(delay * float64(time.Second)))
	return false
}

// loop 是看护主循环 (信号接线在 Run), 返回进程退出码。
func (m *supervisor) loop() int {
	logInfo("管理模式启动: 子进程 = %s; 数据目录 = %s; 单进程启动请加 --alone", m.f.payload, m.data)
	for !m.stopping() {
		if m.iterate() {
			break
		}
	}
	m.halt()
	m.killChild()
	_ = os.Remove(m.f.pid)
	logInfo("管理器已停止")
	return 0
}

// execHint 解释拉起失败最常见的原因, 免得对着退避循环猜: 载荷不可执行多半是数据目录位于 noexec 挂载。
func execHint(err error) string {
	if errors.Is(err, fs.ErrPermission) || errors.Is(err, fs.ErrNotExist) {
		return " (载荷不可执行或不存在: 数据目录所在文件系统若挂载为 noexec, 请把 KSTORE 指到可执行目录, 或改用 --alone 启动)"
	}
	return ""
}

// sameProcess 判断 pid 是否仍是登记时的那个进程 (防 pid 复用误杀/误判):
// 有创建标识时比对创建标识, 否则退回比对命令行是否含路径的文件名。
func sameProcess(pid int, pathHint, start string) bool {
	if start != "" {
		current := procStart(pid)
		return current != "" && current == start
	}
	return strings.Contains(cmdline(pid), filepath.Base(pathHint))
}

func waitPidGone(pid int, timeout time.Duration) bool {
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if !pidAlive(pid) {
			return true
		}
		time.Sleep(100 * time.Millisecond)
	}
	return !pidAlive(pid)
}
