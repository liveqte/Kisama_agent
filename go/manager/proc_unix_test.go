//go:build !windows

package manager

import (
	"os"
	"strings"
	"syscall"
	"testing"
	"time"
)

// 2026-12 远程实测的缺陷回归: spawnChild 曾在 cmd.Process.Release() 之后才取 pid, 而 Release 会把
// os.Process.Pid 置为 -1 (标准库文档化行为)。后果是类 Unix 上每个子进程的 pid 都是 -1:
//   - 就绪判定 (ready.pid == child.pid) 永不成立 → 每次拉起都被判"未就绪"后终止;
//   - 更糟: kill(-1, sig) 的语义是"发给本进程有权限发送的全部进程" → 向整机发 SIGTERM/SIGKILL。
//
// Windows 上走 proc_windows.go (按句柄), 所以这个缺陷只在类 Unix 上暴露, 单测必须在类 Unix 上跑才有意义。
func TestSpawnChildPidIsReal(t *testing.T) {
	child, err := spawnChild([]string{"sh", "-c", "sleep 30"}, os.Environ())
	if err != nil {
		t.Skipf("无法拉起 sh: %v", err)
	}
	defer child.close()
	if child.pid <= 1 {
		t.Fatalf("spawnChild 返回的 pid 必须是真实 pid (> 1), 实际 %d: 是不是在 Release 之后才取的?", child.pid)
	}
	if !pidAlive(child.pid) {
		t.Fatalf("pid %d 应当存活", child.pid)
	}
	if cmdline(child.pid) == "" && child.start == "" {
		t.Errorf("进程身份信息 (cmdline / start) 至少应有一项可取, 否则 sameProcess 无从判断")
	}
	child.kill()
	if !waitUntil(func() bool { _, exited := child.exited(); return exited }, 5*time.Second) {
		t.Fatalf("子进程 %d 应在 kill 后退出", child.pid)
	}
}

// signalPid 是本包发信号的唯一出口: pid <= 1 一律拒绝, 绝不能落到 syscall.Kill 上。
func TestSignalPidRefusesNonPositiveAndInit(t *testing.T) {
	for _, pid := range []int{-1, 0, 1, -12345} {
		if err := signalPid(pid, syscall.SIGKILL); err == nil {
			t.Errorf("signalPid(%d) 应被拒绝 (kill(≤1, sig) 等于向全体进程 / 向 init 发信号)", pid)
		}
	}
	// 自身 pid 是合法目标, 发一个无害信号 (0) 验证放行路径仍然可达
	if err := signalPid(os.Getpid(), 0); err != nil {
		t.Errorf("signalPid(自身, 0) 不应被拒绝: %v", err)
	}
	// terminatePid 对非法 pid 同样静默拒绝, 不 panic 不外抛
	terminatePid(-1, true)
	terminatePid(0, false)
	terminatePid(1, true)
}

// 遗留子进程清理只用 pid 文件里的值; pid 非法时必须什么都不做 (而不是向整机发信号)。
func TestStartIgnoresGarbagePidFile(t *testing.T) {
	fastTimings(t)
	dir, exe := newSandbox(t)
	f := protocolAt(dir)
	setHelperMode(dir, "good")
	for _, garbage := range []pidState{
		{ManagerPID: 0, AgentPID: -1, AgentStart: "x"},
		{ManagerPID: 0, AgentPID: 0, AgentStart: "x"},
		{ManagerPID: -5, AgentPID: -5, AgentStart: ""},
	} {
		_ = writeJSON(f.pid, garbage)
		m, code, ok := start(Options{LaunchPath: exe})
		if !ok {
			t.Fatalf("pid 文件含非法 pid (%+v) 不应阻止启动: code=%d", garbage, code)
		}
		h := &harness{t: t, dir: dir, exe: exe, m: m, done: make(chan int, 1)}
		go func() { h.done <- m.loop() }()
		if h.waitReady(0, coldStart) == 0 {
			_ = h.stop()
			t.Fatalf("pid 文件含非法 pid (%+v) 时子进程仍应正常就绪", garbage)
		}
		if code := h.stop(); code != 0 {
			t.Fatalf("管理器退出码应为 0, 实际 %d", code)
		}
	}
	if strings.Contains(readText(f.pid), "-") {
		t.Errorf("pid 文件不应留下负数 pid: %s", readText(f.pid))
	}
}
