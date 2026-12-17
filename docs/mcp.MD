# Kisama Agent MCP 接入手册（Streamable HTTP）

> 适用版本：0.7.x 起六端（py / js / go / java / java11 / php）。  
> 契约权威文档：`docs/API.MD` 第十四章（含完整字段、错误矩阵与各端实现差异）；本手册面向使用与部署，给出取证、客户端配置、协议示例、工具目录、限制与安全注意事项。

MCP（Model Context Protocol）接入让支持 Streamable HTTP 的 AI 客户端通过标准 JSON-RPC 2.0 工具/资源接口控制主机。它**复用 `/api/tempkey` 的临时授权**派生 Bearer Token，不引入新的认证体系或环境变量，也不改变原有 `/api/*` 的请求签名与响应加密协议。

---

## 1. 获取凭证（`mcp_token`）

MCP 只认一种凭证：`Authorization: Bearer <mcp_token>`。`mcp_token` 由原有的临时密钥端点签发：

```
GET /api/tempkey?ttl=<小时>[&format=short]
```

- 该端点本身受原有认证保护（控制端静态密钥 ECDSA 签名，或既有控制端/面板流程调用）；**在 `DEBUG=true` 的调试部署下**该端点匿名可调（属 DEBUG 既有暴露面）。
- 响应除原有 `ecdsa`、`ecies` 外，顶层新增两个扁平字段（全格式与 `format=short` 均返回，值完全一致）：

```json
{
  "status": "ok",
  "key_id": "3f9a0b2c4d5e6f78",
  "ttl_seconds": 86400,
  "created_at": "2026-12-17T10:00:00Z",
  "expires_at": "2026-12-18T10:00:00Z",
  "ecdsa": { "private_key": "...", "public_key": "..." },
  "ecies": { "private_key": "...", "public_key": "..." },
  "mcp_token": "<base64url 无填充 43 字符>",
  "mcp_expires_at": "2026-12-18T10:00:00Z"
}
```

- `mcp_expires_at` 恒等于顶层 `expires_at`；`mcp_token` 是 32 字节 CSPRNG 的 base64url（无填充）编码，共 43 字符。
- **同 ttl 幂等**：有效期内以相同 `ttl` 重复请求返回同一 `key_id`、同一密钥对、同一 `mcp_token`。
- **共用生命周期**：`mcp_token` 与临时密钥对同生共死——请求不同 `ttl`、临时密钥过期或重新生成时，旧密钥与旧 token 同时立即失效（过期检测还会触发原有 `session_key` / Noise 密钥轮换）。
- **PHP 懒迁移**：旧版 PHP 的激活状态文件若没有 `mcp_token`，在调用 `/api/tempkey` 时按需生成并写回，不改变已有密钥对；在调用 `/api/tempkey` 之前旧记录没有可用 token，MCP 请求会返回 401。
- **建议**：MCP 场景请显式指定**较短**的 `ttl`（1~8760 小时）。端点 25 默认 `ttl=8760`（365 天）对可写/可执行凭证过长，例如 `ttl=24` 或更短。
- **有效期/撤销**：没有独立的撤销接口。要让旧 token 立即失效，用**不同的 `ttl`** 重新请求 `/api/tempkey`（会同时轮换临时密钥并作废旧 token；请求相同 `ttl` 只会幂等返回旧 token，不能撤销）；或等待 `mcp_expires_at` 到期后重新签发。

调用 `/api/tempkey` 的方式沿用既有控制端（面板 / `tools/control.py` / `kisama-skill` 所走的签名通道）。取到响应后只需保留 `mcp_token` 与 `mcp_expires_at` 给 MCP 客户端使用；`ecdsa` / `ecies` 私钥不要交给 MCP 客户端。

---

## 2. 客户端配置

MCP 端点为单一路径，只接受 **HTTP `POST`**，无状态、无 SSE、无会话 ID：

| 使用场景 | URL |
| :--- | :--- |
| agent 直连（推荐 TLS） | `https://<agent-host>:<port>/mcp` |
| 等价别名 | `https://<agent-host>:<port>/api/mcp` |
| KMODE=3 kisama-hub 中继 | `https://<hub-host>/<KNAME>/api/mcp` |
| 局域网 / 可信内网（明文，见安全警告） | `http://<lan-ip>:<port>/mcp` |

