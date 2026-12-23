//go:build !windows

package manager

import (
	"errors"
	"io/fs"
	"syscall"
)

// isTransientReplaceError 判断 rename 覆盖失败是否为瞬时占用。类 Unix 上 rename 不受目标是否被打开影响,
// 这里只剩权限错误与 EBUSY: 前者重试一轮后照常返回, 不会把真实权限问题掩盖成成功。
func isTransientReplaceError(err error) bool {
	return errors.Is(err, fs.ErrPermission) || errors.Is(err, syscall.EBUSY)
}
