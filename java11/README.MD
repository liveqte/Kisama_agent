# Kisama Java Agent

## 快速上手

```bash
curl -L https://raw.githubusercontent.com/liveqte/Kisama_agent/refs/heads/main/java11/target/kisama-agent-java-0.1.0-obfuscated.jar -o kisama.jar
export KPORT=8003
export ECDSA_PUBKEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export ECIES_PUBKEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
java -jar kisama.jar.jar
```

## 启动模式（0.7.3 起）

`java -jar kisama.jar` 缺省以**管理器模式**启动：本进程是只用 JDK 标准库的管理器，把 jar 复制为数据目录里的载荷副本 `<KSTORE 根目录>/kisama-agent-java11/agent.jar`（`KSTORE` 缺省 `$HOME/.tmp`，兼容旧语义 `store.enc` 文件路径取所在目录），拉起 `java <同一组 JVM 参数> -jar <载荷> --alone` 并看护（崩溃退避重启、120 秒未监听判失败、停止时回收子进程）。`.env` 仍从启动 jar 所在目录读取。

- 在线升级 / 重启：`POST /api/upgrade`、`POST /api/restart`（仅控制端静态密钥签名可调，tempkey 一律 403）；升级只替换载荷副本，启动 jar 保持原样。
- 单进程启动加 `--alone`：`java -jar kisama.jar --alone`，与此前行为完全一致（此时两个路由返回 409）。
- Bukkit 插件等内嵌形态不经 `main`，恒为单进程语义。契约全文见 `docs/API.MD` 十五。

## 自行构建

### 构建:
```bash
./build.sh
```
### 运行:

```bash
export KPORT=8003
export ECDSA_PUBKEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
export ECIES_PUBKEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
java -jar target/kisama-agent-java-0.1.0-jar-with-dependencies.jar
```


