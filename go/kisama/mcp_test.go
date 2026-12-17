package kisama

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"

	"github.com/liveqte/kisama_agent/go/config"
)

var mcpTokenRe = regexp.MustCompile(`^[A-Za-z0-9_-]{43}$`)

type mcpHTTPResult struct {
	status int
	header http.Header
	body   []byte
	json   map[string]any
}

func newMCPTestService(t *testing.T) (*Service, string) {
	t.Helper()
	root := t.TempDir()
	t.Setenv("FILE_ROOT", root)
	t.Setenv("KSTORE", "off")
	svc, err := NewService(Options{Host: "127.0.0.1", Port: 0, Debug: true})
	if err != nil {
		t.Fatalf("NewService: %v", err)
	}
	return svc, root
}

func mcpRawRequest(t *testing.T, svc *Service, method, target, body, token string, headers map[string]string) mcpHTTPResult {
	t.Helper()
	var reader *strings.Reader
	if body != "" {
		reader = strings.NewReader(body)
	} else {
		reader = strings.NewReader("")
	}
	req := httptest.NewRequest(method, target, reader)
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	rec := httptest.NewRecorder()
	svc.Handler().ServeHTTP(rec, req)
	result := mcpHTTPResult{status: rec.Code, header: rec.Header(), body: rec.Body.Bytes()}
	if len(result.body) > 0 {
		_ = json.Unmarshal(result.body, &result.json)
	}
	return result
}

func mcpJSONRequest(t *testing.T, svc *Service, payload any, token string, headers map[string]string) mcpHTTPResult {
	t.Helper()
	raw, err := json.Marshal(payload)
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}
	return mcpRawRequest(t, svc, http.MethodPost, "/mcp", string(raw), token, headers)
}

func mcpTestGetTempKey(t *testing.T, svc *Service, query string) map[string]any {
	t.Helper()
	res := mcpRawRequest(t, svc, http.MethodGet, "/api/tempkey"+query, "", "", nil)
	if res.status != http.StatusOK {
		t.Fatalf("GET /api/tempkey%s status = %d body=%s", query, res.status, string(res.body))
	}
	if res.json == nil {
		t.Fatalf("tempkey response not JSON: %s", string(res.body))
	}
	return res.json
}

func mcpToolCall(t *testing.T, svc *Service, token, name string, args map[string]any) map[string]any {
	t.Helper()
	payload := map[string]any{
		"jsonrpc": "2.0", "id": 100 + len(name), "method": "tools/call",
		"params": map[string]any{"name": name, "arguments": args},
	}
	res := mcpJSONRequest(t, svc, payload, token, nil)
	if res.status != http.StatusOK {
		t.Fatalf("tools/call %s status = %d body=%s", name, res.status, string(res.body))
	}
	result, ok := res.json["result"].(map[string]any)
	if !ok {
		t.Fatalf("tools/call %s missing result: %s", name, string(res.body))
	}
	return result
}

func TestMCPTempKeyFlatFieldsAndRotation(t *testing.T) {
	svc, _ := newMCPTestService(t)

	full := mcpTestGetTempKey(t, svc, "?ttl=24&format=full")
	token, _ := full["mcp_token"].(string)
	if !mcpTokenRe.MatchString(token) {
		t.Fatalf("mcp_token = %q, want 43-char base64url", token)
	}
	if full["mcp_expires_at"] != full["expires_at"] {
		t.Fatalf("mcp_expires_at %v != expires_at %v", full["mcp_expires_at"], full["expires_at"])
	}
	if _, nested := full["mcp"]; nested {
		t.Fatalf("tempkey response must not contain nested mcp object")
	}

	short := mcpTestGetTempKey(t, svc, "?ttl=24&format=short")
	if short["mcp_token"] != token || short["mcp_expires_at"] != full["expires_at"] {
		t.Fatalf("short format must return same mcp_token/mcp_expires_at")
	}
	if short["key_id"] != full["key_id"] {
		t.Fatalf("same ttl must be idempotent")
	}

	changed := mcpTestGetTempKey(t, svc, "?ttl=48&format=short")
	newToken, _ := changed["mcp_token"].(string)
	if newToken == token || !mcpTokenRe.MatchString(newToken) {
		t.Fatalf("ttl change must rotate mcp_token (old=%q new=%q)", token, newToken)
	}

	oldPing := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 1, "method": "ping"}, token, nil)
	if oldPing.status != http.StatusUnauthorized {
		t.Fatalf("old token after ttl rotation: status %d, want 401", oldPing.status)
	}
}

