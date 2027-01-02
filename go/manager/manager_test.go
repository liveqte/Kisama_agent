package manager

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"testing"
	"time"
)

// ---------------------------------------------------------------------------
// 子进程扮演: 管理器拉起的载荷就是本测试二进制自己。TestMain 发现自己带着 KISAMA_MANAGED
// (只有管理器会给子进程注入) 时不进测试框架, 直接按数据目录里 helper-mode 文件的内容扮演 agent:
//
//	good    就绪后常驻, 其间每 200ms 重读模式文件 (在役时被改成 exit80 / exit81 即交棒)
//	crash   启动即退 (code 3), 永不就绪
//	hang    既不就绪也不退出 (验证未就绪超时)
//	exit80 / exit81  就绪后以约定退出码交棒, 且只演一次 (自己把模式文件改回 good)
// ---------------------------------------------------------------------------

const (
	helperModeFile = "helper-mode"
	helperHomeFile = "helper-home" // 子进程把看到的 KISAMA_HOME 落盘, 供父测试对账
)

func TestMain(m *testing.M) {
	if os.Getenv(managedEnv) != "" {
		helperChild()
	}
	os.Exit(m.Run())
}

func helperChild() {
	data := os.Getenv(managedEnv)
	modePath := filepath.Join(data, helperModeFile)
	readMode := func() string {
		raw, _ := os.ReadFile(modePath)
		return strings.TrimSpace(string(raw))
	}
	_ = os.WriteFile(filepath.Join(data, helperHomeFile), []byte(os.Getenv(homeEnv)), 0o600)
	switch mode := readMode(); mode {
	case "crash":
		os.Exit(3)
	case "hang":
		parent := os.Getppid()
		for {
			time.Sleep(time.Hour) // 不能用 select{}: 全部协程休眠会被运行时判成死锁而退出
			if runtime.GOOS != "windows" && os.Getppid() != parent {
				os.Exit(0) // 同 default 分支: 父进程不在了不自留
			}
		}
	case "exit80", "exit81":
		NotifyReady("helper")
		_ = os.WriteFile(modePath, []byte("good"), 0o600)
		if mode == "exit80" {
			os.Exit(ExitRestart)
		}
		os.Exit(ExitSwitch)
	default:
		NotifyReady("helper")
		// 父进程 (测试) 不在了就自己退出: go test 超时 panic 不走 Cleanup, 管理器来不及收走子进程;
		// 留下的孤儿会一直持有 exec 的 stdout 管道, 让远程执行通道的请求永远等不到 EOF
		// (2026-12 远程实测: 每一次"命令发出去没有回音"都是它)。按 getppid 判断, 每轮循环看一次。
		parent := os.Getppid()
		for {
			if runtime.GOOS != "windows" && os.Getppid() != parent {
				os.Exit(0)
			}
			mode := readMode()
			if mode == "exit80" || mode == "exit81" { // 在役时被要求交棒
				_ = os.WriteFile(modePath, []byte("good"), 0o600)
				if mode == "exit80" {
					os.Exit(ExitRestart)
				}
				os.Exit(ExitSwitch)
			}
			if mode != "good" {
				os.Exit(0) // 模式被改成别的: 直接退出, 交给管理器按崩溃处理
			}
			time.Sleep(200 * time.Millisecond)
		}
	}
}

func setHelperMode(data, mode string) {
	_ = os.WriteFile(filepath.Join(data, helperModeFile), []byte(mode), 0o600)
}

// ---------------------------------------------------------------------------
// 测试夹具
// ---------------------------------------------------------------------------

// coldStart 是等待"管理器拉起子进程并就绪"的预算: 逻辑上 1~2s 足够, 但 Windows 的实时防护会逐个
// 扫描新复制出来的可执行文件, 全量连跑时排队可达十几秒, 所以给足余量。
const coldStart = 60 * time.Second

// fastTimings 把看护时序缩短到秒级 (生产值见 manager.go), 测试结束恢复。
func fastTimings(t *testing.T) {
	t.Helper()
	rTimeout, sWindow, sReset, sBackoff, sGrace := readyTimeout, stableWindow, stableReset, backoffMax, stopGrace
	readyTimeout, stableWindow, stableReset, backoffMax, stopGrace = 3*time.Second, time.Second, time.Hour, 1.0, 3*time.Second
	t.Cleanup(func() {
		readyTimeout, stableWindow, stableReset, backoffMax, stopGrace = rTimeout, sWindow, sReset, sBackoff, sGrace
	})
}

type harness struct {
	t        *testing.T
	dir      string // <DATA>
	exe      string // 充当启动文件的测试二进制
	m        *supervisor
	done     chan int
	code     int
	stopOnce sync.Once
}

// newSandbox 只准备数据目录与环境 (不拉起管理器): KSTORE 根目录指向沙盒 (旧语义 store.enc 兼容),
// 测试进程自身不是被管理的 agent。
func newSandbox(t *testing.T) (dir, exe string) {
	t.Helper()
	dir = t.TempDir()
	exe, err := os.Executable()
	if err != nil {
		t.Fatalf("os.Executable: %v", err)
	}
	t.Setenv("KSTORE", filepath.Join(dir, "store.enc"))
	t.Setenv(managedEnv, "")
	return dir, exe
}

// newHarness 在沙盒里启动一个完整的管理器 (start + loop); before 在 start 之前执行, 用来预置协议文件。
func newHarness(t *testing.T, mode string, before func(data string)) *harness {
	t.Helper()
	fastTimings(t)
	dir, exe := newSandbox(t)
	setHelperMode(dir, mode)
	if before != nil {
		before(dir)
	}
	m, code, ok := start(Options{LaunchPath: exe})
	if !ok {
		t.Fatalf("管理器 start 失败 (退出码 %d)", code)
	}
	h := &harness{t: t, dir: dir, exe: exe, m: m, done: make(chan int, 1)}
	go func() { h.done <- m.loop() }()
	t.Cleanup(func() { _ = h.stop() })
	return h
}