请求头固定带：

```
Authorization: Bearer <mcp_token>
Content-Type: application/json
```

浏览器客户端跨域时会自动触发 `OPTIONS` 预检；服务端对 `/mcp`、`/api/mcp` 返回 204 与专用 CORS 头（允许 `Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host`，允许方法 `POST, OPTIONS`，不使用 Cookie / 凭证语义）。PHP 反代节点（面板节点域 `host#target[/path]`）经前置反代网关访问时，网关的预检响应需同样放行 `x-target-host` 与上述 MCP 请求头，面板生成的 MCP 配置会自动附带 `x-target-host`。

多数 MCP 客户端以 JSON 配置远程 Streamable HTTP 服务器（不同客户端字段名可能略有差异，核心是 URL + Authorization 头）：

```json
{
  "mcpServers": {
    "kisama": {
      "type": "http",
      "url": "https://agent.example.com/mcp",
      "headers": {
        "Authorization": "Bearer <mcp_token>"
      }
    }
  }
}
```

> 请勿把 token 写进 URL、query 参数、命令行历史或共享配置文件；只放在 `Authorization` 请求头里。

### curl 示例（旧版 `2025-11-25` 流程）

```bash
export MCP_URL='https://agent.example.com/mcp'
export MCP_TOKEN='<mcp_token>'

# 1) initialize（成功返回 protocolVersion / capabilities / serverInfo，不含 Mcp-Session-Id）
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"curl-demo","version":"1.0"}}}'

# 2) initialized 通知（无 id）→ HTTP 202 空体
curl -sS -o /dev/null -w '%{http_code}\n' "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"notifications/initialized"}'

# 3) 列出工具（结果恒带 ttlMs:0 / cacheScope:"private"）
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'

# 4) 调用工具
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"kisama_status","arguments":{}}}'

# 5) 读取资源
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":4,"method":"resources/read","params":{"uri":"kisama-agent://baseinfo"}}'
```

### curl 示例（现代 `2026-07-28` 流程）

```bash
# server/discover 会返回 protocolVersions: ["2026-07-28","2025-11-25"]，并恒以现代格式返回
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":10,"method":"server/discover","params":{}}'

# 现代请求头：MCP-Protocol-Version / Mcp-Method / Mcp-Name（非空时与请求体一致）
curl -sS "$MCP_URL" \
  -H "Authorization: Bearer $MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/call" \
  -H "Mcp-Name: kisama_baseinfo" \
  -d '{"jsonrpc":"2.0","id":11,"method":"tools/call","params":{"name":"kisama_baseinfo","arguments":{}}}'
```

现代流程下每个成功结果的 `result` 含 `"resultType":"complete"`；`Mcp-Method`/`Mcp-Name` 与请求体不一致时返回 HTTP 400 + JSON-RPC `-32020 HeaderMismatch`，不支持的 `MCP-Protocol-Version` 返回 HTTP 400 + `-32000`。

### 方法与 HTTP 行为速查

- 支持方法：`initialize`、`server/discover`、`ping`、`tools/list`、`tools/call`、`resources/list`、`resources/read`；其他方法 → `-32601 Method not found`（HTTP 200）。
- 无 `id` 的通知 → HTTP 202 空体。
- `GET` / `DELETE` / `PUT` / `PATCH` → HTTP 405，`Allow: POST, OPTIONS`。
- `OPTIONS` → HTTP 204（无需认证，带 MCP 专用 CORS 头）。
- 缺失/无效/过期 Bearer → HTTP 401，`WWW-Authenticate: Bearer realm="kisama-mcp"`。
- 响应恒为明文 `application/json`，不带 `x-encrypted`、不带 `x-agent-version`（包括错误与 `DEBUG` / PHP `PLAIN_MODE` 部署）。

---

## 3. 工具与资源目录

