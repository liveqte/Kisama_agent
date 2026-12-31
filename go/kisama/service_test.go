package kisama

import "testing"

func TestServiceLifecycle(t *testing.T) {
	// 隔离宿主 KPORT/PORT/SERVER_PORT: Options.Port=0 期望临时端口, 否则会被环境变量覆盖成固定端口
	// (在 Coding/生产机 shell 里 KPORT 可能已指向在役 agent 的监听端口, 直接 bind 冲突)。
	t.Setenv("KPORT", "0")
	t.Setenv("PORT", "0")
	t.Setenv("SERVER_PORT", "0")
	svc, err := NewService(Options{
		Host:  "127.0.0.1",
		Port:  0,
		Debug: true,
	})
	if err != nil {
		t.Fatalf("NewService returned error: %v", err)
	}

	if err := svc.Start(); err != nil {
		t.Fatalf("Start returned error: %v", err)
	}

	if !svc.IsRunning() {
		t.Fatal("expected service to report as running")
	}

	if err := svc.Stop(); err != nil {
		t.Fatalf("Stop returned error: %v", err)
	}
}
