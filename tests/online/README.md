# tests/online — 发布前功能测试工作流（GitHub Actions 矩阵）

工作流文件：`.github/workflows/agent-e2e.yml`（名称 `Agent E2E 功能测试`）。测试工具与被测 agent
在 GitHub 托管 runner 的**同一台机器**上运行，本机不参与：Linux 环境与干净网络由 runner 提供，
绕开本机网络限制（隧道 / QUIC 对 TUN 类中间盒不可信）与缺少 Linux 的问题。只测仓内五端
（py / js / go / java / java11），不含 php。

发布流程中的位置见任务手册 `E:\projects\kisama_task\版本迭代日常任务.md` 任务三 2.8：推送 `main`
后自动触发，**核心用例全绿才进入发版**，并且是构建链的前置门禁——只有本工作流在 `main` 上成功完成后，
`Obfuscate Agent`（`workflow_run` 触发）才会运行并把混淆产物推到 `release` 分支，随后才轮到
`Build and Commit Multi-Language Agents`；E2E 失败则混淆与编译/发布产物都不发生。`Obfuscate Agent` 仍保留
`workflow_dispatch` 手动入口（人工确认场景），手动触发不走门禁。

## 矩阵：端 × 形态，15 个作业并行

| 形态 | runner | 覆盖重点 |
| --- | --- | --- |
| `host`（ubuntu） | `ubuntu-latest` | Linux；含本机跑不了的 POSIX-only 用例（`tests/py/test_ws*.py`、pty/termios） |
| `host`（windows） | `windows-latest` | ConPTY、PowerShell/cmd、`taskkill` 路径；`test_terminal_nt.*` 仅此形态实跑 |
| `container` | `ubuntu-latest` + docker | 容器内**非 root** uid 运行（无 systemd / 无 sudo）；额外执行容器探针 |

每个作业只做一件事：`python tests/online/matrix_job.py all --end <端>`。各端阶段：

| 端 | deps | unit | e2e（管理器） | func |
| --- | --- | --- | --- | --- |
| py | `py/requirements.txt` + `requirements-ci.txt`；解压 `kisama-skill.zip` 还原 `kisama-skill/` | `pytest tests/py`（Windows 排除 4 个 POSIX-only 文件） | `e2e_manager.py --end python` | `verify_all.py python` |
| js | `npm install`（`js/`、`tests/js/`） | 逐个 `node tests/js/test_*.js` | `--end node` | `verify_all.py nodejs` |
| go | — | `go vet ./... && go test -count=1 ./...` | `CGO_ENABLED=0 go build` → `--end go` | `verify_all.py go` |
| java | JDK 17 | — | `mvn package` → `--end java` | `verify_all.py java`（`KISAMA_PREBUILT=1` 复用 jar） |
| java11 | JDK 11 | — | 同上（`java11/`） | `verify_all.py java11` |

- `func` = `tools/verify_all.py <端>`：生产模式（`DEBUG=false`，签名 + 加密全开）起被测端，跑
  `control.py --test` 全接口套件、MCP、持久化、tempkey、反代路由与 KMODE 场景；密钥每轮由
  `tools/generate_keys.py` 现场生成，**仓内与本机 `keys/` 都不参与**。
- `probe`（仅容器形态）：以 `DEBUG=true` 短暂拉起被测端，断言进程 uid 非 0、`baseinfo.os` 为 Linux、
  `baseinfo.marks` 不含 `root`/`systemd`/`fuse`/`netadmin`/`pterodactyl`。
- 阶段顺序 `deps → unit → e2e → probe → func`；除 `deps` 失败外互不中断，一次跑完汇总所有问题。

## 隧道全量场景与判读口径

`--tunnel-scope`（缺省 `host`）决定是否给实现了 KMODE 的四端追加 `verify_all.py --kmode-full`：
`off` 不跑 / `host` 仅宿主作业 / `all` 含容器作业（go 不实现 KMODE，始终跳过）。场景 2/3/5/6/7 全部是
真实外网动作——每端约 7 次 trycloudflare 注册 + shz.al 上报/覆盖/清理；场景 7 为 `KMODE=1q`
QUIC 边缘传输：被测端自己与 Cloudflare edge 完成 QUIC 握手，控制侧只需普通 HTTPS 经隧道域名
取回 `/api/baseinfo` 比对 `version`（场景 2 的 HTTP/2 同样补了这一步）。