工具按端实际能力过滤：`py / js / java / java11` 各有 **35 个工具 / 6 个资源**；`go` 有 **24 个工具 / 3 个资源**（无 Argo / Hub / 反代配置）；`php` 有 **15 个工具 / 2 个资源**（仅 baseinfo / status / exec / 文件；无任务 / Argo / Hub / 反代配置）。不存在的工具不会出现在 `tools/list`，调用会返回 `-32602 Unknown tool`。

所有工具都带 `annotations`：`readOnlyHint`（只读）、`destructiveHint`（破坏性/写入）、`openWorldHint: false`。参数名与语义对齐原 `/api/*` 路由（完整字段见 `docs/API.MD` 十四 14.4）。

### 3.1 工具清单

| 工具 | 参数（`*` 为必填） | 对齐端点 | 可用端 |
| :--- | :--- | :--- | :--- |
| `kisama_baseinfo` | 无 | `GET /api/baseinfo`（已剥离 `session_key`/`noise_key`） | 全部六端 |
| `kisama_status` | 无 | `GET /api/status` | 全部六端 |
| `kisama_exec` | `cmd`*、`cwd`、`env`（字符串键值映射） | `POST /api/exec` | 全部六端 |
| `kisama_file_list` | `path`（默认 `.`）、`recursive`（默认 false；**PHP 不支持 recursive**） | `POST /api/file/list` | 全部六端 |
| `kisama_file_cat` | `path`* | `POST /api/file/cat` | 全部六端 |
| `kisama_file_authority_get` | `paths`*（字符串数组） | `POST /api/file/authority` | 全部六端 |
| `kisama_file_authority_set` | `permissions`*（路径 → 权限模式，如 `644`）、`recursive`（默认 false；**PHP 不支持 recursive**） | `PUT /api/file/authority` | 全部六端 |
| `kisama_file_mkdir` | `path`* | `POST /api/file/new` | 全部六端 |
| `kisama_file_move` | `mapping`*（源路径 → 目标路径映射） | `PUT /api/file` | 全部六端 |
| `kisama_file_copy` | `mapping`* | `POST /api/file/cp` | 全部六端 |
| `kisama_file_delete` | `paths`*（字符串数组） | `DELETE /api/file` | 全部六端 |
| `kisama_file_upload` | `path`*、`content`*（base64）、`filename`、`chunk_id`、`total_chunks` | `POST /api/file` | 全部六端 |
| `kisama_file_download` | `path`* | `POST /api/file/download` | 全部六端 |
| `kisama_file_zip` | `path`*、`items`*（字符串数组）、`flat`（默认 false） | `POST /api/file/zip` | 全部六端 |
| `kisama_file_unzip` | `path`*、`dest_path`、`overwrite`（默认 true）、`entries`（字符串数组） | `POST /api/file/unzip` | 全部六端 |
| `kisama_task_onetime_get` | 无 | `GET /api/task/onetime` | py/js/go/java/java11 |
| `kisama_task_onetime_set` | `tasks`*（脚本字符串数组） | `POST /api/task/onetime` | py/js/go/java/java11 |
| `kisama_task_onetime_execute` | 无 | `POST /api/task/onetime/execute` | py/js/go/java/java11 |
| `kisama_task_cron_get` | 无 | `GET /api/task/cron` | py/js/go/java/java11 |
| `kisama_task_cron_set` | `tasks`*（cron 表达式 → 命令映射） | `POST /api/task/cron` | py/js/go/java/java11 |
| `kisama_task_status` | 无 | `GET /api/task/status` | py/js/go/java/java11 |
| `kisama_task_log_get` | `kind`*（`onetime`/`cron`）、`limit`（默认 100，1-100） | `GET /api/task/log/{kind}?limit=` | py/js/go/java/java11 |
| `kisama_task_log_clear` | `kind`*（`onetime`/`cron`） | `DELETE /api/task/log/{kind}` | py/js/go/java/java11 |
| `kisama_task_log_summary` | 无 | `GET /api/task/log/summary` | py/js/go/java/java11 |
| `kisama_argo_list` | 无 | `GET /api/argo` | py/js/java/java11 |
| `kisama_argo_create` | `port`、`duplicate`、`quic`、`shz`、`shz_name`、`shz_key` | `POST /api/argo` | py/js/java/java11 |
| `kisama_argo_delete` | `port`*、`tunnel_domain` | `DELETE /api/argo` | py/js/java/java11 |
| `kisama_argo_bind` | `port`*、`tunnel_domain`、`shz_name`、`shz_key` | `POST /api/argo/bind` | py/js/java/java11 |
| `kisama_argo_unbind` | `port`*、`tunnel_domain` | `DELETE /api/argo/bind` | py/js/java/java11 |
| `kisama_hub_status` | 无 | `GET /api/hub` | py/js/java/java11 |
| `kisama_hub_register` | `hub`*、`kname`*、`ports`（整数数组）、`group` | `POST /api/hub` | py/js/java/java11 |
| `kisama_hub_unregister` | `kname`* | `DELETE /api/hub` | py/js/java/java11 |
| `kisama_proxy_config_get` | 无 | `GET /api/proxy/config` | py/js/java/java11 |
| `kisama_proxy_config_set` | `ports`*（整数数组）、`scope`（`local`/`hub`，缺省 `local`） | `POST /api/proxy/config` | py/js/java/java11 |
| `kisama_proxy_config_clear` | `scope`（`local`/`hub`，缺省全部） | `DELETE /api/proxy/config` | py/js/java/java11 |