func TestMCPAuthScopeAndPlaintext(t *testing.T) {
	svc, _ := newMCPTestService(t)
	token := mcpTestGetTempKey(t, svc, "?ttl=24")["mcp_token"].(string)

	noAuth := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 1, "method": "ping"}, "", nil)
	if noAuth.status != http.StatusUnauthorized {
		t.Fatalf("no auth /mcp status = %d, want 401", noAuth.status)
	}
	if !strings.Contains(noAuth.header.Get("WWW-Authenticate"), "Bearer") {
		t.Fatalf("missing WWW-Authenticate Bearer header: %q", noAuth.header.Get("WWW-Authenticate"))
	}

	wrong := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 1, "method": "ping"}, "wrong", nil)
	if wrong.status != http.StatusUnauthorized {
		t.Fatalf("wrong token /mcp status = %d, want 401", wrong.status)
	}

	// DEBUG 模式下 /mcp 仍要求有效 Bearer
	if config.Get().Debug != true {
		t.Fatalf("test expects debug mode")
	}

	ping := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 1, "method": "ping"}, token, nil)
	if ping.status != http.StatusOK {
		t.Fatalf("ping status = %d body=%s", ping.status, string(ping.body))
	}
	if ping.header.Get("x-encrypted") != "" {
		t.Fatalf("MCP response must not carry x-encrypted: %q", ping.header.Get("x-encrypted"))
	}
	result, _ := ping.json["result"].(map[string]any)
	if len(result) != 0 {
		t.Fatalf("ping result = %v, want empty object", result)
	}

	aliasBody, _ := json.Marshal(map[string]any{"jsonrpc": "2.0", "id": 2, "method": "ping"})
	alias := mcpRawRequest(t, svc, http.MethodPost, "/api/mcp", string(aliasBody), token, nil)
	if alias.status != http.StatusOK {
		t.Fatalf("alias /api/mcp status = %d body=%s", alias.status, string(alias.body))
	}
	if alias.header.Get("x-encrypted") != "" {
		t.Fatalf("alias response must not carry x-encrypted")
	}
}