执行器读 `verify_all.py --json` 的结果，把**核心用例**与**隧道场景**分开判读：

| 情形 | 判定 | 作业 |
| --- | --- | --- |
| control.py 套件 / MCP / 持久化 / 各场景 / KMODE 离线场景（1、4）任一失败 | 核心失败 | ❌ 退出 1，阻断 |
| 仅外网场景（2/3/5/6/7）失败，运行目录日志命中 `429` / `1015` / `code 10000` / `too many requests` | `RATE_LIMITED`（环境） | ⚠️ `::warning::`，退出 0 |
| 仅外网场景失败，无限流特征 | `TUNNEL_FAIL`（产品或网络） | ⚠️ `::warning::`，退出 0 |

隧道失败当前是 **advisory**：HTTP/2 场景与四端的 QUIC `1q` 场景在 runner 上稳定可过、未触发限流（2027-01-02 修复四端
QUIC Retry 协议缺陷后，E2E 四端 `1q` 均 `transport=quic` 取回成功、零 advisory 警告；见「已知限制」）。每轮结果必须
查看并记入 UPDATE.MD，`TUNNEL_FAIL` 视同需处理项。稳定后给 `matrix_job.py` 加 `--tunnel-blocking`（或
`workflow_dispatch` 勾选 `tunnel_blocking`）改为阻断。

## 运行

- 自动：推送 `main` 且命中 paths（五端源码、`tests/**`、`tools/control.py|verify_all.py|generate_keys.py|kisama_crypto.py`、`tools/js_build_extras.js`、`kisama-skill.zip`、工作流自身（含构建链三条））。
  `ci-boot/**` 分支同样触发——用于首跑或调试工作流本身：把只含相关文件的临时提交推到 `ci-boot/<名>`
  （不改 HEAD、不动工作树，做法见下），看完全部作业后删分支。
- 手动：`gh workflow run agent-e2e.yml --ref main`（可带 `-f ends=py,go -f tunnel_scope=all`）；
  纯文档批次未触发时用它补跑。查看：`gh run list --workflow agent-e2e.yml --limit 1` →
  `gh run watch <id> --exit-status`；作业摘要（$GITHUB_STEP_SUMMARY）有各阶段表格，失败作业上传
  `tests/online/results/`（结果 JSON、summary、verify_all 运行目录）为产物，保留 7 天。
- 不动 HEAD 的临时分支提交（Git Bash；只收指定文件，工作树里其他会话的未提交改动不会混入）：

  ```bash
  export GIT_INDEX_FILE="$PWD/.tmp/e2e_index"
  git read-tree HEAD
  git add -- .github/workflows/agent-e2e.yml tests/online tools/verify_all.py
  TREE=$(git write-tree); unset GIT_INDEX_FILE
  COMMIT=$(git commit-tree "$TREE" -p HEAD -m "ci: e2e workflow dry run")
  git -c http.proxy= -c https.proxy= push origin "$COMMIT:refs/heads/ci-boot/e2e"
  rm -f .tmp/e2e_index
  ```
- 本机等价（调试单个作业；不加隧道场景——本机网络不可信）：
  `python tests/online/matrix_job.py all --end py --tunnel-scope off`。

## 容器形态（harness 镜像）

`container/Dockerfile` 以 `BASE` / `APT` 为 build-args，按端选基础镜像（py `python:3.12-bookworm`、
js `node:20-bookworm`、go `golang:1.26-bookworm`、java/java11 `maven:3.9-eclipse-temurin-17|-11`），
构建期把两份 requirements 装进 `/opt/venv`（需求文件变更即重建该层，buildx gha 缓存）。运行：

```
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp/home -e TMPDIR=<workspace>/tests/online/results/tmp \
  -e KISAMA_E2E_RUNTIME=container -v "$PWD:/ws" -w /ws kisama-e2e-<端>:local \
  python tests/online/matrix_job.py all --end <端>
```

