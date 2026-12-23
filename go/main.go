package main

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/liveqte/kisama_agent/go/kisama"
	"github.com/liveqte/kisama_agent/go/logger"
	"github.com/liveqte/kisama_agent/go/manager"
)

func main() {
	// 单文件双模式 (0.7.3 起, docs/API.MD 十五): 不带 --alone = 本进程作为管理器常驻, 看护 agent 子进程;
	// --alone = 既有的单进程启动。分流先于任何 agent 初始化, 管理器只依赖标准库。
	if !hasAloneFlag(os.Args[1:]) {
		os.Exit(runManager(os.Args[1:]))
	}
	if err := run(); err != nil {
		logger.Errorf("Failed to start Kisama Agent: %v", err)
		os.Exit(1)
	}
}

func hasAloneFlag(args []string) bool {
	for _, arg := range args {
		if arg == manager.AloneFlag {
			return true
		}
	}
	return false
}

func runManager(args []string) int {
	launch, err := os.Executable()
	if err != nil {
		fmt.Fprintf(os.Stderr, "[kisama-manager] 无法确定启动文件路径: %v\n", err)
		return 2
	}
	if abs, err := filepath.Abs(launch); err == nil {
		launch = abs
	}
	var childArgs []string
	for _, arg := range args {
		if arg != manager.AloneFlag {
			childArgs = append(childArgs, arg)
		}
	}
	return manager.Run(manager.Options{LaunchPath: launch, ChildArgs: childArgs})
}

func setEnv(key, value string) error {
	if err := os.Setenv(key, value); err != nil {
		return fmt.Errorf("failed to set environment variable %s: %w", key, err)
	}
	return nil
}

func run() error {
	service, err := kisama.NewServiceFromEnv()
	if err != nil {
		return err
	}
	// Start 与 Wait 拆开: 监听建立后先向管理器报到就绪 (非管理器拉起时为空操作), 再进入信号等待
	if err := service.Start(); err != nil {
		return err
	}
	manager.NotifyReady(service.AgentVersion())
	return service.Wait()
}
