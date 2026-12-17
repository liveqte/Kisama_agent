package handlers

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/logger"
	"github.com/liveqte/kisama_agent/go/middleware"
)

// MCP (Model Context Protocol) Streamable HTTP 适配 (docs/mcp.MD)
// - 认证复用 /api/tempkey 扁平字段 mcp_token (Bearer, 仅 /mcp 与 /api/mcp 有效)
// - 无状态 JSON-RPC 2.0, application/json, 兼容 2026-07-28 与 2025-11-25
// - 工具调用经进程内 router.ServeHTTP 重入复用既有 /api/* 业务处理函数
// - 不暴露 /api/tempkey (防自我续期) 与终端 WS / 反代数据面
const (
	MCPProtocolVersionModern = "2026-07-28"
	MCPProtocolVersionLegacy = "2025-11-25"
	MCPMaxRequestBytes       = 8 * 1024 * 1024
	MCPMaxOutputBytes        = 1024 * 1024
)

var mcpProtocolVersions = []string{MCPProtocolVersionModern, MCPProtocolVersionLegacy}

type mcpInvalidParams struct {
	message string
}

func (e *mcpInvalidParams) Error() string { return e.message }

type mcpToolSpec struct {
	Name        string
	Description string
	Properties  map[string]any
	Required    []string
	Method      string
	Path        string
	BodyMode    string // "", "args", "raw"
	BodyField   string
	QueryArgs   []string
	ReadOnly    bool
	Destructive bool
}

type mcpResourceSpec struct {
	URI         string
	Name        string
	Description string
	MimeType    string
	Tool        string
}

func mcpStr(desc string) map[string]any {
	return map[string]any{"type": "string", "description": desc}
}

func mcpBool(desc string, def ...bool) map[string]any {
	schema := map[string]any{"type": "boolean", "description": desc}
	if len(def) > 0 {
		schema["default"] = def[0]
	}
	return schema
}

func mcpInt(desc string, def ...int) map[string]any {
	schema := map[string]any{"type": "integer", "description": desc}
	if len(def) > 0 {
		schema["default"] = def[0]
	}
	return schema
}

func mcpArr(desc string, items any) map[string]any {
	return map[string]any{"type": "array", "items": items, "description": desc}
}

func mcpObj(desc string, additionalProperties any) map[string]any {
	schema := map[string]any{"type": "object", "description": desc}
	if additionalProperties != nil {
		schema["additionalProperties"] = additionalProperties
	}
	return schema
}

func mcpEnum(desc string, values ...string) map[string]any {
	return map[string]any{"type": "string", "enum": values, "description": desc}
}

func mcpTool(name, description string, properties map[string]any, required []string,
	method, path string, readOnly, destructive bool) *mcpToolSpec {
	return &mcpToolSpec{
		Name:        name,
		Description: description,
		Properties:  properties,
		Required:    required,
		Method:      method,
		Path:        path,
		ReadOnly:    readOnly,
		Destructive: destructive,
	}
}