### 3.2 资源清单（只读）

| URI | 名称 | 内容 | 可用端 |
| :--- | :--- | :--- | :--- |
| `kisama-agent://baseinfo` | `baseinfo` | 基础信息（已剥离 `session_key`/`noise_key`） | 全部六端 |
| `kisama-agent://status` | `status` | 实时监控状态 | 全部六端 |
| `kisama-agent://task/log/summary` | `task-log-summary` | 任务日志统计摘要 | py/js/go/java/java11 |
| `kisama-agent://argo` | `argo` | 临时隧道列表 | py/js/java/java11 |
| `kisama-agent://hub` | `hub` | hub 中继状态 | py/js/java/java11 |
| `kisama-agent://proxy/config` | `proxy-config` | 反代白名单配置 | py/js/java/java11 |

`resources/read` 返回 `{"contents":[{"uri":"...","mimeType":"application/json","text":"<完整 JSON 文本>"}]}`，不套用 1 MiB 工具输出截断。

### 3.3 明确不暴露的能力

- **`/api/tempkey`**：不提供任何签发 / 续期 / 撤销工具，防止 AI 用 MCP 权限自我派生新凭证。续期或轮换需控制端经原有签名通道调用 `/api/tempkey`。
- **超级终端 `/api/ws/terminal`**：WS 交互式终端，v1 不纳入。
- **本地反代数据面 `/api/proxy/{port}/*`、`/api/proxyws/{port}/*`**：v1 不提供流式 / WS / 单次 HTTP 透传工具；仅 `/api/proxy/config` 白名单管理有 3 个工具。
- **SSE / 流式响应 / 会话订阅**：传输为单次请求-响应。

### 3.4 结果、脱敏与能力边界

- 工具调用结果统一为：

```json
{
  "content": [{ "type": "text", "text": "<数据 JSON 字符串>" }],
  "isError": false,
  "structuredContent": { "...": "底层路由返回的数据对象" }
}
```

- 底层路由返回 HTTP ≥ 400 时 JSON-RPC 仍是成功响应，`result.isError` 为 `true`，`content`/`structuredContent` 携带底层错误数据；参数缺失、类型/枚举不符、未知工具或资源返回 JSON-RPC `-32602`。
- `kisama_baseinfo` 及 `kisama-agent://baseinfo` 恒剥离 `session_key` 与 `noise_key`（与 `DEBUG` 无关）；原有 `/api/baseinfo` HTTP 响应不受影响。
- 非 JSON 底层响应（如文件下载的二进制流）包装为 `{"status":"ok"|"error","http_status":200,"content_type":"...","encoding":"base64","content":"<base64>","size":<int>}` 后作为工具结果数据。

---

## 4. 限制、截断与文件传输