// stop 结束管理器循环并确认子进程被收回, 返回管理器退出码; 幂等, 注册为 Cleanup。
func (h *harness) stop() int {
	h.stopOnce.Do(func() {
		h.m.halt()
		select {
		case h.code = <-h.done:
		case <-time.After(20 * time.Second):
			h.t.Error("管理器循环未在收尾时退出")
		}
		if pid := h.agentPID(); pid != 0 && pidAlive(pid) {
			terminatePid(pid, true)
			h.t.Errorf("收尾后子进程 %d 仍存活", pid)
		}
	})
	return h.code
}

func (h *harness) setMode(mode string) { setHelperMode(h.dir, mode) }

func (h *harness) agentPID() int {
	if pid, ok := readMap(h.m.f.pid)["agent_pid"].(float64); ok {
		return int(pid)
	}
	return 0
}

func (h *harness) lastResult() string {
	result, _ := readMap(h.m.f.last)["result"].(string)
	return result
}

// waitReady 等待一个不等于 exclude 的子进程就绪, 返回其 pid; 超时返回 0。
func (h *harness) waitReady(exclude int, timeout time.Duration) int {
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if pid := h.agentPID(); pid != 0 && pid != exclude && h.m.readyPID() == pid {
			return pid
		}
		time.Sleep(25 * time.Millisecond)
	}
	return 0
}

func (h *harness) waitLast(result string, timeout time.Duration) bool {
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if h.lastResult() == result {
			return true
		}
		time.Sleep(25 * time.Millisecond)
	}
	return false
}

func waitUntil(cond func() bool, timeout time.Duration) bool {
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		if cond() {
			return true
		}
		time.Sleep(25 * time.Millisecond)
	}
	return cond()
}

func fileBytes(t *testing.T, path string) []byte {
	t.Helper()
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("读取 %s: %v", path, err)
	}
	return raw
}

// assertExecutable 断言文件带属主执行位: 类 Unix 下 0600 的载荷 exec 直接 EACCES, 升级与回滚都会卡死在
// "无法拉起子进程" (Windows 无 x 位, 仅做编译对账)。
func assertExecutable(t *testing.T, path string) {
	t.Helper()
	if runtime.GOOS == "windows" {
		return
	}
	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	if info.Mode().Perm()&0o100 == 0 {
		t.Errorf("%s 应带属主执行位, 实际 %v", filepath.Base(path), info.Mode().Perm())
	}
}

// dummyExecutable 返回一个"启动即退、永不就绪"的另一个可执行文件, 充当升级上去的坏版本。
func dummyExecutable(t *testing.T) string {
	t.Helper()
	candidates := []string{"/bin/true", "/usr/bin/true"}
	if runtime.GOOS == "windows" {
		candidates = []string{filepath.Join(os.Getenv("SystemRoot"), "System32", "whoami.exe")}
	}
	for _, c := range candidates {
		if fileExists(c) {
			return c
		}
	}
	t.Skip("找不到可充当坏版本的系统可执行文件")
	return ""
}

// ---------------------------------------------------------------------------
// 纯函数: 数据目录 / 版本比较
// ---------------------------------------------------------------------------

func TestDataDir(t *testing.T) {
	dir := t.TempDir()
	launch := filepath.Join(dir, "app", "agent") // 只用到所在目录, 文件无需存在

	// 新语义: KSTORE 即运行时数据根目录
	t.Setenv("KSTORE", filepath.Join(dir, "from-env"))
	if got := DataDir(launch); got != filepath.Join(dir, "from-env") {
		t.Fatalf("真实环境变量 (根目录): got %q", got)
	}
	// 旧语义兼容: 以 store.enc 结尾的文件路径取所在目录
	t.Setenv("KSTORE", filepath.Join(dir, "from-env", "store.enc"))
	if got := DataDir(launch); got != filepath.Join(dir, "from-env") {
		t.Fatalf("真实环境变量 (旧 store.enc 路径): got %q", got)
	}

	_ = os.Unsetenv("KSTORE") // 真正"未设置" (LookupEnv 语义: 存在但为空 ≠ 未设置); 下方再次 Setenv 会登记还原
	_ = os.MkdirAll(filepath.Join(dir, "app"), 0o755)
	_ = os.WriteFile(filepath.Join(dir, "app", ".env"), []byte(
		"# 注释行\nexport KSTORE = \""+filepath.Join(dir, "from-dotenv", "store.enc")+"\"\nKSTORE_KEY=k\n"), 0o600)
	if got := DataDir(launch); got != filepath.Join(dir, "from-dotenv") {
		t.Fatalf("KSTORE 仅在启动文件同目录 .env (旧 store.enc 路径): got %q", got)
	}
	t.Setenv("KSTORE", filepath.Join(dir, "from-env"))
	if got := DataDir(launch); got != filepath.Join(dir, "from-env") {
		t.Fatalf("真实环境变量应优先于 .env: got %q", got)
	}

	home := filepath.Join(dir, "home")
	_ = os.MkdirAll(home, 0o755)
	t.Setenv("USERPROFILE", home)
	t.Setenv("HOME", home)
	// 真实环境变量存在但为空: .env 不填补 (LookupEnv 语义), 与 TaskStore 同取缺省目录
	t.Setenv("KSTORE", "")
	if got, want := DataDir(launch), filepath.Join(home, ".tmp"); got != want {
		t.Fatalf("KSTORE 存在但为空时应取缺省目录而非读 .env: got %q want %q", got, want)
	}
	_ = os.Remove(filepath.Join(dir, "app", ".env"))
	for _, off := range []string{"off", "0", "none", "false", "", " OFF "} {
		t.Setenv("KSTORE", off)
		if got, want := DataDir(launch), filepath.Join(home, ".tmp"); got != want {
			t.Fatalf("KSTORE=%q 应取缺省 $HOME/.tmp: got %q want %q", off, got, want)
		}
	}

	t.Setenv("KSTORE", filepath.Join("rel", "root"))
	wd, _ := os.Getwd()
	if got, want := DataDir(launch), filepath.Join(wd, "rel", "root"); got != want {
		t.Fatalf("相对 KSTORE 根目录应相对当前工作目录: got %q want %q", got, want)
	}
	t.Setenv("KSTORE", filepath.Join("rel", "store.enc"))
	if got, want := DataDir(launch), filepath.Join(wd, "rel"); got != want {
		t.Fatalf("相对 KSTORE (旧 store.enc 路径) 应相对当前工作目录: got %q want %q", got, want)
	}
}

