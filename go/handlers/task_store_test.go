package handlers

// 💾 任务持久化单测 (0.5.7, docs/API.MD 7.1): 密钥解析 / 往返 / 损坏隔离 / 单次执行门控
// 运行: cd go && go test ./handlers/ -run TestTaskStore -v

import (
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/crypto"
)

const taskStoreTestKeyHex = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

// newTestStore 在隔离 env 下构造 store
func newTestStore(t *testing.T, dir string) *taskStore {
	t.Helper()
	t.Setenv("KSTORE", filepath.Join(dir, "store.enc"))
	t.Setenv("KSTORE_KEY", taskStoreTestKeyHex)
	s := initTaskStore()
	if !s.enabled {
		t.Fatalf("store 应启用 (KSTORE=%s)", os.Getenv("KSTORE"))
	}
	return s
}

func TestTaskStoreParseKey(t *testing.T) {
	if parseTaskStoreKey(taskStoreTestKeyHex) == nil {
		t.Fatalf("合法 hex 密钥应被接受")
	}
	if parseTaskStoreKey(base64.StdEncoding.EncodeToString(make([]byte, 32))) == nil {
		t.Fatalf("合法 base64 密钥应被接受")
	}
	for _, bad := range []string{"", "short", "zz" + strings.Repeat("ab", 31), strings.Repeat("AA", 31)} {
		if parseTaskStoreKey(bad) != nil {
			t.Fatalf("非法密钥 %q 应被拒绝", bad)
		}
	}
}

func TestTaskStoreSaveLoadRoundtrip(t *testing.T) {
	dir := t.TempDir()
	s := newTestStore(t, dir)

	onetasks := []string{"echo one", "python -c \"print(1)\"\necho two"}
	crontasks := map[string]string{"*/5 * * * *": "echo hi"}
	if !s.save(onetasks, crontasks) {
		t.Fatalf("save 应成功")
	}
	if s.lastSavedAt == "" {
		t.Fatalf("save 后应有 last_saved_at")
	}

	// 密文不含明文命令
	raw, err := os.ReadFile(filepath.Join(dir, "store.enc"))
	if err != nil {
		t.Fatalf("read store: %v", err)
	}
	if strings.Contains(string(raw), "echo one") {
		t.Fatalf("密文中不得出现明文命令")
	}

	fresh := newTestStore(t, dir)
	gotOne, gotCron := fresh.load()
	if len(gotOne) != 2 || gotOne[0] != "echo one" || gotOne[1] != onetasks[1] {
		t.Fatalf("多行命令应原样恢复, got %#v", gotOne)
	}
	if len(gotCron) != 1 || gotCron["*/5 * * * *"] != "echo hi" {
		t.Fatalf("cron 任务应原样恢复, got %#v", gotCron)
	}
}

func TestTaskStoreMissingFileEmpty(t *testing.T) {
	s := newTestStore(t, t.TempDir())
	one, cron := s.load()
	if len(one) != 0 || len(cron) != 0 {
		t.Fatalf("文件缺失应返回空表, got %#v %#v", one, cron)
	}
}

func TestTaskStoreCorruptQuarantined(t *testing.T) {
	dir := t.TempDir()
	s := newTestStore(t, dir)
	s.save([]string{"cmd"}, nil)
	if err := os.WriteFile(filepath.Join(dir, "store.enc"), []byte("garbage-payload"), 0o600); err != nil {
		t.Fatalf("write garbage: %v", err)
	}
	one, _ := s.load()
	if len(one) != 0 {
		t.Fatalf("损坏文件应安全降级为空表")
	}
	matches, _ := filepath.Glob(filepath.Join(dir, "store.enc.bad-*"))
	if len(matches) != 1 {
		t.Fatalf("损坏文件应被隔离改名, got %v", matches)
	}
}