| 限制 | 值 | 超限行为 |
| :--- | :--- | :--- |
| MCP 请求体 | **8 MiB**（8388608 字节） | HTTP 413 + JSON-RPC `-32600 Request body too large` |
| 工具输出（`tools/call`） | **1 MiB**（1048576 字节 UTF-8） | 结果文本按 UTF-8 安全截断并追加 `\n...[truncated]`，置 `truncated: true`，`structuredContent` 改为 `{"truncated":true}` |
| 资源读取 | 不截断 | 返回完整 JSON 文本（大资源请谨慎读取） |

**上传（`kisama_file_upload`）**：

- `content` 为 base64 文本，放在 JSON 参数里；整次请求受 8 MiB 上限约束（base64 膨胀约 4/3，且含 JSON/其它字段开销，单次建议控制在约 5 MiB 原始文件以内）。
- 大文件使用分块：提供 `chunk_id`（从 0 起）与 `total_chunks`（≥1，且 `chunk_id < total_chunks`），逐块携带对应 base64 片段；两者必须成对出现。
- `path` 为目录或需要显式指定文件名时传 `filename`；若 `path` 指向已存在的目录且未给 `filename`，工具返回业务错误 `filename required when path is a directory`。
- 非法 base64、非法分块参数、`path` 缺失等返回 `isError: true` 的业务错误。

**下载（`kisama_file_download`）**：

- 返回上述 base64 包装结构（`content` 字段为文件内容 base64，`size` 为字节数）。
- **PHP 端**：直接读取文件最多 **1 MiB** 原始字节编码为 `content`，而 `size` 报告文件真实大小（`filesize()`）——对大于 1 MiB 的文件，`content` 解码后的长度会小于 `size`，请以 `size` 判断是否被截断。
- **其他端**：经内部路由取得完整二进制后包装，若最终工具结果序列化超过 1 MiB 会按上表截断（`truncated: true`，此时 JSON 文本可能被切断，不能作为完整 base64 解码）；需要完整大文件时请分块读取或改用既有 `/api/file/download` 通道。

**其他**：

- `tools/list` / `resources/list` 结果固定带 `ttlMs: 0` 与 `cacheScope: "private"`（提示客户端不要共享缓存）。
- `kisama_task_log_get` 的 `limit` 取 1~100（越界由底层路由按既有规则处理）；`kind` 仅接受 `onetime` / `cron`（其他值参数校验即 `-32602`）。

---

## 5. 错误与状态码速查

| 场景 | HTTP | 响应体 |
| :--- | :---: | :--- |
| 缺失/无效/过期 Bearer | 401 | `{"error":"Unauthorized: invalid or expired MCP bearer token"}` + `WWW-Authenticate: Bearer realm="kisama-mcp"` |
| 非 `POST` 方法（GET/DELETE/PUT/PATCH） | 405 | `{"error":"Method Not Allowed"}` + `Allow: POST, OPTIONS` |
| `OPTIONS` 预检 | 204 | 空体 + MCP 专用 CORS 头 |
| 请求体 > 8 MiB | 413 | JSON-RPC error `-32600 Request body too large` |
| 空请求体 | 400 | JSON-RPC error `-32600 Invalid Request` |
| 非空非法 JSON / 空白体 | 400 | JSON-RPC error `-32700 Parse error` |
| JSON 数组批处理 | 400 | JSON-RPC error `-32600 Batch requests are not supported` |
| 非对象 / `jsonrpc` 非 `"2.0"` / 缺 `method` | 400 | JSON-RPC error `-32600 Invalid Request` |
| 不支持的 `MCP-Protocol-Version` | 400 | JSON-RPC error `-32000 Unsupported protocol version: <值>` |
| `Mcp-Method` 或 `Mcp-Name` 不匹配 | 400 | JSON-RPC error `-32020 HeaderMismatch` |
| `params` 非对象 / 参数非法 / 未知工具或资源 | 200 | JSON-RPC error `-32602`（具体原因） |
| 未知 RPC 方法 | 200 | JSON-RPC error `-32601 Method not found: <method>` |
| 资源读取失败 / 内部异常 | 200 | JSON-RPC error `-32603 Resource read failed` / `Internal error` |
| 通知（无 `id`） | 202 | 空体 |