func captureStderr(t *testing.T, fn func()) string {
	t.Helper()
	r, w, err := os.Pipe()
	if err != nil {
		t.Fatal(err)
	}
	old := os.Stderr
	os.Stderr = w
	defer func() { os.Stderr = old }()
	fn()
	_ = w.Close()
	raw, err := io.ReadAll(r)
	_ = r.Close()
	if err != nil {
		t.Fatal(err)
	}
	return string(raw)
}

func TestManagerLogLevel(t *testing.T) {
	// 取值: 显式 0~3 / 名称优先, 非法回退 3; 未显式设置时 DEBUG=true 接管 0, 否则缺省 3 (仅 ERROR)
	cases := []struct {
		raw   string
		debug bool
		want  logLevel
	}{
		{"", false, logLevelError},
		{"", true, logLevelDebug},
		{"0", false, logLevelDebug},
		{"1", false, logLevelInfo},
		{"2", false, logLevelWarn},
		{"3", false, logLevelError},
		{" 2 ", false, logLevelWarn},
		{"debug", false, logLevelDebug},
		{"INFO", false, logLevelInfo},
		{"warn", false, logLevelWarn},
		{"Error", false, logLevelError},
		{"abc", false, logLevelError},
		{"4", false, logLevelError},
		{"-1", false, logLevelError},
	}
	for _, c := range cases {
		if got := parseLogLevel(c.raw, c.debug); got != c.want {
			t.Errorf("parseLogLevel(%q, %v) = %v, want %v", c.raw, c.debug, got, c.want)
		}
	}
	// 阈值门控: level >= 阈值才输出
	if logEnabled(logLevelInfo, logLevelError) || !logEnabled(logLevelError, logLevelError) {
		t.Fatal("缺省阈值 3 应仅放行 ERROR")
	}
	if !logEnabled(logLevelInfo, logLevelInfo) || !logEnabled(logLevelWarn, logLevelInfo) {
		t.Fatal("INFO 阈值应放行 INFO 及以上")
	}
	if logEnabled(logLevelInfo, logLevelWarn) || !logEnabled(logLevelWarn, logLevelWarn) {
		t.Fatal("WARN 阈值应放行 WARN 及以上")
	}

	// 环境变量 / 启动文件同目录 .env 解析 (真实环境变量存在即为准, 含空值)
	dir := t.TempDir()
	app := filepath.Join(dir, "app")
	if err := os.MkdirAll(app, 0o755); err != nil {
		t.Fatal(err)
	}
	launch := filepath.Join(app, "agent")
	dotenv := filepath.Join(app, ".env")
	t.Setenv("LOG_LEVEL", "")
	t.Setenv("DEBUG", "")
	_ = os.Unsetenv("LOG_LEVEL")
	_ = os.Unsetenv("DEBUG")
	if err := os.WriteFile(dotenv, []byte("LOG_LEVEL=1\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	if got := resolveLogLevel(launch); got != logLevelInfo {
		t.Fatalf(".env 的 LOG_LEVEL=1: got %v", got)
	}
	t.Setenv("LOG_LEVEL", "2")
	if got := resolveLogLevel(launch); got != logLevelWarn {
		t.Fatalf("真实环境变量应优先于 .env: got %v", got)
	}
	t.Setenv("LOG_LEVEL", "") // 存在但为空: .env 的 LOG_LEVEL 不填补
	if got := resolveLogLevel(launch); got != logLevelError {
		t.Fatalf("空 LOG_LEVEL 不应回落 .env: got %v", got)
	}
	_ = os.Unsetenv("LOG_LEVEL")
	if err := os.WriteFile(dotenv, []byte("DEBUG=true\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	if got := resolveLogLevel(launch); got != logLevelDebug {
		t.Fatalf(".env 的 DEBUG=true 应接管为 0: got %v", got)
	}
	t.Setenv("LOG_LEVEL", "2")
	if got := resolveLogLevel(launch); got != logLevelWarn {
		t.Fatalf("显式 LOG_LEVEL 应优先于 DEBUG: got %v", got)
	}

	// 分级输出: 缺省阈值 3 下 INFO/WARN 静默, 仅 ERROR 输出; 前缀与格式不变 (不追加 [级别] 标签)
	oldLevel := currentLogLevel
	t.Cleanup(func() { currentLogLevel = oldLevel })
	currentLogLevel = logLevelError
	if out := captureStderr(t, func() {
		logInfo("管理模式启动")
		logWarn("数据目录回退")
		logError("无法拉起子进程")
	}); out != "[kisama-manager] 无法拉起子进程\n" {
		t.Fatalf("缺省阈值应仅输出 ERROR 且格式不变: %q", out)
	}
	currentLogLevel = logLevelInfo
	if out := captureStderr(t, func() {
		logInfo("管理模式启动")
		logWarn("数据目录回退")
		logError("无法拉起子进程")
	}); out != "[kisama-manager] 管理模式启动\n[kisama-manager] 数据目录回退\n[kisama-manager] 无法拉起子进程\n" {
		t.Fatalf("INFO 阈值输出不符: %q", out)
	}
	currentLogLevel = logLevelWarn
	if out := captureStderr(t, func() {
		logInfo("管理模式启动")
		logWarn("数据目录回退")
		logError("无法拉起子进程")
	}); out != "[kisama-manager] 数据目录回退\n[kisama-manager] 无法拉起子进程\n" {
		t.Fatalf("WARN 阈值输出不符: %q", out)
	}
}

func TestCompareVersions(t *testing.T) {
	cases := []struct {
		a, b string
		want int
	}{
		{"0.7.3", "0.7.3", 0},
		{"0.7.3-go", "0.7.3", 0}, // 端后缀不参与
		{"0.7.10", "0.7.9", 1},
		{"0.7.9", "0.7.10", -1},
		{"0.8", "0.7.9", 1},
		{"1.0", "0.9.9", 1},
		{"0.7", "0.7.1", -1},
		{"1.0.0.1", "1.0.0", 1},
		{"07", "7", 0}, // 纯数字段按整数比较
		{"1.0.a", "1.0.b", -1},
		{"1.0.1", "1.0.x", -1},
		{"0.7.3-beta", "0.7.3", 0},
	}
	for _, c := range cases {
		if got := compareVersions(c.a, c.b); got != c.want {
			t.Errorf("compareVersions(%q, %q) = %d, want %d", c.a, c.b, got, c.want)
		}
		if got := compareVersions(c.b, c.a); got != -c.want {
			t.Errorf("compareVersions(%q, %q) = %d, want %d (应反对称)", c.b, c.a, got, -c.want)
		}
	}
}

// ---------------------------------------------------------------------------
// agent 一侧: 就绪报到 / 状态 / 升级暂存
// ---------------------------------------------------------------------------

func TestNotifyReadyAndStatus(t *testing.T) {
	t.Setenv(managedEnv, "")
	body := Status("1.2.3-go")
	if body["mode"] != "alone" || body["pending"] != nil || body["data_dir"] != nil || body["staging"] != nil {
		t.Fatalf("alone 模式不应暴露协议目录: %v", body)
	}
	if _, ok := body["message"].(string); !ok {
		t.Fatalf("alone 模式应附带说明: %v", body)
	}
	dir := t.TempDir()
	t.Setenv(managedEnv, dir)
	NotifyReady("1.2.3-go")
	info := readMap(filepath.Join(dir, "kisama-agent-go.ready"))
	if info["version"] != "1.2.3-go" || int(info["pid"].(float64)) != os.Getpid() {
		t.Fatalf(".ready 内容不符: %v", info)
	}
	body = Status("1.2.3-go")
	f := protocolAt(dir)
	if body["mode"] != "managed" || body["data_dir"] != dir || body["staging"] != f.newF {
		t.Fatalf("managed 模式应回报数据目录与暂存路径: %v", body)
	}
	_ = writeJSON(f.switchMark, map[string]any{"from": "a", "to": "b", "at": 1})
	if pending, ok := Status("x")["pending"].(map[string]any); !ok || pending["to"] != "b" {
		t.Fatalf("进行中的切换应原样回显: %v", Status("x")["pending"])
	}
}

func sum(raw []byte) string {
	d := sha256.Sum256(raw)
	return hex.EncodeToString(d[:])
}

func TestStageValidation(t *testing.T) {
	t.Setenv(managedEnv, "")
	if _, err := Stage(UpgradeRequest{Version: "9.0.0", Sha256: sum(nil), URL: "http://127.0.0.1/x"}, "1.0.0"); errStatus(err) != 409 {
		t.Fatalf("非管理器模式应 409 unsupported_mode, got %v", err)
	}

	dir := t.TempDir()
	t.Setenv(managedEnv, dir)
	f := protocolAt(dir)
	payload := []byte("new agent bytes")
	staged := filepath.Join(dir, "staged.bin")
	_ = os.WriteFile(staged, payload, 0o600)
	outside := filepath.Join(t.TempDir(), "outside.bin")
	_ = os.WriteFile(outside, payload, 0o600)
	goodHash := sum(payload)

	cases := []struct {
		name string
		req  UpgradeRequest
		want int
		code string
	}{
		{"非法版本号", UpgradeRequest{Version: "../x", Sha256: goodHash, Path: staged}, 422, "invalid_version"},
		{"版本号超长", UpgradeRequest{Version: strings.Repeat("a", 33), Sha256: goodHash, Path: staged}, 422, "invalid_version"},
		{"sha256 格式非法", UpgradeRequest{Version: "9.0.0", Sha256: "zz", Path: staged}, 422, "invalid_sha256"},
		{"path 与 url 都没给", UpgradeRequest{Version: "9.0.0", Sha256: goodHash}, 422, "invalid_request"},
		{"path 与 url 同时给", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: staged, URL: "http://127.0.0.1/x"}, 422, "invalid_request"},
		{"降级未授权", UpgradeRequest{Version: "0.0.1", Sha256: goodHash, Path: staged}, 422, "downgrade_not_allowed"},
		{"path 是相对路径", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: "staged.bin"}, 422, "invalid_path"},
		{"path 不在数据目录内", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: outside}, 422, "invalid_path"},
		{"path 是目录", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: dir}, 422, "invalid_path"},
		{"path 不存在", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: filepath.Join(dir, "missing")}, 422, "invalid_path"},
		{"url 协议非法", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, URL: "file:///etc/passwd"}, 422, "invalid_url"},
		{"url 没有主机", UpgradeRequest{Version: "9.0.0", Sha256: goodHash, URL: "http:///x"}, 422, "invalid_url"},
		{"sha256 不符", UpgradeRequest{Version: "9.0.0", Sha256: sum([]byte("other")), Path: staged}, 422, "sha256_mismatch"},
	}
	for _, c := range cases {
		_, err := Stage(c.req, "1.0.0")
		var gotStatus int
		var gotCode string
		if e, ok := err.(*Error); ok {
			gotStatus, gotCode = e.Status, e.Code
		}
		if gotStatus != c.want || gotCode != c.code {
			t.Errorf("%s: got (%d, %q) want (%d, %q)", c.name, gotStatus, gotCode, c.want, c.code)
		}
		if fileExists(f.switchMark) || fileExists(f.newF) {
			t.Fatalf("%s: 被拒的请求不应留下切换标记或暂存文件", c.name)
		}
	}

	// 目标等于当前版本: 空操作
	out, err := Stage(UpgradeRequest{Version: "1.0.0-go", Sha256: goodHash, Path: staged}, "1.0.0")
	if err != nil || out["result"] != "already_current" || fileExists(f.switchMark) {
		t.Fatalf("already_current: out=%v err=%v", out, err)
	}

	// path 模式成功: .new = 原始字节, .switch 带 from/to
	out, err = Stage(UpgradeRequest{Version: "9.0.0", Sha256: goodHash, Path: staged}, "1.0.0")
	if err != nil || out["result"] != "switching" || out["from"] != "1.0.0" || out["to"] != "9.0.0" {
		t.Fatalf("path 模式: out=%v err=%v", out, err)
	}
	if raw := fileBytes(t, f.newF); string(raw) != string(payload) {
		t.Fatalf(".new 内容不符: %q", raw)
	}
	assertExecutable(t, f.newF)
	if info := readMap(f.switchMark); info["from"] != "1.0.0" || info["to"] != "9.0.0" || info["at"] == nil {
		t.Fatalf(".switch 内容不符: %v", info)
	}

	// 降级 + allow_downgrade: 放行
	out, err = Stage(UpgradeRequest{Version: "0.0.5", Sha256: goodHash, Path: staged, AllowDowngrade: true}, "1.0.0")
	if err != nil || out["result"] != "switching" {
		t.Fatalf("allow_downgrade: out=%v err=%v", out, err)
	}

	// sha256 允许大写与前后空白
	if _, err = Stage(UpgradeRequest{Version: "9.0.1", Sha256: "  " + strings.ToUpper(goodHash) + " ", Path: staged}, "1.0.0"); err != nil {
		t.Fatalf("sha256 应忽略大小写与空白: %v", err)
	}
}