以宿主 uid 运行保证挂载的 workspace 可写且非 root；java/java11 不设内存上限（管理器要两个 JVM，
128 MiB 跑不动是已知结论）。

## 文件

| 文件 | 作用 |
| --- | --- |
| `matrix_job.py` | 作业执行器（仅标准库；`deps/unit/e2e/probe/func/all`） |
| `requirements-ci.txt` | 作业级依赖（`pytest`；控制端依赖在 `py/requirements.txt`） |
| `badpayload/{go.mod,main.go,Bad.java}` | e2e 管理器验收的"坏版本"载荷源码（启动即退出） |
| `container/Dockerfile` | 容器形态 harness 镜像 |
| `results/` | 运行结果（已 gitignore，CI 上作产物上传） |

## 已知限制

- 隧道场景依赖 trycloudflare（按 IP 限流，小时级窗口）与 UDP 7844 出网，结果受 runner 出口环境影响。
- **GitHub runner 上的隧道实测（2027-01-01 首跑）**：HTTP/2 传输的隧道场景（注册、域名文件、shz.al 上报与
  409→PUT 覆盖、守护自愈、经隧道公网取回 baseinfo）四端全部通过，未触发限流。
- **`KMODE=1q` 在 runner 上为真实 QUIC 数据面**：2027-01-02 修复后首轮 E2E（run 53182915289）四端在 ubuntu 宿主
  作业均 `status=alive transport=quic` 且经隧道取回 baseinfo 成功（未回退 h2、无 advisory 警告）；此前"UDP/7844
  出网受限"的归因作废——QUIC 摆在 Retry 协议缺陷（见下条），runner UDP 实际可用。`verify_all.py` 场景 7 仍保持
  跟随 `/api/argo` 的在役域名取回（每轮重读，只对 `status=alive` 的隧道发请求），UDP 真被封时靠四端一致的 20s
  逐边缘超时回退 h2 兜底。注意两点：隧道 `status` 在注册成功时即置 `alive`（传输层尚未建连），不能当就绪信号；
  生产模式 `LOG_LEVEL=3` 过滤 info / warning 日志，agent 日志不能作为传输层观测手段。
- **QUIC `1q` 数据面缺陷已修（2027-01-02，提交 2012920）**：远程干净网络抓包定性，四端历史实现有三处违背 RFC 的缺陷——
  ① 收到 Retry 后未按新 DCID（Retry 的 SCID）重新派生 Initial 密钥（RFC 9001 §5.2），边缘解不开重发的 Initial
  直接静默丢弃；② `_handleRetry` 把 Initial 包号归零（RFC 9000 §17.2.5.3 禁止，服务端可据此中止连接）；
  ③ java / java11 的 `_parseLong` 在 Retry 分支不提取 token（返回空数组），每次都带空 token 重发，被边缘反复
  发 Retry（单轮 90s 可打出 9.6 万个包 / 72MB pcap）。js 另有第四个：握手无逐边缘超时（`idleTimeout` 缺省 300s），
  UDP 被封时 8 个边缘要拖 40 分钟才回退 h2。四端修复后远程实测：py 11s / js 37s / java 7s / java11 12s 经
  `transport=quic` 隧道取回 baseinfo 200（未回退）；`iptables` 阻断 UDP 7844 模拟 runner：js 45s 报
  `handshake timeout`、88s 回退 h2 换域名后取回 200，与 py/java/java11 行为一致。
- 容器形态不模拟小内存 / tmpfs `/tmp`；`marks` 里的 `kvm` 取决于 runner 虚拟化，探针只排除特权标记。
- Windows runner 的临时目录是 8.3 短名路径，`matrix_job.py` 在 Windows 上自动改用长名的 `RUNNER_TEMP`；
  有符号链接权限的 runner 会真正执行符号链接用例（本机无此权限时它们不运行）。
- 混淆后的发布产物（`py/agent_obs.py`、`js/agent_obs.js`、CI 编译的 go 二进制与混淆 jar）不在此矩阵：
  它们在推送后的 CI 链里才生成；`verify_all.py` 的 `KISAMA_PY_AGENT` / `KISAMA_JS_AGENT` /
  `KISAMA_PREBUILT` 覆盖口可后续接成 release 分支验收模式。