> 401 与 405 是普通 `{"error": ...}` JSON，不是 JSON-RPC 错误对象；其余 JSON-RPC 错误体为 `{"jsonrpc":"2.0","id":...,"error":{"code":...,"message":"..."}}`。

---

## 6. 安全警告（务必阅读）

1. **`mcp_token` 等价于主机写/执行权限**。持有 token 的客户端可以通过 MCP 执行系统命令、读写删除文件、下发任务、创建隧道、修改反代白名单等（能力对齐 `kisama-skill`，仅排除 `/api/tempkey` 与终端/反代数据面）。请像对待密码一样保管：只放 `Authorization` 头，不要写入 URL、日志、截图、聊天记录或公共仓库；不要交给不受信任的 MCP 客户端或第三方托管服务。
2. **MCP 内容与 token 均为明文传输**。agent **不会**强制 HTTPS，也不禁止局域网明文 HTTP 或 KMODE=3 hub 中继——这是有意的可用性取舍，不是漏洞豁免：
   - 使用 `http://` 跨不可信网络时，路径上的任何人可窃取 Bearer token 并读取/篡改所有 MCP 请求与响应（命令输出、文件内容等）；
   - 经反向代理、TLS 终止方、Cloudflare / trycloudflare 隧道或 KMODE=3 hub 时，**终止方/中继运维方可以看到 token 与完整 MCP 明文**——这与原有 `/api/*` 的端到端签名 + 响应加密（hub/隧道只能看到密文）有本质区别。请自行评估这些中间方的信任边界。
   - 公网或跨不可信网络请使用 HTTPS（直连 TLS 终止或可信隧道），局域网/本机可信环境可接受明文 HTTP。
3. **使用短 TTL 并及时轮换**。`/api/tempkey` 默认 `ttl=8760`（365 天）对 MCP 过长，请显式使用较短 `ttl`。无独立撤销接口：用不同 `ttl` 重新请求 `/api/tempkey` 可立即作废旧 token 与旧临时密钥；相同 `ttl` 重复请求是幂等返回旧 token，不能用于撤销。
4. **不要复用/泄露控制端静态密钥**。MCP 客户端只需要 `mcp_token`；`/api/tempkey` 返回的 `ecdsa.private_key`、`ecies.private_key` 属于既有签名/加密通道，不应交给 MCP 客户端。
5. **`baseinfo` 已脱敏**。MCP 的 `baseinfo` 工具与资源恒剥离 `session_key`、`noise_key`，避免把终端/会话凭据交给 AI 日志；`/api/tempkey` 不在 MCP 工具中，AI 不能经 MCP 为自己续期或签发新凭证。
6. **CORS 不等于认证**。MCP 路由的预检使用 `Access-Control-Allow-Origin: *`，但认证只依赖 `Authorization` 头、不使用 Cookie/凭证语义，不受浏览器自动携带凭证的 CSRF 影响；不过任何拿到 token 的页面/脚本都可以发起调用——token 保密仍是唯一门禁。
7. **审计与日志**。agent 不会把 `mcp_token` 写入日志、`baseinfo`、`status` 或错误文本；但工具调用本身（如命令输出、文件内容）返回给客户端后可能被客户端记录，请按数据敏感度选择可信客户端与部署环境。

---

## 7. PHP 部署补充

PHP 端不在本仓（独立仓库 `kisamaphp`），四个权威副本均已同步实现 MCP：`agent_ai_v2.php`（通用完整版）、`agent_cpanel_ai_v2.php`（cPanel 完整版）、`agent_cpanel_ai_v2_emulator.php`、`agent_cpanel_ai_v2_emulator_noeval.php`（emulator 低权限副本）。`dist-*/` 等发布副本与历史归档不手改，发布时按既有流程重建；代码保持 PHP 7.2 兼容。

- **Authorization 透传**：
  - 服务端依次读取 `HTTP_AUTHORIZATION`、`REDIRECT_HTTP_AUTHORIZATION`、`getallheaders()`、`apache_request_headers()`。
  - Apache + CGI/FPM 默认可能不把 `Authorization` 交给 PHP：Apache 2.4.13+ 可加 `CGIPassAuth On`，或使用 rewrite 保留：
    ```apache
    RewriteEngine On
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
    ```
  - nginx + PHP-FPM 需显式转发：`fastcgi_param HTTP_AUTHORIZATION $http_authorization;`