func TestMCPMethodHandlingAndProtocol(t *testing.T) {
	svc, _ := newMCPTestService(t)
	token := mcpTestGetTempKey(t, svc, "?ttl=24")["mcp_token"].(string)

	getRes := mcpRawRequest(t, svc, http.MethodGet, "/mcp", "", "", nil)
	if getRes.status != http.StatusMethodNotAllowed {
		t.Fatalf("GET /mcp status = %d, want 405", getRes.status)
	}
	if allow := getRes.header.Get("Allow"); !strings.Contains(allow, "POST") || !strings.Contains(allow, "OPTIONS") {
		t.Fatalf("GET /mcp Allow = %q, want POST, OPTIONS", allow)
	}
	delRes := mcpRawRequest(t, svc, http.MethodDelete, "/api/mcp", "", "", nil)
	if delRes.status != http.StatusMethodNotAllowed {
		t.Fatalf("DELETE /api/mcp status = %d, want 405", delRes.status)
	}
	optRes := mcpRawRequest(t, svc, http.MethodOptions, "/mcp", "", "", map[string]string{
		"Origin":                         "http://example.test",
		"Access-Control-Request-Method":  "POST",
		"Access-Control-Request-Headers": "authorization,content-type",
	})
	if optRes.status < 200 || optRes.status >= 300 {
		t.Fatalf("OPTIONS /mcp status = %d, want 2xx", optRes.status)
	}
	if optRes.header.Get("Access-Control-Allow-Origin") != "*" {
		t.Fatalf("MCP CORS Allow-Origin = %q", optRes.header.Get("Access-Control-Allow-Origin"))
	}
	if cred := optRes.header.Get("Access-Control-Allow-Credentials"); cred != "" {
		t.Fatalf("MCP CORS must not allow credentials, got %q", cred)
	}

	legacy := mcpJSONRequest(t, svc, map[string]any{
		"jsonrpc": "2.0", "id": 3, "method": "initialize",
		"params": map[string]any{"protocolVersion": "2025-11-25"},
	}, token, nil)
	if legacy.status != http.StatusOK {
		t.Fatalf("initialize status = %d body=%s", legacy.status, string(legacy.body))
	}
	legacyResult, _ := legacy.json["result"].(map[string]any)
	if legacyResult["protocolVersion"] != "2025-11-25" {
		t.Fatalf("negotiated protocolVersion = %v", legacyResult["protocolVersion"])
	}
	caps, _ := legacyResult["capabilities"].(map[string]any)
	if caps["tools"] == nil || caps["resources"] == nil {
		t.Fatalf("capabilities missing tools/resources: %v", caps)
	}
	if legacy.header.Get("mcp-session-id") != "" {
		t.Fatalf("stateless transport must not emit Mcp-Session-Id")
	}

	notify := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "method": "notifications/initialized"}, token, nil)
	if notify.status != http.StatusAccepted || len(notify.body) != 0 {
		t.Fatalf("notification status=%d body=%q, want 202 empty", notify.status, string(notify.body))
	}

	emptyBody := mcpRawRequest(t, svc, http.MethodPost, "/mcp", "", token, nil)
	if emptyBody.status != http.StatusBadRequest {
		t.Fatalf("empty body status = %d, want 400", emptyBody.status)
	}
	if errObj, _ := emptyBody.json["error"].(map[string]any); errObj["code"] != float64(-32600) {
		t.Fatalf("empty body error = %v, want -32600", emptyBody.json["error"])
	}
	badRaw := `{bad`
	badBody := mcpRawRequest(t, svc, http.MethodPost, "/mcp", badRaw, token, nil)
	if badBody.status != http.StatusBadRequest {
		t.Fatalf("malformed body status = %d, want 400", badBody.status)
	}
	if errObj, _ := badBody.json["error"].(map[string]any); errObj["code"] != float64(-32700) {
		t.Fatalf("malformed body error = %v, want -32700", badBody.json["error"])
	}

	batchRaw := `[{"jsonrpc":"2.0","id":4,"method":"ping"}]`
	batch := mcpRawRequest(t, svc, http.MethodPost, "/mcp", batchRaw, token, nil)
	if batch.status != http.StatusBadRequest {
		t.Fatalf("batch status = %d, want 400", batch.status)
	}
	if errObj, _ := batch.json["error"].(map[string]any); errObj["code"] != float64(-32600) {
		t.Fatalf("batch error = %v, want -32600", batch.json["error"])
	}

	discover := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 5, "method": "server/discover"},
		token, map[string]string{"MCP-Protocol-Version": "2026-07-28", "Mcp-Method": "server/discover"})
	if discover.status != http.StatusOK {
		t.Fatalf("server/discover status = %d body=%s", discover.status, string(discover.body))
	}
	discoverResult, _ := discover.json["result"].(map[string]any)
	if discoverResult["resultType"] != "complete" {
		t.Fatalf("server/discover resultType = %v, want complete", discoverResult["resultType"])
	}

	mismatch := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 6, "method": "ping"},
		token, map[string]string{"Mcp-Method": "tools/list"})
	if mismatch.status != http.StatusBadRequest {
		t.Fatalf("header mismatch status = %d, want 400", mismatch.status)
	}
	if errObj, _ := mismatch.json["error"].(map[string]any); errObj["code"] != float64(-32020) {
		t.Fatalf("header mismatch error = %v, want -32020", mismatch.json["error"])
	}

	unsupported := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 7, "method": "ping"},
		token, map[string]string{"MCP-Protocol-Version": "1999-01-01"})
	if unsupported.status != http.StatusBadRequest {
		t.Fatalf("unsupported version status = %d, want 400", unsupported.status)
	}

	tooBig := bytes.Repeat([]byte("a"), 8*1024*1024+1)
	req := httptest.NewRequest(http.MethodPost, "/mcp", bytes.NewReader(tooBig))
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	svc.Handler().ServeHTTP(rec, req)
	if rec.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("oversized body status = %d, want 413", rec.Code)
	}
}

