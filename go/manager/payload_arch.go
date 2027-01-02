package manager

import (
	"bytes"
	"encoding/binary"
	"fmt"
)

// 升级包架构预检 (端点 34, 0.7.5): go 的载荷是可执行文件, 架构与当前进程不符时 exec 必然失败
// (x86-64 产物装到 arm64 节点 → ENOEXEC "exec format error")。此前这种载荷要走完交棒、落位、
// 拉起失败、回滚一整圈, 再以"未能在 120 秒内稳定运行"收场: 控制端既白丢一次服务窗口, 又拿不到
// 真实原因 (2026-12-31 moorhost arm64 节点实测: 控制端恒取 amd64 产物, 安装到回滚不足 1 秒)。
// 现在在写 .new / .switch 之前就拒绝 —— 422 invalid_payload, 被拒的请求不改变运行状态。
//
// 只拒绝"能确定"的不符: 认出 ELF / PE / Mach-O 容器且其 machine 与 runtime.GOARCH 不一致。
// 认不出格式的字节 (脚本包装器、截断文件、表外的架构) 一律放行, 交给管理器健康门控回滚。

var (
	// GOARCH → ELF e_machine
	elfMachineOf = map[string]uint16{
		"amd64": 62, "arm64": 183, "386": 3, "arm": 40, "riscv64": 243, "loong64": 258,
		"ppc64": 21, "ppc64le": 21, "s390x": 22, "mips": 8, "mipsle": 8, "mips64": 8, "mips64le": 8,
	}
	elfMachineName = map[uint32]string{
		62: "x86-64", 183: "arm64", 3: "i386", 40: "arm", 243: "riscv64", 258: "loong64",
		21: "ppc64", 22: "s390x", 8: "mips",
	}
	// GOARCH → PE Machine
	peMachineOf   = map[string]uint16{"amd64": 0x8664, "arm64": 0xaa64, "386": 0x14c, "arm": 0x1c4}
	peMachineName = map[uint32]string{0x8664: "x86-64", 0xaa64: "arm64", 0x14c: "i386", 0x1c4: "arm"}
	// GOARCH → Mach-O cputype (高位 0x01000000 = 64 位 ABI)
	machoCPUOf    = map[string]uint32{"amd64": 0x01000007, "arm64": 0x0100000c, "386": 7, "arm": 12}
	machoCPUName  = map[uint32]string{0x01000007: "x86_64", 0x0100000c: "arm64", 7: "x86", 12: "arm"}
	machoMagic64  = uint32(0xfeedfacf)
	machoMagic32  = uint32(0xfeedface)
	elfHeaderSize = 20 // e_machine (偏移 18, u16) 之前的部分
)

// payloadArchMismatch 返回升级包与当前进程架构不符的原因; 空串 = 通过或无法判定 (放行)。
// goos 只用于拼原因文案, 格式识别按魔数而不按平台。
func payloadArchMismatch(raw []byte, goos, goarch string) string {
	switch {
	case len(raw) >= elfHeaderSize && bytes.HasPrefix(raw, []byte("\x7fELF")):
		return archMismatch("ELF", elfMachineName, uint32(elfMachineOf[goarch]), elfRawMachine(raw), goos, goarch)
	case bytes.HasPrefix(raw, []byte("MZ")):
		return archMismatch("PE", peMachineName, uint32(peMachineOf[goarch]), peRawMachine(raw), goos, goarch)
	case machoRawCPU(raw) != 0:
		return archMismatch("Mach-O", machoCPUName, machoCPUOf[goarch], machoRawCPU(raw), goos, goarch)
	}
	return ""
}

// archMismatch: 载荷 machine 与当前 GOARCH 的期望值都已知且不等时返回原因; 任一未知 (当前架构不在
// 表内 / 载荷 machine 不认识 / 头部截断, 以上均记 0) 则放行。
func archMismatch(kind string, names map[uint32]string, want, got uint32, goos, goarch string) string {
	if want == 0 || got == 0 || want == got {
		return ""
	}
	name := names[got]
	if name == "" {
		name = fmt.Sprintf("machine=0x%x", got)
	}
	return fmt.Sprintf("升级包架构与当前进程不符: 载荷为 %s %s, 当前 %s/%s; 请选用与节点架构一致的发布产物",
		kind, name, goos, goarch)
}

// elfRawMachine 读 e_machine (偏移 18, u16, 字节序随 EI_DATA); 不是 ELF 或头部截断返回 0。
func elfRawMachine(raw []byte) uint32 {
	if len(raw) < elfHeaderSize || !bytes.HasPrefix(raw, []byte("\x7fELF")) {
		return 0
	}
	if raw[5] == 2 {
		return uint32(binary.BigEndian.Uint16(raw[18:20]))
	}
	return uint32(binary.LittleEndian.Uint16(raw[18:20]))
}

// peRawMachine 读 PE 头的 Machine (MZ → e_lfanew → "PE\0\0" → u16); 头部不完整返回 0。
func peRawMachine(raw []byte) uint32 {
	if len(raw) < 0x40 || !bytes.HasPrefix(raw, []byte("MZ")) {
		return 0
	}
	off := int(binary.LittleEndian.Uint32(raw[0x3c:0x40]))
	if off <= 0 || off+6 > len(raw) || !bytes.HasPrefix(raw[off:], []byte("PE\x00\x00")) {
		return 0
	}
	return uint32(binary.LittleEndian.Uint16(raw[off+4 : off+6]))
}

// machoRawCPU 读小端 Mach-O (fat 之外的单一架构产物) 的 cputype (偏移 4); 魔数不符返回 0。
func machoRawCPU(raw []byte) uint32 {
	if len(raw) < 8 {
		return 0
	}
	switch binary.LittleEndian.Uint32(raw[0:4]) {
	case machoMagic64, machoMagic32:
		return binary.LittleEndian.Uint32(raw[4:8])
	}
	return 0
}