func errStatus(err error) int {
	if e, ok := err.(*Error); ok {
		return e.Status
	}
	return 0
}

func TestStageURLMode(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(managedEnv, dir)
	payload := []byte("downloaded agent bytes")
	hops := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/ok":
			_, _ = w.Write(payload)
		case "/redirect":
			http.Redirect(w, r, "/redirect-target", http.StatusFound)
		case "/redirect-target":
			_, _ = w.Write(payload)
		case "/loop":
			hops++
			http.Redirect(w, r, "/loop", http.StatusFound)
		case "/missing":
			http.NotFound(w, r)
		case "/to-file":
			http.Redirect(w, r, "file:///etc/passwd", http.StatusFound)
		case "/huge":
			w.Header().Set("Content-Length", fmt.Sprint(MaxPayload+1))
			_, _ = w.Write(payload)
		}
	}))
	defer srv.Close()
	hash := sum(payload)

	cases := []struct {
		name string
		url  string
		want int
		code string
	}{
		{"直连 200", srv.URL + "/ok", 0, ""},
		{"跟随 302", srv.URL + "/redirect", 0, ""},
		{"跳转成环 (>5 次)", srv.URL + "/loop", 502, "download_failed"},
		{"HTTP 404", srv.URL + "/missing", 502, "download_failed"},
		{"跳转到非 http/https", srv.URL + "/to-file", 502, "download_failed"},
		{"声明长度超上限", srv.URL + "/huge", 413, "too_large"},
		{"连接不上", "http://127.0.0.1:1/x", 502, "download_failed"},
	}
	for i, c := range cases {
		_ = os.Remove(protocolAt(dir).switchMark)
		_ = os.Remove(protocolAt(dir).newF)
		req := UpgradeRequest{Version: fmt.Sprintf("9.0.%d", i), Sha256: hash, URL: c.url}
		out, err := Stage(req, "1.0.0")
		var gotStatus int
		var gotCode string
		if e, ok := err.(*Error); ok {
			gotStatus, gotCode = e.Status, e.Code
		}
		if gotStatus != c.want || gotCode != c.code {
			t.Errorf("%s: got (%d, %q) want (%d, %q) out=%v", c.name, gotStatus, gotCode, c.want, c.code, out)
		}
		if c.want == 0 {
			if out["result"] != "switching" {
				t.Errorf("%s: 应返回 switching: %v", c.name, out)
			}
			if string(fileBytes(t, protocolAt(dir).newF)) != string(payload) {
				t.Errorf("%s: .new 应等于下载字节", c.name)
			}
		} else if fileExists(protocolAt(dir).switchMark) {
			t.Errorf("%s: 下载失败不应留下切换标记", c.name)
		}
	}
}

