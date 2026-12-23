//go:build windows

package manager

import (
	"errors"
	"io/fs"
	"syscall"
)

// isTransientReplaceError 判断 rename 覆盖失败是否为瞬时占用。Windows 上目标文件正被别的进程打开读取时
// (agent 回应状态查询时就在读这些协议文件) MoveFileEx 报拒绝访问 (实测 Win10 1903) 或共享冲突 / 锁冲突
// (32 / 33, syscall 包未定义, 按数值判定)。
func isTransientReplaceError(err error) bool {
	return errors.Is(err, fs.ErrPermission) ||
		errors.Is(err, syscall.Errno(32)) || errors.Is(err, syscall.Errno(33))
}
