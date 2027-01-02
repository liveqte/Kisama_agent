package manager

import (
	"encoding/binary"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

// ---------------------------------------------------------------------------
// 升级包架构预检 (payload_arch.go)
// ---------------------------------------------------------------------------

func elfHeader(machine uint16) []byte {
	raw := make([]byte, 64)
	copy(raw, "\x7fELF")
	raw[4], raw[5], raw[6] = 2, 1, 1 // ELFCLASS64 / 小端 / EV_CURRENT
	binary.LittleEndian.PutUint16(raw[18:20], machine)
	return raw
}

func peHeader(machine uint16) []byte {
	raw := make([]byte, 0x40+24)
	copy(raw, "MZ")
	binary.LittleEndian.PutUint32(raw[0x3c:0x40], 0x40)
	copy(raw[0x40:], "PE\x00\x00")
	binary.LittleEndian.PutUint16(raw[0x44:0x46], machine)
	return raw
}

func machoHeader(cputype uint32) []byte {
	raw := make([]byte, 32)
	binary.LittleEndian.PutUint32(raw[0:4], machoMagic64)
	binary.LittleEndian.PutUint32(raw[4:8], cputype)
	return raw
}

func TestPayloadArchMismatch(t *testing.T) {
	bigEndian := elfHeader(183)
	bigEndian[5] = 2 // EI_DATA = 大端: e_machine 的两个字节按大端写 (00 b7), 读的一侧若按小端会读成 0xb700
	binary.BigEndian.PutUint16(bigEndian[18:20], 183)
	fakePE := make([]byte, 0x60)
	copy(fakePE, "MZ")
	binary.LittleEndian.PutUint32(fakePE[0x3c:0x40], 0x40)
	copy(fakePE[0x40:], "NOTPE")

	cases := []struct {
		name         string
		raw          []byte
		goos, goarch string
		want         string // 期望出现在原因里的载荷架构名; 空 = 放行
	}{
		{"ELF x86-64 在 linux/amd64 放行", elfHeader(62), "linux", "amd64", ""},
		{"ELF x86-64 装到 linux/arm64 拒绝 (arm64 节点被控制端喂了 amd64 产物)", elfHeader(62), "linux", "arm64", "x86-64"},
		{"ELF arm64 在 linux/arm64 放行", elfHeader(183), "linux", "arm64", ""},
		{"ELF arm64 装到 linux/amd64 拒绝", elfHeader(183), "linux", "amd64", "arm64"},
		{"ELF 32 位 arm 装到 linux/amd64 拒绝", elfHeader(40), "linux", "amd64", "arm"},
		{"ELF 大端头部按大端读 machine", bigEndian, "linux", "amd64", "arm64"},
		{"PE x86-64 在 windows/amd64 放行", peHeader(0x8664), "windows", "amd64", ""},
		{"PE arm64 装到 windows/amd64 拒绝", peHeader(0xaa64), "windows", "amd64", "arm64"},
		{"PE arm64 在 windows/arm64 放行", peHeader(0xaa64), "windows", "arm64", ""},
		{"PE 头截断放行", peHeader(0x8664)[:0x44], "windows", "amd64", ""},
		{"MZ 但没有 PE 签名放行", fakePE, "windows", "amd64", ""},
		{"Mach-O arm64 在 darwin/arm64 放行", machoHeader(0x0100000c), "darwin", "arm64", ""},
		{"Mach-O x86_64 装到 darwin/arm64 拒绝", machoHeader(0x01000007), "darwin", "arm64", "x86_64"},
		{"纯文本 (单测夹具 / 脚本包装器) 放行", []byte("new agent bytes"), "linux", "amd64", ""},
		{"当前架构不在表内 (js/wasm) 放行", elfHeader(62), "js", "wasm", ""},
		{"表外 machine 同样能确定不符: 拒绝并写 machine 码", elfHeader(0x1234), "linux", "amd64", "machine=0x1234"},
		{"空载荷放行", nil, "linux", "amd64", ""},
		{"UPX 压缩产物保留原 ELF 头, 仍按 e_machine 判定", elfHeader(62), "linux", "arm64", "x86-64"},
	}
	for _, c := range cases {
		got := payloadArchMismatch(c.raw, c.goos, c.goarch)
		if c.want == "" {
			if got != "" {
				t.Errorf("%s: 应放行, 实际拒绝: %q", c.name, got)
			}
			continue
		}
		if !strings.Contains(got, c.want) || !strings.Contains(got, c.goos+"/"+c.goarch) || !strings.Contains(got, "不符") {
			t.Errorf("%s: 原因应含载荷架构 %q 与当前平台 %s/%s, 实际 %q", c.name, c.want, c.goos, c.goarch, got)
		}
	}
}

func errCode(err error) string {
	if e, ok := err.(*Error); ok {
		return e.Code
	}
	return ""
}

// Stage 对架构不符的载荷必须同步拒绝 (422 invalid_payload), 且不留下任何协议文件。
func TestStageRejectsForeignArch(t *testing.T) {
	dir := t.TempDir()
	t.Setenv(managedEnv, dir)
	f := protocolAt(dir)
	// 与当前进程架构不同的 ELF: amd64 机器上用 arm64 头, 其余架构用 x86-64 头 (与宿主无关地构造出"不符")
	foreign := uint16(62)
	if runtime.GOARCH == "amd64" {
		foreign = 183
	}
	raw := append(elfHeader(foreign), []byte("this is not a real executable, only the header matters")...)
	staged := filepath.Join(dir, "foreign.bin")
	_ = os.WriteFile(staged, raw, 0o600)

	_, err := Stage(UpgradeRequest{Version: "9.0.0", Sha256: sum(raw), Path: staged}, "1.0.0")
	if errStatus(err) != 422 || errCode(err) != "invalid_payload" {
		t.Fatalf("架构不符的载荷应 422 invalid_payload, 实际 (%d, %q): %v", errStatus(err), errCode(err), err)
	}
	if msg := fmt.Sprint(err); !strings.Contains(msg, "架构") {
		t.Errorf("原因应说明架构不符: %q", msg)
	}
	if fileExists(f.switchMark) || fileExists(f.newF) {
		t.Fatal("被拒的请求不应留下切换标记或暂存文件")
	}
	// 字节校验先于架构预检: sha256 不符时报 sha256_mismatch
	if _, err := Stage(UpgradeRequest{Version: "9.0.0", Sha256: sum([]byte("other")), Path: staged}, "1.0.0"); errCode(err) != "sha256_mismatch" {
		t.Errorf("sha256 不符应先于架构预检报 sha256_mismatch, 实际 %q", errCode(err))
	}
	// 与当前架构一致的 ELF 放行
	native := uint16(183)
	if runtime.GOARCH == "amd64" {
		native = 62
	}
	raw = append(elfHeader(native), []byte("native arch header")...)
	_ = os.WriteFile(staged, raw, 0o600)
	if out, err := Stage(UpgradeRequest{Version: "9.0.0", Sha256: sum(raw), Path: staged}, "1.0.0"); err != nil || out["result"] != "switching" {
		t.Fatalf("与当前架构一致的载荷应受理: out=%v err=%v", out, err)
	}
}

// ---------------------------------------------------------------------------
// 切换失败的 .last.reason
// ---------------------------------------------------------------------------

func TestSwitchFailReason(t *testing.T) {
	cases := []struct {
		name         string
		code         int
		detail, want string
	}{
		{"拉起即败带 OS 错误原文", -1, "无法拉起: fork/exec /root/.tmp/kisama-agent-go/agent: exec format error",
			"新版本无法拉起: fork/exec /root/.tmp/kisama-agent-go/agent: exec format error"},
		{"未就绪超时写超时秒数", -1, "未能在 120 秒内就绪", "新版本未能在 120 秒内就绪"},
		{"被 SIGKILL 杀死不再记成超时", -9, "", "新版本被信号终止 (signal 9"},
		{"段错误", -11, "", "新版本被信号终止 (signal 11"},
		{"普通退出写退出码", 3, "", "新版本启动后退出 (code=3)"},
	}
	for _, c := range cases {
		got := switchFailReason(c.code, c.detail)
		if !strings.HasPrefix(got, c.want) {
			t.Errorf("%s: got %q want 前缀 %q", c.name, got, c.want)
		}
		if strings.Contains(got, "稳定运行") {
			t.Errorf("%s: 不应再出现与事实不符的\"稳定运行\"文案: %q", c.name, got)
		}
	}
}

// 拉不起来的载荷 (纯文本: 类 Unix exec 报 exec format error, Windows 报不是有效的 Win32 程序):
// 回滚原因必须写真实的拉起错误 —— 此前三种失败结局共用"未能在 120 秒内稳定运行", 而这次从安装到回滚
// 不到 1 秒, 控制端却只能读到那句超时文案 (2026-12-31 moorhost arm64 节点实测)。
func TestSupervisorRollbackSpawnFailure(t *testing.T) {
	h := newHarness(t, "good", nil)
	pid1 := h.waitReady(0, coldStart)
	if pid1 == 0 {
		t.Fatal("子进程未就绪")
	}
	original := fileBytes(t, h.exe)
	if err := os.WriteFile(h.m.f.newF, []byte("this is not an executable\n"), payloadPerm); err != nil {
		t.Fatal(err)
	}
	_ = writeJSON(h.m.f.switchMark, map[string]any{"from": "1.0.0", "to": "2.0.0", "at": 1})
	h.setMode("exit81")
	if !h.waitLast("rolled_back", 30*time.Second) {
		t.Fatalf("拉不起来的版本应回滚: last=%v", readMap(h.m.f.last))
	}
	reason := fmt.Sprint(readMap(h.m.f.last)["reason"])
	if !strings.Contains(reason, "无法拉起") || strings.Contains(reason, "稳定运行") {
		t.Errorf("回滚原因应如实记录拉起错误, 实际 %q", reason)
	}
	if runtime.GOOS != "windows" && !strings.Contains(reason, "exec format error") {
		t.Errorf("类 Unix 上原因应带 OS 错误原文 exec format error, 实际 %q", reason)
	}
	if !waitUntil(func() bool {
		raw, _ := os.ReadFile(h.m.f.payload)
		return sum(raw) == sum(original)
	}, 10*time.Second) {
		t.Error("回滚后载荷应还原为上一版")
	}
	if h.waitReady(pid1, 20*time.Second) == 0 {
		t.Fatal("回滚后原版本应重新就绪")
	}
}