func buildMCPTools() []*mcpToolSpec {
	tools := []*mcpToolSpec{
		mcpTool("kisama_baseinfo", "获取代理端基础信息 (已剥离 session_key/noise_key)",
			map[string]any{}, nil, "GET", "/api/baseinfo", true, false),
		mcpTool("kisama_status", "获取代理端实时监控状态 (CPU/内存/磁盘/网络)",
			map[string]any{}, nil, "GET", "/api/status", true, false),
		mcpTool("kisama_exec", "在代理端执行一条非交互式系统命令 (破坏性)",
			map[string]any{
				"cmd": mcpStr("要执行的命令"),
				"cwd": mcpStr("工作目录 (可选)"),
				"env": mcpObj("额外环境变量 (可选)", mcpStr("环境变量值")),
			}, []string{"cmd"}, "POST", "/api/exec", false, true),
		mcpTool("kisama_file_list", "列出远程目录文件",
			map[string]any{
				"path":      mcpStr("目录路径"),
				"recursive": mcpBool("是否递归", false),
			}, nil, "POST", "/api/file/list", true, false),
		mcpTool("kisama_file_cat", "查看远程文本文件内容",
			map[string]any{"path": mcpStr("文件路径")}, []string{"path"},
			"POST", "/api/file/cat", true, false),
		mcpTool("kisama_file_authority_get", "查询远程路径权限",
			map[string]any{"paths": mcpArr("路径列表", mcpStr("路径"))}, []string{"paths"},
			"POST", "/api/file/authority", true, false),
		mcpTool("kisama_file_authority_set", "设置远程路径权限 (破坏性)",
			map[string]any{
				"permissions": mcpObj("路径到权限模式 (如 644) 的映射", mcpStr("权限模式")),
				"recursive":   mcpBool("是否递归", false),
			}, []string{"permissions"}, "PUT", "/api/file/authority", false, true),
		mcpTool("kisama_file_mkdir", "新建远程目录 (写入)",
			map[string]any{"path": mcpStr("新目录路径")}, []string{"path"},
			"POST", "/api/file/new", false, true),
		mcpTool("kisama_file_move", "移动/重命名远程文件或目录 (破坏性)",
			map[string]any{"mapping": mcpObj("源路径到目标路径的映射", mcpStr("目标路径"))},
			[]string{"mapping"}, "PUT", "/api/file", false, true),
		mcpTool("kisama_file_copy", "复制远程文件或目录 (写入)",
			map[string]any{"mapping": mcpObj("源路径到目标路径的映射", mcpStr("目标路径"))},
			[]string{"mapping"}, "POST", "/api/file/cp", false, true),
		mcpTool("kisama_file_delete", "删除远程文件或目录 (破坏性)",
			map[string]any{"paths": mcpArr("待删除路径列表", mcpStr("路径"))}, []string{"paths"},
			"DELETE", "/api/file", false, true),
		mcpTool("kisama_file_upload", "上传文件内容 (base64, 支持分块) (破坏性)",
			map[string]any{
				"path":         mcpStr("目标目录路径"),
				"filename":     mcpStr("文件名"),
				"content":      mcpStr("文件内容 base64"),
				"chunk_id":     mcpInt("分块索引 (可选)"),
				"total_chunks": mcpInt("总分块数 (可选)"),
			}, []string{"path", "content"}, "POST", "/api/file", false, true),
		mcpTool("kisama_file_download", "下载远程文件 (返回 base64 内容)",
			map[string]any{"path": mcpStr("文件路径")}, []string{"path"},
			"POST", "/api/file/download", true, false),
		mcpTool("kisama_file_zip", "创建或覆盖 ZIP 压缩包 (写入)",
			map[string]any{
				"path":  mcpStr("目标 zip 路径"),
				"items": mcpArr("待压缩条目", mcpStr("条目")),
				"flat":  mcpBool("目录内容不带顶层前缀", false),
			}, []string{"path", "items"}, "POST", "/api/file/zip", false, true),
		mcpTool("kisama_file_unzip", "解压 ZIP 压缩包 (破坏性)",
			map[string]any{
				"path":      mcpStr("zip 路径"),
				"dest_path": mcpStr("解压目标目录 (可选)"),
				"overwrite": mcpBool("是否覆盖已有文件", true),
				"entries":   mcpArr("仅解压匹配条目", mcpStr("条目")),
			}, []string{"path"}, "POST", "/api/file/unzip", false, true),
		mcpTool("kisama_task_onetime_get", "获取启动任务列表",
			map[string]any{}, nil, "GET", "/api/task/onetime", true, false),
		mcpTool("kisama_task_onetime_set", "设置启动任务整表 (破坏性)",
			map[string]any{"tasks": mcpArr("启动任务脚本列表", mcpStr("脚本"))},
			[]string{"tasks"}, "POST", "/api/task/onetime", false, true),
		mcpTool("kisama_task_onetime_execute", "手动触发启动任务执行 (破坏性)",
			map[string]any{}, nil, "POST", "/api/task/onetime/execute", false, true),
		mcpTool("kisama_task_cron_get", "获取定时任务映射",
			map[string]any{}, nil, "GET", "/api/task/cron", true, false),
		mcpTool("kisama_task_cron_set", "设置定时任务整表 (破坏性)",
			map[string]any{"tasks": mcpObj("Cron 表达式到命令的映射", mcpStr("命令"))},
			[]string{"tasks"}, "POST", "/api/task/cron", false, true),
		mcpTool("kisama_task_status", "获取任务模块与持久化状态",
			map[string]any{}, nil, "GET", "/api/task/status", true, false),
		mcpTool("kisama_task_log_get", "查询任务执行日志",
			map[string]any{
				"kind":  mcpEnum("日志类型", "onetime", "cron"),
				"limit": mcpInt("返回条数 1-100", 100),
			}, []string{"kind"}, "GET", "/api/task/log/{kind}", true, false),
		mcpTool("kisama_task_log_clear", "清空任务执行日志 (破坏性)",
			map[string]any{"kind": mcpEnum("日志类型", "onetime", "cron")},
			[]string{"kind"}, "DELETE", "/api/task/log/{kind}", false, true),
		mcpTool("kisama_task_log_summary", "获取任务日志统计摘要",
			map[string]any{}, nil, "GET", "/api/task/log/summary", true, false),
	}

	// 请求体映射: Go 版路由的 JSON 请求体形态与 Python/JS 版一致
	bodyModes := map[string]struct{ mode, field string }{
		"kisama_exec":               {"args", ""},
		"kisama_file_list":          {"args", ""},
		"kisama_file_cat":           {"args", ""},
		"kisama_file_authority_get": {"args", ""},
		"kisama_file_authority_set": {"args", ""},
		"kisama_file_mkdir":         {"args", ""},
		"kisama_file_move":          {"raw", "mapping"},
		"kisama_file_copy":          {"raw", "mapping"},
		"kisama_file_delete":        {"args", ""},
		"kisama_file_upload":        {"args", ""},
		"kisama_file_download":      {"args", ""},
		"kisama_file_zip":           {"args", ""},
		"kisama_file_unzip":         {"args", ""},
		"kisama_task_onetime_set":   {"raw", "tasks"},
		"kisama_task_cron_set":      {"raw", "tasks"},
	}
	for _, spec := range tools {
		if bm, ok := bodyModes[spec.Name]; ok {
			spec.BodyMode = bm.mode
			spec.BodyField = bm.field
		}
		if spec.Name == "kisama_task_log_get" {
			spec.QueryArgs = []string{"limit"}
		}
	}
	return tools
}

