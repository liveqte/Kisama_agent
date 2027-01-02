// e2e 管理器验收的"坏版本"载荷 (tests/manager/e2e_manager.py --bad): 启动即退出,
// 用来验证升级回滚。tests/online/matrix_job.py 按作业 OS 用 go build 编成 bad / bad.exe。
package main

import "os"

func main() {
	os.Exit(3)
}
