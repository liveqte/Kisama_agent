//go:build !windows

package manager

import (
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"syscall"
)

// childProc 是管理器直接拉起的子进程。类 Unix 下不走 exec.Cmd.Wait, 统一由 reap() 以
// waitpid(-1) 回收: 管理器作容器 PID 1 时, 被托管过来的孤儿进程也一并回收, 不积压僵尸。
type childProc struct {
	pid   int
	start string
}

func spawnChild(args, env []string) (*childProc, error) {
	cmd := exec.Command(args[0], args[1:]...)
	cmd.Env = env
	cmd.Stdin, cmd.Stdout, cmd.Stderr = os.Stdin, os.Stdout, os.Stderr // stdio 全继承: 日志照旧, KMODE=1 的 stdin 照旧
	if err := cmd.Start(); err != nil {
		return nil, err
	}
	// pid 必须在 Release 之前取出: Release 释放句柄后 os.Process.Pid 被置为 -1 (标准库文档化行为)。
	// 曾经先 Release 再取 pid, 类 Unix 上每个子进程的 pid 都是 -1 → 就绪判定 (ready.pid == child.pid) 永不成立,
	// 且 kill(-1, sig) 的语义是"发给本进程有权限发送的全部进程" —— 会在判定"未就绪"时向整机发信号。
	pid := cmd.Process.Pid
	_ = cmd.Process.Release()
	return &childProc{pid: pid, start: procStart(pid)}, nil
}

func reap() map[int]int {
	exited := map[int]int{}
	for {
		var status syscall.WaitStatus
		pid, err := syscall.Wait4(-1, &status, syscall.WNOHANG, nil)
		if err != nil || pid <= 0 {
			break
		}
		if status.Exited() {
			exited[pid] = status.ExitStatus()
		} else {
			exited[pid] = -int(status.Signal())
		}
	}
	return exited
}

func (c *childProc) exited() (int, bool) {
	code, ok := reap()[c.pid]
	return code, ok
}

// signalPid 是本包向进程发信号的唯一出口。pid <= 0 一律拒绝: POSIX kill(-1, sig) / kill(0, sig) 的语义是
// "发给调用进程有权限发送的 (同组) 全部进程", 一个算错的 pid 就等于向整机发信号 —— 2026-12 远程实测中,
// 管理器就曾因 child.pid 为 -1 而在每次"未就绪"判定时向整机发 SIGTERM/SIGKILL。
func signalPid(pid int, sig syscall.Signal) error {
	if pid <= 1 {
		return fmt.Errorf("拒绝向 pid %d 发送信号 %v", pid, sig)
	}
	return syscall.Kill(pid, sig)
}

func (c *childProc) terminate() { _ = signalPid(c.pid, syscall.SIGTERM) }
func (c *childProc) kill()      { _ = signalPid(c.pid, syscall.SIGKILL) }
func (c *childProc) close()     {}

func pidAlive(pid int) bool {
	if pid <= 0 {
		return false
	}
	err := syscall.Kill(pid, 0)
	return err == nil || err == syscall.EPERM
}

func terminatePid(pid int, force bool) {
	sig := syscall.SIGTERM
	if force {
		sig = syscall.SIGKILL
	}
	_ = signalPid(pid, sig)
}

func procStart(pid int) string {
	// Linux: boot_id + 启动滴答数 (/proc/<pid>/stat 第 22 字段; comm 可能含空格与括号, 从最后一个 ")" 起切分)
	if data, err := os.ReadFile(fmt.Sprintf("/proc/%d/stat", pid)); err == nil {
		text := string(data)
		if fields := strings.Fields(text[strings.LastIndex(text, ")")+1:]); len(fields) > 19 {
			if boot, err := os.ReadFile("/proc/sys/kernel/random/boot_id"); err == nil {
				return strings.TrimSpace(string(boot)) + ":" + fields[19]
			}
		}
	}
	if out, err := exec.Command("ps", "-o", "lstart=", "-p", strconv.Itoa(pid)).Output(); err == nil {
		return strings.TrimSpace(string(out))
	}
	return ""
}

func cmdline(pid int) string {
	if data, err := os.ReadFile(fmt.Sprintf("/proc/%d/cmdline", pid)); err == nil {
		return strings.ReplaceAll(string(data), "\x00", " ")
	}
	out, _ := exec.Command("ps", "-o", "args=", "-p", strconv.Itoa(pid)).Output()
	return string(out)
}