var mcpResources = []*mcpResourceSpec{
	{URI: "kisama-agent://baseinfo", Name: "baseinfo", Description: "代理端基础信息 (已脱敏)", MimeType: "application/json", Tool: "kisama_baseinfo"},
	{URI: "kisama-agent://status", Name: "status", Description: "代理端实时状态", MimeType: "application/json", Tool: "kisama_status"},
	{URI: "kisama-agent://task/log/summary", Name: "task-log-summary", Description: "任务日志统计摘要", MimeType: "application/json", Tool: "kisama_task_log_summary"},
}

func mcpToolPublic(spec *mcpToolSpec) map[string]any {
	inputSchema := map[string]any{"type": "object", "properties": spec.Properties}
	if len(spec.Required) > 0 {
		inputSchema["required"] = spec.Required
	}
	return map[string]any{
		"name":        spec.Name,
		"description": spec.Description,
		"inputSchema": inputSchema,
		"annotations": map[string]any{
			"title":           spec.Name,
			"readOnlyHint":    spec.ReadOnly,
			"destructiveHint": spec.Destructive,
			"openWorldHint":   false,
		},
	}
}

func mcpResourcePublic(spec *mcpResourceSpec) map[string]any {
	return map[string]any{
		"uri":         spec.URI,
		"name":        spec.Name,
		"description": spec.Description,
		"mimeType":    spec.MimeType,
	}
}