func TestMCPToolsFilesExecTruncateAndBaseinfo(t *testing.T) {
	svc, root := newMCPTestService(t)
	token := mcpTestGetTempKey(t, svc, "?ttl=24")["mcp_token"].(string)

	list := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 10, "method": "tools/list"},
		token, map[string]string{"MCP-Protocol-Version": "2026-07-28"})
	if list.status != http.StatusOK {
		t.Fatalf("tools/list status = %d body=%s", list.status, string(list.body))
	}
	listResult, _ := list.json["result"].(map[string]any)
	if listResult["resultType"] != "complete" {
		t.Fatalf("modern tools/list missing resultType complete")
	}
	if _, ok := listResult["ttlMs"]; !ok {
		t.Fatalf("modern tools/list missing ttlMs")
	}
	if listResult["cacheScope"] != "private" {
		t.Fatalf("tools/list cacheScope = %v", listResult["cacheScope"])
	}
	publicTools, _ := listResult["tools"].([]any)
	if len(publicTools) != 24 {
		t.Fatalf("Go tool count = %d, want 24", len(publicTools))
	}
	names := make([]string, 0, len(publicTools))
	for _, raw := range publicTools {
		tool, _ := raw.(map[string]any)
		name, _ := tool["name"].(string)
		names = append(names, name)
		if strings.Contains(strings.ToLower(name), "tempkey") {
			t.Fatalf("tool list must not expose tempkey: %s", name)
		}
	}
	joined := strings.Join(names, ",")
	for _, want := range []string{"kisama_baseinfo", "kisama_exec", "kisama_file_list", "kisama_task_log_summary"} {
		if !strings.Contains(joined, want) {
			t.Fatalf("tools/list missing %s: %s", want, joined)
		}
	}

	if err := os.WriteFile(filepath.Join(root, "hello.txt"), []byte("mcp-hello"), 0o644); err != nil {
		t.Fatalf("write hello.txt: %v", err)
	}
	fileList := mcpToolCall(t, svc, token, "kisama_file_list", map[string]any{"path": "."})
	if fileList["isError"] != false {
		t.Fatalf("file_list isError = %v result=%v", fileList["isError"], fileList)
	}
	structured, _ := fileList["structuredContent"].(map[string]any)
	files, _ := structured["files"].([]any)
	found := false
	for _, raw := range files {
		entry, _ := raw.(map[string]any)
		if entry["name"] == "hello.txt" {
			found = true
		}
	}
	if !found {
		t.Fatalf("file_list missing hello.txt: %v", structured)
	}

	execRes := mcpToolCall(t, svc, token, "kisama_exec", map[string]any{"cmd": "echo mcp-go"})
	if execRes["isError"] != false {
		t.Fatalf("exec isError = %v result=%v", execRes["isError"], execRes)
	}
	execStructured, _ := execRes["structuredContent"].(map[string]any)
	if !strings.Contains(execStructured["result"].(string), "mcp-go") {
		t.Fatalf("exec result = %v", execStructured["result"])
	}

	// 非 JSON 响应 (文件下载裸流) 包装为 base64, 超 1MiB 输出截断
	bigPath := filepath.Join(root, "big.bin")
	bigContent := bytes.Repeat([]byte("a"), 1024*1024+1000)
	if err := os.WriteFile(bigPath, bigContent, 0o644); err != nil {
		t.Fatalf("write big.bin: %v", err)
	}
	download := mcpToolCall(t, svc, token, "kisama_file_download", map[string]any{"path": "big.bin"})
	if download["truncated"] != true {
		t.Fatalf("download should truncate >1MiB output, got keys=%v", download)
	}
	var truncatedMarker map[string]any
	if rawStructured, ok := download["structuredContent"].(map[string]any); ok {
		truncatedMarker = rawStructured
	}
	if truncatedMarker["truncated"] != true {
		t.Fatalf("truncated structuredContent = %v", download["structuredContent"])
	}

	// 小文件下载: 非 JSON 包装字段完整, base64 可解码
	small := mcpToolCall(t, svc, token, "kisama_file_download", map[string]any{"path": "hello.txt"})
	smallStructured, _ := small["structuredContent"].(map[string]any)
	if smallStructured["encoding"] != "base64" || smallStructured["content_type"] != "application/octet-stream" {
		t.Fatalf("download wrapper = %v", smallStructured)
	}
	decoded, err := base64.StdEncoding.DecodeString(smallStructured["content"].(string))
	if err != nil || string(decoded) != "mcp-hello" {
		t.Fatalf("download decoded content = %q err=%v", string(decoded), err)
	}

	// baseinfo 剥离 session_key / noise_key
	baseinfo := mcpToolCall(t, svc, token, "kisama_baseinfo", map[string]any{})
	if baseinfo["isError"] != false {
		t.Fatalf("baseinfo isError = %v result=%v", baseinfo["isError"], baseinfo)
	}
	baseinfoStructured, _ := baseinfo["structuredContent"].(map[string]any)
	if _, exists := baseinfoStructured["session_key"]; exists {
		t.Fatalf("baseinfo must strip session_key: %v", baseinfoStructured)
	}
	if _, exists := baseinfoStructured["noise_key"]; exists {
		t.Fatalf("baseinfo must strip noise_key: %v", baseinfoStructured)
	}

	// resources
	resList := mcpJSONRequest(t, svc, map[string]any{"jsonrpc": "2.0", "id": 21, "method": "resources/list"}, token, nil)
	if resList.status != http.StatusOK {
		t.Fatalf("resources/list status = %d", resList.status)
	}
	resListResult, _ := resList.json["result"].(map[string]any)
	resources, _ := resListResult["resources"].([]any)
	if len(resources) != 3 {
		t.Fatalf("Go resource count = %d, want 3", len(resources))
	}
	resRead := mcpJSONRequest(t, svc, map[string]any{
		"jsonrpc": "2.0", "id": 22, "method": "resources/read",
		"params": map[string]any{"uri": "kisama-agent://status"},
	}, token, nil)
	if resRead.status != http.StatusOK {
		t.Fatalf("resources/read status = %d body=%s", resRead.status, string(resRead.body))
	}
	resReadResult, _ := resRead.json["result"].(map[string]any)
	contents, _ := resReadResult["contents"].([]any)
	if len(contents) != 1 {
		t.Fatalf("resources/read contents = %v", resReadResult)
	}
	first, _ := contents[0].(map[string]any)
	text, _ := first["text"].(string)
	if !strings.Contains(text, `"status"`) {
		t.Fatalf("status resource text = %.80s", text)
	}

	// 写/执行工具联动: 创建目录 -> 上传 -> 删除
	mkdir := mcpToolCall(t, svc, token, "kisama_file_mkdir", map[string]any{"path": "sub"})
	if mkdir["isError"] != false {
		t.Fatalf("mkdir isError = %v result=%v", mkdir["isError"], mkdir)
	}
	upload := mcpToolCall(t, svc, token, "kisama_file_upload", map[string]any{
		"path": "sub", "filename": "up.txt", "content": base64.StdEncoding.EncodeToString([]byte("uploaded")),
	})
	if upload["isError"] != false {
		t.Fatalf("upload isError = %v result=%v", upload["isError"], upload)
	}
	cat := mcpToolCall(t, svc, token, "kisama_file_cat", map[string]any{"path": "sub/up.txt"})
	catStructured, _ := cat["structuredContent"].(map[string]any)
	if catStructured["content"] != "uploaded" {
		t.Fatalf("cat content = %v", catStructured["content"])
	}
	del := mcpToolCall(t, svc, token, "kisama_file_delete", map[string]any{"paths": []string{"sub/up.txt"}})
	if del["isError"] != false {
		t.Fatalf("delete isError = %v result=%v", del["isError"], del)
	}
	if _, err := os.Stat(filepath.Join(root, "sub", "up.txt")); !os.IsNotExist(err) {
		t.Fatalf("deleted file still exists: %v", err)
	}

	// 任务工具: 日志 kind 路径占位符 resolve 到 Go 显式路由
	onetime := mcpToolCall(t, svc, token, "kisama_task_onetime_get", map[string]any{})
	if onetime["isError"] != false {
		t.Fatalf("task_onetime_get isError = %v result=%v", onetime["isError"], onetime)
	}
	logs := mcpToolCall(t, svc, token, "kisama_task_log_get", map[string]any{"kind": "onetime", "limit": 5})
	if logs["isError"] != false {
		t.Fatalf("task_log_get isError = %v result=%v", logs["isError"], logs)
	}
}