// ---------------------------------------------------------------------------
// 管理器状态机 (子进程 = 本测试二进制, 见文件头)
// ---------------------------------------------------------------------------

// Windows 上目标文件正被读方打开时 rename 覆盖报拒绝访问 (panel 轮询状态时 agent 就在读这些协议文件):
// 原子写必须等读方松手后自行完成, 不能丢写; 非瞬时错误则不得空转重试。
func TestRenameReplacingWaitsForReader(t *testing.T) {
	dir := t.TempDir()
	dst, src := filepath.Join(dir, "kisama-agent-go.last"), filepath.Join(dir, "kisama-agent-go.last.tmp")
	_ = os.WriteFile(dst, []byte("old"), 0o600)
	_ = os.WriteFile(src, []byte("new"), 0o600)
	go func() { // 持句柄 600ms 的读方, 模拟状态查询读到一半
		if f, err := os.Open(dst); err == nil {
			time.Sleep(600 * time.Millisecond)
			_ = f.Close()
		}
	}()
	time.Sleep(150 * time.Millisecond)
	if err := renameReplacing(src, dst); err != nil {
		t.Fatalf("读方松手后 rename 应自行完成: %v", err)
	}
	if got := string(fileBytes(t, dst)); got != "new" {
		t.Fatalf("目标内容应为新版本: %q", got)
	}
	started := time.Now()
	if err := renameReplacing(filepath.Join(dir, "missing"), dst); err == nil || time.Since(started) > 500*time.Millisecond {
		t.Fatalf("非瞬时错误应立即返回: err=%v 耗时=%v", err, time.Since(started))
	}
	// 读方始终不松手: 重试约 1s 后如实报错并清理临时文件 (类 Unix 上 rename 不受读句柄影响, 不报错属正常)
	f := protocolAt(dir)
	_ = os.WriteFile(f.last, []byte("x"), 0o600)
	holder, err := os.Open(f.last)
	if err != nil {
		t.Fatal(err)
	}
	started = time.Now()
	err = writeJSON(f.last, map[string]any{"a": 1})
	holder.Close()
	if err != nil {
		if elapsed := time.Since(started); elapsed < 900*time.Millisecond {
			t.Fatalf("重试窗口用尽前不应放弃: %v (耗时 %v)", err, elapsed)
		}
		if tmp := fmt.Sprintf("%s.%d.tmp", f.last, os.Getpid()); fileExists(tmp) {
			t.Errorf("写失败后应清理临时文件: %s", tmp)
		}
	}
}