func mcpValidateArgs(spec *mcpToolSpec, args map[string]any) error {
	if args == nil {
		args = map[string]any{}
	}
	for _, req := range spec.Required {
		value, ok := args[req]
		if !ok || value == nil {
			return &mcpInvalidParams{message: "Missing required argument: " + req}
		}
	}
	for key, value := range args {
		if value == nil {
			continue
		}
		rawSchema, ok := spec.Properties[key]
		if !ok {
			continue
		}
		schema, ok := rawSchema.(map[string]any)
		if !ok {
			continue
		}
		expected, _ := schema["type"].(string)
		if !mcpValueMatchesType(expected, value) {
			return &mcpInvalidParams{message: "Invalid type for argument: " + key}
		}
		if values, ok := schema["enum"].([]string); ok {
			text, isString := value.(string)
			if !isString {
				return &mcpInvalidParams{message: "Invalid type for argument: " + key}
			}
			found := false
			for _, candidate := range values {
				if text == candidate {
					found = true
					break
				}
			}
			if !found {
				return &mcpInvalidParams{message: "Invalid value for argument: " + key}
			}
		}
	}
	return nil
}

func mcpValueMatchesType(expected string, value any) bool {
	switch expected {
	case "string":
		_, ok := value.(string)
		return ok
	case "boolean":
		_, ok := value.(bool)
		return ok
	case "integer":
		switch v := value.(type) {
		case json.Number:
			_, err := v.Int64()
			return err == nil
		case float64:
			return v == math.Trunc(v)
		case int, int64, int32:
			return true
		}
		return false
	case "number":
		switch value.(type) {
		case json.Number, float64, int, int64, int32:
			return true
		}
		return false
	case "array":
		_, ok := value.([]any)
		return ok
	case "object":
		_, ok := value.(map[string]any)
		return ok
	}
	return true
}

func mcpPlaceholders(path string) []string {
	var names []string
	for {
		start := strings.Index(path, "{")
		if start < 0 {
			break
		}
		end := strings.Index(path[start:], "}")
		if end < 0 {
			break
		}
		names = append(names, path[start+1:start+end])
		path = path[start+end+1:]
	}
	return names
}

func mcpDecodeJSON(raw []byte) (any, error) {
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.UseNumber()
	var value any
	if err := decoder.Decode(&value); err != nil {
		return nil, err
	}
	var trailing any
	if err := decoder.Decode(&trailing); err != io.EOF {
		if err == nil {
			return nil, errors.New("unexpected trailing JSON value")
		}
		return nil, err
	}
	return value, nil
}

func mcpDispatch(router *gin.Engine, method, path string, query url.Values, body any) (int, string, []byte, error) {
	var reader io.Reader
	if body != nil {
		raw, err := json.Marshal(body)
		if err != nil {
			return 0, "", nil, err
		}
		reader = bytes.NewReader(raw)
	}
	target := path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req := httptest.NewRequest(method, target, reader)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	req = req.WithContext(middleware.WithInternalMCP(req.Context()))
	recorder := httptest.NewRecorder()
	router.ServeHTTP(recorder, req)
	return recorder.Code, recorder.Header().Get("Content-Type"), recorder.Body.Bytes(), nil
}