func TestTaskStoreWrongKeyQuarantined(t *testing.T) {
	dir := t.TempDir()
	s := newTestStore(t, dir)
	s.save([]string{"cmd"}, nil)

	t.Setenv("KSTORE_KEY", strings.Repeat("bb", 32))
	other := initTaskStore()
	one, _ := other.load()
	if len(one) != 0 {
		t.Fatalf("错误密钥应安全降级为空表")
	}
	matches, _ := filepath.Glob(filepath.Join(dir, "store.enc.bad-*"))
	if len(matches) != 1 {
		t.Fatalf("错误密钥加载后原文件应被隔离, got %v", matches)
	}
}

func TestTaskStoreOffDisables(t *testing.T) {
	for _, off := range []string{"off", "0", "OFF", "false"} {
		t.Setenv("KSTORE", off)
		t.Setenv("KSTORE_KEY", taskStoreTestKeyHex)
		s := initTaskStore()
		if s.enabled {
			t.Fatalf("KSTORE=%s 应显式关闭持久化", off)
		}
	}
}

func TestTaskStoreInvalidKeyDisables(t *testing.T) {
	t.Setenv("KSTORE", filepath.Join(t.TempDir(), "store.enc"))
	t.Setenv("KSTORE_KEY", "not-a-key")
	s := initTaskStore()
	if s.enabled {
		t.Fatalf("非法 KSTORE_KEY 应 fail-closed 关闭持久化")
	}
}

// KSTORE 0.7.4 定义: 值为运行时数据根目录, 任务库 <root>/store.enc; 旧语义 store.enc 路径兼容
func TestTaskStoreKstoreRootAndLegacy(t *testing.T) {
	dir := t.TempDir()
	t.Setenv("KSTORE_KEY", taskStoreTestKeyHex)

	t.Setenv("KSTORE", dir)
	s := initTaskStore()
	if !s.enabled || s.path != filepath.Join(dir, "store.enc") {
		t.Fatalf("KSTORE 根目录应落到 <root>/store.enc, got enabled=%v path=%q", s.enabled, s.path)
	}
	if !s.save([]string{"echo root"}, nil) {
		t.Fatalf("save 应成功")
	}
	if _, err := os.Stat(filepath.Join(dir, "store.enc")); err != nil {
		t.Fatalf("任务库应位于 <root>/store.enc: %v", err)
	}

	t.Setenv("KSTORE", filepath.Join(dir, "store.enc"))
	legacy := initTaskStore()
	if !legacy.enabled || legacy.path != filepath.Join(dir, "store.enc") {
		t.Fatalf("旧 store.enc 路径应兼容为同一任务库, got enabled=%v path=%q", legacy.enabled, legacy.path)
	}
	one, _ := legacy.load()
	if len(one) != 1 || one[0] != "echo root" {
		t.Fatalf("旧路径应读到同一任务库, got %#v", one)
	}
}

func TestTaskStoreHigherVersionLocked(t *testing.T) {
	dir := t.TempDir()
	s := newTestStore(t, dir)

	plaintext := `{"magic":"kisama-store","version":99,"saved_at":"t","data":{}}`
	payload, err := crypto.EncryptAES256GCM(plaintext, s.keyB64)
	if err != nil {
		t.Fatalf("encrypt fixture: %v", err)
	}
	if err := os.WriteFile(filepath.Join(dir, "store.enc"), []byte(payload), 0o600); err != nil {
		t.Fatalf("write fixture: %v", err)
	}

	one, _ := s.load()
	if len(one) != 0 {
		t.Fatalf("高版本数据应以空任务启动")
	}
	if !s.locked {
		t.Fatalf("高版本数据应锁定写")
	}
	if s.save([]string{"cmd"}, nil) {
		t.Fatalf("只读状态下禁止覆盖写")
	}
	if _, err := os.Stat(filepath.Join(dir, "store.enc")); err != nil {
		t.Fatalf("高版本原文件必须保留: %v", err)
	}
}

func TestTaskStoreStatusSnapshot(t *testing.T) {
	s := newTestStore(t, t.TempDir())
	enabled, path, _ := s.statusSnapshot()
	if !enabled || path == "" {
		t.Fatalf("statusSnapshot 应返回启用状态与路径")
	}
}

