//go:build windows

package manager

import (
	"os"
	"os/exec"
	"strconv"
	"strings"
	"syscall"
)

// childProc 是管理器直接拉起的子进程。Windows 持有子进程句柄 (SYNCHRONIZE | QUERY | TERMINATE),
// 退出与否用 WaitForSingleObject(0) 判定; 进程一旦结束句柄即失效, 没有孤儿僵尸需要回收。
type childProc struct {
	pid    int
	start  string
	handle syscall.Handle
}

func openProcess(pid int, access uint32) (syscall.Handle, error) {
	return syscall.OpenProcess(access, false, uint32(pid))
}

func spawnChild(args, env []string) (*childProc, error) {
	cmd := exec.Command(args[0], args[1:]...)
	cmd.Env = env
	cmd.Stdin, cmd.Stdout, cmd.Stderr = os.Stdin, os.Stdout, os.Stderr // stdio 全继承: 日志照旧, KMODE=1 的 stdin 照旧
	if err := cmd.Start(); err != nil {
		return nil, err
	}
	handle, err := openProcess(cmd.Process.Pid, syscall.SYNCHRONIZE|syscall.PROCESS_QUERY_INFORMATION|syscall.PROCESS_TERMINATE)
	if err != nil {
		_ = cmd.Process.Kill() // 拿不到句柄就无法看护, 不能留下一个无人管的子进程
		return nil, err
	}
	_ = cmd.Process.Release()
	return &childProc{pid: cmd.Process.Pid, start: procStart(cmd.Process.Pid), handle: handle}, nil
}

func (c *childProc) exited() (int, bool) {
	event, err := syscall.WaitForSingleObject(c.handle, 0)
	if err != nil || event != syscall.WAIT_OBJECT_0 {
		return 0, false
	}
	var code uint32
	if err := syscall.GetExitCodeProcess(c.handle, &code); err != nil {
		return 0, true
	}
	return int(code), true
}

func (c *childProc) terminate() { _ = syscall.TerminateProcess(c.handle, 1) }
func (c *childProc) kill()      { _ = syscall.TerminateProcess(c.handle, 1) }

func (c *childProc) close() {
	if c.handle != 0 {
		_ = syscall.CloseHandle(c.handle)
		c.handle = 0
	}
}

func pidAlive(pid int) bool {
	if pid <= 0 {
		return false
	}
	handle, err := openProcess(pid, syscall.SYNCHRONIZE)
	if err != nil {
		return false
	}
	defer syscall.CloseHandle(handle)
	event, err := syscall.WaitForSingleObject(handle, 0)
	return err == nil && event != syscall.WAIT_OBJECT_0
}

func terminatePid(pid int, force bool) {
	// Windows 没有 SIGTERM 的渐进语义, TERM 与 KILL 都是直接结束进程
	handle, err := openProcess(pid, syscall.PROCESS_TERMINATE)
	if err != nil {
		return
	}
	defer syscall.CloseHandle(handle)
	_ = syscall.TerminateProcess(handle, 1)
}

func procStart(pid int) string {
	// 进程创建时间 (FILETIME): pid 复用后必然不同
	handle, err := openProcess(pid, syscall.PROCESS_QUERY_INFORMATION)
	if err != nil {
		return ""
	}
	defer syscall.CloseHandle(handle)
	var created, exited, kernel, user syscall.Filetime
	if err := syscall.GetProcessTimes(handle, &created, &exited, &kernel, &user); err != nil {
		return ""
	}
	return strconv.FormatInt(created.Nanoseconds(), 10)
}

func cmdline(pid int) string {
	// Windows 无 procfs: CIM 查询命令行 (wmic 在新系统已移除); 仅在没有创建标识可比对时才用到
	out, _ := exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-Command",
		"(Get-CimInstance Win32_Process -Filter \"ProcessId="+strconv.Itoa(pid)+"\").CommandLine").Output()
	return strings.TrimSpace(string(out))
}