func mcpCallTool(router *gin.Engine, spec *mcpToolSpec, args map[string]any) (any, bool, error) {
	if args == nil {
		args = map[string]any{}
	}
	if err := mcpValidateArgs(spec, args); err != nil {
		return nil, false, err
	}
	path := spec.Path
	for _, key := range mcpPlaceholders(path) {
		value, ok := args[key]
		if !ok || value == nil {
			return nil, false, &mcpInvalidParams{message: "Missing required argument: " + key}
		}
		path = strings.ReplaceAll(path, "{"+key+"}", fmt.Sprint(value))
	}
	query := url.Values{}
	for _, key := range spec.QueryArgs {
		if value, ok := args[key]; ok && value != nil {
			query.Set(key, fmt.Sprint(value))
		}
	}
	var body any
	switch spec.BodyMode {
	case "args":
		payload := map[string]any{}
		for key, value := range args {
			if _, ok := spec.Properties[key]; ok {
				payload[key] = value
			}
		}
		body = payload
	case "raw":
		raw, ok := args[spec.BodyField]
		if !ok {
			return nil, false, &mcpInvalidParams{message: "Missing required argument: " + spec.BodyField}
		}
		body = raw
	}
	status, contentType, raw, err := mcpDispatch(router, spec.Method, path, query, body)
	if err != nil {
		return nil, false, err
	}
	var data any
	if strings.Contains(strings.ToLower(contentType), "application/json") {
		if len(bytes.TrimSpace(raw)) == 0 {
			data = map[string]any{}
		} else if decoded, decodeErr := mcpDecodeJSON(raw); decodeErr == nil {
			data = decoded
		} else {
			data = map[string]any{"raw": string(raw)}
		}
	} else {
		statusText := "ok"
		if status >= 400 {
			statusText = "error"
		}
		data = map[string]any{
			"status":       statusText,
			"http_status":  status,
			"content_type": contentType,
			"encoding":     "base64",
			"content":      base64.StdEncoding.EncodeToString(raw),
			"size":         len(raw),
		}
	}
	if spec.Name == "kisama_baseinfo" {
		if object, ok := data.(map[string]any); ok {
			delete(object, "session_key")
			delete(object, "noise_key")
		}
	}
	return data, status >= 400, nil
}

func mcpTruncateUTF8(raw []byte, limit int) []byte {
	if len(raw) <= limit {
		return raw
	}
	cut := raw[:limit]
	for len(cut) > 0 && !utf8.Valid(cut) {
		cut = cut[:len(cut)-1]
	}
	return cut
}

func mcpToolResult(data any, isError bool) map[string]any {
	text, err := json.Marshal(data)
	if err != nil {
		text = []byte(fmt.Sprintf("%v", data))
	}
	truncated := false
	if len(text) > MCPMaxOutputBytes {
		text = append(mcpTruncateUTF8(text, MCPMaxOutputBytes), []byte("\n...[truncated]")...)
		truncated = true
	}
	result := map[string]any{
		"content": []any{map[string]any{"type": "text", "text": string(text)}},
		"isError": isError,
	}
	if truncated {
		result["truncated"] = true
		result["structuredContent"] = map[string]any{"truncated": true}
	} else {
		result["structuredContent"] = data
	}
	return result
}

func mcpServerCapabilities() map[string]any {
	return map[string]any{
		"tools":     map[string]any{"listChanged": false},
		"resources": map[string]any{"subscribe": false, "listChanged": false},
	}
}

func mcpServerInfo(cfg *config.Config) map[string]any {
	version := ""
	if cfg != nil {
		version = cfg.AgentVersion
	}
	return map[string]any{"name": "kisama-agent", "version": version}
}

func mcpWriteError(c *gin.Context, id any, code int, message string, status int) {
	c.JSON(status, map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"error":   map[string]any{"code": code, "message": message},
	})
}

func mcpWriteSuccess(c *gin.Context, id any, result map[string]any, modern bool) {
	if modern {
		if _, ok := result["resultType"]; !ok {
			result["resultType"] = "complete"
		}
	}
	c.JSON(http.StatusOK, map[string]any{"jsonrpc": "2.0", "id": id, "result": result})
}

func mcpStringParam(params map[string]any, key string) (string, bool) {
	value, ok := params[key]
	if !ok {
		return "", false
	}
	text, ok := value.(string)
	return text, ok
}