// ========== HTTP 层: onetime 单次执行门控 + status 持久化字段 ==========

func setupTaskTest(t *testing.T, storeDir string) *gin.Engine {
	t.Helper()
	t.Setenv("FILE_ROOT", t.TempDir())
	t.Setenv("KSTORE", filepath.Join(storeDir, "store.enc"))
	t.Setenv("KSTORE_KEY", taskStoreTestKeyHex)
	if _, err := config.New(); err != nil {
		t.Fatalf("config.New() error: %v", err)
	}
	InitTaskManager(100)
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.POST("/api/task/onetime", SetOneTimeTasks)
	r.POST("/api/task/onetime/execute", ExecuteOneTimeTasks)
	r.POST("/api/task/cron", SetCronTasks)
	r.GET("/api/task/status", GetTaskStatus)
	return r
}

func doTaskJSON(t *testing.T, r *gin.Engine, method, url string, body any) (int, map[string]any) {
	t.Helper()
	raw, err := json.Marshal(body)
	if err != nil {
		t.Fatalf("marshal body: %v", err)
	}
	req := httptest.NewRequest(method, url, strings.NewReader(string(raw)))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	resp := map[string]any{}
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("unmarshal response %q: %v", w.Body.String(), err)
	}
	return w.Code, resp
}