// 看护循环不能被单次异常打断: 否则子进程失去看护。把管理器弄成"每轮必 panic" (启动命令为空),
// 验证: 切换窗口内的异常 → 回滚并如实记录; 循环继续运转、进程不退出; halt 后正常收尾。
func TestSupervisorLoopSurvivesPanic(t *testing.T) {
	dir, exe := newSandbox(t)
	fastTimings(t)
	original, err := os.ReadFile(exe)
	if err != nil {
		t.Fatal(err)
	}
	f := protocolAt(dir)
	_ = os.WriteFile(f.newF, append(append([]byte{}, original...), "guard"...), 0o600)
	_ = writeJSON(f.switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	setHelperMode(dir, "good")
	m, code, ok := start(Options{LaunchPath: exe})
	if !ok {
		t.Fatalf("管理器 start 失败 (退出码 %d)", code)
	}
	m.args = nil // runChild 对空命令 panic
	done := make(chan int, 1)
	go func() { done <- m.loop() }()
	t.Cleanup(m.halt) // 断言失败时的兜底; 正常路径由下方自行等待 done
	if !waitUntil(func() bool { return strings.Contains(fmt.Sprint(readMap(f.last)["reason"]), "管理器异常") }, 30*time.Second) {
		t.Fatalf("切换窗口内的异常应回滚并如实记录: last=%v", readMap(f.last))
	}
	if result := readMap(f.last)["result"]; result != "rolled_back" {
		t.Errorf("异常兜底应记 rolled_back: %v", readMap(f.last))
	}
	if !waitUntil(func() bool {
		raw, _ := os.ReadFile(f.payload)
		return sum(raw) == sum(original)
	}, 10*time.Second) {
		t.Error("异常兜底回滚后载荷应还原为经过验证的版本")
	}
	// 标记清除在 rollback 里排在 note (写 .last) 与载荷还原之后: 上面的 .last 断言一命中就查,
	// 会落在两步之间而误报 (GitHub Linux runner 四跑三败)。与载荷还原同样等它落定
	if !waitUntil(func() bool { return !fileExists(f.switchMark) }, 10*time.Second) {
		t.Error("回滚后应清除切换标记")
	}
	time.Sleep(1500 * time.Millisecond) // 每轮都 panic: 循环仍在退避重试, 而不是带着 panic 退出
	select {
	case c := <-done:
		t.Fatalf("看护循环不应因单次异常结束 (退出码 %d)", c)
	default:
	}
	m.halt()
	select {
	case c := <-done:
		if c != 0 {
			t.Fatalf("halt 后应正常返回 0, got %d", c)
		}
	case <-time.After(20 * time.Second):
		t.Fatal("管理器循环未在 halt 后退出")
	}
}

func TestSupervisorColdStartAndStop(t *testing.T) {
	h := newHarness(t, "good", nil)
	pid := h.waitReady(0, coldStart)
	if pid == 0 {
		t.Fatal("子进程未在预期时间内就绪")
	}
	if info := readMap(h.m.f.ready); info["version"] != "helper" || int(info["pid"].(float64)) != pid {
		t.Fatalf(".ready 内容不符: %v", info)
	}
	st := readMap(h.m.f.pid)
	if int(st["manager_pid"].(float64)) != os.Getpid() || st["manager_start"] == "" || int(st["agent_pid"].(float64)) != pid {
		t.Fatalf(".pid 内容不符: %v", st)
	}
	// 载荷是启动文件的副本; 子进程拿到 KISAMA_HOME = 启动文件所在目录, KISAMA_MANAGED = 数据目录
	if got, want := fileBytes(t, h.m.f.payload), fileBytes(t, h.exe); sum(got) != sum(want) {
		t.Fatal("载荷应等于启动文件")
	}
	if got := readText(filepath.Join(h.dir, helperHomeFile)); got != filepath.Dir(h.exe) {
		t.Fatalf("子进程的 KISAMA_HOME = %q, want %q", got, filepath.Dir(h.exe))
	}
	time.Sleep(300 * time.Millisecond)
	if !pidAlive(pid) {
		t.Fatal("子进程不应在稳定运行期间被终止")
	}
	if code := h.stop(); code != 0 {
		t.Fatalf("管理器正常停止应返回 0, got %d", code)
	}
	if pidAlive(pid) {
		t.Fatalf("停止后子进程 %d 仍存活", pid)
	}
	if _, err := os.Stat(h.m.f.pid); !os.IsNotExist(err) {
		t.Error("停止后应清除 pid 文件")
	}
}

func TestSupervisorRestartRequest(t *testing.T) {
	h := newHarness(t, "exit80", nil)
	pid1 := h.waitReady(0, coldStart)
	pid2 := h.waitReady(pid1, 20*time.Second)
	if pid1 == 0 || pid2 == 0 || pid1 == pid2 {
		t.Fatalf("退出码 80 后应立即拉起新子进程: %d → %d", pid1, pid2)
	}
	time.Sleep(500 * time.Millisecond)
	if h.agentPID() != pid2 || !pidAlive(pid2) {
		t.Fatalf("重启后的子进程应稳定常驻: pid 文件=%d alive=%v", h.agentPID(), pidAlive(pid2))
	}
}

func TestSupervisorCrashBackoff(t *testing.T) {
	h := newHarness(t, "crash", nil)
	seen := map[int]bool{}
	deadline := time.Now().Add(30 * time.Second)
	for time.Now().Before(deadline) && len(seen) < 3 {
		if pid := h.agentPID(); pid != 0 {
			seen[pid] = true
		}
		time.Sleep(20 * time.Millisecond)
	}
	if len(seen) < 3 {
		t.Fatalf("崩溃后应按退避持续拉起, 30s 内只见到 %d 个子进程: %v", len(seen), seen)
	}
	if _, err := os.Stat(h.m.f.ready); !os.IsNotExist(err) {
		t.Error("未就绪的子进程不应留下 .ready")
	}
	h.setMode("good")
	if h.waitReady(0, coldStart) == 0 {
		t.Fatal("载荷恢复可用后应重新就绪")
	}
}

func TestSupervisorNotReadyTimeout(t *testing.T) {
	h := newHarness(t, "hang", nil)
	if !waitUntil(func() bool { return h.agentPID() != 0 }, 15*time.Second) {
		t.Fatal("子进程未被拉起")
	}
	pid := h.agentPID()
	started := time.Now()
	if !waitUntil(func() bool { return !pidAlive(pid) }, readyTimeout+stopGrace+10*time.Second) {
		t.Fatalf("未就绪的子进程 %d 应在 readyTimeout 到点后被终止", pid)
	}
	if elapsed := time.Since(started); elapsed < readyTimeout-300*time.Millisecond {
		t.Fatalf("不应早于 readyTimeout 终止子进程: %v", elapsed)
	}
	if !waitUntil(func() bool { p := h.agentPID(); return p != 0 && p != pid }, 15*time.Second) {
		t.Fatal("未就绪超时后应重新拉起子进程")
	}
	if _, err := os.Stat(h.m.f.ready); !os.IsNotExist(err) {
		t.Error("全程无子进程就绪, 不应存在 .ready")
	}
}

func TestSupervisorSwitchSuccess(t *testing.T) {
	h := newHarness(t, "good", nil)
	pid1 := h.waitReady(0, coldStart)
	if pid1 == 0 {
		t.Fatal("子进程未就绪")
	}
	original := fileBytes(t, h.exe)
	// agent 侧动作: 新版本 → .new (可运行, 末尾带标记字节), 写 .switch, 然后以 81 交棒
	upgraded := append(append([]byte{}, original...), "kisama-e2e-v2"...)
	if err := os.WriteFile(h.m.f.newF, upgraded, 0o600); err != nil {
		t.Fatal(err)
	}
	_ = writeJSON(h.m.f.switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	h.setMode("exit81")
	pid2 := h.waitReady(pid1, 20*time.Second)
	if pid2 == 0 || pid2 == pid1 {
		t.Fatalf("交棒后应拉起新载荷: %d → %d", pid1, pid2)
	}
	if !h.waitLast("ok", 20*time.Second) {
		t.Fatalf("新版本就绪并稳定后应记 ok: last=%v", readMap(h.m.f.last))
	}
	if info := readMap(h.m.f.last); info["from"] != "1.0.0" || info["to"] != "2.0.0" {
		t.Errorf(".last 应带 from/to: %v", info)
	}
	if fileExists(h.m.f.switchMark) || fileExists(h.m.f.newF) {
		t.Error("切换成功后应清除切换标记并消费暂存文件")
	}
	if sum(fileBytes(t, h.m.f.payload)) != sum(upgraded) {
		t.Error("载荷应为新版本")
	}
	if sum(fileBytes(t, h.m.f.bak)) != sum(original) {
		t.Error(".bak 应为上一版")
	}
	assertExecutable(t, h.m.f.payload)
	assertExecutable(t, h.m.f.bak)
	if !pidAlive(pid2) || h.agentPID() != pid2 {
		t.Error("切换后新版本应继续在役")
	}
}

func TestSupervisorRollback(t *testing.T) {
	h := newHarness(t, "good", nil)
	pid1 := h.waitReady(0, coldStart)
	if pid1 == 0 {
		t.Fatal("子进程未就绪")
	}
	original := fileBytes(t, h.exe)
	if err := copyFile(dummyExecutable(t), h.m.f.newF); err != nil {
		t.Fatal(err)
	}
	_ = writeJSON(h.m.f.switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	h.setMode("exit81")
	if !h.waitLast("rolled_back", 30*time.Second) {
		t.Fatalf("坏版本启动即退应回滚: last=%v", readMap(h.m.f.last))
	}
	info := readMap(h.m.f.last)
	if reason, _ := info["reason"].(string); !strings.Contains(reason, "退出") {
		t.Errorf("回滚原因应如实记录新版本退出: %v", info)
	}
	// .last 在载荷还原之前落盘 (五端同序): 等还原完成再对账
	if !waitUntil(func() bool {
		raw, _ := os.ReadFile(h.m.f.payload)
		return sum(raw) == sum(original)
	}, 10*time.Second) {
		t.Error("回滚后载荷应还原为上一版")
	}
	assertExecutable(t, h.m.f.payload)
	if fileExists(h.m.f.bak) || fileExists(h.m.f.switchMark) {
		t.Error("回滚后 .bak 已还原为载荷、切换标记应清除")
	}
	if h.waitReady(pid1, 20*time.Second) == 0 {
		t.Fatal("回滚后原版本应重新就绪")
	}
}

func TestSupervisorPendingSwitchOnColdStart(t *testing.T) {
	h := newHarness(t, "good", func(data string) {
		exe, err := os.Executable()
		if err != nil {
			t.Fatal(err)
		}
		original, err := os.ReadFile(exe)
		if err != nil {
			t.Fatal(err)
		}
		_ = os.WriteFile(protocolAt(data).newF, append(append([]byte{}, original...), "cold"...), 0o600)
		_ = writeJSON(protocolAt(data).switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	})
	_ = h.waitReady(0, coldStart)
	// 冷启动发现 .switch 仍在 (上一任管理器在切换窗口内被杀): 先落位再门控
	if !h.waitLast("ok", 20*time.Second) {
		t.Fatalf("待处理的切换应在冷启动时完成并记 ok: last=%v", readMap(h.m.f.last))
	}
	if !strings.HasSuffix(string(fileBytes(t, h.m.f.payload)), "cold") {
		t.Error("载荷应为 .new 的内容")
	}
}

func TestSupervisorInstallFailureRecorded(t *testing.T) {
	// 切换标记在、暂存文件缺失: 不得带着标记启动旧载荷后误记 ok
	h := newHarness(t, "good", func(data string) {
		_ = writeJSON(protocolAt(data).switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	})
	if !h.waitLast("failed", 20*time.Second) {
		t.Fatalf("暂存文件缺失应记 failed: last=%v", readMap(h.m.f.last))
	}
	if info := readMap(h.m.f.last); !strings.Contains(fmt.Sprint(info["reason"]), ".new") {
		t.Errorf("失败原因应指出暂存文件缺失: %v", info)
	}
	if fileExists(h.m.f.switchMark) {
		t.Error("安装失败后应清除切换标记")
	}
	if h.waitReady(0, coldStart) == 0 {
		t.Fatal("安装失败后应按普通启动拉起原载荷")
	}
	if h.lastResult() != "failed" {
		t.Errorf("未经门控的普通启动不得改写为 ok: last=%v", readMap(h.m.f.last))
	}
}

func TestSupervisorCleansStaleChild(t *testing.T) {
	dir, exe := newSandbox(t)
	fastTimings(t)
	setHelperMode(dir, "good")
	child, err := spawnChild([]string{exe}, append(os.Environ(), managedEnv+"="+dir))
	if err != nil {
		t.Fatalf("spawnChild: %v", err)
	}
	defer child.close()
	f := protocolAt(dir)
	// 上一任管理器 (已不在) 登记的子进程
	_ = writeJSON(f.pid, pidState{ManagerPID: 1 << 30, AgentPID: child.pid, AgentStart: child.start})
	if !waitUntil(func() bool {
		_, exited := child.exited()
		return !exited && readMap(f.ready)["pid"] == float64(child.pid)
	}, 15*time.Second) {
		t.Fatal("预备的遗留子进程未就绪")
	}
	m, code, ok := start(Options{LaunchPath: exe})
	if !ok {
		t.Fatalf("管理器 start 失败 (退出码 %d)", code)
	}
	if !waitUntil(func() bool { _, exited := child.exited(); return exited }, 20*time.Second) {
		terminatePid(child.pid, true)
		t.Fatalf("遗留子进程 %d 应被新管理器清理", child.pid)
	}
	if _, err := os.Stat(f.pid); err != nil || readMap(f.pid)["manager_pid"] != float64(os.Getpid()) {
		t.Errorf("新管理器应以自己的身份重新登记 pid 文件: %v", readMap(f.pid))
	}
	_ = m
}

func TestSupervisorSingleInstance(t *testing.T) {
	dir, exe := newSandbox(t)
	// pid 文件登记着另一个活着的进程 (这里借父进程), 且创建标识一致 → 视为已有管理器, 必须退出。
	// 不能用测试进程自己的 pid: start() 对自身 pid 直接放行
	if procStart(os.Getppid()) == "" {
		t.Skip("本平台取不到进程创建标识")
	}
	_ = writeJSON(protocolAt(dir).pid, pidState{ManagerPID: os.Getppid(), ManagerStart: procStart(os.Getppid())})
	if _, code, ok := start(Options{LaunchPath: exe}); ok || code != 2 {
		t.Fatalf("已有管理器在运行时应拒绝启动并返回 2: ok=%v code=%d", ok, code)
	}
	// 登记的 pid 活着但创建标识对不上 (pid 已被别的进程复用) → 不视为在运行, 正常启动
	_ = writeJSON(protocolAt(dir).pid, pidState{ManagerPID: os.Getppid(), ManagerStart: "stale-identity"})
	setHelperMode(dir, "good")
	m, code, ok := start(Options{LaunchPath: exe})
	if !ok {
		t.Fatalf("创建标识不符时不应被误判为已在运行: 退出码 %d", code)
	}
	done := make(chan int, 1)
	go func() { done <- m.loop() }()
	deadline := time.Now().Add(20 * time.Second)
	for m.readyPID() == 0 && time.Now().Before(deadline) {
		time.Sleep(25 * time.Millisecond)
	}
	m.halt()
	select {
	case <-done:
	case <-time.After(20 * time.Second):
		t.Fatal("管理器循环未在 halt 后退出")
	}
	if m.readyPID() == 0 {
		t.Error("子进程应已就绪")
	}
}