// NewMCPHandler 构造 /mcp 与 /api/mcp 的 gin handler。
// router 用于进程内重入调用既有 /api/* 路由 (context 标记不可被外部伪造)。
func NewMCPHandler(cfg *config.Config, router *gin.Engine) gin.HandlerFunc {
	tools := buildMCPTools()
	toolMap := make(map[string]*mcpToolSpec, len(tools))
	for _, spec := range tools {
		toolMap[spec.Name] = spec
	}
	resourceMap := make(map[string]*mcpResourceSpec, len(mcpResources))
	for _, resource := range mcpResources {
		resourceMap[resource.URI] = resource
	}

	return func(c *gin.Context) {
		defer func() {
			if recovered := recover(); recovered != nil {
				logger.Errorf("[MCP] handler panic: %v", recovered)
				if !c.Writer.Written() {
					mcpWriteError(c, nil, -32603, "Internal error", http.StatusOK)
				}
			}
		}()

		raw, err := io.ReadAll(io.LimitReader(c.Request.Body, MCPMaxRequestBytes+1))
		if err != nil {
			mcpWriteError(c, nil, -32700, "Parse error", http.StatusBadRequest)
			return
		}
		if len(raw) > MCPMaxRequestBytes {
			mcpWriteError(c, nil, -32600, "Request body too large", http.StatusRequestEntityTooLarge)
			return
		}
		if len(raw) == 0 {
			// 空请求体按 Invalid Request (-32600) 统一口径；空白/非法 JSON 仍按 Parse error (-32700)
			mcpWriteError(c, nil, -32600, "Invalid Request", http.StatusBadRequest)
			return
		}
		payload, err := mcpDecodeJSON(raw)
		if err != nil {
			mcpWriteError(c, nil, -32700, "Parse error", http.StatusBadRequest)
			return
		}
		if _, isBatch := payload.([]any); isBatch {
			mcpWriteError(c, nil, -32600, "Batch requests are not supported", http.StatusBadRequest)
			return
		}
		request, ok := payload.(map[string]any)
		if !ok {
			mcpWriteError(c, nil, -32600, "Invalid Request", http.StatusBadRequest)
			return
		}
		id, hasID := request["id"]
		if !hasID {
			id = nil
		}
		method, methodOK := request["method"].(string)
		jsonrpc, _ := request["jsonrpc"].(string)
		if jsonrpc != "2.0" || !methodOK || method == "" {
			mcpWriteError(c, id, -32600, "Invalid Request", http.StatusBadRequest)
			return
		}
		if !hasID {
			// JSON-RPC 通知不回响应体 (含 notifications/initialized) -> HTTP 202 空体
			c.Status(http.StatusAccepted)
			return
		}

		protocolHeader := c.GetHeader("MCP-Protocol-Version")
		if protocolHeader != "" {
			supported := false
			for _, version := range mcpProtocolVersions {
				if protocolHeader == version {
					supported = true
					break
				}
			}
			if !supported {
				mcpWriteError(c, id, -32000, "Unsupported protocol version: "+protocolHeader, http.StatusBadRequest)
				return
			}
		}
		modern := protocolHeader == MCPProtocolVersionModern
		if methodHeader := c.GetHeader("Mcp-Method"); methodHeader != "" && methodHeader != method {
			mcpWriteError(c, id, -32020, "HeaderMismatch", http.StatusBadRequest)
			return
		}
		params := map[string]any{}
		if rawParams, exists := request["params"]; exists && rawParams != nil {
			paramMap, isMap := rawParams.(map[string]any)
			if !isMap {
				mcpWriteError(c, id, -32602, "Invalid params", http.StatusOK)
				return
			}
			params = paramMap
		}
		if nameHeader := c.GetHeader("Mcp-Name"); nameHeader != "" {
			expected := ""
			hasExpected := false
			if method == "tools/call" {
				expected, hasExpected = mcpStringParam(params, "name")
			} else if method == "resources/read" {
				expected, hasExpected = mcpStringParam(params, "uri")
			}
			if hasExpected && nameHeader != expected {
				mcpWriteError(c, id, -32020, "HeaderMismatch", http.StatusBadRequest)
				return
			}
		}

		switch method {
		case "initialize":
			requested, _ := params["protocolVersion"].(string)
			if requested == "" {
				requested = MCPProtocolVersionLegacy
			}
			negotiated := MCPProtocolVersionLegacy
			for _, version := range mcpProtocolVersions {
				if requested == version {
					negotiated = version
					break
				}
			}
			if requested == MCPProtocolVersionModern {
				modern = true
			}
			mcpWriteSuccess(c, id, map[string]any{
				"protocolVersion": negotiated,
				"capabilities":    mcpServerCapabilities(),
				"serverInfo":      mcpServerInfo(cfg),
			}, modern)
		case "server/discover":
			mcpWriteSuccess(c, id, map[string]any{
				"protocolVersions": append([]string{}, mcpProtocolVersions...),
				"capabilities":     mcpServerCapabilities(),
				"serverInfo":       mcpServerInfo(cfg),
			}, true)
		case "ping":
			mcpWriteSuccess(c, id, map[string]any{}, modern)
		case "tools/list":
			publicTools := make([]map[string]any, 0, len(tools))
			for _, spec := range tools {
				publicTools = append(publicTools, mcpToolPublic(spec))
			}
			mcpWriteSuccess(c, id, map[string]any{
				"tools":      publicTools,
				"ttlMs":      0,
				"cacheScope": "private",
			}, modern)
		case "tools/call":
			name, ok := mcpStringParam(params, "name")
			if !ok || name == "" {
				mcpWriteError(c, id, -32602, "Missing tool name", http.StatusOK)
				return
			}
			spec, exists := toolMap[name]
			if !exists {
				mcpWriteError(c, id, -32602, "Unknown tool: "+name, http.StatusOK)
				return
			}
			arguments := map[string]any{}
			if rawArgs, exists := params["arguments"]; exists && rawArgs != nil {
				argMap, isMap := rawArgs.(map[string]any)
				if !isMap {
					mcpWriteError(c, id, -32602, "arguments must be an object", http.StatusOK)
					return
				}
				arguments = argMap
			}
			data, isError, callErr := mcpCallTool(router, spec, arguments)
			if callErr != nil {
				var invalid *mcpInvalidParams
				if errors.As(callErr, &invalid) {
					mcpWriteError(c, id, -32602, invalid.message, http.StatusOK)
				} else {
					logger.Errorf("[MCP] 工具调用异常: %v", callErr)
					mcpWriteError(c, id, -32603, "Internal error", http.StatusOK)
				}
				return
			}
			mcpWriteSuccess(c, id, mcpToolResult(data, isError), modern)
		case "resources/list":
			publicResources := make([]map[string]any, 0, len(mcpResources))
			for _, resource := range mcpResources {
				publicResources = append(publicResources, mcpResourcePublic(resource))
			}
			mcpWriteSuccess(c, id, map[string]any{
				"resources":  publicResources,
				"ttlMs":      0,
				"cacheScope": "private",
			}, modern)
		case "resources/read":
			uri, ok := mcpStringParam(params, "uri")
			resource, exists := resourceMap[uri]
			if !ok || !exists {
				mcpWriteError(c, id, -32602, fmt.Sprintf("Unknown resource: %v", params["uri"]), http.StatusOK)
				return
			}
			spec, specOK := toolMap[resource.Tool]
			if !specOK {
				mcpWriteError(c, id, -32603, "Resource read failed", http.StatusOK)
				return
			}
			data, isError, callErr := mcpCallTool(router, spec, map[string]any{})
			if callErr != nil || isError {
				mcpWriteError(c, id, -32603, "Resource read failed", http.StatusOK)
				return
			}
			text, marshalErr := json.Marshal(data)
			if marshalErr != nil {
				mcpWriteError(c, id, -32603, "Resource read failed", http.StatusOK)
				return
			}
			mcpWriteSuccess(c, id, map[string]any{
				"contents": []any{map[string]any{
					"uri":      uri,
					"mimeType": "application/json",
					"text":     string(text),
				}},
			}, modern)
		default:
			mcpWriteError(c, id, -32601, "Method not found: "+method, http.StatusOK)
		}
	}
}