func TestTaskOnetimeChangeTriggerSemantics(t *testing.T) {
	r := setupTaskTest(t, t.TempDir())

	respTasks := func(resp map[string]any) []string {
		t.Helper()
		raw, ok := resp["tasks"].([]any)
		if !ok {
			t.Fatalf("tasks 应为数组, resp=%v", resp)
		}
		out := make([]string, 0, len(raw))
		for _, v := range raw {
			out = append(out, v.(string))
		}
		return out
	}
	executedLen := func(resp map[string]any) int {
		t.Helper()
		raw, present := resp["executed"]
		if !present {
			t.Fatalf("executed 字段必须恒存在 (未触发为 []), resp=%v", resp)
		}
		arr, ok := raw.([]any)
		if !ok {
			t.Fatalf("executed 应为数组, got %#v", raw)
		}
		return len(arr)
	}
	postOnetime := func(body []string) map[string]any {
		t.Helper()
		code, resp := doTaskJSON(t, r, http.MethodPost, "/api/task/onetime", body)
		if code != http.StatusOK {
			t.Fatalf("POST /api/task/onetime 应 200, got %d: %v", code, resp)
		}
		if status, _ := resp["status"].(string); status != "ok" {
			t.Fatalf("status 应为 ok, resp=%v", resp)
		}
		return resp
	}

	// 首次非空 POST: 新身份 → 执行整表
	r1 := postOnetime([]string{"echo first"})
	if got := executedLen(r1); got != 1 {
		t.Fatalf("首次非空 POST 应执行 1 条, got %d", got)
	}
	if persisted, _ := r1["persisted"].(bool); !persisted {
		t.Fatalf("首次 POST 应落盘, resp=%v", r1)
	}
	first := respTasks(r1)
	if len(first) != 1 || parseTaskMeta(first[0]) == nil || stripTaskMetaLine(first[0]) != "echo first" {
		t.Fatalf("响应 tasks 应回显规范化表, got %#v", first)
	}

	// 同表重推: 幂等不执行, executed=[]
	r2 := postOnetime([]string{"echo first"})
	if got := executedLen(r2); got != 0 {
		t.Fatalf("同表重推不触发, got %d", got)
	}
	if got := respTasks(r2); len(got) != 1 || got[0] != first[0] {
		t.Fatalf("同表重推应保持 id/updated 稳定, got %#v want %#v", got, first)
	}

	// 仅元数据 updated 变化: 保留原 id/updated, 不触发
	tampered := regexp.MustCompile(`updated=\d+`).ReplaceAllString(first[0], "updated=9999999999999")
	r3 := postOnetime([]string{tampered})
	if got := executedLen(r3); got != 0 {
		t.Fatalf("仅 updated 变化不触发, got %d", got)
	}
	if got := respTasks(r3); len(got) != 1 || got[0] != first[0] {
		t.Fatalf("仅 updated 变化应保留原元数据, got %#v", got)
	}

	// 建两条任务 (分两次创建以保证元数据 id 不同) → 仅重排/仅删除不触发
	postOnetime([]string{"echo c"})
	time.Sleep(3 * time.Millisecond)
	rTwo := postOnetime([]string{"echo c", "echo d"})
	if got := executedLen(rTwo); got != 2 {
		t.Fatalf("整表新身份应执行 2 条, got %d", got)
	}
	two := respTasks(rTwo)
	rReorder := postOnetime([]string{two[1], two[0]})
	if got := executedLen(rReorder); got != 0 {
		t.Fatalf("仅重排不触发, got %d", got)
	}
	reordered := respTasks(rReorder)
	if reordered[0] != two[1] || reordered[1] != two[0] {
		t.Fatalf("重排应保留各任务元数据, got %#v", reordered)
	}
	rDelete := postOnetime([]string{reordered[0]})
	if got := executedLen(rDelete); got != 0 {
		t.Fatalf("仅删除不触发, got %d", got)
	}

	// 内容变化 (保留原 id): 触发执行整张新表 (2 条)
	postOnetime([]string{"echo c"})
	time.Sleep(3 * time.Millisecond)
	rCD := postOnetime([]string{"echo c", "echo d"})
	if got := executedLen(rCD); got != 2 {
		t.Fatalf("准备两任务应执行 2 条, got %d", got)
	}
	cd := respTasks(rCD)
	oldID := parseTaskMeta(cd[0]).id
	changed := strings.Replace(cd[0], "echo c", "echo c-changed", 1)
	rChanged := postOnetime([]string{changed, cd[1]})
	if got := executedLen(rChanged); got != 2 {
		t.Fatalf("内容变化触发时必须执行整张新表 (2 条), got %d", got)
	}
	afterChanged := respTasks(rChanged)
	if parseTaskMeta(afterChanged[0]).id != oldID {
		t.Fatalf("内容变化应保留原 id: got %s want %s", parseTaskMeta(afterChanged[0]).id, oldID)
	}
	if strings.TrimSpace(stripTaskMetaLine(afterChanged[0])) != "echo c-changed" {
		t.Fatalf("内容变化后有效脚本不符: %q", stripTaskMetaLine(afterChanged[0]))
	}
	rDeleteOne := postOnetime([]string{afterChanged[0]})
	if got := executedLen(rDeleteOne); got != 0 {
		t.Fatalf("仅删除到一条不触发, got %d", got)
	}

	// POST []: 清空落盘不执行, executed=[]
	rEmpty := postOnetime([]string{})
	if got := executedLen(rEmpty); got != 0 {
		t.Fatalf("清空不应执行, got %d", got)
	}
	if count, _ := rEmpty["count"].(float64); count != 0 {
		t.Fatalf("清空后 count 应为 0, resp=%v", rEmpty)
	}
	if got := respTasks(rEmpty); len(got) != 0 {
		t.Fatalf("清空后 tasks 应为空数组, got %#v", got)
	}
	if persisted, _ := rEmpty["persisted"].(bool); !persisted {
		t.Fatalf("清空应落盘, resp=%v", rEmpty)
	}
	fresh := initTaskStore()
	if one, _ := fresh.load(); len(one) != 0 {
		t.Fatalf("清空后落盘应为空, got %#v", one)
	}

	// 手动 execute: 无条件整表重跑
	postOnetime([]string{"echo manual"})
	for i := 0; i < 2; i++ {
		code, execResp := doTaskJSON(t, r, http.MethodPost, "/api/task/onetime/execute", nil)
		if code != http.StatusOK {
			t.Fatalf("手动触发应 200, got %d: %v", code, execResp)
		}
		if got, _ := execResp["executed"].(float64); got != 1 {
			t.Fatalf("手动触发第 %d 次应执行 1 条, got %v", i+1, execResp["executed"])
		}
	}

	// status.pending = 启动任务执行进行中标志 (非 count>0)
	taskManager.onetimeLaunching.Store(true)
	code, statusResp := doTaskJSON(t, r, http.MethodGet, "/api/task/status", nil)
	if code != http.StatusOK {
		t.Fatalf("status 应 200, got %d", code)
	}
	oneStatus, _ := statusResp["onetime"].(map[string]any)
	if pending, _ := oneStatus["pending"].(bool); !pending {
		t.Fatalf("执行中 pending 应为 true, got %v", oneStatus)
	}
	taskManager.onetimeLaunching.Store(false)
	_, statusResp = doTaskJSON(t, r, http.MethodGet, "/api/task/status", nil)
	oneStatus, _ = statusResp["onetime"].(map[string]any)
	if pending, _ := oneStatus["pending"].(bool); pending {
		t.Fatalf("空闲时 pending 应为 false (即使任务表非空), got %v", oneStatus)
	}
}