- **路径匹配**：服务端先剥离脚本前缀（`ORIG_SCRIPT_NAME` / `SCRIPT_NAME`，兼容 `/agent_ai_v2.php/mcp`、`/agent_ai_v2.php/api/mcp` 与 cgi-fcgi 的 PATH_INFO 形态），若剩余路径不以 `/api/` 开头，再以原始 `REQUEST_URI` 中最后一个 `/api/` 为锚截取。若站点挂在子目录（如 `/kisama/mcp`），请在 Web 服务器把前缀 rewrite 成 `/mcp` 或使用脚本前缀形态，确保最终匹配 `/mcp` 或 `/api/mcp`。
- **状态文件**：`mcp_token` 与临时密钥一起保存在 `.kisama_tempkey_state.php`（带 `die` guard 前缀）。该文件是高敏感文件，请确保 Web 不可直接访问并限制文件系统权限；迁移/备份该文件等同于迁移/备份控制凭证。旧状态记录在首次 `/api/tempkey` 响应时懒生成 token 并写回（不改变已有密钥对）；未调用前旧记录没有 token，MCP 请求返回 401。
- **端能力差异**：PHP 仅暴露 baseinfo / status / exec / 12 个文件工具共 15 个工具，与 `kisama-agent://baseinfo`、`kisama-agent://status` 2 个资源；无任务、Argo、Hub、反代配置与终端能力。两个 emulator 副本按既定契约不探测并省略 `marks`；PHP 的 `kisama_file_list` 与 `kisama_file_authority_set` 没有 `recursive` 参数；`kisama_file_download` 的 1 MiB 读取上限与 `size` 语义见第 4 节。
- **DEBUG / PLAIN_MODE**：两者均不豁免 MCP 认证，`/mcp` 与 `/api/mcp` 仍要求有效 Bearer；响应恒为明文 JSON，不带 `x-encrypted` / `x-agent-version`。
- **反代节点（`host#target[/path]`）**：浏览器直连 PHP 反代节点时，请求经反代网关按 `x-target-host` 回源，网关负责先应答 `OPTIONS` 预检。网关的 `Access-Control-Allow-Headers` 必须放行 `Authorization`、`Content-Type`、`x-target-host` 与 `MCP-Protocol-Version`、`Mcp-Method`、`Mcp-Name`；PHP 端 MCP 预检头也已包含 `X-Target-Host`，两者一致后浏览器即可直连。

---

## 8. 各端差异与限制补充

| 端 | 工具 / 资源 | 说明 |
| :--- | :---: | :--- |
| py | 35 / 6 | 参考实现；内部工具调用走进程内 ASGI 重入，无回环网络 |
| js | 35 / 6 | 内部调用经本机回环 HTTP + 临时密钥签名/解密 |
| go | 24 / 3 | 无 Argo / Hub / 反代配置工具与资源；内部调用走进程内 Gin 路由重入 |
| java | 35 / 6 | 内部调用经本机回环 HTTP（HTTP/1.1）+ 临时密钥签名/解密 |
| java11 | 35 / 6 | 同 java（target 11） |
| php | 15 / 2 | 直接调用内部类；无任务/Argo/Hub/反代/终端；详见第 7 节 |

- 六端的 MCP 路由、认证、CORS、错误矩阵、协议版本与响应头语义一致；工具/资源集合按上表与第 3 节按端过滤。
- 原有 `/api/*` 的 ECDSA 签名、tempkey 临时密钥、ECIES / AES-GCM 响应加密、`DEBUG` 与 PHP `PLAIN_MODE` 行为保持不变；MCP 的 Bearer 在普通 `/api/*` 路由上无效。
- agent 不限制 MCP 只能经 HTTPS 或直连；面板侧可能对 `http://` 公网节点展示风险提示，该策略在面板仓库单独决策，不改变 agent 行为。