func TestTaskOnetimeNeedsLaunchMultiset(t *testing.T) {
	a := "rem kisama-task: id=1 updated=10\necho a"
	b := "rem kisama-task: id=2 updated=10\necho b"
	aUpd := "rem kisama-task: id=1 updated=20\necho a"
	if onetimeNeedsLaunch([]string{a}, []string{aUpd}) {
		t.Fatalf("仅 updated 变化不应触发")
	}
	if onetimeNeedsLaunch([]string{a, b}, []string{b, a}) {
		t.Fatalf("仅重排不应触发")
	}
	if onetimeNeedsLaunch([]string{a, b}, []string{a}) {
		t.Fatalf("仅删除不应触发")
	}
	if !onetimeNeedsLaunch([]string{a}, []string{a, a}) {
		t.Fatalf("重复新增同一身份应按多重集差集触发")
	}
	if onetimeNeedsLaunch([]string{a, a}, []string{a}) {
		t.Fatalf("减少一份重复身份不应触发")
	}
	if !onetimeNeedsLaunch([]string{a}, []string{"rem kisama-task: id=1 updated=10\necho changed"}) {
		t.Fatalf("同 id 内容变化应触发")
	}
}

func TestTaskCronPersisted(t *testing.T) {
	r := setupTaskTest(t, t.TempDir())

	code, resp := doTaskJSON(t, r, http.MethodPost, "/api/task/cron", map[string]string{"*/5 * * * *": "echo hi"})
	if code != http.StatusOK {
		t.Fatalf("cron POST 应 200, got %d: %v", code, resp)
	}
	if persisted, _ := resp["persisted"].(bool); !persisted {
		t.Fatalf("cron POST 应落盘, resp=%v", resp)
	}

	// 清空同样落盘
	code, resp = doTaskJSON(t, r, http.MethodPost, "/api/task/cron", map[string]string{})
	if code != http.StatusOK {
		t.Fatalf("cron 清空应 200, got %d: %v", code, resp)
	}
	if persisted, _ := resp["persisted"].(bool); !persisted {
		t.Fatalf("cron 清空应落盘, resp=%v", resp)
	}
	fresh := initTaskStore()
	_, crons := fresh.load()
	if len(crons) != 0 {
		t.Fatalf("清空后落盘的 cron 应为空, got %#v", crons)
	}
}

func TestTaskStatusPersistenceField(t *testing.T) {
	r := setupTaskTest(t, t.TempDir())

	code, resp := doTaskJSON(t, r, http.MethodGet, "/api/task/status", nil)
	if code != http.StatusOK {
		t.Fatalf("status 应 200, got %d: %v", code, resp)
	}
	persistence, ok := resp["persistence"].(map[string]any)
	if !ok {
		t.Fatalf("status 应含 persistence 字段, resp=%v", resp)
	}
	if enabled, _ := persistence["enabled"].(bool); !enabled {
		t.Fatalf("persistence.enabled 应为 true, got %v", persistence)
	}
	if storePath, _ := persistence["store_path"].(string); storePath == "" {
		t.Fatalf("persistence.store_path 不应为空, got %v", persistence)
	}
}
