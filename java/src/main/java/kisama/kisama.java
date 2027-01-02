package kisama;

import static spark.Spark.*;
import spark.Route;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.JsonPrimitive;
import com.google.gson.reflect.TypeToken;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.*;
import java.lang.management.ManagementFactory;
import java.math.BigInteger;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.nio.file.AccessDeniedException;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.NoSuchFileException;
import java.nio.file.NotDirectoryException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.BasicFileAttributes;
import java.nio.file.attribute.PosixFilePermissions;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.zip.*;
import org.bouncycastle.jce.ECNamedCurveTable;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jce.spec.ECNamedCurveParameterSpec;
import org.bouncycastle.jce.spec.ECPublicKeySpec;
import org.bouncycastle.math.ec.ECPoint;
//超级终端引入
import org.eclipse.jetty.websocket.api.Session;
import org.eclipse.jetty.websocket.api.annotations.*;
import java.nio.ByteBuffer;
import com.pty4j.PtyProcess;
import com.pty4j.PtyProcessBuilder;

public class kisama {

    // ==================== 实例配置与状态 (原 static 变量改造) ====================
    private final Gson gson = new Gson();
    private final Gson hubGson = new com.google.gson.GsonBuilder().serializeNulls().create();
    // MCP JSON-RPC 响应需要保留 id:null 等显式 null 字段 (与 py/js 输出一致)
    private final Gson mcpGson = new com.google.gson.GsonBuilder().serializeNulls().create();
    private final boolean DEBUG;
    private final String HOST;
    private final int PORT;
    private final int KMODE;   // 0=普通启动 1=隧道+域名文件+stdin 2=隧道+shz.al 静默上报; 1q/2q=对应模式且启动隧道走 QUIC (docs/API.MD 第九节)
    private final boolean KMODE_QUIC;   // KMODE=1q/2q 派生: 启动隧道走 QUIC 传输 (仅影响启动行为, /api/argo 经请求体 quic 独立选择)
    // KMODE 生效值来源: env=进程环境变量 dotenv=jar 同目录 .env build=构造参数烘焙值 default=内置缺省
    // 排障用: 烘焙值被服务器残留环境变量压住时, 日志会直接显示 src=env
    private final String KMODE_SOURCE;
    private final String KPATH;
    private final String KNAME;
    private final String KNAME_KEY;
    // KMODE=3 kisama-hub 中继 (docs/API.MD 十二): KHUB=hub 基址 (ws/wss 由 scheme 推导),
    // KHUB_PORTS=HUB 组反代白名单 env 下限 (逗号分隔, 缺省空=禁用; 非法条目忽略),
    // KPROXY_PORTS=本地组反代白名单 env 下限 (0.6.7 续批六分组口径), 两组互不影响 (docs/API.MD 11.2.2);
    // 行为参数 env 可调 (KISAMA_HUB_*), 存毫秒便于统一比较; 不进烘焙构造 (决策: 避免插件仓同步负担)
    private final String KHUB;
    // KHUB_PUBLIC_URL=hub 对面板/客户端暴露的公网基址覆盖值 (可选, 0.6.6 续批二): 注册时经
    // public_url 字段上报, hub 拼订阅/页面/ack url 时优先用它; 未配置时自动上报本轮实际 Hub 基址
    //（直连为配置基址，别名为本轮解析出的真实基址），本变量用于内网 KHUB 等派生值 ≠ 公网地址的部署
    // 非法值告警并回退本轮实际 Hub 基址（hubPublicUrlError 判定）
    private final String KHUB_PUBLIC_URL;
    // KHUB_GROUP=节点分组 (可选, 0.6.10 起): 注册时经 group 字段上报, hub /sub 可按组过滤订阅
    //（docs/API.MD 12.2/12.3）; 空缺省=根组（无组, 行为与不配置完全一致）; 与 11.2.8 反代白名单
    // 分组无关; 非法值在 HubTunnelManager 构造时告警回退根组, 不阻断注册（hubGroupError 判定）
    private final String KHUB_GROUP;
    private final java.util.Set<Integer> KHUB_PORTS;
    private final java.util.Set<Integer> KPROXY_PORTS;
    private final long KISAMA_HUB_RETRY_BASE_MS;
    private final long KISAMA_HUB_RETRY_MAX_MS;
    private final long KISAMA_HUB_PING_INTERVAL_MS;
    private final long KISAMA_HUB_RELAY_TIMEOUT_MS;
    private final long KISAMA_HUB_MAX_BODY;
    private final String FILE_ROOT;
    private final String KEYS_DIR;
    private final String ECDSA_PUBLIC_KEY_B64;
    private final String ECIES_PUBLIC_KEY_B64;
    // 四级阈值日志 (对齐 js/go): DEBUG=0/INFO=1/WARN=2/ERROR=3
    private static final int LOG_LEVEL_DEBUG = 0;
    private static final int LOG_LEVEL_INFO = 1;
    private static final int LOG_LEVEL_WARN = 2;
    private static final int LOG_LEVEL_ERROR = 3;
    private static final String[] LOG_LEVEL_NAMES = {"DEBUG", "INFO", "WARN", "ERROR"};
    // 输出阈值: LOG_LEVEL 环境变量控制 (0~3), 缺省 3=只输出错误日志; DEBUG=true 接管为 0 (调试全量输出)
    private final int logLevel;

    // KMODE 运行时状态: 域名文件只删一次 / 内存中最后已知域名 (文件删除后 /domain 仍可用)
    private final java.util.concurrent.atomic.AtomicBoolean KMODE_BASEINFO_HOOKED = new java.util.concurrent.atomic.AtomicBoolean(false);
    private volatile String kmodeDomain = null;
    private String CTRL_PRIVATE_KEY_B64 = " ";
    private String AGENT_PUBLIC_KEY_B64 = " ";
    private byte[] AGENT_PRIVATE_KEY = new byte[32];
    private byte[] CONTROL_PUBLIC_KEY = new byte[32];

    private PublicKey ECDSA_PUBLIC_KEY = null;
    private byte[] ECIES_PUBLIC_KEY = null;
    private byte[] SESSION_KEY = null;

    // 🔐 终端 WS 明文降级模式令牌: Base64(HMAC-SHA256(SESSION_KEY, "kisama-ws-token-v1"))。
    // 仅已认证客户端能从 baseinfo 取得 SESSION_KEY; 旧方案 token=agent 公钥可被任意 Noise
    // 握手发起方从 msg2 解出（XX 模式 msg2 的 s 仅用临时密钥 DH 加密），等于公开值。
    String wsDowngradeToken() {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(this.SESSION_KEY, "HmacSHA256"));
            return Base64.getEncoder().encodeToString(mac.doFinal("kisama-ws-token-v1".getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            return null;
        }
    }

    // 🔐 凭证生命周期：tempkey 过期后轮换会话级长期密钥。仅轮换 SESSION_KEY 与控制端 Noise
    // 密钥对 (终端身份校验的预期对端)；agent Noise 密钥对保持稳定, 客户端缓存的 agent 公钥
    // 继续有效。临时授权有效期内经 baseinfo 下发到外部的长期凭据由此全部失效。
    void rotateOperationalSecrets() {
        try {
            SecureRandom rand = new SecureRandom();
            byte[] ctrlPriv = new byte[32];
            byte[] ctrlPub = new byte[32];
            org.bouncycastle.math.ec.rfc7748.X25519.generatePrivateKey(rand, ctrlPriv);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(ctrlPriv, 0, ctrlPub, 0);
            this.CTRL_PRIVATE_KEY_B64 = Base64.getEncoder().encodeToString(ctrlPriv);
            this.CONTROL_PUBLIC_KEY = ctrlPub;
            byte[] sk = new byte[32];
            rand.nextBytes(sk);
            this.SESSION_KEY = sk;
            // status 有缓存且含动态数据, 必须同步失效; baseinfo 的 P/T 系统快照不含凭证,
            // 轮换只换响应阶段装配的凭证, 不再清空 (docs/API.MD 4.4.3 第 4 条)
            synchronized (statusCacheLock) { statusCache = null; lastStatusCacheTime = 0; }
            log("[SECURITY] 🔄 临时密钥过期, 已轮换 SESSION_KEY 与控制端 Noise 密钥对 (合法控制端需重新认证获取 baseinfo 新密钥)");
        } catch (Exception e) {
            logError("[SECURITY] ❌ 密钥轮换失败: " + e.getMessage());
        }
    }

    private final TempKeyManager tempKeyManager = new TempKeyManager();
    // MCP 工具调用经本机回环复用既有 /api/* 路由 (docs/mcp.MD); 强制 HTTP/1.1 避免 h2c 升级问题
    private final HttpClient mcpHttpClient = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    private final ArgoTunnelManager argoTunnelManager = new ArgoTunnelManager();
    // KMODE=3 hub 注册表 (0.6.6 续批, docs/API.MD 端点 12.10): KMODE=3 静态项 (source=startup) 与
    // POST /api/hub 动态项 (source=dynamic, 持久化 kstore data.hubregs) 共存, kname 唯一键
    private final HubTunnelRegistrar hubRegistrar = new HubTunnelRegistrar();
    // KMODE=3 静态注册成功的 kname (GET /api/hub 的 tunnel 兼容字段指向该实例; 0.6.6 消费方语义)
    private volatile String hubStaticKname = null;

    private final List<String> onetime = Collections.synchronizedList(new ArrayList<>());
    private final List<Map<String, Object>> onetime_log = Collections.synchronizedList(new ArrayList<>());
    // 启动任务执行串行锁与"执行进行中"标志 (docs/API.MD 7.1.5)
    private final Object onetimeLaunchLock = new Object();
    private volatile boolean onetimeLaunching = false;
    private final Map<String, String> crons = new ConcurrentHashMap<>();
    private final List<Map<String, Object>> cron_log = Collections.synchronizedList(new ArrayList<>());
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(4);
    // 🔧 0.5.6 cron 修复: 记录上次 tick 所在分钟, 防止 30s 间隔在同一分钟内触发两次执行
    private volatile String lastCronTickMinute = "";

    // ==================== 任务持久化 (0.5.7, docs/API.MD 7.1) ====================
    // - KSTORE_KEY 环境变量为唯一密钥来源 (base64/hex 32 字节), 不落盘; 未设置/非法则
    //   持久化关闭 (fail-closed, 绝不明文落盘)
    // - KSTORE 为运行时数据根目录 (任务库 <root>/store.enc, 缺省 $HOME/.tmp), off/0/none/false
    //   显式关闭持久化; 兼容旧语义 (以 store.enc 结尾的文件路径取所在目录)
    // - 文件内容复用 0.5.6 响应加密容器 Base64(JSON{nonce,tag,ciphertext})
    //   (encryptAesPayload/decryptAesPayload), 明文为 {"magic","version","saved_at","data"}
    // - 仅持久化任务定义 (不含执行日志); 原子写 (tmp+move); I/O 故障仅记日志降级,
    //   绝不影响内存任务、请求成功与 agent 启动
    private static final String TASK_STORE_MAGIC = "kisama-store";
    private static final int TASK_STORE_VERSION = 1;
    private String taskStorePath = null;
    private byte[] taskStoreKey = null;
    private boolean taskStoreEnabled = false;
    private volatile boolean taskStoreLocked = false; // true=加载到高版本数据, 禁止覆盖写
    private volatile String taskStoreLastSavedAt = null;
    private final Object taskStoreLock = new Object();
    // 宿主烘焙 KSTORE/KSTORE_KEY (9 参构造注入; null=未提供, initTaskStore 经 resolveSetting 走统一优先级)
    private final String BAKED_KSTORE;
    private final String BAKED_KSTORE_KEY;
    // 宿主烘焙设置 Map (10 参构造注入; 任意 KEY=VALUE——KHUB 家族等未设位置实参的键经 resolveSetting 走 Map 通道)
    private final java.util.Map<String, String> BAKED_SETTINGS;
    // hub 注册任务子类型 (data.hubregs, 0.6.6 起; additive 键, 老版本回写会丢弃 — load 填充/saveHubRegs 更新)
    private final List<Map<String, Object>> hubregs = Collections.synchronizedList(new ArrayList<>());
    // 反代运行时白名单子类型 (data.proxyports, 0.6.7 续批六起两组对象形状; load 填充=重启恢复, saveProxyports 更新):
    // HUB 组只约束 hub 链路端口反代 (/{KNAME}/{PORT}/*), 本地组只约束本地路由 /api/proxy(/ws), 组间互不影响
    private final java.util.Set<Integer> proxyportsHub = Collections.synchronizedSet(new java.util.TreeSet<>());
    private final java.util.Set<Integer> proxyportsLocal = Collections.synchronizedSet(new java.util.TreeSet<>());
    // argo shz.al 绑定子类型 (data.argobinds, 0.6.8 起; 条目 {port,name,key?}, key 仅显式指定时持久化;
    // load 填充=重启恢复, saveArgobinds 更新)
    private final List<Map<String, Object>> argobinds = Collections.synchronizedList(new ArrayList<>());

    private volatile boolean isRunning = false;

    // 🌟 新增：用于动态计算网速的上下文变量
    private long lastNetworkRx = 0;
    private long lastNetworkTx = 0;
    private long lastNetworkTime = 0;
    private long totalNetworkUp = 0;
    private long totalNetworkDown = 0;
    private final Object netLock = new Object();
    // ==================== 🚀 新增：高性能防刷缓存槽与生命周期参数 ====================
    private static final long BASEINFO_CACHE_TTL_MS = 3600 * 1000L;   // baseinfo net 组缓存 1 小时 (毫秒, 沿用旧常量名)
    private static final long BASEINFO_LOCAL_TTL_MS = 30 * 1000L;     // baseinfo local 组缓存 30 秒 (毫秒)
    private static final long BASEINFO_FAIL_BACKOFF_MS = 60 * 1000L;  // T 组探测失败退避 60 秒 (毫秒)
    private static final long STATUS_CACHE_TTL_MS = 30 * 1000L;    // 实时状态缓存 30 秒 (毫秒)
    // ==================== .env 加载 ====================
    // 真实环境变量优先，.env 只填补空缺；只查 jar/class 同目录 (与 keys/ 同路径约定)，不存在或解析异常时静默跳过。
    // 不处理行内注释 (保护含 # 的值，如域名 x-target-host 反代语法)。
    // 本字段必须声明在 TEMPKEY 等读取环境变量的静态字段之前：Java 静态初始化按文本顺序执行。
    private static final Map<String, String> DOTENV = loadDotEnv();

    private static Map<String, String> loadDotEnv() {
        Map<String, String> merged = new HashMap<>(System.getenv());
        try {
            Path self = Paths.get(kisama.class.getProtectionDomain().getCodeSource().getLocation().toURI());
            Path baseDir = Files.isRegularFile(self) ? self.getParent() : self;
            // 管理器模式 (0.7.3) 下运行的是数据目录里的载荷副本, .env 仍在用户执行的那个 jar 同目录:
            // KISAMA_HOME 由管理器运行期注入。烘焙决策: 不纳入烘焙 —— 它是管理器与载荷之间的运行期路径,
            // 宿主 (jplugin 内嵌形态不走 main) 无构建期固定需求, 恒为无此变量的 alone 语义。
            String home = System.getenv("KISAMA_HOME");
            if (home != null && !home.trim().isEmpty()) {
                baseDir = Paths.get(home.trim());
            }
            Path envFile = baseDir.resolve(".env");
            if (Files.isRegularFile(envFile)) {
                for (String raw : Files.readAllLines(envFile, StandardCharsets.UTF_8)) {
                    String line = raw.trim();
                    if (line.isEmpty() || line.startsWith("#")) continue;
                    if (line.startsWith("export ")) line = line.substring(7).trim();
                    int eq = line.indexOf('=');
                    if (eq <= 0) continue;
                    String key = line.substring(0, eq).trim();
                    String value = line.substring(eq + 1).trim();
                    if (value.length() >= 2 && value.charAt(0) == value.charAt(value.length() - 1)
                            && (value.charAt(0) == '"' || value.charAt(0) == '\'')) {
                        value = value.substring(1, value.length() - 1);
                    }
                    if (!key.isEmpty()) merged.putIfAbsent(key, value);
                }
            }
        } catch (Exception e) {
            // .env 解析失败不影响启动
        }
        return merged;
    }

    // 0.6.9: 默认/上限 24→8760 小时 (365 天, docs/API.MD 端点 25); 幂等/ttl 变更轮换语义不变。
    // 不进烘焙构造 (决策: 凭证期限属运行期安全调优, 宿主无构建期固定需求, 仿 KISAMA_HUB_* 行为参数口径)
    private static final int TEMPKEY_DEFAULT_TTL_HOURS = Integer.parseInt(DOTENV.getOrDefault("TEMPKEY_TTL", "8760"));
    private static final int TEMPKEY_MAX_TTL_HOURS = Integer.parseInt(DOTENV.getOrDefault("TEMPKEY_MAX_TTL", "8760"));
    // 🔐 0.6.1 M10 下载加密契约 (docs/API.MD 端点 9 下载加密契约): x-dl-enc:1 且文件 ≤ 此值(字节)时,
    // /api/file/download 响应走 0.5.6 AES-256-GCM(session_key) 容器并盖 X-Encrypted: true;
    // 其余 (无 opt-in 头/超阈值) 保持原始字节流——旧客户端零适配, 大文件不付 Base64+33% 与
    // 整读内存的代价。0 = 关闭加密 (恒明文)。
    private static final long DOWNLOAD_ENCRYPT_MAX = Long.parseLong(DOTENV.getOrDefault("DOWNLOAD_ENCRYPT_MAX", "4194304"));
    private static final String AGENT_VERSION = "0.7.5-java";
    // 内置加密 DNS (DoH, docs/API.MD 3.5): off=系统解析 (默认, 零行为变化);
    // on=全部出站域名解析走 DoH JSON API 防污染。KISAMA_DOH_SERVERS 逗号分隔自定义链,
    // 缺省 阿里 223.5.5.5 → Cloudflare 1.1.1.1 → Google 8.8.8.8
    private static final String DNS_MODE = DOTENV.getOrDefault("KISAMA_DNS", "off").trim().toLowerCase();
    private static final boolean DNS_MODE_ON = "on".equals(DNS_MODE);
    private static final String DOH_SERVERS_RAW = DOTENV.getOrDefault("KISAMA_DOH_SERVERS", "").trim();
    private static final String[] DOH_SERVERS_DEFAULT = {
            "https://223.5.5.5/resolve",      // 阿里 DoH (国内直连快)
            "https://1.1.1.1/dns-query",      // Cloudflare DoH
            "https://8.8.8.8/resolve"         // Google DoH
    };

    // baseinfo 三组快照 (docs/API.MD 4.4): P 级进程内只建一次; T-local 30s; T-net 3600s.
    // 快照只含系统字段, 凭证在路由层按请求装配, 轮换不再清空
    private Map<String, Object> baseInfoPSnapshot = null;
    private Map<String, Object> baseInfoLocalSnapshot = null;
    private long lastBaseInfoLocalTime = 0;
    private long baseInfoLocalFailTime = 0;
    private Map<String, Object> baseInfoNetSnapshot = null;
    private long lastBaseInfoNetTime = 0;
    private long baseInfoNetFailTime = 0;
    private final Object baseInfoCacheLock = new Object();          // 基础信息并发复用锁

    private Map<String, Object> statusCache = null;
    private long lastStatusCacheTime = 0;
    private final Object statusCacheLock = new Object();            // 实时状态并发复用锁
   // ==================== 构造函数 ====================
    // 1. 无参构造函数：保持原汁原味，完全不改，全部通过原本的逻辑和全局提取初始化
    public kisama() {
        // 门控先行: resolveLogLevel 必须装配于首个可能产生日志的初始化 (getKeyWithFallback 密钥检索) 之前,
        // 否则构造前半段 logLevel 仍为 int 字段缺省值 0 (等效 LOG_LEVEL=0), 任何显式 LOG_LEVEL>=1 都拦不住前置 INFO
        this.logLevel = resolveLogLevel();
        this.DEBUG = Boolean.parseBoolean(DOTENV.getOrDefault("DEBUG", "false"));
        this.HOST = DOTENV.getOrDefault("HOST", "0.0.0.0");
        this.PORT = Integer.parseInt(DOTENV.getOrDefault("KPORT",
                DOTENV.getOrDefault("PORT",
                        DOTENV.getOrDefault("SERVER_PORT", "8000"))));
        // KMODE 启动模式: "1"=隧道+域名文件+stdin 监听; "2"=隧道+shz.al 静默上报 (详见 docs/API.MD 第九节)
        this.KMODE = parseKmode(DOTENV.getOrDefault("KMODE", "0"));
        this.KMODE_QUIC = parseKmodeQuic(DOTENV.getOrDefault("KMODE", "0"));
        this.KMODE_SOURCE = settingSource("KMODE", null);
        // KMODE=2: shz.al 自定义名 (可预测 URL 的组成部分); KNAME_KEY 缺省复用 KNAME
        String kname = DOTENV.get("KNAME") == null ? "" : DOTENV.get("KNAME").trim();
        String knameKey = DOTENV.get("KNAME_KEY") == null ? "" : DOTENV.get("KNAME_KEY").trim();
        this.KNAME = kname;
        this.KNAME_KEY = knameKey.isEmpty() ? kname : knameKey;
        // 域名文件路径, 缺省 $HOME/domain.txt, 支持 $HOME / ~ 前缀
        this.KPATH = DOTENV.getOrDefault("KPATH", "");
        // KMODE=3 kisama-hub 中继 (docs/API.MD 十二): 纯 DOTENV 解析 (无参/独立运行无烘焙通道)
        this.KHUB = normalizeHubUrl(DOTENV.get("KHUB"));
        this.KHUB_PUBLIC_URL = trimHubUrl(DOTENV.get("KHUB_PUBLIC_URL"));
        this.KHUB_GROUP = normalizeHubGroup(DOTENV.get("KHUB_GROUP"));
        this.KHUB_PORTS = parseHubPorts(DOTENV.get("KHUB_PORTS"));
        this.KPROXY_PORTS = parseHubPorts(DOTENV.get("KPROXY_PORTS"));
        this.KISAMA_HUB_RETRY_BASE_MS = parseHubSecondsMs(DOTENV.get("KISAMA_HUB_RETRY_BASE_SECONDS"), 2000L);
        this.KISAMA_HUB_RETRY_MAX_MS = parseHubSecondsMs(DOTENV.get("KISAMA_HUB_RETRY_MAX_SECONDS"), 60000L);
        this.KISAMA_HUB_PING_INTERVAL_MS = parseHubSecondsMs(DOTENV.get("KISAMA_HUB_PING_INTERVAL"), 20000L);
        this.KISAMA_HUB_RELAY_TIMEOUT_MS = parseHubSecondsMs(DOTENV.get("KISAMA_HUB_RELAY_TIMEOUT"), 60000L);
        this.KISAMA_HUB_MAX_BODY = parseHubMaxBody(DOTENV.get("KISAMA_HUB_MAX_BODY"));
        this.FILE_ROOT = resolveSafeFileRoot();
        this.KEYS_DIR = DOTENV.getOrDefault("KEYS_DIR", "./keys");
        this.ECDSA_PUBLIC_KEY_B64 = getKeyWithFallback("ECDSA_PUBKEY", "agent_ecdsa_pub.pem", "YOUR_HARDCODED_ECDSA_PUBLIC_KEY_HERE");
        this.ECIES_PUBLIC_KEY_B64 = getKeyWithFallback("ECIES_PUBKEY", "agent_ecies_pub.b64", "YOUR_HARDCODED_ECIES_PUBLIC_KEY_HERE");
        // 宿主烘焙通道 (位置实参/设置 Map) 仅由带参构造注入; 无参/独立运行保持纯 DOTENV 解析
        this.BAKED_KSTORE = null;
        this.BAKED_KSTORE_KEY = null;
        this.BAKED_SETTINGS = java.util.Map.of();
        // DoH 回落告警出口挂接 (见 dnsWarnSink)
        dnsWarnSink = this::logWarn;
    }

    // 2. 有参构造函数（重载）：允许外部模块直接覆盖核心 3 要素，其余继续走默认初始化
    public kisama(int port, String ecdsaPublicKeyB64, String eciesPublicKeyB64) {
        this(port, ecdsaPublicKeyB64, eciesPublicKeyB64, null, null, null, null);
    }

    // 3. 完整构造函数：供宿主（如 Bukkit 插件）在构建期烘焙 KMODE 配置。
    // 优先级保持与运行期覆盖约定一致: 真实环境变量 > jar 同目录 .env > 构造参数烘焙值 > 内置缺省。
    // 烘焙参数传 null 或空串即视为"未提供", 不改变原有行为。
    public kisama(int port, String ecdsaPublicKeyB64, String eciesPublicKeyB64,
                  String bakedKmode, String bakedKpath, String bakedKname, String bakedKnameKey) {
        this(port, ecdsaPublicKeyB64, eciesPublicKeyB64, bakedKmode, bakedKpath, bakedKname, bakedKnameKey, null, null);
    }

    // 4. 全量烘焙构造：在 7 参基础上追加 KSTORE/KSTORE_KEY——宿主可把任务持久化配置直接烘焙进产物，
    //    不依赖外部 .env/环境变量 (KSTORE_KEY 烘焙属密钥进产物, 与 KNAME_KEY 同一模式, 需按密钥材料对待 jar)。
    //    优先级同 resolveSetting: 真实环境变量 > jar 同目录 .env > 烘焙值 > 内置缺省; 传 null/空串视为未提供。
    public kisama(int port, String ecdsaPublicKeyB64, String eciesPublicKeyB64,
                  String bakedKmode, String bakedKpath, String bakedKname, String bakedKnameKey,
                  String bakedKstore, String bakedKstoreKey) {
        this(port, ecdsaPublicKeyB64, eciesPublicKeyB64, bakedKmode, bakedKpath, bakedKname, bakedKnameKey,
                bakedKstore, bakedKstoreKey, java.util.Map.of());
    }

    // 5. 全量烘焙构造 + 设置 Map：在 9 参基础上追加 bakedSettings (任意 KEY=VALUE)——KHUB 家族等未设位置
    //    实参的键经 resolveSetting 走 Map 通道 (0.6.8 起 Owner 拍板纳入, 原"KHUB 家族不进烘焙构造"决策撤销)。
    //    优先级: 真实环境变量 > .env > 位置烘焙实参 > 烘焙设置 Map > 内置缺省; null/空串视为未提供。
    //    Map 由宿主 (kisama_agent_jplugin setup.sh) 构建期生成 java.util.Map.of/ofEntries 字面量。
    public kisama(int port, String ecdsaPublicKeyB64, String eciesPublicKeyB64,
                  String bakedKmode, String bakedKpath, String bakedKname, String bakedKnameKey,
                  String bakedKstore, String bakedKstoreKey, java.util.Map<String, String> bakedSettings) {
        // 门控先行 (同无参构造): 后续阶段若引入 log() 调用也受 LOG_LEVEL 约束, 依赖字段缺省值 0 属误用
        this.logLevel = resolveLogLevel();
        // 烘焙设置 Map 先于首个 resolveSetting 调用装配 (KPORT 解析即走该链), 包装为不可变视图
        this.BAKED_SETTINGS = bakedSettings == null ? java.util.Map.of() : java.util.Collections.unmodifiableMap(bakedSettings);
        // 覆盖指定的三个必要参数; PORT 同样走 resolveSetting (宿主烘焙值可被真实 env / .env 的 KPORT 覆盖, 与 KMODE 家族一致)
        this.PORT = Integer.parseInt(resolveSetting("KPORT", String.valueOf(port), "8000"));
        this.ECDSA_PUBLIC_KEY_B64 = ecdsaPublicKeyB64;
        this.ECIES_PUBLIC_KEY_B64 = eciesPublicKeyB64;

        // 其他值继续保持默认配置和环境变量提取
        this.DEBUG = Boolean.parseBoolean(DOTENV.getOrDefault("DEBUG", "false"));
        this.HOST = DOTENV.getOrDefault("HOST", "0.0.0.0");
        // 烘焙入口判定: KMODE 本体纳入烘焙; 0.7.1 起 q/quic 后缀 (1q/1quic/2q/2quic) 同样进宿主构建期白名单 ——
        // 宿主仓 kisama_agent_jplugin setup.sh 放行 0/1/1q/1quic/2/2q/2quic (整体小写归一 + 旧上游 parseKmode
        // 不识别 1q 时构建期响亮拒绝, 无静默退化路径)。宿主可经 jar 同目录 .env / 环境变量配置 KMODE=1q (优先于烘焙值)
        this.KMODE = parseKmode(resolveSetting("KMODE", bakedKmode, "0"));
        this.KMODE_QUIC = parseKmodeQuic(resolveSetting("KMODE", bakedKmode, "0"));
        this.KMODE_SOURCE = settingSource("KMODE", bakedKmode);
        String kname2 = resolveSetting("KNAME", bakedKname, "").trim();
        String knameKey2 = resolveSetting("KNAME_KEY", bakedKnameKey, "").trim();
        this.KNAME = kname2;
        this.KNAME_KEY = knameKey2.isEmpty() ? kname2 : knameKey2;
        this.KPATH = resolveSetting("KPATH", bakedKpath, "");
        // KMODE=3 kisama-hub 中继 (docs/API.MD 十二): resolveSetting 统一优先级 (真实 env > .env > 位置烘焙实参 > 烘焙设置 Map > 内置缺省);
        // 0.6.8 起 Owner 拍板: KHUB 家族经烘焙设置 Map 通道纳入烘焙 (原"不进烘焙构造"决策撤销), 位置实参保持 null
        this.KHUB = normalizeHubUrl(resolveSetting("KHUB", null, ""));
        this.KHUB_PUBLIC_URL = trimHubUrl(resolveSetting("KHUB_PUBLIC_URL", null, ""));
        this.KHUB_GROUP = normalizeHubGroup(resolveSetting("KHUB_GROUP", null, ""));
        this.KHUB_PORTS = parseHubPorts(resolveSetting("KHUB_PORTS", null, ""));
        this.KPROXY_PORTS = parseHubPorts(resolveSetting("KPROXY_PORTS", null, ""));
        this.KISAMA_HUB_RETRY_BASE_MS = parseHubSecondsMs(resolveSetting("KISAMA_HUB_RETRY_BASE_SECONDS", null, ""), 2000L);
        this.KISAMA_HUB_RETRY_MAX_MS = parseHubSecondsMs(resolveSetting("KISAMA_HUB_RETRY_MAX_SECONDS", null, ""), 60000L);
        this.KISAMA_HUB_PING_INTERVAL_MS = parseHubSecondsMs(resolveSetting("KISAMA_HUB_PING_INTERVAL", null, ""), 20000L);
        this.KISAMA_HUB_RELAY_TIMEOUT_MS = parseHubSecondsMs(resolveSetting("KISAMA_HUB_RELAY_TIMEOUT", null, ""), 60000L);
        this.KISAMA_HUB_MAX_BODY = parseHubMaxBody(resolveSetting("KISAMA_HUB_MAX_BODY", null, ""));
        this.FILE_ROOT = resolveSafeFileRoot();
        this.KEYS_DIR = DOTENV.getOrDefault("KEYS_DIR", "./keys");
        this.BAKED_KSTORE = bakedKstore;
        this.BAKED_KSTORE_KEY = bakedKstoreKey;
        // DoH 回落告警出口挂接 (见 dnsWarnSink)
        dnsWarnSink = this::logWarn;
    }

    // 生效值 = DOTENV(环境变量 ∪ .env) 命中则用它, 否则用位置烘焙实参, 再否则用烘焙设置 Map, 最后用内置缺省。
    // 优先级: 真实环境变量 > .env > 位置烘焙实参 > 烘焙设置 Map > 内置缺省 (实例方法: 读本实例的 BAKED_SETTINGS)
    private String resolveSetting(String key, String baked, String fallback) {
        String fromEnv = DOTENV.get(key);
        if (fromEnv != null) return fromEnv;
        if (baked != null && !baked.isEmpty()) return baked;
        String fromMap = this.BAKED_SETTINGS.get(key);
        if (fromMap != null && !fromMap.isEmpty()) return fromMap;
        return fallback;
    }

    // 生效值来源, 仅用于日志排障 (与 resolveSetting 的优先级保持一致)
    private static String settingSource(String key, String baked) {
        if (System.getenv(key) != null) return "env";
        if (DOTENV.get(key) != null) return "dotenv";
        if (baked != null && !baked.isEmpty()) return "build";
        return "default";
    }

    // 解析日志输出阈值 (对齐 js/go): 显式设置 LOG_LEVEL (0~3, 非法回退 3) 时优先生效;
    // 未显式设置时 DEBUG=true 接管为 0 (调试全量), 否则缺省 3 (只输出错误)
    private static int resolveLogLevel() {
        String raw = DOTENV.get("LOG_LEVEL");
        if (raw != null && !raw.isBlank()) {
            try {
                int level = Integer.parseInt(raw.trim());
                return Math.max(LOG_LEVEL_DEBUG, Math.min(LOG_LEVEL_ERROR, level));
            } catch (NumberFormatException ignored) {
            }
        }
        boolean debug = Boolean.parseBoolean(DOTENV.getOrDefault("DEBUG", "false"));
        return debug ? LOG_LEVEL_DEBUG : LOG_LEVEL_ERROR;
    }

    // ==================== Cron 表达式匹配 (0.5.6 修复: 表达式此前从未参与调度) ====================
    // 支持标准 5 字段: 分 时 日 月 周; 每字段支持 * , - / 语法;
    // 日 与 周 均受限时按 Vixie cron 语义取或; 匹配基于 30s 扫描时刻所在的分钟。
    private static boolean cronFieldMatches(String field, int value, int min, int max) {
        if (field == null) return false;
        field = field.trim();
        if (field.equals("*")) return true;
        for (String part : field.split(",")) {
            part = part.trim();
            if (part.isEmpty()) continue;
            int step = 1;
            int slash = part.indexOf('/');
            if (slash >= 0) {
                try {
                    step = Integer.parseInt(part.substring(slash + 1).trim());
                } catch (NumberFormatException e) {
                    return false;
                }
                if (step <= 0) return false;
                part = part.substring(0, slash).trim();
            }
            int lo = min, hi = max;
            if (slash < 0 || !part.equals("*")) {
                int dash = part.indexOf('-');
                try {
                    if (dash >= 0) {
                        lo = Integer.parseInt(part.substring(0, dash).trim());
                        hi = Integer.parseInt(part.substring(dash + 1).trim());
                    } else if (slash >= 0) {
                        lo = Integer.parseInt(part);
                        hi = max;
                    } else {
                        lo = hi = Integer.parseInt(part);
                    }
                } catch (NumberFormatException e) {
                    return false;
                }
            }
            for (int v = lo; v <= hi; v += step) {
                if (v == value) return true;
            }
        }
        return false;
    }

    private boolean cronMatchesNow(String expr) {
        if (expr == null || expr.isBlank()) return false;
        String[] parts = expr.trim().split("\\s+");
        if (parts.length != 5) return false; // 仅支持标准 5 字段 (与面板写入格式一致)
        java.time.ZonedDateTime now = java.time.ZonedDateTime.now();
        int dow = now.getDayOfWeek().getValue() % 7; // cron 语义: 0/7=周日, 1..6=周一..周六

        boolean domRestricted = !parts[2].trim().equals("*");
        boolean dowRestricted = !parts[4].trim().equals("*");
        boolean domMatch = cronFieldMatches(parts[2], now.getDayOfMonth(), 1, 31);
        boolean dowMatch = cronFieldMatches(parts[4], dow, 0, 7)
                || (dow == 0 && cronFieldMatches(parts[4], 7, 0, 7));
        boolean dayMatch = (domRestricted && dowRestricted)
                ? (domMatch || dowMatch)   // Vixie 语义: 日与周双受限时取或
                : (domMatch && dowMatch);  // 单受限: 受限者必须命中 (另一字段为 * 恒真)

        return cronFieldMatches(parts[0], now.getMinute(), 0, 59)
                && cronFieldMatches(parts[1], now.getHour(), 0, 23)
                && dayMatch
                && cronFieldMatches(parts[3], now.getMonthValue(), 1, 12);
    }

    // 升级/重启路由共用的两道门禁: 控制端静态密钥 (403; DEBUG 模式不标 key_source, 视同静态) 与管理器模式 (409);
    // 放行返回 null, 拒绝返回已设好状态码的错误体
    private String upgradeGate(spark.Request req, spark.Response res) {
        if ("temp".equals(req.attribute("key_source"))) {
            res.status(403);
            return this.gson.toJson(Map.of("status", "error", "code", "static_key_required",
                    "message", "升级/重启仅接受控制端静态密钥签名 (tempkey / MCP 无权调用)"));
        }
        if (!Manager.managed()) {
            res.status(409);
            return this.gson.toJson(Map.of("status", "error", "code", "unsupported_mode",
                    "message", "当前为 --alone 单进程模式, 不支持在线升级/重启; 去掉 --alone 以管理器模式启动"));
        }
        return null;
    }

    // 协议文件原文 → JSON 对象 (缺失 / 损坏按 null 回显, 不让一次状态查询 500)
    private Object jsonOrNull(String text) {
        try {
            return text == null ? null : JsonParser.parseString(text);
        } catch (Exception e) {
            return null;
        }
    }

    // ==================== 生命周期管理 ====================
    public void start() throws Exception {
        if (isRunning) {
            logWarn("[TRACE-INIT] ⚠️ Agent 已经在运行中，忽略重复启动请求。");
            return;
        }

        webSocket("/api/ws/*", new KisamaWebSocketHandler(this));
        // 📡 本地端口反代 WS 透传 (0.6.7, docs/API.MD 11.2.6): 白名单唯一门禁, 匿名放行
        webSocket("/api/proxyws/*", new ProxyWebSocketHandler(this));
        port(this.PORT);
        ipAddress(this.HOST);

        log("[TRACE-INIT] ===== 正在初始化 Kisama Java 代理端容器 =====");
        log("[TRACE-INIT] 运行模式 DEBUG=" + this.DEBUG);

        initCrypto();

        // 💾 任务持久化恢复 (0.5.7, docs/API.MD 7.1): 离线自治
        // - 恢复启动任务: 后台执行一次 (不阻塞 HTTP 就绪); 后续 POST 按
        //   "新表出现新身份才执行整表" 语义决定是否触发 (docs/API.MD 7.1.5)
        // - 恢复定时任务: 直接写入 crons, 既有 30s tick 调度循环按表达式执行
        initTaskStore();
        Map<String, Object> restoredTasks = loadTaskStore();
        Object restoredOneObj = restoredTasks.get("onetasks");
        if (restoredOneObj instanceof List && !((List<?>) restoredOneObj).isEmpty()) {
            for (Object o : (List<?>) restoredOneObj) {
                this.onetime.add(String.valueOf(o));
            }
        }
        Object restoredCronObj = restoredTasks.get("crontasks");
        if (restoredCronObj instanceof Map && !((Map<?, ?>) restoredCronObj).isEmpty()) {
            for (Map.Entry<?, ?> e : ((Map<?, ?>) restoredCronObj).entrySet()) {
                this.crons.put(String.valueOf(e.getKey()), String.valueOf(e.getValue()));
            }
        }
        if (!this.onetime.isEmpty()) {
            this.scheduler.submit(() -> {
                synchronized (this.onetimeLaunchLock) {
                    try {
                        List<String> snapshot;
                        synchronized (this.onetime) {
                            snapshot = new ArrayList<>(this.onetime);
                        }
                        executeOnetimeTableLocked(snapshot);
                    } catch (Exception e) {
                        logError("[TaskStore] ❌ 启动任务恢复执行异常 (不影响服务): " + e.getMessage());
                    }
                }
            });
        }

        log("[TRACE-INIT] ⏰ 正在激活后台 Cron 定时任务流调度引擎...");
        this.scheduler.scheduleAtFixedRate(() -> {
            try {
                if (!this.crons.isEmpty()) {
                    // 🔧 0.5.6 修复: 此前 30s tick 无条件全量执行所有 cron 任务, 表达式从未参与
                    // 调度; 现按表达式匹配当前分钟, 仅执行命中任务 (对齐 py/js 版语义)。
                    // 30s 间隔会在同一分钟内 tick 两次, 以分钟戳去重防止重复执行。
                    String minuteStamp = java.time.ZonedDateTime.now()
                            .format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmm"));
                    if (minuteStamp.equals(this.lastCronTickMinute)) {
                        return;
                    }
                    this.lastCronTickMinute = minuteStamp;

                    log("[TRACE-CRON] 触发周期性定时任务动态扫描...");
                    for (Map.Entry<String, String> entry : this.crons.entrySet()) {
                        String cronExpression = entry.getKey();
                        String cmd = entry.getValue();
                        if (!cronMatchesNow(cronExpression)) {
                            continue;
                        }
                        Map<String, Object> r = executeCommandSync(cmd, null);

                        Map<String, Object> logEntry = new LinkedHashMap<>();
                        logEntry.put("ts", java.time.Instant.now().toString());
                        logEntry.put("cmd", cmd);
                        logEntry.put("output", r.get("result"));
                        logEntry.put("exitcode", r.get("exitcode"));
                        logEntry.put("type", "cron");
                        logEntry.put("cron", cronExpression);

                        appendLogWithCap(this.cron_log, logEntry);
                    }
                }
            } catch (Exception e) {
                if (this.DEBUG) {
                    logError("[TRACE-CRON] ❌ 定时调度运行时发生异常: " + e.getMessage());
                }
            }
        }, 30, 30, TimeUnit.SECONDS);

        if (this.SESSION_KEY == null) {
            byte[] key = new byte[32];
            new SecureRandom().nextBytes(key);
            this.SESSION_KEY = key;
            log("[TRACE-INIT] 全局动态 Session Key 已生成 (长度 " + (this.SESSION_KEY == null ? 0 : this.SESSION_KEY.length) + " 字节, 内容不落日志)");
        }

        before((req, res) -> {
            // 🔌 MCP 预检: 仅 POST + Bearer, 不使用 Cookie/凭证语义; 不复用全局宽松 CORS 头 (docs/mcp.MD)
            String corsEndpoint = req.pathInfo();
            if ("/mcp".equals(corsEndpoint) || "/api/mcp".equals(corsEndpoint)) {
                applyMcpCorsHeaders(res);
            } else {
                applyCorsHeaders(res);
            }
        });

        // 📡 /api/proxy 前缀的 OPTIONS 路由注册在 options("/*") 之前 (Spark 按注册顺序匹配)——
        // 普通 OPTIONS (无 Origin, 非浏览器预检) 穿透到反代路由转发上游; 带预检特征 (Origin) 的由
        // handleProxyRelay 本地应答 (agent 统一裁定 CORS) —— 0.6.7 续批, 四端语义统一
        options("/api/proxy/:port", this::handleProxyRelay);
        options("/api/proxy/:port/*", this::handleProxyRelay);

        // 🔌 MCP 预检路由 (注册在 options("/*") 之前): 204 + MCP 专用 CORS 头
        Route mcpOptions = (req, res) -> {
            res.status(204);
            return "";
        };
        options("/mcp", mcpOptions);
        options("/api/mcp", mcpOptions);

        options("/*", (req, res) -> {
            res.status(200);
            res.type("text/plain");
            return " ";
        });

        before((req, res) -> {
            String endpoint = req.pathInfo();
            log("\n[TRACE-ROUTE] >>> 捕获到网络请求路径: [" + req.requestMethod() + "] " + endpoint);
            
            // 放行超级终端通道
            if (endpoint != null && endpoint.startsWith("/api/ws/")) {
                return;
            }

            // 🌟 1. 默认所有人都是未认证状态 (false)
            req.attribute("is_authenticated", false);

            // 🔐 0.6.1 C4 修复 (SECURITY-AUDIT 第十四节 14.1): 本协议从不使用 X-HTTP-Method-Override
            // 头, 但 spark-core 路由匹配会优先采信该头 (MatcherFilter.getHttpMethodFrom), 与下方
            // OPTIONS/HEAD 预检早退组合, 可让"过滤器按真实方法放行、路由按覆盖方法执行"绕过验签
            // 直达 handler。携带即拒绝, 合法控制端 (control.py / kisama-skill) 永远不发该头。
            if (req.headers("X-HTTP-Method-Override") != null) {
                halt(400, this.gson.toJson(Map.of("error", "X-HTTP-Method-Override header is not allowed")));
            }

            // 🔌 MCP Streamable HTTP (docs/mcp.MD): Bearer 仅对 /mcp 与 /api/mcp 有效,
            // 不进入原有 ECDSA 验签/AES 解密/响应加密链路; DEBUG 模式下同样要求有效 token。
            if ("/mcp".equals(endpoint) || "/api/mcp".equals(endpoint)) {
                if ("OPTIONS".equalsIgnoreCase(req.requestMethod())) {
                    return;
                }
                if (!"POST".equalsIgnoreCase(req.requestMethod())) {
                    res.header("Allow", "POST, OPTIONS");
                    res.type("application/json");
                    halt(405, this.gson.toJson(Map.of("error", "Method Not Allowed")));
                }
                String authHeader = req.headers("Authorization");
                String bearerToken = null;
                if (authHeader != null) {
                    java.util.regex.Matcher m = java.util.regex.Pattern
                            .compile("^Bearer\\s+(\\S+)$", java.util.regex.Pattern.CASE_INSENSITIVE)
                            .matcher(authHeader);
                    if (m.matches()) {
                        bearerToken = m.group(1);
                    }
                }
                if (bearerToken == null || !this.tempKeyManager.validateMcpToken(bearerToken)) {
                    res.header("WWW-Authenticate", "Bearer realm=\"kisama-mcp\"");
                    res.type("application/json");
                    halt(401, this.gson.toJson(Map.of("error", "Unauthorized: invalid or expired MCP bearer token")));
                }
                req.attribute("is_authenticated", true);
                req.attribute("key_source", "temp");
                req.attribute("mcp_authenticated", true);
                return;
            }

            // 📡 /api/proxy/* 本地端口反代 (0.6.7): 白名单唯一门禁 (Owner 拍板 2026-11-18,
            // 与 hub 公开模型一致) —— 匿名放行不验签; 端口白名单校验在路由/共享核心内
            // (拒绝 403 port_not_allowed 且不发起连接); 认证头剥离在路由 handler 内保留;
            // X-HTTP-Method-Override 检查保持在前 (C4 防线对反代路径同样成立)。
            // /api/proxy/config 管理端点不在此列 (控制暴露面, 必须验签)
            if (endpoint != null && ((endpoint.startsWith("/api/proxy/")
                    && !endpoint.startsWith("/api/proxy/config"))
                    || endpoint.startsWith("/api/proxyws/"))) {
                return;
            }

            boolean isBypassPath = "/api/baseinfo".equals(endpoint) || "/api/status".equals(endpoint);

            // 🌟 2. 优先判定 DEBUG 模式：如果为 true 直接拉满信任并放行
            // (同时解析 JSON body，否则 DEBUG 下 /api/exec 等 POST 路由会拿不到 json_body)
            if (this.DEBUG) {
                req.attribute("is_authenticated", true);
                try {
                    if (req.body() != null && !req.body().isBlank() && !"/api/fileraw".equals(endpoint)) {
                        req.attribute("json_body", this.gson.fromJson(req.body(), new TypeToken<Object>() {}.getType()));
                    }
                } catch (Exception ignored) {
                }
                return;
            }

            // 预检请求直接放行
            if ("OPTIONS".equalsIgnoreCase(req.requestMethod()) || "HEAD".equalsIgnoreCase(req.requestMethod())) {
                return;
            }

			// 🌟 3. 生产环境执行极为严苛的卡关校验
            String nonce = req.headers("x-nonce");
            String timestamp = req.headers("x-timestamp");
            String authToken = req.headers("x-auth-token");

            // 核心头部元素缺失
            if (nonce == null || timestamp == null || authToken == null) {
                if (isBypassPath) {
                    return; // 允许白名单接口以匿名身份(false)潜入下游业务层
                } else {
                    halt(401, this.gson.toJson(Map.of("error", "Missing auth headers")));
                }
            }

            // 执行货真价实的 ECDSA 椭圆曲线数字签名校验 (静态密钥优先, 无果再尝试有效期内临时密钥)
            try {
                // 🔐 签名绑定 method/path/body 摘要：/api/fileraw (大文件裸流) 与 /api/proxy
                // 数据面 (反代透传体, 任意二进制, docs/API.MD 11.2) 统一按空 body 计算摘要;
                // /api/proxy/config 管理端点无特例 (0.6.7 续批四: 按十二节 v2 规范签真实 body)
                String bodyHash = "";
                if (req.body() != null && !req.body().isEmpty() && !"/api/fileraw".equals(endpoint)
                        && !(endpoint.startsWith("/api/proxy/") && !"/api/proxy/config".equals(endpoint))) {
                    bodyHash = bytesToHex(java.security.MessageDigest.getInstance("SHA-256")
                            .digest(req.body().getBytes(StandardCharsets.UTF_8)));
                }
                PublicKey tempVk = this.tempKeyManager.getActiveEcdsaVk();
                String keySource = verifySignature(req.requestMethod(), endpoint, bodyHash, nonce, timestamp, authToken, tempVk);
                
                // ✨ 唯一步骤：只有成功通过真实验签，才在这行洗白身份，篡改为 true！
                req.attribute("is_authenticated", true);
                req.attribute("key_source", keySource);
                log("[TRACE-AUTH] ✅ ECDSA 签名核验完全匹配，确立合法已认证身份 (" + keySource + ")。");
                
            } catch (Exception e) {
                logError("[TRACE-AUTH] ❌ 强认证失败: 验签爆裂 -> " + e.getMessage());
                if (isBypassPath) {
                    return; // 验签失败如果是白名单路由，保留其 false 标签并允许放行
                } else {
                    halt(401, this.gson.toJson(Map.of("error", "Signature verification failed: " + e.getMessage())));
                }
            }

            // 🌟 4. 安全解密边界：只有被上面确立为 true 的合法请求，才准许动用 SessionKey 解密 Body
            if ("true".equalsIgnoreCase(req.headers("X-AES-Encrypted"))) {
                if (Boolean.TRUE.equals(req.attribute("is_authenticated"))) {
                    log("[TRACE-DECRYPT] 检测到 X-AES-Encrypted=true, 启动反向 AES-GCM 解密流程...");
                    try {
                        String body = req.body();
                        String json = decryptAesPayload(body, this.SESSION_KEY);
                        Object parsed = this.gson.fromJson(json, new TypeToken<Object>() {}.getType());
                        req.attribute("json_body", parsed);
                    } catch (Exception e) {
                        logError("[TRACE-DECRYPT] ❌ 逆向解密失败: " + e.getMessage());
                        halt(400, this.gson.toJson(Map.of("error", "Invalid encrypted body: " + e.getMessage())));
                    }
                } else {
                    halt(403, this.gson.toJson(Map.of("error", "Access Denied: Decryption rejected for unauthenticated requests")));
                }
            } else {
                if (req.body() != null && !req.body().isBlank() && !"/api/fileraw".equals(endpoint)) {
                    try {
                        Object parsed = this.gson.fromJson(req.body(), new TypeToken<Object>() {}.getType());
                        req.attribute("json_body", parsed);
                    } catch (Exception ignored) {}
                }
            }
        });
        // ==================== 完整保留所有业务路由 ====================
        // ==================== 🚀 包含高性能缓存防御机制的重构路由 ====================
        get("/api/baseinfo", (req, res) -> {
            res.type("application/json");

            // 1. 三组快照分级复用 (docs/API.MD 4.4): P 级进程内一次; local 30s; net 3600s;
            //    慢探测 (IP/GPU) 在各组的锁外构建, 锁内只做双检与原子替换
            Map<String, Object> pSnapshot = getBaseInfoPSnapshot();
            Map<String, Object> localSnapshot = getBaseInfoLocalSnapshot();
            Map<String, Object> netSnapshot = getBaseInfoNetSnapshot();
            Map<String, Object> clientResponseMap = assembleBaseInfo(pSnapshot, localSnapshot, netSnapshot);

            // 2. 动态审查当前单次请求的认证标签状态，安全追加或剔除核心敏感凭证
            // 默认未认证：仅显式 true 才下发敏感密钥，防止 before 过滤器漏设属性导致越权泄露
            boolean isAuthenticated = Boolean.TRUE.equals(req.attribute("is_authenticated"));
            if (isAuthenticated) {
                clientResponseMap.put("session_key", Base64.getEncoder().encodeToString(this.SESSION_KEY));
                Map<String, Object> noise = Map.of(
                        "controller", Map.of("private", this.CTRL_PRIVATE_KEY_B64),
                        "agent", Map.of("public", this.AGENT_PUBLIC_KEY_B64)
                );
                clientResponseMap.put("noise_key", noise);
            } else {
                clientResponseMap.put("session_key", null);
                clientResponseMap.put("noise_key", null);
            }

            // KMODE=1: 第一次 /api/baseinfo 成功响应后删除域名文件 (KMODE=2 无文件操作)
            if (this.KMODE == 1) {
                onBaseinfoSuccess();
            }

            return this.gson.toJson(clientResponseMap);
        });

        // 🔑 临时密钥对: GET /api/tempkey?ttl=<小时> (1~8760, 默认8760=365天, 超范围422)
        // - 有效期内重复请求返回同一密钥对 (幂等, 不重复生成)
        // - 过期后自动生成新的密钥对, 旧密钥立即作废
        // - 响应按验签来源加密: 静态密钥->控制端静态公钥, 临时密钥->当前临时 ECIES 公钥
        // - format=short 返回短格式 (0.5.8, AI 友好): ECDSA 私钥 64位hex、双公钥 33字节压缩点 Base64
        get("/api/tempkey", (req, res) -> {
            res.type("application/json");
            int ttl = TEMPKEY_DEFAULT_TTL_HOURS;
            String q = req.queryParams("ttl");
            if (q != null && !q.isBlank()) {
                try {
                    ttl = Integer.parseInt(q.trim());
                } catch (NumberFormatException e) {
                    ttl = 0;
                }
                if (ttl < 1 || ttl > TEMPKEY_MAX_TTL_HOURS) {
                    halt(422, this.gson.toJson(Map.of("error", "ttl must be an integer between 1 and " + TEMPKEY_MAX_TTL_HOURS)));
                }
            }
            String fmt = req.queryParams("format");
            fmt = fmt == null ? "" : fmt.trim().toLowerCase();
            if (!fmt.isEmpty() && !fmt.equals("full") && !fmt.equals("short")) {
                halt(422, this.gson.toJson(Map.of("error", "format must be 'full' or 'short'")));
            }
            boolean shortFormat = fmt.equals("short");
            try {
                Map<String, Object> key = this.tempKeyManager.getKeys(ttl);
                Map<String, String> ecdsa = new LinkedHashMap<>();
                ecdsa.put("private_key", shortFormat ? (String) key.get("ecdsa_private_hex") : ((String) key.get("ecdsa_private_key")).trim());
                ecdsa.put("public_key", shortFormat ? (String) key.get("ecdsa_public_b64") : ((String) key.get("ecdsa_public_key")).trim());
                Map<String, String> ecies = new LinkedHashMap<>();
                ecies.put("private_key", (String) key.get("ecies_private_key"));
                ecies.put("public_key", shortFormat ? (String) key.get("ecies_public_b64") : (String) key.get("ecies_public_key"));
                Map<String, Object> payload = new LinkedHashMap<>();
                payload.put("status", "ok");
                payload.put("key_id", key.get("key_id"));
                payload.put("ttl_seconds", key.get("ttl_seconds"));
                payload.put("created_at", isoGmt((Long) key.get("created_at")));
                payload.put("expires_at", isoGmt((Long) key.get("expires_at")));
                payload.put("ecdsa", ecdsa);
                payload.put("ecies", ecies);
                payload.put("mcp_token", key.get("mcp_token"));
                payload.put("mcp_expires_at", isoGmt((Long) key.get("expires_at")));
                res.body(this.gson.toJson(payload));
            } catch (Exception e) {
                res.status(500);
                res.body(this.gson.toJson(Map.of("error", "TempKey generation failed: " + e.getMessage())));
            }
            return "";
        });

        get("/api/status", (req, res) -> {
            res.type("application/json");
            long now = System.currentTimeMillis();
            Map<String, Object> clientStatusMap;

            // 1. 30 秒缓存 + 锁外重建 (0.5.6 优化): buildRawStatusInfo 含 1s CPU 采样等
            //    慢操作, 原实现持锁构建会让并发请求全部排队; 改为锁外构建、锁内原子替换
            synchronized (statusCacheLock) {
                if (statusCache != null && (now - lastStatusCacheTime) <= STATUS_CACHE_TTL_MS) {
                    log("[TRACE-CACHE] 📦 Status 命中监控缓存。");
                    clientStatusMap = new LinkedHashMap<>(statusCache);
                } else {
                    clientStatusMap = null;
                }
            }
            if (clientStatusMap == null) {
                Map<String, Object> rebuilt = buildRawStatusInfo();
                synchronized (statusCacheLock) {
                    // 双检: 并发线程可能已完成重建, 避免慢构建的旧数据覆盖新缓存
                    if (statusCache == null || (System.currentTimeMillis() - lastStatusCacheTime) > STATUS_CACHE_TTL_MS) {
                        statusCache = rebuilt;
                        lastStatusCacheTime = System.currentTimeMillis();
                    }
                    clientStatusMap = new LinkedHashMap<>(statusCache != null ? statusCache : rebuilt);
                }
                log("[TRACE-CACHE] 🔄 Status 实时监控缓存已过期，已重新生成度量快照。");
            }

            return this.gson.toJson(clientStatusMap);
        });

        // exec 别名路由（0.5.7）：部分平台 WAF/审计规则对路径中的 exec 敏感，
        // 受限环境优先 /api/do，备选 /api/run、/api/work；与 /api/exec 完全等价（签名用实际请求路径）。
        spark.Route execRoute = (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            if (body == null) halt(400, this.gson.toJson(Map.of("error", "missing body")));
            String cmd = Objects.toString(body.getOrDefault("cmd", " "));
            String cwd = Objects.toString(body.getOrDefault("cwd", " "));
            Map<String, Object> out = executeCommandSync(cmd, cwd);
            res.type("application/json");
            return this.gson.toJson(out);
        };
        post("/api/exec", execRoute);
        post("/api/do", execRoute);
        post("/api/run", execRoute);
        post("/api/work", execRoute);

        post("/api/file/list", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            String path = body != null ? Objects.toString(body.getOrDefault("path", ".")) : ".";
            boolean recursive = body != null && Boolean.TRUE.equals(body.get("recursive"));
            List<Map<String, Object>> files = listFiles(path, recursive);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("count", files.size());
            resp.put("files", files);
            res.type("application/json");
            return this.gson.toJson(resp);
        });

        post("/api/file/authority", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            List<String> paths = (List<String>) (body != null ? body.getOrDefault("paths", new ArrayList<>()) : new ArrayList<>());
            String mountInfo = readLinuxMountInfo();
            List<Map<String, Object>> results = new ArrayList<>();
            for (String p : paths) {
                try {
                    Path full = Paths.get(this.FILE_ROOT).resolve(p).normalize();
                    File f = full.toFile();
                    Map<String, Object> info = new LinkedHashMap<>();
                    info.put("path", p);
                    info.put("mode", f.canRead() ? "r " : "-");
                    info.put("mode_octal", "0o " + Integer.toOctalString(f.canExecute() ? 755 : 644));
                    info.put("readable", f.canRead());
                    info.put("writable", f.canWrite());
                    info.put("executable", f.canExecute());
                    if (mountInfo != null && !mountInfo.isEmpty()) {
                        try {
                            Boolean readOnly = mountReadOnlyFromMountInfo(f.toPath().toRealPath().toString(), mountInfo);
                            if (readOnly != null) info.put("mount_readonly", readOnly);
                        } catch (Exception ignored) {
                            // realpath 不可用时不臆造 mount_readonly
                        }
                    }
                    results.add(info);
                } catch (Exception ignored) {
                }
            }
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "files", results));
        });

        put("/api/file/authority", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            Map<String, String> perms = (Map<String, String>) (body != null ? body.getOrDefault("permissions", new HashMap<>()) : new HashMap<>());
            List<Map<String, Object>> results = new ArrayList<>();
            for (Map.Entry<String, String> e : perms.entrySet()) {
                Path full = Paths.get(this.FILE_ROOT).resolve(e.getKey()).normalize();
                Map<String, Object> r = new HashMap<>();
                r.put("path", e.getKey());
                try {
                    Files.setPosixFilePermissions(full, PosixFilePermissions.fromString("rwxr-xr-x"));
                    r.put("status", "ok");
                } catch (Exception ex) {
                    r.put("status", "error");
                    r.put("message", ex.getMessage());
                }
                results.add(r);
            }
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "total", results.size(), "success", results.size(), "results", results));
        });

        post("/api/file/cat", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            String p = Objects.toString(body.getOrDefault("path", " "));
            Path full = Paths.get(this.FILE_ROOT).resolve(p).normalize();
            if (!Files.exists(full)) {
                halt(404, this.gson.toJson(Map.of("status", "error", "message", "not found")));
            }
            byte[] data = Files.readAllBytes(full);
            boolean isBinary = isBinary(data);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("path", p);
            resp.put("content", isBinary ? Base64.getEncoder().encodeToString(data) : new String(data, StandardCharsets.UTF_8));
            resp.put("encoding", isBinary ? "base64 " : "utf-8 ");
            resp.put("is_binary", isBinary);
            resp.put("size", data.length);
            res.type("application/json");
            return this.gson.toJson(resp);
        });

        post("/api/file", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            String path = Objects.toString(body.getOrDefault("path", "."));
            String filename = Objects.toString(body.getOrDefault("filename", "upload.bin"));
            String content = Objects.toString(body.getOrDefault("content", " "));
            byte[] data = Base64.getDecoder().decode(content);
            Path dir = Paths.get(this.FILE_ROOT).resolve(path).normalize();
            Path target = dir.resolve(filename);
            // 相对路径以 FILE_ROOT 为基准解析; 绝对路径/../ 保持原语义
            try {
                Files.createDirectories(dir);
                Files.write(target, data);
            } catch (Exception ex) {
                res.status(500);
                return this.gson.toJson(fileErrorResponse("Failed to upload file", ex));
            }
            return this.gson.toJson(Map.of("status", "ok", "path", Paths.get(path).resolve(filename).toString()));
        });
        // ============================================================================
        // 🚀 优化后：裸二进制流文件上传接口 (合并完成时自动销毁 .upload_chunks 暂存根目录)
        // ============================================================================
        post("/api/fileraw", (req, res) -> {
            res.type("application/json");
            
            // 1. 从 HTTP Header 中提取元数据并执行 URL 编码恢复
            String encodedPath = req.headers("X-File-Path");
            String encodedName = req.headers("X-File-Name");
            String chunkIdStr = req.headers("X-Chunk-Id");
            String totalChunksStr = req.headers("X-Total-Chunks");

            if (encodedPath == null || encodedName == null) {
                res.status(400);
                return this.gson.toJson(Map.of(
                    "status", "error", 
                    "completed", false, 
                    "message", "Missing required custom headers: X-File-Path and X-File-Name"
                ));
            }

            String filePath = java.net.URLDecoder.decode(encodedPath, StandardCharsets.UTF_8);
            String fileName = java.net.URLDecoder.decode(encodedName, StandardCharsets.UTF_8);
            
            int chunkId = (chunkIdStr != null) ? Integer.parseInt(chunkIdStr) : 0;
            int totalChunks = (totalChunksStr != null) ? Integer.parseInt(totalChunksStr) : 0;

            // 2. 相对路径以 FILE_ROOT 为基准解析 (允许 ../ 与绝对路径)
            Path rootPath = Paths.get(this.FILE_ROOT).toAbsolutePath().normalize();
            Path dirPath = rootPath.resolve(filePath).toAbsolutePath().normalize();
            Path targetPath = dirPath.resolve(fileName).toAbsolutePath().normalize();

            // 3. 读取 Body 缓冲区内的原生二进制裸流
            byte[] content = req.bodyAsBytes();
            if (content == null) {
                content = new byte[0];
            }

            String relPath = Paths.get(filePath).resolve(fileName).toString();

            try {
                Files.createDirectories(dirPath);

                // 4. 自适应分块暂存与绝对强顺序重组引擎
                if (totalChunks > 0) {
                // 建立当前文件专属的隐藏暂存分片目录：.upload_chunks/[filename]
                Path parentChunkDir = dirPath.resolve(".upload_chunks"); // 外层暂存根目录
                Path chunkDir = parentChunkDir.resolve(fileName);        // 当前文件子目录
                Files.createDirectories(chunkDir);
                
                // 将当前分段写入暂存文件
                Path chunkFile = chunkDir.resolve("chunk_" + chunkId);
                Files.write(chunkFile, content);
                
                // 检索并统计当前已就位的分片数量
                File[] chunkFiles = chunkDir.toFile().listFiles((dirFile, name) -> name.startsWith("chunk_"));
                int received = (chunkFiles != null) ? chunkFiles.length : 0;
                
                // 触发终极流水线顺序合并
                if (received == totalChunks) {
                    try (OutputStream out = Files.newOutputStream(targetPath, 
                            StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING, StandardOpenOption.WRITE)) {
                        for (int i = 0; i < totalChunks; i++) {
                            Path part = chunkDir.resolve("chunk_" + i);
                            if (!Files.exists(part)) {
                                throw new FileNotFoundException("Missing chunk block " + i);
                            }
                            Files.copy(part, out);
                        }
                    }
                    
                    // A. 彻底释放并清理当前文件的暂存区子目录及内部碎屑
                    Files.walk(chunkDir)
                         .sorted(Comparator.reverseOrder())
                         .map(Path::toFile)
                         .forEach(File::delete);
                    
                    // B. 🌟 新增：安全检查并级联删除外层的 .upload_chunks 根目录
                    if (Files.exists(parentChunkDir)) {
                        try (var entries = Files.list(parentChunkDir)) {
                            // 如果 .upload_chunks 目录下已经没有其他正在并发上传的文件子目录，则直接干净干掉它
                            if (!entries.findAny().isPresent()) {
                                Files.delete(parentChunkDir);
                                log("[TRACE-FILE] 🏁 暂存根目录 .upload_chunks 已空，已成功自动化销毁。");
                            }
                        } catch (Exception ignored) {}
                    }
                    
                    return this.gson.toJson(Map.of(
                        "status", "ok",
                        "path", relPath,
                        "chunk_id", chunkId,
                        "completed", true,
                        "message", "All chunks received. File merged and temporary directories cleaned successfully."
                    ));
                }
                
                // 部分切片仍未到齐，保持挂起等待状态
                return this.gson.toJson(Map.of(
                    "status", "ok",
                    "path", relPath,
                    "chunk_id", chunkId,
                    "completed", false,
                    "message", "Chunk " + chunkId + " uploaded. Waiting for remaining blocks."
                ));
            } else {
                // 5. 传统降级兜底：非分块小文件单包直接落盘
                Files.write(targetPath, content);
                return this.gson.toJson(Map.of(
                    "status", "ok",
                    "path", relPath,
                    "chunk_id", 0,
                    "completed", true,
                    "message", "File uploaded successfully."
                ));
            }
            } catch (Exception ex) {
                res.status(500);
                return this.gson.toJson(
                        rawFileErrorResponse("Failed to upload file", ex));
            }
        });
        post("/api/file/download", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            String p = Objects.toString(body.getOrDefault("path", " "));
            Path full = Paths.get(this.FILE_ROOT).resolve(p).normalize();
            if (!Files.exists(full)) halt(404);
            // 🔐 0.6.1 M10 修复 (docs/API.MD 端点 9 下载加密契约): x-dl-enc:1 且 ≤ DOWNLOAD_ENCRYPT_MAX
            // → 响应走 AES-GCM(session_key) 容器并盖 X-Encrypted: true, 客户端按该响应头分支;
            // 加密失败 fail-closed halt 500, 绝不静默降级明文。其余情形返回原始 byte[] ——
            // res.body 保持 null, after 过滤器跳过加密, 由 Spark Body.serializeTo 裸流回写。
            long dlSize;
            try { dlSize = Files.size(full); } catch (Exception e) { halt(404); return ""; }
            res.type("application/octet-stream");
            res.header("X-File-Size", String.valueOf(dlSize));
            res.header("X-Original-Path", p);
            if ("1".equals(req.headers("x-dl-enc")) && !this.DEBUG && DOWNLOAD_ENCRYPT_MAX > 0 && dlSize <= DOWNLOAD_ENCRYPT_MAX) {
                try {
                    byte[] enc = Files.readAllBytes(full);
                    res.body(encryptAesPayload(enc, this.SESSION_KEY));
                    res.header("X-Encrypted", "true");
                    return ""; // 已手工置 body, 空 return 不覆盖; after 过滤器见 X-Encrypted 头不再二次加密
                } catch (Exception e) {
                    halt(500, this.gson.toJson(Map.of("error", "Download encryption failed")));
                    return "";
                }
            }
            return Files.readAllBytes(full);
        });

        delete("/api/file", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            List<String> paths = (List<String>) (body != null ? body.getOrDefault("paths", new ArrayList<>()) : new ArrayList<>());
            List<Map<String, Object>> results = new ArrayList<>();
            for (String p : paths) {
                Path full = Paths.get(this.FILE_ROOT).resolve(p).normalize();
                Map<String, Object> r = new HashMap<>();
                r.put("path", p);
                try {
                    if (Files.isDirectory(full))
                        Files.walk(full).sorted(Comparator.reverseOrder()).map(Path::toFile).forEach(File::delete);
                    else
                        Files.deleteIfExists(full);
                    r.put("status", "deleted");
                } catch (Exception e) {
                    r.put("status", "error");
                    r.put("message", e.getMessage());
                }
                results.add(r);
            }
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "results", results));
        });

        put("/api/file", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            Map<String, String> moveMap = new HashMap<>();
            if (body != null) {
                for (Map.Entry<String, Object> entry : body.entrySet()) {
                    moveMap.put(String.valueOf(entry.getKey()), String.valueOf(entry.getValue()));
                }
            }
            List<Map<String, Object>> results = new ArrayList<>();
            for (Map.Entry<String, String> e : moveMap.entrySet()) {
                results.add(fileBatchEntry(e.getKey(), e.getValue(), false));
            }
            res.type("application/json");
            return this.gson.toJson(fileBatchResponse(results));
        });

        post("/api/file/cp", (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            Map<String, String> copyMap = new HashMap<>();
            if (body != null) {
                for (Map.Entry<String, Object> entry : body.entrySet()) {
                    copyMap.put(String.valueOf(entry.getKey()), String.valueOf(entry.getValue()));
                }
            }
            List<Map<String, Object>> results = new ArrayList<>();
            for (Map.Entry<String, String> e : copyMap.entrySet()) {
                results.add(fileBatchEntry(e.getKey(), e.getValue(), true));
            }
            res.type("application/json");
            return this.gson.toJson(fileBatchResponse(results));
        });

        Object fileNewHandler = (Route) (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            String p = Objects.toString(body != null ? body.getOrDefault("path", body.getOrDefault("dir", " ")) : " ");
            Path full = Paths.get(this.FILE_ROOT).resolve(p).normalize();
            try {
                Files.createDirectories(full);
            } catch (Exception ex) {
                res.status(500);
                return this.gson.toJson(
                        fileErrorResponse("Failed to create directory", ex));
            }
            return this.gson.toJson(Map.of("status", "ok", "path", p));
        };
        post("/api/file/new", (Route) fileNewHandler);
        post("/api/file/mkdir", (Route) fileNewHandler);

        // 压缩 ZIP 文件 (0.5.4, docs/API.MD 端点 12.2)
        post("/api/file/zip", (Route) (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            res.type("application/json");
            return this.fileZipImpl(body);
        });

        // 解压 ZIP 文件 (0.5.4, docs/API.MD 端点 12.1)
        post("/api/file/unzip", (Route) (req, res) -> {
            Map<String, Object> body = req.attribute("json_body");
            res.type("application/json");
            return this.fileUnzipImpl(body);
        });

        get("/api/task/onetime", (req, res) -> {
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "count", this.onetime.size(), "tasks", new ArrayList<>(this.onetime)));
        });

        post("/api/task/onetime", (req, res) -> {
            res.type("application/json");
            Object b = req.attribute("json_body");
            List<String> tasks = new ArrayList<>();
            if (b instanceof List) {
                for (Object o : (List<?>) b) tasks.add(String.valueOf(o));
            }
            List<Map<String, Object>> executed = new ArrayList<>();
            List<String> normalized;
            boolean persisted;
            // 串行锁覆盖: 旧表副本→规范化→身份差集→替换当前表→先落盘→条件执行整表
            synchronized (this.onetimeLaunchLock) {
                List<String> oldTasks;
                synchronized (this.onetime) {
                    oldTasks = new ArrayList<>(this.onetime);
                }
                // 🪪 0.6.2: 身份感知规范化盖章 (响应回显规范化后的表; 空表=清空, 不经规范化)
                normalized = tasks.isEmpty() ? new ArrayList<>() : normalizeOnetimeTasks(tasks, oldTasks);
                boolean needsLaunch = !normalized.isEmpty() && onetimeNeedsLaunch(oldTasks, normalized);
                this.onetime.clear();
                this.onetime.addAll(normalized);
                persisted = saveTaskStore();
                if (needsLaunch) {
                    List<Map<String, Object>> raw = executeOnetimeTableLocked(new ArrayList<>(normalized));
                    for (int i = 0; i < raw.size(); i++) {
                        Map<String, Object> r = raw.get(i);
                        Map<String, Object> entry = new LinkedHashMap<>();
                        entry.put("index", i);
                        entry.put("cmd", r.get("cmd"));
                        entry.put("exitcode", r.get("exitcode"));
                        entry.put("output", r.get("output"));
                        entry.put("status", ((Number) r.get("exitcode")).intValue() == 0 ? "ok" : "error");
                        executed.add(entry);
                    }
                }
            }
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("count", normalized.size());
            resp.put("tasks", normalized);
            resp.put("executed", executed);
            resp.put("persisted", persisted);
            return this.gson.toJson(resp);
        });

        Object taskExecuteHandler = (Route) (req, res) -> {
            res.type("application/json");
            List<Map<String, Object>> executed = new ArrayList<>();
            boolean empty;
            synchronized (this.onetimeLaunchLock) {
                List<String> snapshot;
                synchronized (this.onetime) {
                    snapshot = new ArrayList<>(this.onetime);
                }
                empty = snapshot.isEmpty();
                if (!empty) {
                    executed = executeOnetimeTableLocked(snapshot);
                }
            }
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("status", "ok");
            resp.put("executed", executed.size());
            resp.put("results", executed);
            if (empty) {
                resp.put("message", "No tasks configured to execute.");
            }
            return this.gson.toJson(resp);
        };
        post("/api/task/onetime/execute", (Route) taskExecuteHandler);
        post("/api/task/onetime/start", (Route) taskExecuteHandler);

        get("/api/task/cron", (req, res) -> {
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "count", this.crons.size(), "tasks", this.crons));
        });

            post("/api/task/cron", (req, res) -> {
            Object b = req.attribute("json_body");
            Map<String, String> tasks = new HashMap<>();
            if (b instanceof Map) {
                for (Map.Entry<?, ?> entry : ((Map<?, ?>) b).entrySet()) {
                    tasks.put(String.valueOf(entry.getKey()), String.valueOf(entry.getValue()));
                }
            }
            // 🪪 0.6.2: 身份感知规范化盖章 (响应回显规范化后的表)
            Map<String, String> normalized = normalizeCronTasks(tasks, this.crons);
            this.crons.clear();
            this.crons.putAll(normalized);
            boolean persisted = saveTaskStore();
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "count", this.crons.size(), "tasks", this.crons, "persisted", persisted));
        });

        get("/api/task/status", (req, res) -> {
            res.type("application/json");
            Map<String, Object> persistence = new LinkedHashMap<>();
            persistence.put("enabled", this.taskStoreEnabled);
            persistence.put("store_path", this.taskStorePath);
            persistence.put("last_saved_at", this.taskStoreLastSavedAt);
            Map<String, Object> oneStatus = new LinkedHashMap<>();
            oneStatus.put("pending", this.onetimeLaunching);
            oneStatus.put("count", this.onetime.size());
            Map<String, Object> cronStatus = new LinkedHashMap<>();
            cronStatus.put("active", this.crons.size() > 0);
            cronStatus.put("count", this.crons.size());
            cronStatus.put("check_interval", 30);
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("onetime", oneStatus);
            resp.put("cron", cronStatus);
            resp.put("persistence", persistence);
            return this.gson.toJson(resp);
        });

        get("/api/task/log/onetime", (req, res) -> {
            int limit = 50;
            String limitParam = req.queryParams("limit");
            if (limitParam != null) {
                try {
                    limit = Integer.parseInt(limitParam);
                } catch (Exception ignored) {
                }
            }
            List<Map<String, Object>> logs = this.onetime_log.subList(Math.max(0, this.onetime_log.size() - limit), this.onetime_log.size());
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "count", logs.size(), "logs", logs));
        });

        get("/api/task/log/cron", (req, res) -> {
            int limit = 50;
            String limitParam = req.queryParams("limit");
            if (limitParam != null) {
                try {
                    limit = Integer.parseInt(limitParam);
                } catch (Exception ignored) {
                }
            }
            List<Map<String, Object>> logs = this.cron_log.subList(Math.max(0, this.cron_log.size() - limit), this.cron_log.size());
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "count", logs.size(), "logs", logs));
        });

        delete("/api/task/log/onetime", (req, res) -> {
            this.onetime_log.clear();
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "cleared", "onetime"));
        });
        delete("/api/task/log/cron", (req, res) -> {
            this.cron_log.clear();
            res.type("application/json");
            return this.gson.toJson(Map.of("status", "ok", "cleared", "cron"));
        });
        get("/api/task/log/summary", (req, res) -> {
            res.type("application/json");
            return this.gson.toJson(Map.of(
                    "onetime", Map.of("total_logged", this.onetime_log.size(), "max_capacity", 100, "recent_success", this.onetime_log.stream().filter(l -> Integer.valueOf(String.valueOf(l.getOrDefault("exitcode", 0))) == 0).count(), "recent_failed", this.onetime_log.stream().filter(l -> Integer.valueOf(String.valueOf(l.getOrDefault("exitcode", 0))) != 0).count()),
                    "cron", Map.of("total_logged", this.cron_log.size(), "max_capacity", 100, "recent_success", this.cron_log.stream().filter(l -> Integer.valueOf(String.valueOf(l.getOrDefault("exitcode", 0))) == 0).count(), "recent_failed", this.cron_log.stream().filter(l -> Integer.valueOf(String.valueOf(l.getOrDefault("exitcode", 0))) != 0).count())
            ));
        });

        // ==================== 🌟 Argo 临时隧道管理路由 (纯 Java 移植 Cloudflare Quick Tunnel 协议) ====================
        // 与 js/agent.js 语义一致: GET 查询 / POST 创建 / DELETE 删除, 受 AuthEncryptMiddleware 保护
        get("/api/argo", (req, res) -> {
            res.type("application/json");
            List<Map<String, Object>> tunnels = this.argoTunnelManager.list();
            return this.gson.toJson(Map.of("status", "ok", "count", tunnels.size(), "tunnels", tunnels));
        });

        post("/api/argo", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            Object port = body != null ? body.get("port") : null;
            if (port == null || "".equals(String.valueOf(port))) {
                port = this.PORT;
            }
            int portNum = toArgoPort(port);
            if (portNum < 1 || portNum > 65535) {
                halt(422, this.gson.toJson(Map.of(
                        "status", "error", "created", false, "port", port,
                        "message", "port must be an integer between 1 and 65535")));
            }
            boolean duplicate = body != null && Boolean.TRUE.equals(body.get("duplicate"));
            // 🚦 quic 字段按隧道选择边缘传输 (缺省 h2): 接受 true/1/'true', 其余按 h2
            Object quicRaw = body != null ? body.get("quic") : null;
            boolean quic = Boolean.TRUE.equals(quicRaw)
                    || (quicRaw instanceof Number && ((Number) quicRaw).intValue() == 1)
                    || "true".equalsIgnoreCase(String.valueOf(quicRaw));
            // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): shz=true 或 shz_name/shz_key 任一非空即创建后绑定
            Object shzRaw = body != null ? body.get("shz") : null;
            boolean shz = Boolean.TRUE.equals(shzRaw)
                    || (shzRaw instanceof Number && ((Number) shzRaw).intValue() == 1)
                    || "true".equalsIgnoreCase(String.valueOf(shzRaw));
            String shzName = bindStrParam(body, "shz_name");
            String shzKey = bindStrParam(body, "shz_key");
            try {
                ArgoTunnelManager.TunnelEntry tunnel = this.argoTunnelManager.create(portNum, duplicate, quic, "api", shz, shzName, shzKey);
                // 🛡️ 状态透明: Map.of 禁止 null 值, 改用 LinkedHashMap 承载 (last_* 为 null 时 Gson 省略)
                Map<String, Object> payload = new LinkedHashMap<>();
                payload.put("status", "ok");
                payload.put("created", true);
                payload.put("tunnel_domain", tunnel.tunnelDomain);
                payload.put("port", tunnel.port);
                payload.put("created_at", tunnel.createdAt);
                payload.put("transport", tunnel.transport);
                payload.put("tunnel_status", tunnel.status);
                payload.put("last_error", tunnel.lastError);
                payload.put("last_error_at", tunnel.lastErrorAt);
                payload.put("consecutive_failures", tunnel.consecutiveFailures);
                payload.put("shz_name", tunnel.shzName);
                payload.put("shz_url", tunnel.shzName != null ? "https://shz.al/~" + tunnel.shzName : null);
                return this.gson.toJson(payload);
            } catch (ArgoTunnelManager.TunnelException e) {
                halt(e.status, this.gson.toJson(Map.of(
                        "status", "error", "created", false, "port", e.port, "message", e.getMessage())));
            }
            return "";
        });

        delete("/api/argo", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            Object port = body != null ? body.get("port") : null;
            int portNum = toArgoPort(port);
            if (port == null || "".equals(String.valueOf(port)) || portNum < 1 || portNum > 65535) {
                halt(422, this.gson.toJson(Map.of(
                        "status", "error", "deleted", 0, "port", port,
                        "message", "port is required and must be an integer between 1 and 65535")));
            }
            String tunnelDomain = body != null ? Objects.toString(body.get("tunnel_domain"), null) : null;
            ArgoTunnelManager.RemoveResult result = this.argoTunnelManager.remove(portNum, tunnelDomain);
            if (result.status == 200) {
                return this.gson.toJson(Map.of(
                        "status", "ok", "deleted", result.deleted, "port", portNum, "tunnels", result.tunnels));
            }
            halt(result.status, this.gson.toJson(Map.of(
                    "status", "error", "deleted", 0, "port", portNum, "message", result.message)));
            return "";
        });

        // 0.6.8: 给已启动隧道绑定 shz.al 上报 (docs/API.MD 十) — 上报名/管理密钥缺省派生
        // (KNAME-端口 / 上报名+"123"), shz_name/shz_key 显式覆盖; KMODE 自建隧道不可绑定
        post("/api/argo/bind", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            Object port = body != null ? body.get("port") : null;
            int portNum = toArgoPort(port);
            if (port == null || "".equals(String.valueOf(port)) || portNum < 1 || portNum > 65535) {
                halt(422, this.gson.toJson(Map.of(
                        "status", "error", "bound", false, "port", port,
                        "message", "port is required and must be an integer between 1 and 65535")));
            }
            String tunnelDomain = bindStrParam(body, "tunnel_domain");
            String shzName = bindStrParam(body, "shz_name");
            String shzKey = bindStrParam(body, "shz_key");
            try {
                return this.gson.toJson(this.argoTunnelManager.bind(portNum, tunnelDomain, shzName, shzKey));
            } catch (ArgoTunnelManager.TunnelException e) {
                halt(e.status, this.gson.toJson(Map.of(
                        "status", "error", "bound", false, "port", e.port, "message", e.getMessage())));
            }
            return "";
        });

        // 0.6.8: 解绑指定隧道的 shz.al 上报 — 保留隧道, 清持久化条目, 远端记录异步删除
        delete("/api/argo/bind", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            Object port = body != null ? body.get("port") : null;
            int portNum = toArgoPort(port);
            if (port == null || "".equals(String.valueOf(port)) || portNum < 1 || portNum > 65535) {
                halt(422, this.gson.toJson(Map.of(
                        "status", "error", "bound", false, "port", port,
                        "message", "port is required and must be an integer between 1 and 65535")));
            }
            String tunnelDomain = bindStrParam(body, "tunnel_domain");
            try {
                return this.gson.toJson(this.argoTunnelManager.unbind(portNum, tunnelDomain));
            } catch (ArgoTunnelManager.TunnelException e) {
                halt(e.status, this.gson.toJson(Map.of(
                        "status", "error", "bound", false, "port", e.port, "message", e.getMessage())));
            }
            return "";
        });

        // ==================== 🌐 kisama-hub 注册路由 (0.6.6 续批, docs/API.MD 12.9/19.10) ====================
        // KMODE=3 / 动态注册的 kisama-hub 隧道状态; 该端点走验签 (非白名单), 与 /api/argo 同区
        get("/api/hub", (req, res) -> {
            res.type("application/json");
            List<Map<String, Object>> registrations = this.hubRegistrar.list();
            HubTunnelManager staticMgr = this.hubStaticKname != null ? this.hubRegistrar.get(this.hubStaticKname) : null;
            if (staticMgr == null && registrations.isEmpty()) {
                return this.hubGson.toJson(Map.of(
                        "status", "ok", "enabled", false,
                        "message", "无 hub 注册 (KMODE=3 或 POST /api/hub 动态注册)"));
            }
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("status", "ok");
            payload.put("enabled", !registrations.isEmpty());
            if (staticMgr != null) {
                // additive 兼容: tunnel = KMODE=3 静态实例快照 (无则省略)
                payload.put("tunnel", staticMgr.snapshot());
            }
            payload.put("registrations", registrations);
            return this.hubGson.toJson(payload);
        });

        post("/api/hub", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            String hub = normalizeHubUrl(body != null && body.get("hub") != null ? String.valueOf(body.get("hub")) : "");
            String kname = body != null && body.get("kname") != null ? String.valueOf(body.get("kname")) : "";
            List<Integer> ports = new ArrayList<>();
            if (body != null && body.get("ports") instanceof List) {
                for (Object p : (List<?>) body.get("ports")) {
                    if (p instanceof Number) {
                        int v = ((Number) p).intValue();
                        if (v >= 1 && v <= 65535) ports.add(v);
                    }
                }
            }
            String hubLower = hub.toLowerCase(Locale.ROOT);
            if (!hubLower.startsWith("http://") && !hubLower.startsWith("https://")) {
                halt(422, this.hubGson.toJson(Map.of(
                        "status", "error", "persisted", false, "code", "invalid_hub",
                        "message", "hub 必须以 http:// 或 https:// 开头")));
            }
            // group 节点分组 (0.6.10 起, 可选): 非法 422 invalid_group 不保留注册项 (校验契约同 12.4)
            String regGroup = body != null && body.get("group") != null
                    ? String.valueOf(body.get("group")).trim().toLowerCase(Locale.ROOT) : "";
            String grpErr = hubGroupError(regGroup);
            if (grpErr != null) {
                halt(422, this.hubGson.toJson(Map.of(
                        "status", "error", "persisted", false, "code", "invalid_group",
                        "message", grpErr)));
            }
            // 动态注册到 kisama-hub (docs/API.MD 端点 12.10): 同步等待注册结果 (15s), 永久性错误
            // (invalid_name/name_taken/full) 不保留注册项, 网络类失败保留并继续退避 (500, 后查 GET)。
            // 注册成功立即落盘 kstore data.hubregs (KSTORE 启用时), 重启自动恢复; 未启用 persisted=false。
            HubTunnelRegistrar.HubRegisterResult rr = this.hubRegistrar.register(hub, kname, ports, "dynamic", 15000, regGroup);
            if (rr.code == null || "unreachable".equals(rr.code)) {
                // 注册端口并入 HUB 组运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 12.9/11.2.8): 注册项
                // 成立 (含退避中) 即生效, 永久拒绝 (invalid_name/name_taken/full) 不并入; DELETE
                // /api/proxy/config?scope=hub 可整体收回, hubregs 恢复路径不重新并入 (与管理动作一致)
                if (!ports.isEmpty()) {
                    proxyMergeRuntimePorts("hub", ports);
                    saveProxyports(proxyGroupsSnapshot());
                }
            }
            if (rr.code == null) {
                boolean persisted = persistHubRegs();
                return this.hubGson.toJson(Map.of("status", "ok", "persisted", persisted, "registration", rr.snapshot));
            }
            if ("unreachable".equals(rr.code)) {
                // 网络类失败: 注册项保留继续退避 (意图落盘), 状态后查 GET /api/hub
                boolean persisted = persistHubRegs();
                halt(500, this.hubGson.toJson(Map.of("status", "error", "persisted", persisted,
                        "code", rr.code, "message", rr.message == null ? "" : rr.message, "registration", rr.snapshot)));
            }
            int httpCode = ("name_taken".equals(rr.code) || "full".equals(rr.code)) ? 409 : 422;
            halt(httpCode, this.hubGson.toJson(Map.of("status", "error", "persisted", false,
                    "code", rr.code, "message", rr.message == null ? "" : rr.message, "registration", rr.snapshot)));
            return "";
        });

        delete("/api/hub", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            String kname = body != null && body.get("kname") != null ? String.valueOf(body.get("kname")) : "";
            if (kname.trim().isEmpty()) {
                halt(422, this.hubGson.toJson(Map.of("status", "error", "message", "kname is required")));
            }
            // 注销一条注册 (stop 隧道 + 移出注册表 + 落盘同步删除); 未注册 → 404
            Map<String, Object> snap = this.hubRegistrar.unregister(kname);
            if (snap == null) {
                halt(404, this.hubGson.toJson(Map.of("status", "error", "message", "KNAME " + kname + " 未注册")));
            }
            boolean persisted = persistHubRegs();
            return this.hubGson.toJson(Map.of("status", "ok", "persisted", persisted, "removed", snap));
        });

        // 📡 反代白名单配置 (0.6.7 续批六分组口径, docs/API.MD 11.2.8): 验签管理端点 (before 过滤器
        // bypass 排除本路径); 注册在 /api/proxy/:port 之前 (Spark 按注册顺序匹配, 避免 "config"
        // 被当作端口段); GET 返回 HUB 组/本地组各自 env/运行时/聚合三视图; POST scope 选组
        // ("local"|"hub", 缺省 local) 整体覆盖; DELETE 无 scope 清两组回落各自 env, ?scope= 只清一组
        get("/api/proxy/config", (req, res) -> {
            res.type("application/json");
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("hub", Map.of("env_ports", new ArrayList<>(this.KHUB_PORTS),
                    "runtime_ports", getProxyports("hub"),
                    "effective_ports", new ArrayList<>(proxyEffectivePorts("hub"))));
            out.put("local", Map.of("env_ports", new ArrayList<>(this.KPROXY_PORTS),
                    "runtime_ports", getProxyports("local"),
                    "effective_ports", new ArrayList<>(proxyEffectivePorts("local"))));
            out.put("kstore_enabled", this.taskStoreEnabled && !this.taskStoreLocked);
            return this.gson.toJson(out);
        });
        post("/api/proxy/config", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = req.attribute("json_body");
            if (body == null) {
                // 兜底: json_body 缺失 (如 content-type 非/json 时解析路径差异) 直接解析原始 body
                try {
                    String raw = req.body();
                    if (raw != null && !raw.isBlank()) {
                        Object parsed = this.gson.fromJson(raw, new TypeToken<Map<String, Object>>() {
                        }.getType());
                        if (parsed instanceof Map) {
                            body = (Map<String, Object>) parsed;
                        }
                    }
                } catch (Exception ignored) {
                }
            }
            Object scopeRaw = body == null ? null : body.get("scope");
            String scope = scopeRaw instanceof String && !((String) scopeRaw).isBlank() ? ((String) scopeRaw).trim() : "local";
            if (!"hub".equals(scope) && !"local".equals(scope)) {
                halt(422, this.gson.toJson(Map.of("status", "error", "code", "invalid_scope",
                        "message", "scope 必须为 \"local\" 或 \"hub\"")));
            }
            if (body == null || !(body.get("ports") instanceof List)) {
                halt(422, this.gson.toJson(Map.of("status", "error", "code", "invalid_ports",
                        "message", "ports 必须为端口数组, 如 {\"ports\":[7788,9090]}")));
            }
            List<Integer> ports = new ArrayList<>();
            for (Object p : (List<?>) body.get("ports")) {
                if (p instanceof Number) {
                    int v = ((Number) p).intValue();
                    if (v >= 1 && v <= 65535) ports.add(v);
                }
            }
            proxySetRuntimePorts(scope, ports);
            boolean persisted = saveProxyports(proxyGroupsSnapshot());
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("persisted", persisted);
            out.put("scope", scope);
            out.put("runtime_ports", getProxyports(scope));
            out.put("effective_ports", new ArrayList<>(proxyEffectivePorts(scope)));
            return this.gson.toJson(out);
        });
        delete("/api/proxy/config", (req, res) -> {
            res.type("application/json");
            String scope = req.queryParams("scope") == null ? "" : req.queryParams("scope").trim();
            if (!scope.isEmpty() && !"hub".equals(scope) && !"local".equals(scope)) {
                halt(422, this.gson.toJson(Map.of("status", "error", "code", "invalid_scope",
                        "message", "scope 必须为 \"local\" 或 \"hub\"")));
            }
            for (String grp : (scope.isEmpty() ? new String[]{"hub", "local"} : new String[]{scope})) {
                proxySetRuntimePorts(grp, new ArrayList<>());
            }
            boolean persisted = saveProxyports(proxyGroupsSnapshot());
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("persisted", persisted);
            out.put("scope", scope.isEmpty() ? "all" : scope);
            out.put("hub", Map.of("runtime_ports", getProxyports("hub"),
                    "effective_ports", new ArrayList<>(proxyEffectivePorts("hub"))));
            out.put("local", Map.of("runtime_ports", getProxyports("local"),
                    "effective_ports", new ArrayList<>(proxyEffectivePorts("local"))));
            return this.gson.toJson(out);
        });

        // 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): 不注册 hub 时, 控制端经 agent 自身
        // 路由访问本机端口 HTTP 服务。语义与 hub /{KNAME}/{PORT}/* 对齐: 本地组白名单
        // (缺省空=禁用, 拒绝不发起连接无扫描侧信道)、缓冲全量、KISAMA_HUB_MAX_BODY 双向限制;
        // 回环转发核心与 hub req 帧共用 loopbackRelay (一份实现两处消费)。
        // 注: OPTIONS/HEAD 沿用既有认证过滤器放行惯例; /api/proxy 请求体签名按空 body 口径
        // (与 /api/fileraw 同款), 响应在 after 过滤器豁免加密; 白名单为唯一门禁 (匿名放行,
        // Owner 拍板 2026-11-18), before 过滤器对 /api/proxy/ 前缀 bypass (config 除外)。
        get("/api/proxy/:port", this::handleProxyRelay);
        get("/api/proxy/:port/*", this::handleProxyRelay);
        post("/api/proxy/:port", this::handleProxyRelay);
        post("/api/proxy/:port/*", this::handleProxyRelay);
        put("/api/proxy/:port", this::handleProxyRelay);
        put("/api/proxy/:port/*", this::handleProxyRelay);
        delete("/api/proxy/:port", this::handleProxyRelay);
        delete("/api/proxy/:port/*", this::handleProxyRelay);
        patch("/api/proxy/:port", this::handleProxyRelay);
        patch("/api/proxy/:port/*", this::handleProxyRelay);
        head("/api/proxy/:port", this::handleProxyRelay);
        head("/api/proxy/:port/*", this::handleProxyRelay);
        // 🔌 MCP Streamable HTTP (docs/mcp.MD): 单端点 POST, /api/mcp 等价别名;
        // before 过滤器先做 Bearer 鉴权与非 POST 405 拦截, 这里仍注册兜底路由确保 Allow 头一致
        post("/mcp", this::handleMcp);
        post("/api/mcp", this::handleMcp);
        Route mcpMethodNotAllowed = (req, res) -> {
            res.header("Allow", "POST, OPTIONS");
            res.type("application/json");
            res.status(405);
            return this.gson.toJson(Map.of("error", "Method Not Allowed"));
        };
        get("/mcp", mcpMethodNotAllowed);
        get("/api/mcp", mcpMethodNotAllowed);
        delete("/mcp", mcpMethodNotAllowed);
        delete("/api/mcp", mcpMethodNotAllowed);
        put("/mcp", mcpMethodNotAllowed);
        put("/api/mcp", mcpMethodNotAllowed);
        patch("/mcp", mcpMethodNotAllowed);
        patch("/api/mcp", mcpMethodNotAllowed);
        get("/", (req, res) -> "kisama-running");

        // 🔄 动态升级与重启 (0.7.3 起, docs/API.MD 十五): 两个 POST 仅接受控制端静态密钥签名 (tempkey / MCP → 403,
        //    权限对齐 exec: 升级即替换运行代码); --alone 单进程模式下恒为 409。协议实现在 Manager, 与 py/js/go 对齐
        get("/api/upgrade", (req, res) -> {
            res.type("application/json");
            Map<String, Object> body = Manager.status(AGENT_VERSION);
            if (Manager.managed()) {
                body.put("pending", jsonOrNull(Manager.readProto(".switch")));
                body.put("last", jsonOrNull(Manager.readProto(".last")));
            }
            return this.gson.toJson(body);
        });
        post("/api/restart", (req, res) -> {
            res.type("application/json");
            String denied = upgradeGate(req, res);
            if (denied != null) {
                return denied;
            }
            Manager.requestExit(Manager.EXIT_RESTART);
            return this.gson.toJson(Map.of("status", "ok", "mode", "managed", "result", "restarting"));
        });
        post("/api/upgrade", (req, res) -> {
            res.type("application/json");
            String denied = upgradeGate(req, res);
            if (denied != null) {
                return denied;
            }
            Object parsed = req.attribute("json_body");
            Map<String, Object> result;
            try {
                if (!(parsed instanceof Map)) {
                    throw new Manager.Rejected(422, "invalid_request", "请求体必须是 JSON 对象");
                }
                @SuppressWarnings("unchecked")
                Map<String, Object> body = (Map<String, Object>) parsed;
                result = Manager.stage(body, AGENT_VERSION);
            } catch (Manager.Rejected e) {
                res.status(e.status);
                return this.gson.toJson(Map.of("status", "error", "code", e.code,
                        "message", String.valueOf(e.getMessage())));
            } catch (Exception e) {
                res.status(500);
                return this.gson.toJson(Map.of("status", "error", "code", "stage_failed", "message", String.valueOf(e)));
            }
            Manager.requestExit(Manager.EXIT_SWITCH); // 响应已发出后退出交棒, 管理器负责落位、健康门控与失败回滚
            return this.gson.toJson(result);
        });

        after((req, res) -> {
            // 🔌 MCP 响应恒为明文 JSON, 不盖 X-Encrypted / X-Agent-Version (docs/mcp.MD)
            if ("/mcp".equals(req.pathInfo()) || "/api/mcp".equals(req.pathInfo())) {
                return;
            }
            // 📡 /api/proxy/* 本地端口反代 (0.6.7, docs/API.MD 11.2): 响应原样透传 ——
            // 不加密、不盖模式头/X-Agent-Version, 上游字节与头保真 (请求侧验签照常)
            if (req.pathInfo() != null && req.pathInfo().startsWith("/api/proxy/")) {
                return;
            }
            res.header("X-Agent-Version", AGENT_VERSION);
            // 🌟 x-encrypted 模式位规范 (docs/API.MD 2.3)：DEBUG 模式一切响应恒为 false
            if (this.DEBUG) {
                res.header("X-Encrypted", "false");
                return;
            }
            if ("OPTIONS".equalsIgnoreCase(req.requestMethod()) || "HEAD".equalsIgnoreCase(req.requestMethod())) {
                return; // 生产模式：预检/探测响应不发送模式头（false 仅属于 DEBUG 模式）
            }

			if (res.body() != null && !res.body().isBlank()) {
                // 安全提取当前请求在中间件入口最终确立的真伪身份标签
                boolean isAuthenticated = Boolean.TRUE.equals(req.attribute("is_authenticated"));

                // 🌟 只有身份确实为已认证（true）状态，才在出口统一披上密文外衣
                if (isAuthenticated && res.raw().getHeader("X-Encrypted") == null) {
                    // 🔐 0.6.1 M10: 下载加密容器等 handler 已自行盖 X-Encrypted 的响应不再二次加密
                    try {
                        // 🔐 0.5.6 响应加密分流 (docs/API.MD 2.4): /api/baseinfo 恒走 ECIES
                        // (密钥分发握手, 静态签名->静态公钥 / 临时签名->临时公钥); 其余认证端点
                        // 用 session_key 对原始响应字节做 AES-256-GCM 加密
                        String encrypted;
                        if ("/api/baseinfo".equals(req.pathInfo())) {
                            // 按验签来源选择对应 ECIES 公钥: 静态密钥->静态公钥, 临时密钥->临时公钥
                            byte[] targetPub = this.ECIES_PUBLIC_KEY;
                            if ("temp".equals(req.attribute("key_source"))) {
                                byte[] tempPub = this.tempKeyManager.getActiveEciesPub();
                                if (tempPub != null) targetPub = tempPub;
                            }
                            encrypted = encryptResponse(res.body().getBytes(StandardCharsets.UTF_8), targetPub);
                        } else {
                            encrypted = encryptAesPayload(res.body().getBytes(StandardCharsets.UTF_8), this.SESSION_KEY);
                        }
                        if (encrypted != null) {
                            res.body(encrypted);
                            res.header("X-Encrypted", "true");
                        } else {
                            res.status(500);
                            res.body(this.gson.toJson(Map.of("error", "Crypto Error: Uninitialized")));
                        }
                    } catch (Exception e) {
                        res.status(500);
                        res.body(this.gson.toJson(Map.of("error", "Crypto Exception: " + e.getMessage())));
                    }
                }
                // 匿名免密白名单放行（false 状态）：明文直出，不发送模式头
			}
        });

        isRunning = true;

        // 🔄 管理器模式 (0.7.3, docs/API.MD 十五): 等监听真正建立后向管理器报到 (.ready), 管理器据此判定启动成功 /
        //    切换成功 (120s 内未报到即终止重试); 其后的 KMODE / 隧道恢复是慢启动段, 不占用就绪门控
        if (Manager.managed()) {
            awaitInitialization();
            Manager.notifyReady(AGENT_VERSION);
        }

        // KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报 (docs/API.MD 第九节)
        // KMODE=2 但 KNAME 缺失/非法时退化为普通启动 (等同 KMODE=0)
        // KMODE=3: kisama-hub 公网中继 (docs/API.MD 十二, 0.6.6); KHUB/KNAME 缺失时退化普通启动
        if (this.KMODE == 1 || (this.KMODE == 2 && knameValid()) || this.KMODE == 3) {
            activateKMode();
        }

        // 📡 argo shz.al 绑定恢复 (0.6.8, docs/API.MD 十/7.1): kstore data.argobinds →
        // 逐条新建隧道 (source="restore") 并按持久化名称绑定上报 — 上报地址分毫不差;
        // KMODE=1/2 自建隧道不进该体系 (语义冲突防护), 端口被占用/创建失败仅告警、kstore 条目保留
        for (Map<String, Object> bind : getArgobinds()) {
            Thread restoreThread = new Thread(() -> {
                try {
                    int bport = ((Number) bind.get("port")).intValue();
                    String bname = String.valueOf(bind.get("name"));
                    // key=null 时 bind 按最终 name 重算派生密钥 (name+"123", 与持久化值一致),
                    // 保持派生条目不以显式 key 回写 (仅显式指定时持久化的口径)
                    String bkey = bind.get("key") != null ? String.valueOf(bind.get("key")) : null;
                    this.argoTunnelManager.create(bport, false, false, "restore", false, null, null);
                    this.argoTunnelManager.bind(bport, null, bname, bkey);
                    log("[ArgoBind] ✅ 已恢复绑定: " + bname + " (port " + bport + ")");
                } catch (ArgoTunnelManager.TunnelException e) {
                    logWarn("[ArgoBind] ⚠️ 恢复绑定 " + bind.get("name") + " (port " + bind.get("port")
                            + ") 失败 (" + e.getMessage() + "), 条目保留");
                } catch (Exception e) {
                    logWarn("[ArgoBind] ⚠️ 恢复绑定 " + bind.get("name") + " (port " + bind.get("port")
                            + ") 异常: " + e.getMessage());
                }
            }, "argo-bind-restore");
            restoreThread.setDaemon(true);
            restoreThread.start();
        }
    }

    public void stop() {
        if (!isRunning) return;
        log("[TRACE-INIT] 正在关闭 Kisama Agent...");
        this.argoTunnelManager.shutdownAll();
        // 🌐 停止全部 kisama-hub 注册隧道 (静态项 + 动态项, 0.6.6 续批)
        this.hubRegistrar.stopAll();
        spark.Spark.stop();
        // 🌟 核心补全：在内部强制阻塞主线程，死等 Jetty 清理完所有 Servlet 并彻底烟消云散！
        // 这样可以确保在该方法返回前，所有类加载行为全部安全结束。
        spark.Spark.awaitStop();
        this.scheduler.shutdownNow();
        try {
            if (!this.scheduler.awaitTermination(5, TimeUnit.SECONDS)) {
                logWarn("[TRACE-INIT] ⚠️ 调度器未能在 5 秒内完全关闭");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        isRunning = false;
        log("[TRACE-INIT] ✅ Kisama Agent 已安全关闭。");
    }

    // ==================== 📡 本地端口反代路由 handler (0.6.7, docs/API.MD 11.2) ====================
    // /api/proxy/{port}/{rest} → http://127.0.0.1:{port}/{rest}。白名单唯一门禁 (匿名放行,
    // Owner 拍板 2026-11-18), 响应在 after 过滤器豁免加密; 流式回写 (Spark raw 写实证可行)。
    private Object handleProxyRelay(spark.Request req, spark.Response res) {
        String endpoint = req.pathInfo();
        // 📡 OPTIONS: 带 Origin (浏览器预检) 本地应答 —— agent 统一裁定 CORS (与 hub 同口径);
        // 普通 OPTIONS (无 Origin) 透传上游 (0.6.7 续批, 四端语义统一)
        if ("OPTIONS".equalsIgnoreCase(req.requestMethod()) && req.headers("Origin") != null) {
            res.status(200);
            res.type("text/plain");
            return " ";
        }
        int port;
        try {
            port = Integer.parseInt(req.params(":port"));
            if (port < 1 || port > 65535) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException e) {
            res.type("application/json");
            halt(404, this.gson.toJson(Map.of("status", "error", "code", "invalid_port",
                    "message", "端口必须为 1-65535 的整数: " + req.params(":port"))));
            return "";
        }
        String rest = req.splat() != null && req.splat().length > 0 ? req.splat()[0] : "";
        Map<String, String> headers = new LinkedHashMap<>();
        for (String h : req.headers()) {
            // agent 认证头不透传上游服务 (防密钥材料泄漏); hub 路径无此风险 (帧内无认证头)
            if (PROXY_STRIPPED_AUTH_HEADERS.contains(h.toLowerCase(Locale.ROOT))) {
                continue;
            }
            headers.put(h, req.headers(h));
        }
        String clientIp = req.raw().getRemoteAddr();
        try {
            // 流式转发原语 (0.6.7): 响应边收边回传, 响应体不受 KISAMA_HUB_MAX_BODY 限制 (SSE/大文件);
            // 白名单/请求体超限错误在响应头发出前抛出, 可回 JSON 错误体
            java.net.http.HttpResponse<java.io.InputStream> resp = loopbackRelayStream(
                    port, proxyEffectivePorts("local"), req.requestMethod(),
                    "/" + rest, req.queryString() == null ? "" : req.queryString(),
                    headers, req.bodyAsBytes(), Math.max(1L, this.KISAMA_HUB_MAX_BODY),
                    Math.max(5000L, this.KISAMA_HUB_RELAY_TIMEOUT_MS), PROXY_HTTP_CLIENT, clientIp);
            // 响应头: 上游 content-length/access-control-*/hop 剥除 (Jetty chunked 按实长定)
            res.raw().setStatus(resp.statusCode());
            Map<String, String> hh = new LinkedHashMap<>();
            for (Map.Entry<String, java.util.List<String>> e : resp.headers().map().entrySet()) {
                if (e.getValue() != null && !e.getValue().isEmpty()) {
                    hh.put(e.getKey(), e.getValue().get(0));
                }
            }
            for (Map.Entry<String, String> h : filterProxyResponseHeaders(hh).entrySet()) {
                res.raw().addHeader(h.getKey(), h.getValue());
            }
            // 流式回写: 边读边写 (Spark raw 写 + return "" 探针实证可行, chunked);
            // 上游/客户端中途断开时连接已 committed, 仅中断不回错误体
            try (java.io.InputStream in = resp.body()) {
                java.io.OutputStream os = res.raw().getOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    os.write(buf, 0, n);
                    os.flush(); // 逐 chunk flush (SSE 间隔到达; Jetty 缺省聚合缓冲会破坏 chunk 时序)
                }
                os.flush();
            } catch (java.io.IOException io) {
                log("[ProxyRoute] ⚠️ 流式回传中断 (连接已 committed): " + String.valueOf(io.getMessage()));
            }
            return "";
        } catch (LoopbackRelayException e) {
            int httpCode = "port_not_allowed".equals(e.code) ? 403 : ("body_too_large".equals(e.code) ? 413 : 502);
            res.type("application/json");
            halt(httpCode, this.gson.toJson(Map.of("status", "error", "code", e.code,
                    "message", e.getMessage() == null ? "" : e.getMessage())));
            return "";
        } catch (Exception e) {
            String msg = e.getMessage() != null ? e.getMessage() : e.toString();
            res.type("application/json");
            halt(502, this.gson.toJson(Map.of("status", "error", "code", "loopback_unreachable",
                    "message", hubTruncate(msg, 300))));
            return "";
        }
    }

    // ==================== 🚀 KMODE 启动模式 (docs/API.MD 第九节) ====================
    // KMODE=1 时: 启动即建临时隧道并把域名写入 KPATH 文件 (缺省 $HOME/domain.txt);
    // 第一次 /api/baseinfo 成功响应后删除该文件; stdin 收到 /domain 指令时输出域名。
    // KMODE=2 时: 启动即建临时隧道并把域名上报至 shz.al (可预测 URL, 全程静默)。
    // KMODE=1q/2q (或 quic 长形, 大小写不敏感): 对应模式且启动隧道走 QUIC 传输 (仅影响启动行为)。
    private static int parseKmode(String raw) {
        if ("1".equals(raw) || "1q".equalsIgnoreCase(raw) || "1quic".equalsIgnoreCase(raw)) return 1;
        if ("2".equals(raw) || "2q".equalsIgnoreCase(raw) || "2quic".equalsIgnoreCase(raw)) return 2;
        if ("3".equals(raw)) return 3;   // KMODE=3: kisama-hub 公网中继 (docs/API.MD 十二, 0.6.6)
        return 0;
    }

    private static boolean parseKmodeQuic(String raw) {
        return raw != null && raw.matches("(?i)[12]q(?:uic)?");
    }

    // shz.al 自定义名规则: >=3 字符, 限字母数字及 +_-[]*$=@,;/;
    // 且管理密码 (KNAME_KEY, 缺省复用 KNAME) 必须 >=8 字符, 否则平台返回 400 Password too short
    private volatile boolean knameHintShown = false;   // 每个进程只提示一次, 避免重复刷屏
    private boolean knameValid() {
        java.util.List<String> reasons = new java.util.ArrayList<>();
        if (KNAME == null || KNAME.length() < 3) {
            reasons.add("KNAME 过短 (" + (KNAME == null ? 0 : KNAME.length()) + "<3)");
        } else {
            for (char ch : KNAME.toCharArray()) {
                boolean ok = (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9')
                        || "+_-[]*$=@,;/".indexOf(ch) >= 0;
                if (!ok) { reasons.add("KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)"); break; }
            }
        }
        if (KNAME_KEY == null || KNAME_KEY.length() < 8) {
            reasons.add("密钥过短 (" + (KNAME_KEY == null ? 0 : KNAME_KEY.length()) + "<8, 实际使用 "
                    + (DOTENV.get("KNAME_KEY") != null && !DOTENV.get("KNAME_KEY").isBlank() ? "KNAME_KEY" : "KNAME") + ")");
        }
        boolean valid = reasons.isEmpty();
        if (!valid && !knameHintShown) {
            knameHintShown = true;
            // 走 logError: 缺省阈值 (LOG_LEVEL=3) 也会输出, 否则 KMODE 退化完全不可见
            logError("[KMODE] ❌ KMODE=2 未生效, 实际按 KMODE=0 普通启动, 原因: " + String.join("; ", reasons)
                    + " (KMODE 生效来源=" + KMODE_SOURCE
                    + ", KNAME=" + (KNAME == null || KNAME.isEmpty() ? "(未设置)" : KNAME)
                    + ", 实际密钥长度=" + (KNAME_KEY == null ? 0 : KNAME_KEY.length()) + ")");
            logError("[KMODE] 💡 修正: KNAME ≥3 字符且 KNAME_KEY ≥8 字符, 例如 KNAME=myname KNAME_KEY=mysecret-pass; 烘焙配置见构建流水线 KMODE/KNAME/KNAME_KEY 输入");
        }
        return valid;
    }

    // ==================== 0.6.8 argo 动态绑定 shz.al 上报 (docs/API.MD 十): 缺省派生与校验 ====================
    // - 缺省派生: 上报名 = 节点名 (KNAME) - 端口, 管理密钥 = 最终上报名 + "123" (字面后缀,
    //   保证最短合法名也满足 shz.al 平台密钥 >=8 字符约束); 接口可显式指定完整覆盖派生值
    // - 上报协议逐字复用 KMODE=2 (reportToShzal: c/n/s/e=7d, 409 -> PUT 覆盖)
    // - KMODE=1/2 自建隧道 (source="kmode") 不进该体系: 不可绑定、不持久化 (语义冲突防护)
    // - 管理密钥不随查询/绑定响应下发 (与 last_error 不含注册凭据同口径)
    static final String ARGO_BIND_KEY_SUFFIX = "123";

    /** 缺省派生上报名: 节点名 (KNAME) - 端口 */
    private String argoBindName(int port) {
        return (KNAME == null ? "" : KNAME) + "-" + port;
    }

    /** 缺省派生管理密钥: 基于最终上报名 + 字面后缀 123 */
    private static String argoBindKey(String name) {
        return name + ARGO_BIND_KEY_SUFFIX;
    }

    /** shz.al 自定义名字符集合法性 (与 knameValid 同判据): 限字母数字及 +_-[]*$=@,;/ */
    private static boolean argoNameCharsValid(String s) {
        for (char ch : s.toCharArray()) {
            boolean ok = (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || (ch >= '0' && ch <= '9')
                    || "+_-[]*$=@,;/".indexOf(ch) >= 0;
            if (!ok) return false;
        }
        return true;
    }

    /**
     * 绑定参数校验 (显式与派生两条路径统一): 返回错误文本, 合法返回 null。
     * name 缺省时按派生规则补全 (同时要求 KNAME env 本身合法), key 缺省时基于最终 name 派生;
     * 校验只针对最终生效的 name/key。
     */
    private String argoBindError(int port, String name, String key) {
        String finalName;
        if (name == null) {
            String base = KNAME == null ? "" : KNAME;
            if (base.length() < 3) {
                return "KNAME 未设置或过短 (" + base.length() + "<3), 无法派生上报名";
            }
            if (!argoNameCharsValid(base)) {
                return "KNAME 含非法字符 (限字母数字及 +_-[]*$=@,;/)";
            }
            finalName = base + "-" + port;
        } else {
            finalName = name;
        }
        String finalKey = key != null ? key : argoBindKey(finalName);
        if (finalName.length() < 3) {
            return "上报名过短 (" + finalName.length() + "<3)";
        }
        if (!argoNameCharsValid(finalName)) {
            return "上报名含非法字符 (限字母数字及 +_-[]*$=@,;/)";
        }
        if (finalKey.length() < 8) {
            return "管理密钥过短 (" + finalKey.length() + "<8, shz.al 平台密码约束)";
        }
        return null;
    }

    // ==================== 内置加密 DNS (DoH): KISAMA_DNS=on 启用 (docs/API.MD 3.5) ====================
    // 出站域名解析统一走 DNS-over-HTTPS JSON API, 防御本地 DNS 污染/劫持:
    // - 覆盖面: java.net.http.HttpClient 无解析钩子, 由 SecureHttp.sendToIp 改写连接
    //   (shz.al 上报 / baseinfo 外网 IP 探测 / argo 快速隧道注册); argo edge 经
    //   SecureDns.resolve 后按 IP 建连 (SNI 仍为 h2.cftunnel.com, 自研证书校验不变);
    //   proxyToOrigin 为回环地址不解析, 不在覆盖范围;
    // - 服务器链/缓存语义与 py/js/go 版一致: TTL 截断 [30,600]s、NXDOMAIN 负缓存 60s、
    //   单服务器失败退避 60s、全部失败回落系统解析并限频告警 (可用性优先);
    // - 安全: DoH 请求直连字面量 IP (NO_PROXY 不经系统代理), TLS 证书校验不降级
    //   (默认信任链 + 按原域名手工校验, 不做 trust-all); 不新增监听面/端点, 默认关闭。

    /** 内置 DoH 解析器全局实例 (KISAMA_DNS=off 时存在但不被调用) */
    private static final SecureDns SECURE_DNS = new SecureDns();

    /** DoH 回落系统解析的限频告警出口: 构造函数挂接实例 logWarn (static 环境不持实例) */
    private static volatile java.util.function.Consumer<String> dnsWarnSink = msg -> { };

    // Host 头在 java.net.http 中默认为受限头, IP 直连改写必须显式携带原域名 (否则 Cloudflare
    // 等按主机路由的服务会错), 仅放开本进程 HttpClient 对 Host 头的设置许可; 部署方已显式
    // 设置过该属性时尊重现值。须在首个 HttpClient 请求前生效, 故放静态块。
    static {
        try {
            String cur = System.getProperty("jdk.httpclient.allowRestrictedHeaders");
            if (cur == null || cur.trim().isEmpty()) {
                System.setProperty("jdk.httpclient.allowRestrictedHeaders", "host");
            } else if (!cur.toLowerCase().contains("host")) {
                System.setProperty("jdk.httpclient.allowRestrictedHeaders", cur + ",host");
            }
        } catch (Exception ignore) {
            // 属性设置失败时改写发送会抛 IllegalArgumentException, 由逐 IP 尝试捕获
        }
    }

    /** KISAMA_DNS 服务器链解析 (对齐 py/js/go): 逗号/空白分隔, 去尾斜杠, 空/全非法回缺省链 */
    private static String[] dohServers() {
        if (DOH_SERVERS_RAW.isEmpty()) {
            return DOH_SERVERS_DEFAULT.clone();
        }
        List<String> servers = new ArrayList<>();
        for (String s : DOH_SERVERS_RAW.split("[,\\s]+")) {
            if (!s.trim().isEmpty()) {
                servers.add(s.trim().replaceAll("/+$", ""));
            }
        }
        return servers.isEmpty() ? DOH_SERVERS_DEFAULT.clone() : servers.toArray(new String[0]);
    }

    private static boolean isAsciiText(String s) {
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) > 0x7F) return false;
        }
        return true;
    }

    /** IP 字面量判定 (容忍 [v6] 方括号): 字面量直通不解析 (防递归); 含冒号时强制按字面量解析, 不触发 DNS */
    private static boolean isIpLiteralText(String host) {
        if (host == null || host.isEmpty()) return false;
        String h = host.startsWith("[") && host.endsWith("]")
                ? host.substring(1, host.length() - 1) : host;
        if (h.matches("(\\d{1,3}\\.){3}\\d{1,3}")) return true;
        if (h.contains(":")) {
            try {
                java.net.InetAddress.getByName(h);
                return true;
            } catch (Exception e) {
                return false;
            }
        }
        return false;
    }

    /** 手工 HTTPS 域名校验: SAN dNSName 精确匹配或单标签通配 (不信任 CN 回退), 失败即抛 */
    private static void verifyHostCertificate(java.security.cert.X509Certificate[] chain, String host) throws Exception {
        if (chain == null || chain.length == 0 || !(chain[0] instanceof java.security.cert.X509Certificate)) {
            throw new Exception("certificate verification failed: no peer certificate");
        }
        String target = host.toLowerCase();
        java.security.cert.X509Certificate cert = (java.security.cert.X509Certificate) chain[0];
        if (cert.getSubjectAlternativeNames() != null) {
            for (java.util.List<?> entry : cert.getSubjectAlternativeNames()) {
                if (entry == null || entry.size() < 2 || !Integer.valueOf(2).equals(entry.get(0))) {
                    continue;
                }
                String dns = String.valueOf(entry.get(1)).toLowerCase();
                if (dns.equals(target)
                        || (dns.startsWith("*.") && target.endsWith(dns.substring(1)) && target.length() > dns.length())) {
                    return;
                }
            }
        }
        throw new Exception("certificate verification failed: SAN does not cover " + host);
    }

    private static void applyDohHeaders(java.net.http.HttpRequest.Builder rb, Map<String, String> headers) {
        if (headers == null) return;
        for (Map.Entry<String, String> h : headers.entrySet()) {
            rb.header(h.getKey(), h.getValue());
        }
    }

    private static void applyDohMethod(java.net.http.HttpRequest.Builder rb, String method,
                                       java.net.http.HttpRequest.BodyPublisher body) {
        String m = method == null ? "GET" : method.toUpperCase();
        switch (m) {
            case "GET": rb.GET(); break;
            case "POST": rb.POST(body != null ? body : java.net.http.HttpRequest.BodyPublishers.noBody()); break;
            case "PUT": rb.PUT(body != null ? body : java.net.http.HttpRequest.BodyPublishers.noBody()); break;
            case "DELETE": rb.DELETE(); break;
            default: rb.method(m, body != null ? body : java.net.http.HttpRequest.BodyPublishers.noBody()); break;
        }
    }

    private static String buildPathQuery(java.net.URI uri) {
        String path = uri.getRawPath();
        if (path == null || path.isEmpty()) path = "/";
        String query = uri.getRawQuery();
        return query == null ? path : path + "?" + query;
    }

    /**
     * 构造按原域名校验的 HttpClient: X509ExtendedTrustManager 包装 JVM 默认信任链
     * (CA 链校验不降级), 域名按原主机名手工校验 (URI host 已改写为 IP, 默认 HTTPS
     * 校验会查 IP SAN 必然失败); SNI 经 SSLParameters 显式设为原域名。不做 trust-all。
     */
    private static java.net.http.HttpClient buildSecureClient(String host, int connectTimeoutSeconds) throws Exception {
        javax.net.ssl.TrustManagerFactory tmf = javax.net.ssl.TrustManagerFactory
                .getInstance(javax.net.ssl.TrustManagerFactory.getDefaultAlgorithm());
        tmf.init((java.security.KeyStore) null); // 系统默认信任库
        javax.net.ssl.X509TrustManager found = null;
        for (javax.net.ssl.TrustManager tm : tmf.getTrustManagers()) {
            if (tm instanceof javax.net.ssl.X509TrustManager) {
                found = (javax.net.ssl.X509TrustManager) tm;
                break;
            }
        }
        if (found == null) {
            throw new Exception("no default X509TrustManager");
        }
        final javax.net.ssl.X509TrustManager defaultTm = found; // 匿名内部类引用须事实最终
        javax.net.ssl.X509ExtendedTrustManager wrapping = new javax.net.ssl.X509ExtendedTrustManager() {
            @Override
            public void checkClientTrusted(java.security.cert.X509Certificate[] chain, String authType)
                    throws java.security.cert.CertificateException {
                defaultTm.checkClientTrusted(chain, authType);
            }

            @Override
            public void checkClientTrusted(java.security.cert.X509Certificate[] chain, String authType, java.net.Socket socket)
                    throws java.security.cert.CertificateException {
                defaultTm.checkClientTrusted(chain, authType);
            }

            @Override
            public void checkClientTrusted(java.security.cert.X509Certificate[] chain, String authType, javax.net.ssl.SSLEngine engine)
                    throws java.security.cert.CertificateException {
                defaultTm.checkClientTrusted(chain, authType);
            }

            @Override
            public void checkServerTrusted(java.security.cert.X509Certificate[] chain, String authType)
                    throws java.security.cert.CertificateException {
                defaultTm.checkServerTrusted(chain, authType);
                try {
                    verifyHostCertificate(chain, host);
                } catch (Exception e) {
                    throw new java.security.cert.CertificateException(e.getMessage());
                }
            }

            @Override
            public void checkServerTrusted(java.security.cert.X509Certificate[] chain, String authType, java.net.Socket socket)
                    throws java.security.cert.CertificateException {
                defaultTm.checkServerTrusted(chain, authType);
                try {
                    verifyHostCertificate(chain, host);
                } catch (Exception e) {
                    throw new java.security.cert.CertificateException(e.getMessage());
                }
            }

            @Override
            public void checkServerTrusted(java.security.cert.X509Certificate[] chain, String authType, javax.net.ssl.SSLEngine engine)
                    throws java.security.cert.CertificateException {
                defaultTm.checkServerTrusted(chain, authType);
                try {
                    verifyHostCertificate(chain, host);
                } catch (Exception e) {
                    throw new java.security.cert.CertificateException(e.getMessage());
                }
            }

            @Override
            public java.security.cert.X509Certificate[] getAcceptedIssuers() {
                return defaultTm.getAcceptedIssuers();
            }
        };
        javax.net.ssl.SSLContext ctx = javax.net.ssl.SSLContext.getInstance("TLS");
        ctx.init(null, new javax.net.ssl.TrustManager[]{wrapping}, new SecureRandom());
        javax.net.ssl.SSLParameters params = ctx.getDefaultSSLParameters();
        params.setServerNames(Collections.singletonList(new javax.net.ssl.SNIHostName(host)));
        // 域名校验由上面的 wrapping 按原主机名完成; 关闭按改写后 IP 的默认校验
        params.setEndpointIdentificationAlgorithm(null);
        return java.net.http.HttpClient.newBuilder()
                .sslContext(ctx)
                .sslParameters(params)
                .version(java.net.http.HttpClient.Version.HTTP_1_1)
                .connectTimeout(java.time.Duration.ofSeconds(connectTimeoutSeconds))
                .followRedirects(java.net.http.HttpClient.Redirect.NEVER)
                .build();
    }

    /** DoH 全失败回落系统解析的限频告警 (warnSink 未挂接时静默) */
    private static void warnDnsFallbackOnce(String host) {
        long now = System.currentTimeMillis();
        synchronized (SECURE_DNS) {
            if (now - SECURE_DNS.lastFallbackWarn < SecureDns.WARN_INTERVAL_MS) {
                return;
            }
            SECURE_DNS.lastFallbackWarn = now;
        }
        try {
            dnsWarnSink.accept("[DNS] 🌐 KISAMA_DNS=on: 全部 DoH 服务器不可达, \"" + host + "\" 本次回落系统解析 (可用性优先)");
        } catch (Exception ignore) {
            // 告警失败不影响业务
        }
    }

    /**
     * KISAMA_DNS=on 的出站发送: URL 主机经 DoH 解析后逐 IP 尝试 (IP 直连, Host 头与 SNI
     * 保持原域名, 证书按原域名校验); DoH 解析的全部 IP 连接失败时回落系统解析 (可用性优先)。
     * off 模式等价普通 HttpClient 发送, 零行为变化。headers 可 null; body 为 null 时
     * method 须为 GET/HEAD 类无体方法。
     */
    private static java.net.http.HttpResponse<String> secureSend(
            int connectTimeoutSeconds, String url, String method, Map<String, String> headers,
            java.net.http.HttpRequest.BodyPublisher body, java.time.Duration requestTimeout) throws Exception {
        return secureSend(connectTimeoutSeconds, url, method, headers, body, requestTimeout,
                java.net.http.HttpResponse.BodyHandlers.ofString());
    }

    /** 泛型响应处理器重载: 限量字节读取等调用复用同一 DoH/IP 直连链路, 既有字符串调用不变 */
    private static <T> java.net.http.HttpResponse<T> secureSend(
            int connectTimeoutSeconds, String url, String method, Map<String, String> headers,
            java.net.http.HttpRequest.BodyPublisher body, java.time.Duration requestTimeout,
            java.net.http.HttpResponse.BodyHandler<T> handler) throws Exception {
        java.net.URI uri = java.net.URI.create(url);
        String host = uri.getHost();
        if (DNS_MODE_ON && host != null && !isIpLiteralText(host)) {
            List<String> ips = SECURE_DNS.resolve(host, 0);
            if (ips != null && ips.isEmpty()) {
                throw new Exception("DNS: no record for " + host + " (secure dns)");
            }
            if (ips != null) {
                Exception lastError = null;
                for (String ip : ips) {
                    try {
                        return sendToIp(ip, uri, host, method, headers, body, requestTimeout,
                                connectTimeoutSeconds, handler);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        throw e;
                    } catch (Exception e) {
                        lastError = e;
                    }
                }
                if (lastError != null) {
                    warnDnsFallbackOnce(host);
                }
                // 全部 IP 连接失败 → 落到下方系统解析原样发送
            } else {
                warnDnsFallbackOnce(host);
            }
        }
        java.net.http.HttpRequest.Builder rb = java.net.http.HttpRequest.newBuilder()
                .uri(uri)
                .timeout(requestTimeout);
        applyDohHeaders(rb, headers);
        applyDohMethod(rb, method, body);
        return java.net.http.HttpClient.newBuilder()
                .connectTimeout(java.time.Duration.ofSeconds(connectTimeoutSeconds))
                .followRedirects(java.net.http.HttpClient.Redirect.NEVER)
                .build()
                .send(rb.build(), handler);
    }

    /** 别名解析的 15s 是总截止时间: 覆盖 DoH、多个 IP attempt 与响应体读取 */
    private static <T> java.net.http.HttpResponse<T> secureSendWithTotalTimeout(
            int connectTimeoutSeconds, String url, String method, Map<String, String> headers,
            java.net.http.HttpRequest.BodyPublisher body, java.time.Duration requestTimeout,
            java.net.http.HttpResponse.BodyHandler<T> handler) throws Exception {
        java.util.concurrent.ExecutorService executor = java.util.concurrent.Executors.newSingleThreadExecutor(task -> {
            Thread thread = new Thread(task, "kisama-shzal-resolver");
            thread.setDaemon(true);
            return thread;
        });
        java.util.concurrent.Callable<java.net.http.HttpResponse<T>> call =
                new java.util.concurrent.Callable<java.net.http.HttpResponse<T>>() {
                    @Override
                    public java.net.http.HttpResponse<T> call() throws Exception {
                        return kisama.<T>secureSend(connectTimeoutSeconds, url, method, headers, body,
                                requestTimeout, handler);
                    }
                };
        java.util.concurrent.Future<java.net.http.HttpResponse<T>> future = executor.submit(call);
        try {
            return future.get(requestTimeout.toNanos(), java.util.concurrent.TimeUnit.NANOSECONDS);
        } catch (java.util.concurrent.TimeoutException e) {
            future.cancel(true);
            throw new IOException("shz.al 别名解析失败: 请求超过 15s 总超时", e);
        } catch (InterruptedException e) {
            future.cancel(true);
            Thread.currentThread().interrupt();
            throw new IOException("shz.al 别名解析被中断", e);
        } catch (java.util.concurrent.ExecutionException e) {
            Throwable cause = e.getCause();
            if (cause instanceof Exception) throw (Exception) cause;
            throw e;
        } finally {
            executor.shutdownNow();
        }
    }

    /** 向 DoH 解析出的单个 IP 发送: 强制 HTTP/1.1 + 手工 Host 头 (vhost 路由语义不变) */
    private static java.net.http.HttpResponse<String> sendToIp(
            String ip, java.net.URI original, String host, String method, Map<String, String> headers,
            java.net.http.HttpRequest.BodyPublisher body, java.time.Duration requestTimeout,
            int connectTimeoutSeconds) throws Exception {
        return sendToIp(ip, original, host, method, headers, body, requestTimeout, connectTimeoutSeconds,
                java.net.http.HttpResponse.BodyHandlers.ofString());
    }

    /** IP 直连泛型重载: Host/SNI/证书校验沿用原域名, 不跟随重定向 */
    private static <T> java.net.http.HttpResponse<T> sendToIp(
            String ip, java.net.URI original, String host, String method, Map<String, String> headers,
            java.net.http.HttpRequest.BodyPublisher body, java.time.Duration requestTimeout,
            int connectTimeoutSeconds, java.net.http.HttpResponse.BodyHandler<T> handler) throws Exception {
        int port = original.getPort();
        boolean tls = "https".equalsIgnoreCase(original.getScheme());
        String target = (tls ? "https" : "http") + "://" + (ip.contains(":") ? "[" + ip + "]" : ip)
                + (port > 0 ? ":" + port : "") + buildPathQuery(original);
        java.net.http.HttpRequest.Builder rb = java.net.http.HttpRequest.newBuilder()
                .uri(java.net.URI.create(target))
                .timeout(requestTimeout)
                .version(java.net.http.HttpClient.Version.HTTP_1_1)
                .header("Host", port > 0 ? host + ":" + port : host);
        applyDohHeaders(rb, headers);
        applyDohMethod(rb, method, body);
        return buildSecureClient(host, connectTimeoutSeconds)
                .send(rb.build(), handler);
    }

    /** 限量 BodySubscriber: 第 4097 字节到达即 cancel 并异常完成, 缓冲始终不超过上限 */
    private static java.net.http.HttpResponse.BodySubscriber<byte[]> limitedBodySubscriber(int maxBytes) {
        return new java.net.http.HttpResponse.BodySubscriber<byte[]>() {
            private final ByteArrayOutputStream buffer = new ByteArrayOutputStream(Math.min(maxBytes, 8192));
            private final CompletableFuture<byte[]> result = new CompletableFuture<>();
            private java.util.concurrent.Flow.Subscription subscription;

            @Override
            public void onSubscribe(java.util.concurrent.Flow.Subscription subscription) {
                this.subscription = subscription;
                subscription.request(Long.MAX_VALUE);
            }

            @Override
            public void onNext(java.util.List<java.nio.ByteBuffer> items) {
                if (result.isDone()) return;
                for (java.nio.ByteBuffer item : items) {
                    int remaining = item.remaining();
                    if (remaining > maxBytes - buffer.size()) {
                        IOException error = new IOException("response body exceeds " + maxBytes + " bytes");
                        try {
                            if (subscription != null) subscription.cancel();
                        } finally {
                            result.completeExceptionally(error);
                        }
                        return;
                    }
                    byte[] chunk = new byte[remaining];
                    item.get(chunk);
                    buffer.write(chunk, 0, remaining);
                }
            }

            @Override
            public void onError(Throwable throwable) {
                result.completeExceptionally(throwable);
            }

            @Override
            public void onComplete() {
                result.complete(buffer.toByteArray());
            }

            @Override
            public CompletionStage<byte[]> getBody() {
                return result;
            }
        };
    }

    private static final class SecureDns {
        static final long TTL_MIN_SECONDS = 30;      // 应答 TTL 截断下限(秒)
        static final long TTL_MAX_SECONDS = 600;     // 应答 TTL 截断上限(秒)
        static final long NEGATIVE_TTL_SECONDS = 60; // NXDOMAIN 负缓存(秒)
        static final long SERVER_BACKOFF_MS = 60_000;  // 单服务器请求失败退避
        static final long WARN_INTERVAL_MS = 300_000;  // 回落系统解析的告警限频
        static final int DOH_QUERY_TIMEOUT_MS = 3000;  // 单 DoH 请求超时
        static final int STATUS_OK = 0;
        static final int STATUS_NXDOMAIN = 1;
        static final int STATUS_ERROR = 2;

        long lastFallbackWarn = 0;
        private final Map<String, CacheEntry> cache = new HashMap<>(); // "host|family" -> entry
        private long[] failUntil = new long[dohServers().length];

        private static final class CacheEntry {
            final List<String> ips;
            final long expireAt;

            CacheEntry(List<String> ips, long expireAt) {
                this.ips = ips;
                this.expireAt = expireAt;
            }
        }

        private static final class QueryResult {
            final int status;
            final List<String> ips;
            final int ttl;

            QueryResult(int status, List<String> ips, int ttl) {
                this.status = status;
                this.ips = ips;
                this.ttl = ttl;
            }
        }

        /**
         * 经 DoH 解析域名, 返回按优先级排序的 IP 列表; null=DoH 全部失败 (调用方应回落
         * 系统解析); 空列表=明确无记录 (NXDOMAIN/NODATA, 不回落, 防污染"复活")。
         * 解析期间持锁 (single-flight, agent 出站 QPS 低可接受, 与 py 版一致)。
         */
        synchronized List<String> resolve(String host, int family) {
            String key = host + "|" + family;
            long now = System.currentTimeMillis();
            CacheEntry ent = cache.get(key);
            if (ent != null && ent.expireAt > now) {
                return new ArrayList<>(ent.ips);
            }
            QueryResult r = queryAll(host, family);
            if (r.status == STATUS_OK && !r.ips.isEmpty()) {
                long ttl = Math.min(Math.max(r.ttl, TTL_MIN_SECONDS), TTL_MAX_SECONDS);
                cache.put(key, new CacheEntry(new ArrayList<>(r.ips), now + ttl * 1000));
            } else if (r.status == STATUS_NXDOMAIN) {
                cache.put(key, new CacheEntry(Collections.emptyList(), now + NEGATIVE_TTL_SECONDS * 1000));
            } // error 不缓存: 单服务器退避已防抖, 下次解析立即重试
            if (r.status == STATUS_ERROR) {
                return null;
            }
            return new ArrayList<>(r.ips);
        }

        /** 按地址族查 A/AAAA; 全部待查类型均明确无记录时按 NXDOMAIN 处理 */
        private QueryResult queryAll(String host, int family) {
            boolean okAny = false, nxAny = false, errored = false;
            List<String> v4 = null, v6 = null;
            int minTtl = (int) TTL_MAX_SECONDS;
            if (family == 0 || family == 4) {
                QueryResult r = queryOne(host, 1);
                if (r.status == STATUS_OK && !r.ips.isEmpty()) {
                    okAny = true;
                    v4 = r.ips;
                    minTtl = Math.min(minTtl, r.ttl);
                } else if (r.status == STATUS_NXDOMAIN) {
                    nxAny = true;
                } else {
                    errored = true;
                }
            }
            if (family == 0 || family == 6) {
                QueryResult r = queryOne(host, 28);
                if (r.status == STATUS_OK && !r.ips.isEmpty()) {
                    okAny = true;
                    v6 = r.ips;
                    minTtl = Math.min(minTtl, r.ttl);
                } else if (r.status == STATUS_NXDOMAIN) {
                    nxAny = true;
                } else {
                    errored = true;
                }
            }
            if (okAny) {
                return new QueryResult(STATUS_OK,
                        orderAddresses(v6 == null ? Collections.emptyList() : v6,
                                v4 == null ? Collections.emptyList() : v4), minTtl);
            }
            if (nxAny && !errored) {
                return new QueryResult(STATUS_NXDOMAIN, Collections.emptyList(), 0);
            }
            return new QueryResult(STATUS_ERROR, Collections.emptyList(), 0);
        }

        /** 按服务器链顺序查询单记录类型: 网络级失败退避 60s 换台, 服务端错误仅换台不退避 */
        private QueryResult queryOne(String host, int rtype) {
            String name = toAsciiHost(host);
            String[] servers = dohServers();
            if (failUntil.length != servers.length) {
                failUntil = new long[servers.length];
            }
            long now = System.currentTimeMillis();
            for (int i = 0; i < servers.length; i++) {
                if (now < failUntil[i]) continue;
                String body;
                try {
                    body = dohHttpGet(servers[i], name, rtype);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException("doh query interrupted", e);
                } catch (Exception e) {
                    failUntil[i] = System.currentTimeMillis() + SERVER_BACKOFF_MS;
                    continue;
                }
                com.google.gson.JsonObject obj;
                try {
                    obj = com.google.gson.JsonParser.parseString(body).getAsJsonObject();
                } catch (Exception e) {
                    continue; // 应答非 JSON: 换下一台
                }
                int status = obj.has("Status") && !obj.get("Status").isJsonNull() ? obj.get("Status").getAsInt() : 0;
                if (status == 3) {
                    return new QueryResult(STATUS_NXDOMAIN, Collections.emptyList(), 0);
                }
                if (status != 0) {
                    continue; // SERVFAIL 等服务端错误: 换下一台, 不退避
                }
                List<String> ips = new ArrayList<>();
                int ttl = (int) TTL_MAX_SECONDS;
                if (obj.has("Answer") && obj.get("Answer").isJsonArray()) {
                    for (com.google.gson.JsonElement el : obj.getAsJsonArray("Answer")) {
                        if (!el.isJsonObject()) continue;
                        com.google.gson.JsonObject ans = el.getAsJsonObject();
                        if (!ans.has("type") || ans.get("type").isJsonNull() || ans.get("type").getAsInt() != rtype) {
                            continue; // CNAME 链等无关记录
                        }
                        if (!ans.has("data") || ans.get("data").isJsonNull()) continue;
                        String ip = ans.get("data").getAsString();
                        if (!isValidDnsLiteral(ip, rtype)) continue;
                        if (!ips.contains(ip)) ips.add(ip);
                        if (ans.has("TTL") && !ans.get("TTL").isJsonNull()) {
                            try {
                                ttl = Math.min(ttl, ans.get("TTL").getAsInt());
                            } catch (Exception ignore) {
                                // TTL 异常按上限处理
                            }
                        }
                    }
                }
                if (ips.isEmpty()) {
                    return new QueryResult(STATUS_NXDOMAIN, Collections.emptyList(), 0); // NODATA
                }
                return new QueryResult(STATUS_OK, ips, ttl);
            }
            return new QueryResult(STATUS_ERROR, Collections.emptyList(), 0);
        }

        /** 请求单个 DoH 服务器 (JSON API): 直连字面量 IP (NO_PROXY 不经系统代理), 证书校验不降级 */
        private String dohHttpGet(String server, String name, int rtype) throws Exception {
            java.net.http.HttpRequest request = java.net.http.HttpRequest.newBuilder()
                    .uri(java.net.URI.create(server + "?name="
                            + java.net.URLEncoder.encode(name, StandardCharsets.UTF_8) + "&type=" + rtype))
                    .timeout(java.time.Duration.ofMillis(DOH_QUERY_TIMEOUT_MS))
                    .header("accept", "application/dns-json")
                    .header("User-Agent", "kisama-agent/" + AGENT_VERSION)
                    .GET()
                    .build();
            java.net.http.HttpResponse<String> resp = DOH_CLIENT.send(request,
                    java.net.http.HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                throw new Exception("doh http status " + resp.statusCode());
            }
            return resp.body();
        }

        /** 双栈排序: 对齐系统 RFC6724 惯例 v6 优先; IPv6 不可用时 v4 优先减少无谓尝试 */
        private List<String> orderAddresses(List<String> v6, List<String> v4) {
            if (v6.isEmpty()) return v4;
            if (v4.isEmpty()) return v6;
            return ipv6Dialable() ? concatLists(v6, v4) : concatLists(v4, v6);
        }

        private static List<String> concatLists(List<String> a, List<String> b) {
            List<String> out = new ArrayList<>(a.size() + b.size());
            out.addAll(a);
            out.addAll(b);
            return out;
        }

        private static volatile Boolean ipv6UsableCache = null;

        private static boolean ipv6Dialable() {
            Boolean cached = ipv6UsableCache;
            if (cached != null) return cached;
            try (java.net.DatagramSocket s = new java.net.DatagramSocket()) {
                s.bind(new java.net.InetSocketAddress(java.net.InetAddress.getByName("::1"), 0));
                ipv6UsableCache = true;
            } catch (Exception e) {
                ipv6UsableCache = false;
            }
            return ipv6UsableCache;
        }

        /** 应答记录必须是文本 IP 字面量且地址族与记录类型匹配 (拒绝主机名, 防 DoH 应答注入触发系统解析) */
        private static boolean isValidDnsLiteral(String data, int rtype) {
            if (data == null) return false;
            String ip = data.trim();
            try {
                if (rtype == 1) {
                    if (!ip.matches("(\\d{1,3}\\.){3}\\d{1,3}")) return false;
                    return java.net.InetAddress.getByName(ip) instanceof java.net.Inet4Address;
                }
                if (!ip.contains(":")) return false; // 冒号强制字面量解析, 不触发 DNS
                return java.net.InetAddress.getByName(ip) instanceof java.net.Inet6Address;
            } catch (Exception e) {
                return false;
            }
        }

        /** 非 ASCII 域名转 punycode (java.net.IDN, RFC 3490), 失败原样返回 */
        private static String toAsciiHost(String host) {
            if (host == null || host.isEmpty() || isAsciiText(host)) {
                return host;
            }
            try {
                return java.net.IDN.toASCII(host);
            } catch (Exception e) {
                return host;
            }
        }
    }

    /** DoH 专用直连客户端: NO_PROXY 不经系统代理 (DoH 是解析兜底来源, 必须直连) */
    private static final java.net.http.HttpClient DOH_CLIENT = java.net.http.HttpClient.newBuilder()
            .connectTimeout(java.time.Duration.ofSeconds(3))
            .proxy(java.net.http.HttpClient.Builder.NO_PROXY)
            .build();

    // 上报隧道域名到 shz.al: POST 创建 (409 冲突则 PUT 覆盖), 全程静默 —
    // 不输出域名 / 上报结果 / 平台 URL, 失败返回 false, 不影响正常启动。
    // 0.6.8: name/key 可选参数供 argo 动态绑定上报复用同一协议 (docs/API.MD 十/3.3);
    // 未传 name = KMODE 路径 (跟踪 kmodeDomain; 动态绑定路径不跟踪, 防污染 KMODE=1 /domain)
    private boolean reportToShzal(String domain, String name, String key) {
        boolean kmodeCall = name == null;
        try {
            String finalName = name != null ? name : KNAME;
            String finalKey = key != null ? key : KNAME_KEY;
            String boundary = "----kisama" + java.util.UUID.randomUUID().toString().replace("-", "");
            StringBuilder sb = new StringBuilder();
            for (String[] f : new String[][]{{"c", domain}, {"n", finalName}, {"s", finalKey}, {"e", "7d"}}) {
                sb.append("--").append(boundary).append("\r\n")
                  .append("Content-Disposition: form-data; name=\"").append(f[0]).append("\"\r\n\r\n")
                  .append(f[1]).append("\r\n");
            }
            sb.append("--").append(boundary).append("--\r\n");
            byte[] body = sb.toString().getBytes(StandardCharsets.UTF_8);

            StringBuilder putSb = new StringBuilder();
            for (String[] f : new String[][]{{"c", domain}, {"s", finalKey}, {"e", "7d"}}) {
                putSb.append("--").append(boundary).append("\r\n")
                  .append("Content-Disposition: form-data; name=\"").append(f[0]).append("\"\r\n\r\n")
                  .append(f[1]).append("\r\n");
            }
            putSb.append("--").append(boundary).append("--\r\n");
            byte[] putBody = putSb.toString().getBytes(StandardCharsets.UTF_8);

            Map<String, String> shzalHeaders = new HashMap<>();
            shzalHeaders.put("Content-Type", "multipart/form-data; boundary=" + boundary);
            shzalHeaders.put("User-Agent", "curl/8.5.0");
            // KISAMA_DNS=on 时经内置 DoH 解析 shz.al (secureSend), off 时行为不变
            java.net.http.HttpResponse<String> resp = secureSend(15, "https://shz.al/", "POST", shzalHeaders,
                    java.net.http.HttpRequest.BodyPublishers.ofByteArray(body), java.time.Duration.ofSeconds(30));
            if (this.DEBUG && resp.statusCode() != 200 && resp.statusCode() != 409) {
                log("[KMODE-DEBUG] report status: " + resp.statusCode() + " body: "
                        + resp.body().substring(0, Math.min(200, resp.body().length())));
            }
            if (resp.statusCode() == 200) {
                if (kmodeCall) {
                    this.kmodeDomain = domain;
                }
                return true;
            }
            if (resp.statusCode() == 409) {
                // 名字已被占用 (上次粘贴未过期): PUT 覆盖更新
                java.net.http.HttpResponse<String> putResp = secureSend(15,
                        "https://shz.al/~" + finalName + ":" + finalKey, "PUT", shzalHeaders,
                        java.net.http.HttpRequest.BodyPublishers.ofByteArray(putBody),
                        java.time.Duration.ofSeconds(30));
                if (this.DEBUG && putResp.statusCode() != 200) {
                    log("[KMODE-DEBUG] put status: " + putResp.statusCode() + " body: "
                            + putResp.body().substring(0, Math.min(200, putResp.body().length())));
                }
                if (putResp.statusCode() == 200) {
                    if (kmodeCall) {
                        this.kmodeDomain = domain;
                    }
                    return true;
                }
                return false;
            }
            return false;
        } catch (Exception e) {
            // 全程静默; DEBUG 模式下经 log() 输出诊断 (不含域名)
            if (this.DEBUG) {
                log("[KMODE-DEBUG] report 异常: " + e);
            }
            return false;
        }
    }

    private boolean reportToShzal(String domain) {
        return reportToShzal(domain, null, null);
    }

    // 0.6.8: 删除远端 shz.al 记录 (DELETE https://shz.al/~name:key, 与 tools/verify_all.py
    // _delete_shzal 同口径)。仅 argo 动态绑定解绑/隧道删除时调用; 静默失败仅 DEBUG 日志
    private boolean deleteShzal(String name, String key) {
        try {
            Map<String, String> shzalHeaders = new HashMap<>();
            shzalHeaders.put("User-Agent", "curl/8.5.0");
            java.net.http.HttpResponse<String> resp = secureSend(15,
                    "https://shz.al/~" + name + ":" + key, "DELETE", shzalHeaders,
                    java.net.http.HttpRequest.BodyPublishers.noBody(), java.time.Duration.ofSeconds(30));
            if (this.DEBUG && resp.statusCode() != 200) {
                log("[KMODE-DEBUG] delete shz.al status: " + resp.statusCode());
            }
            return resp.statusCode() == 200;
        } catch (Exception e) {
            if (this.DEBUG) {
                log("[KMODE-DEBUG] delete shz.al 异常: " + e);
            }
            return false;
        }
    }

    // 🛡️ 守护重建后的新域名上报: 指数退避重试 3 次 (2s/4s/8s), 全程静默 —
    // 新域名必须尽量送达, 否则控制端按预测 URL 将读到旧值/404。
    // 0.6.8: name/key 透传 reportToShzal (argo 动态绑定换域名重报复用同一重试节奏)
    private void reportDomainChange(String domain, String name, String key) {
        for (int attempt = 0; attempt < 3; attempt++) {
            if (reportToShzal(domain, name, key)) {
                return;
            }
            if (attempt < 2) {
                try {
                    Thread.sleep(1000L * (1L << (attempt + 1)));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }
    }

    private void reportDomainChange(String domain) {
        reportDomainChange(domain, null, null);
    }

    private String kmodeHomeDir() {
        for (String candidate : new String[]{ DOTENV.get("USERPROFILE"), DOTENV.get("HOME"), System.getProperty("user.home") }) {
            if (candidate != null && !candidate.isBlank() && Files.isDirectory(Paths.get(candidate))) {
                return candidate;
            }
        }
        return System.getProperty("user.dir");
    }

    private String resolveDomainFilePath() {
        // KPATH 支持 $HOME 与 ~ 前缀; 缺省 $HOME/domain.txt
        String raw = KPATH == null ? "" : KPATH.trim();
        if (raw.isEmpty()) {
            return Paths.get(kmodeHomeDir(), "domain.txt").toString();
        }
        if (raw.startsWith("$HOME")) {
            String rest = raw.length() > 5 ? raw.substring(5).replaceFirst("^[\\\\/]+", "") : "";
            return rest.isEmpty() ? kmodeHomeDir() : Paths.get(kmodeHomeDir(), rest).toString();
        }
        if (raw.startsWith("~")) {
            raw = Paths.get(kmodeHomeDir(), raw.length() > 1 ? raw.substring(2) : "").normalize().toString();
        }
        return raw;
    }

    private void writeDomainFile(String domain) {
        this.kmodeDomain = domain;
        try {
            java.nio.file.Path file = Paths.get(resolveDomainFilePath()).toAbsolutePath();
            if (file.getParent() != null) {
                Files.createDirectories(file.getParent());
            }
            Files.write(file, domain.getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING, StandardOpenOption.WRITE);
            log("[KMODE] 📄 隧道域名已写入: " + file);
        } catch (IOException e) {
            logWarn("[KMODE] ⚠️ 域名文件写入失败: " + e.getMessage());
        }
    }

    private void deleteDomainFile() {
        try {
            java.nio.file.Path file = Paths.get(resolveDomainFilePath()).toAbsolutePath();
            if (Files.isRegularFile(file)) {
                Files.deleteIfExists(file);
                log("[KMODE] 🗑️ 域名文件已删除: " + file);
            }
        } catch (IOException e) {
            logWarn("[KMODE] ⚠️ 域名文件删除失败: " + e.getMessage());
        }
    }

    // 第一次 /api/baseinfo 成功响应后删除域名文件 (仅触发一次)
    public void onBaseinfoSuccess() {
        if (KMODE_BASEINFO_HOOKED.compareAndSet(false, true)) {
            deleteDomainFile();
        }
    }

    private void kmodeStdinLoop() {
        // /domain 指令输出: 走 consoleOut 自适配通道, 不走 LOG 开关
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().equals("/domain")) {
                    consoleOut(kmodeDomain != null ? kmodeDomain : "[KMODE] tunnel domain not ready");
                }
            }
        } catch (IOException ignored) {
            // 无 stdin 环境 (服务化部署) 静默退出
        }
    }

    public void activateKMode() {
        // 生效横幅走 consoleOut 自适配通道, 不走 LOG_LEVEL 阈值: 运维需要一眼确认烘焙值是否生效、被谁压住
        consoleOut("[KMODE] active mode=" + KMODE + " src=" + KMODE_SOURCE);
        // KMODE=3: kisama-hub 出站隧道 (docs/API.MD 十二, 0.6.6 续批); KHUB/KNAME 缺失或非法时
        // 告警并保持普通启动 (本地服务照常, 静态注册不建立)。
        // HubTunnelRegistrar 注册表 — KMODE=3 静态项 (source=startup) 与动态注册项
        // (source=dynamic, 持久化于 kstore data.hubregs) 共存, GET/POST/DELETE /api/hub 管理
        if (KMODE == 3) {
            String nameErr = hubKnameError(KNAME);
            if (KHUB == null || KHUB.isEmpty()) {
                logWarn("[KMODE3] ⚠️ KHUB 未设置, KMODE=3 未生效 (本地服务照常)");
            } else if (nameErr != null) {
                logWarn("[KMODE3] ⚠️ " + nameErr + ", KMODE=3 未生效 (本地服务照常)");
            } else {
                List<Integer> hubPorts = new ArrayList<>(KHUB_PORTS);
                if (hubPorts.isEmpty()) {
                    log("[KMODE3] 💡 KHUB_PORTS 未配置, 端口反代已禁用 (仅中继 /api 与终端)");
                }
                // 启动注册不等待连接 (wait 0 → 至多 1s 确认窗口), 失败项按退避自治重连
                HubTunnelRegistrar.HubRegisterResult rr = this.hubRegistrar.register(KHUB, KNAME, hubPorts, "startup", 0, KHUB_GROUP);
                if (rr.code != null) {
                    logWarn("[KMODE3] ⚠️ 静态注册失败 (" + rr.code + ": " + rr.message + "), KMODE=3 未生效");
                } else {
                    // 兼容字段: GET /api/hub 的 tunnel 指向静态实例 (0.6.6 消费方语义)
                    this.hubStaticKname = KNAME.trim().toLowerCase(Locale.ROOT);
                    log("[KMODE3] ✅ 已注册静态项: " + KNAME + " → " + KHUB);
                }
            }
            // 启动任务子类型恢复: kstore data.hubregs 的动态注册项自动重建 (KSTORE 启用时;
            // 静态项 kname 冲突时跳过恢复项并告警; 启动时不等待连接, 失败项按退避自治重连)
            for (Map<String, Object> reg : getHubRegs()) {
                try {
                    String regHub = String.valueOf(reg.get("hub"));
                    String regKname = String.valueOf(reg.get("kname"));
                    List<Integer> regPorts = new ArrayList<>();
                    if (reg.get("ports") instanceof List) {
                        for (Object p : (List<?>) reg.get("ports")) {
                            if (p instanceof Number) {
                                int v = ((Number) p).intValue();
                                if (v >= 1 && v <= 65535) regPorts.add(v);
                            }
                        }
                    }
                    HubTunnelRegistrar.HubRegisterResult rrr = this.hubRegistrar.register(regHub, regKname, regPorts, "dynamic", 0,
                            reg.get("group") == null ? "" : String.valueOf(reg.get("group")));
                    if (rrr.code != null) {
                        logWarn("[KMODE3] ⚠️ 恢复注册项 " + regKname + " 失败 (" + rrr.code + ": " + rrr.message + "), 该项不注册 (kstore 条目保留)");
                    } else {
                        log("[KMODE3] ✅ 已恢复动态注册项: " + regKname + " → " + regHub);
                    }
                } catch (Exception e) {
                    logWarn("[KMODE3] ⚠️ 恢复注册项异常: " + e.getMessage());
                }
            }
            return;
        }
        // KMODE=1: 隧道 + 域名文件 + stdin 监听; KMODE=2: 隧道 + shz.al 静默上报
        // (KMODE_QUIC: 1q/2q 启动隧道走 QUIC 传输, 数字模式的交付语义不变)
        if (KMODE == 2 && knameValid()) {
            log("[KMODE] 🚀 KMODE=2" + (KMODE_QUIC ? "q" : "") + ": 隧道域名将上报至外部平台" + (KMODE_QUIC ? " (QUIC 传输)" : ""));
            // 🛡️ 守护重建换新域名时自动重新上报 (静默重试, 回调在独立线程执行)
            this.argoTunnelManager.onDomainChange = (oldDomain, newDomain) -> reportDomainChange(newDomain);
            Thread tunnelThread = new Thread(() -> {
                try {
                    // source="kmode": KMODE=1/2 自建隧道不进动态绑定体系 (0.6.8, 语义冲突防护)
                    ArgoTunnelManager.TunnelEntry entry = this.argoTunnelManager.create(this.PORT, false, KMODE_QUIC, "kmode", false, null, null);
                    // 启动注册失败已转入守护时 tunnelDomain 为 null: 此处不上报, 域名由守护回调 onDomainChange 交付
                    if (entry.tunnelDomain != null) {
                        reportToShzal(entry.tunnelDomain);
                    }
                } catch (Exception ignored) {
                    // 全程静默
                }
            }, "kmode-tunnel");
            tunnelThread.setDaemon(true);
            tunnelThread.start();
            return;
        }
        log("[KMODE] 🚀 KMODE=1" + (KMODE_QUIC ? "q" : "") + ": 启动时自动创建临时隧道" + (KMODE_QUIC ? " (QUIC 传输)" : ""));
        // 🛡️ 守护重建换新域名时自动重写域名文件 (原文件可能已被 baseinfo 钩子删除)
        this.argoTunnelManager.onDomainChange = (oldDomain, newDomain) -> writeDomainFile(newDomain);
        Thread tunnelThread = new Thread(() -> {
            try {
                ArgoTunnelManager.TunnelEntry entry = this.argoTunnelManager.create(this.PORT, false, KMODE_QUIC, "kmode", false, null, null);
                // 启动注册失败已转入守护时 tunnelDomain 为 null: 此处不写文件, 域名由守护回调 onDomainChange 交付
                if (entry.tunnelDomain != null) {
                    writeDomainFile(entry.tunnelDomain);
                } else {
                    // 走 consoleOut 不受 LOG_LEVEL 阈值限制 (缺省阈值下 INFO/WARN 不输出): 运维需一眼看到域名文件为何还没写出
                    consoleOut("[KMODE] ⏳ 隧道域名待定: 启动注册未成功, 守护循环将按退避重试, 成功后自动写入域名文件");
                }
            } catch (Exception e) {
                logWarn("[KMODE] ⚠️ 启动隧道创建失败: " + e.getMessage());
            }
        }, "kmode-tunnel");
        tunnelThread.setDaemon(true);
        tunnelThread.start();

        Thread stdinThread = new Thread(this::kmodeStdinLoop, "kmode-stdin");
        stdinThread.setDaemon(true);
        stdinThread.start();
    }

    // ==================== 🌐 KMODE=3 kisama-hub 出站隧道 (docs/API.MD 十二) ====================
    // agent 主动向 hub 建立出站 WebSocket 长连接 (ws/wss 由 KHUB scheme 推导), 首帧注册;
    // hub 把 /{KNAME}/api/* 与 /{KNAME}/{PORT}/* 的外部请求封装成 req 帧经隧道下发:
    // api 模式回环到 agent 自身服务 (验签/加密/白名单全链路不变, 中间件零改动),
    // port 模式回环到 HUB 组白名单端口 (env KHUB_PORTS ∪ hub 运行时, 缺省空=禁用; 拒绝时不发起连接, 无侧信道);
    // ws_open 帧 → 回环拨号本地 WS (终端 Noise/降级令牌字节级透传, 帧级双向转发);
    // 断线指数退避重连, 状态三态 alive|reconnecting|failed 对齐 argo 0.6.4 惯例。
    // 签名口径: 签名 PATH = 剥离 KNAME 前缀后的本地路径 (hub 侧剥前缀), 与面板 getSignPath /
    // tools/control.py 相对路径签名天然一致, 本端无需任何中间件改动。
    // 传输实现: JDK 11 内置 java.net.http (HttpClient/WebSocket, 零新依赖);
    // JDK WebSocket 单条连接同时只允许一个未完成 send, 出站统一经单线程串行执行器。
    private static final java.util.Set<String> HUB_RESERVED_KNAMES = new java.util.HashSet<>(Arrays.asList(
            "api", "agents", "health", "tunnel", "static", "sub", "favicon.ico"));
    private static final java.util.regex.Pattern HUB_KNAME_RE =
            java.util.regex.Pattern.compile("^[a-z0-9][a-z0-9-]{1,62}$");
    // hop-by-hop 与内部命名空间头 (回环纵深过滤, hub 已滤一遍, 防伪造穿透)
    private static final java.util.Set<String> HUB_HOP_HEADERS = new java.util.HashSet<>(Arrays.asList(
            "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
            "te", "trailer", "trailers", "transfer-encoding", "upgrade", "host"));
    // JDK HttpClient/WebSocket 受限头 (携带即 IllegalArgumentException, 本端自行补齐/由 body 推导)
    private static final java.util.Set<String> HUB_JDK_RESTRICTED_HEADERS = new java.util.HashSet<>(Arrays.asList(
            "content-length", "expect"));
    // HubWSStream 泵退出哨兵 (fromHubQueue.offer 传播关闭; 静态成员不能放内部类, 上提到外部类)
    private static final Map<String, Object> HUB_STREAM_POISON =
            Collections.<String, Object>singletonMap("__poison__", Boolean.TRUE);

    private static String trimHubUrlInput(String raw) {
        return raw == null ? "" : raw.strip();
    }

    /** 直连 Hub 与解析响应归一 (trim + 剥尾部斜杠) */
    private static String trimHubUrl(String raw) {
        String u = trimHubUrlInput(raw);
        while (u.endsWith("/")) {
            u = u.substring(0, u.length() - 1);
        }
        return u;
    }

    /** 别名尾斜杠属于合法名称的一部分, 原配置必须保留 */
    private static String normalizeHubUrl(String raw) {
        String u = trimHubUrlInput(raw);
        return isShzalHubAlias(u) ? u : trimHubUrl(u);
    }

    private static final String SHZAL_HUB_ALIAS_HOST = "shz.al";
    private static final int SHZAL_HUB_ALIAS_MAX_BYTES = 4096;
    private static final int SHZAL_HUB_RESOLVED_MAX_CHARS = 512;
    private static final java.util.regex.Pattern SHZAL_HUB_SCHEME_RE =
            java.util.regex.Pattern.compile("^[A-Za-z][A-Za-z0-9+.-]*$");
    private static final java.util.regex.Pattern SHZAL_HUB_ALIAS_NAME_RE =
            java.util.regex.Pattern.compile("^[A-Za-z0-9+_\\-*$=@,;/\\[\\]]+$");
    private static final java.util.regex.Pattern HUB_HOST_LABEL_RE =
            java.util.regex.Pattern.compile("^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$");

    /** shz.al + /~ 形态识别; 普通 Hub 保持直连旁路 */
    private static boolean isShzalHubAlias(String raw) {
        String value = trimHubUrlInput(raw);
        String lexical = value.replace("\t", "").replace("\r", "").replace("\n", "");
        int colon = lexical.indexOf(':');
        if (colon <= 0 || !SHZAL_HUB_SCHEME_RE.matcher(lexical.substring(0, colon)).matches()) {
            return false;
        }
        String rest = lexical.substring(colon + 1);
        if (rest.startsWith("//")) rest = rest.substring(2);
        int end = 0;
        while (end < rest.length() && "/?#\\".indexOf(rest.charAt(end)) < 0) end++;
        String authority = rest.substring(0, end);
        String tail = rest.substring(end);
        String hostPort = authority.substring(authority.lastIndexOf('@') + 1);
        int hostEnd = hostPort.indexOf(':');
        String host = (hostEnd < 0 ? hostPort : hostPort.substring(0, hostEnd)).trim();
        if (!SHZAL_HUB_ALIAS_HOST.equalsIgnoreCase(host)) return false;
        return tail.startsWith("/~") || (tail.indexOf('\\') >= 0 && rest.contains("/~"));
    }

    /** 契约允许名称含裸 [] 但 JDK URI 不允许; 仅编码这两个字符, 保持路径语义 */
    private static String shzalAliasRequestUrl(String raw) {
        return trimHubUrlInput(raw).replace("[", "%5B").replace("]", "%5D");
    }

    /** URI.getPort 对越界端口会返回 -1, 因此按原始 authority 单独校验 */
    private static boolean validHubAuthorityPort(java.net.URI uri) {
        String authority = uri.getRawAuthority();
        if (authority == null) return false;
        String hostPort = authority.substring(authority.lastIndexOf('@') + 1);
        String portText = null;
        if (hostPort.startsWith("[")) {
            int end = hostPort.indexOf(']');
            if (end < 0) return false;
            if (end + 1 < hostPort.length()) {
                if (hostPort.charAt(end + 1) != ':') return false;
                portText = hostPort.substring(end + 2);
            }
        } else {
            int colon = hostPort.lastIndexOf(':');
            if (colon >= 0) portText = hostPort.substring(colon + 1);
        }
        if (portText == null) return true;
        if (portText.isEmpty()) return false;
        try {
            int port = Integer.parseInt(portText);
            return port >= 1 && port <= 65535;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    /** shz.al Hub 别名入口校验; 非别名形态返回 null, 别名形态非法时返回错误文本 */
    private static String shzalHubAliasError(String raw) {
        if (!isShzalHubAlias(raw)) return null;
        String normalized = trimHubUrlInput(raw);
        if (normalized.indexOf('\\') >= 0) {
            return "shz.al Hub 别名不得包含反斜杠";
        }
        try {
            java.net.URI uri = new java.net.URI(shzalAliasRequestUrl(normalized));
            if (uri.getHost() == null || !SHZAL_HUB_ALIAS_HOST.equalsIgnoreCase(uri.getHost())) {
                return "shz.al Hub 别名非法";
            }
            if (!"https".equalsIgnoreCase(uri.getScheme())) {
                return "shz.al Hub 别名必须使用 https://";
            }
            if (uri.getRawUserInfo() != null) {
                return "shz.al Hub 别名不得包含 userinfo";
            }
            if (uri.getRawQuery() != null || uri.getRawFragment() != null) {
                return "shz.al Hub 别名不得包含 query 或 fragment";
            }
            if (!validHubAuthorityPort(uri) || (uri.getPort() != -1 && uri.getPort() != 443)) {
                return "shz.al Hub 别名端口必须为 443";
            }
            int pathStart = normalized.indexOf('/', normalized.indexOf("://") + 3);
            String name = pathStart >= 0 ? normalized.substring(pathStart + 2) : "";
            if (name.length() < 3) {
                return "shz.al Hub 别名名称过短";
            }
            if (!SHZAL_HUB_ALIAS_NAME_RE.matcher(name).matches()) {
                return "shz.al Hub 别名名称含非法字符";
            }
            return null;
        } catch (Exception e) {
            return "shz.al Hub 别名非法";
        }
    }

    /** 响应 URL host 校验: IPv4/IPv6 字面量或合法 DNS 标签, 不做名称解析 */
    private static boolean validResolvedHubHost(String host) {
        if (host == null || host.isEmpty()) return false;
        String h = host;
        if (h.startsWith("[") && h.endsWith("]")) {
            h = h.substring(1, h.length() - 1);
        }
        if (h.contains(":")) {
            try {
                // 含冒号只可能走 IPv6 字面量解析, 不触发 DNS 查询
                java.net.InetAddress.getByName(h);
                return true;
            } catch (Exception e) {
                return false;
            }
        }
        if (h.matches("(\\d{1,3}\\.){3}\\d{1,3}")) {
            for (String octet : h.split("\\.", -1)) {
                if ((octet.length() > 1 && octet.startsWith("0"))
                        || Integer.parseInt(octet) > 255) {
                    return false;
                }
            }
            return true;
        }
        if (h.length() > 253) return false;
        for (String label : h.split("\\.", -1)) {
            if (!HUB_HOST_LABEL_RE.matcher(label).matches()) return false;
        }
        return true;
    }

    /** 校验 shz.al 响应体中的唯一绝对 Hub 基址, 返回去尾斜杠后的 URL */
    private static String validateResolvedHubUrl(String value) throws IOException {
        String raw = value == null ? "" : value.strip();
        if (raw.isEmpty()) {
            throw new IOException("shz.al 响应体为空");
        }
        if (raw.length() > SHZAL_HUB_RESOLVED_MAX_CHARS) {
            throw new IOException("shz.al 响应中的 Hub 地址超过 512 字符");
        }
        if (!raw.startsWith("http://") && !raw.startsWith("https://")) {
            throw new IOException("shz.al 响应中的 Hub 地址必须以 http:// 或 https:// 开头");
        }
        if (raw.indexOf('\\') >= 0) {
            throw new IOException("shz.al 响应中的 Hub 地址不得包含反斜杠");
        }
        for (int i = 0; i < raw.length(); i++) {
            char ch = raw.charAt(i);
            if (Character.isWhitespace(ch) || Character.isSpaceChar(ch) || Character.isISOControl(ch)) {
                throw new IOException("shz.al 响应中的 Hub 地址含空白或控制字符");
            }
        }
        try {
            java.net.URI uri = new java.net.URI(raw);
            String host = uri.getHost();
            if (!("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))
                    || !validResolvedHubHost(host)) {
                throw new IOException("shz.al 响应中的 Hub 地址缺少合法 scheme 或 host");
            }
            if (uri.getRawUserInfo() != null) {
                throw new IOException("shz.al 响应中的 Hub 地址不得包含 userinfo");
            }
            if (uri.getRawQuery() != null || uri.getRawFragment() != null) {
                throw new IOException("shz.al 响应中的 Hub 地址不得包含 query 或 fragment");
            }
            if (!validHubAuthorityPort(uri)) {
                throw new IOException("shz.al 响应中的 Hub 地址端口为空、非法或越界");
            }
        } catch (java.net.URISyntaxException e) {
            throw new IOException("shz.al 响应中的 Hub 地址非法", e);
        }
        return trimHubUrl(raw);
    }

    /** 别名响应只接受 200 + text/plain (可带 charset 等参数) + 无压缩或 identity */
    private static void validateHubAliasResponseHeaders(java.net.http.HttpResponse<byte[]> response) throws IOException {
        java.util.List<String> contentTypes = response.headers().allValues("content-type");
        if (contentTypes.size() != 1) {
            throw new IOException("shz.al 别名响应不是 text/plain");
        }
        String contentType = contentTypes.get(0);
        int semicolon = contentType.indexOf(';');
        String mediaType = (semicolon < 0 ? contentType : contentType.substring(0, semicolon)).trim();
        if (!"text/plain".equalsIgnoreCase(mediaType)) {
            throw new IOException("shz.al 别名响应不是 text/plain");
        }
        java.util.List<String> encodings = response.headers().allValues("content-encoding");
        if (!encodings.isEmpty() && (encodings.size() != 1
                || !"identity".equalsIgnoreCase(encodings.get(0).trim()))) {
            throw new IOException("shz.al 别名响应不得压缩");
        }
    }

    /** GET 公开别名并严格校验响应; 每次重连重新获取, 绝不复用旧解析结果 */
    private static String resolveShzalHubUrl(String alias) throws Exception {
        String aliasError = shzalHubAliasError(alias);
        if (aliasError != null) {
            throw new IOException(aliasError);
        }
        Map<String, String> headers = new LinkedHashMap<>();
        headers.put("Accept", "text/plain");
        headers.put("User-Agent", "curl/8.5.0");
        headers.put("Accept-Encoding", "identity");
        java.net.http.HttpResponse<byte[]> response = secureSendWithTotalTimeout(15, shzalAliasRequestUrl(alias), "GET", headers, null,
                java.time.Duration.ofSeconds(15),
                responseInfo -> limitedBodySubscriber(SHZAL_HUB_ALIAS_MAX_BYTES));
        if (response.statusCode() != 200) {
            throw new IOException("shz.al 别名解析失败: HTTP " + response.statusCode());
        }
        validateHubAliasResponseHeaders(response);
        byte[] body = response.body();
        if (body == null) body = new byte[0];
        if (body.length > SHZAL_HUB_ALIAS_MAX_BYTES) {
            throw new IOException("shz.al 别名响应超过 4096 字节");
        }
        String text;
        try {
            java.nio.charset.CharsetDecoder decoder = StandardCharsets.UTF_8.newDecoder()
                    .onMalformedInput(java.nio.charset.CodingErrorAction.REPORT)
                    .onUnmappableCharacter(java.nio.charset.CodingErrorAction.REPORT);
            text = decoder.decode(java.nio.ByteBuffer.wrap(body)).toString();
        } catch (java.nio.charset.CharacterCodingException e) {
            throw new IOException("shz.al 别名响应不是合法 UTF-8", e);
        }
        return validateResolvedHubUrl(text);
    }

    /** KHUB_PORTS/KPROXY_PORTS 白名单解析 (逗号分隔; 非法/越界条目忽略, 缺省空=端口反代禁用) */
    private static java.util.Set<Integer> parseHubPorts(String raw) {
        java.util.Set<Integer> out = new java.util.TreeSet<>();
        if (raw != null) {
            for (String p : raw.split(",")) {
                String t = p == null ? "" : p.trim();
                if (t.isEmpty()) continue;
                try {
                    int v = Integer.parseInt(t);
                    if (v >= 1 && v <= 65535) out.add(v);
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return out;
    }

    /** KISAMA_HUB_* 秒值解析 (浮点秒 → 毫秒; 非法回退缺省, 语义对齐 py float() 回退) */
    private static long parseHubSecondsMs(String raw, long defaultMs) {
        if (raw != null && !raw.trim().isEmpty()) {
            try {
                return (long) (Double.parseDouble(raw.trim()) * 1000.0);
            } catch (NumberFormatException ignored) {
            }
        }
        return defaultMs;
    }

    private static long parseHubMaxBody(String raw) {
        if (raw != null && !raw.trim().isEmpty()) {
            try {
                return Long.parseLong(raw.trim());
            } catch (NumberFormatException ignored) {
            }
        }
        return 64L * 1024 * 1024;
    }

    /** hub 注册名帧 id 归一 (Gson Object 数字恒为 Double) */
    private static int hubFrameId(Object v) {
        if (v instanceof Number) {
            return ((Number) v).intValue();
        }
        if (v != null) {
            try {
                return (int) Double.parseDouble(String.valueOf(v));
            } catch (NumberFormatException ignored) {
            }
        }
        return 0;
    }

    private static byte[] hubDecodeB64(String raw) {
        if (raw == null || raw.isEmpty()) return new byte[0];
        try {
            return Base64.getDecoder().decode(raw);
        } catch (Exception e) {
            return new byte[0];
        }
    }

    private static String hubTruncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) : s;
    }

    /** hub 注册被拒 (invalid_name / name_taken / full / invalid_version), 永久性错误 */
    static final class HubRegisterError extends RuntimeException {
        final String code;
        final String message;

        HubRegisterError(String code, String message) {
            super("[" + code + "] " + message);
            this.code = code;
            this.message = message;
        }
    }

    /** hub 注册名校验 (与 hub 端 ValidateKName 同源契约); 返回错误文本, 合法返回 null */
    private static String hubKnameError(String name) {
        String normalized = name == null ? "" : name.trim().toLowerCase(Locale.ROOT);
        if (normalized.isEmpty()) {
            return "KNAME 未设置";
        }
        if (!HUB_KNAME_RE.matcher(normalized).matches()) {
            return "KNAME '" + name + "' 非法: 限 2-63 字符小写字母/数字/连字符, 首位字母或数字";
        }
        if (HUB_RESERVED_KNAMES.contains(normalized)) {
            return "KNAME '" + name + "' 是保留名, 不可注册";
        }
        return null;
    }

    private static final java.util.regex.Pattern HUB_PUBLIC_URL_RE =
            java.util.regex.Pattern.compile("^https?://\\S+$");

    /** agent 上报公网基址校验 (与 hub 端 ValidatePublicURL 同源契约); 返回错误文本, 合法返回 null
     * 空值 = 未配置 (合法缺省, 注册时使用本轮实际 Hub 基址)。scheme 白名单 http/https (该值会成为
     * hub /agents 页 href, 拒绝 javascript: 等危险 scheme), 上限 512 字符, 尾部斜杠已剥离 */
    private static String hubPublicUrlError(String url) {
        String normalized = trimHubUrl(url);
        if (normalized.isEmpty()) {
            return null;
        }
        if (normalized.length() > 512) {
            return "public_url 过长 (" + normalized.length() + " > 512 字符)";
        }
        if (!HUB_PUBLIC_URL_RE.matcher(normalized).matches()) {
            return "public_url '" + normalized + "' 非法: 必须以 http:// 或 https:// 开头且无空白字符";
        }
        return null;
    }

    private static final java.util.regex.Pattern HUB_GROUP_RE =
            java.util.regex.Pattern.compile("^[a-z0-9][a-z0-9-]{0,62}$");

    /** 节点分组归一化 (0.6.10 起): trim+小写; 仅用于 Config 层入值清洗,
     * 契约校验见 hubGroupError (与 hub 端 ValidateGroup 同源) */
    private static String normalizeHubGroup(String group) {
        return group == null ? "" : group.trim().toLowerCase(Locale.ROOT);
    }

    /** 节点分组校验 (与 hub 端 ValidateGroup 同源契约, 0.6.10 起); 返回错误文本, 合法返回 null。
     * 空值 = 根组 (合法缺省)。入值须先 trim+小写归一化; 仅订阅视图组织, 不是访问控制
     * (docs/API.MD 12.2/12.4) */
    private static String hubGroupError(String group) {
        String normalized = normalizeHubGroup(group);
        if (normalized.isEmpty()) {
            return null;
        }
        if (!HUB_GROUP_RE.matcher(normalized).matches()) {
            return "group '" + normalized + "' 非法: 限 1-63 字符小写字母/数字/连字符, 首位字母或数字";
        }
        return null;
    }

    /** KHUB 基址 → 隧道 WS 地址 (https→wss, http→ws, 裸 host 按 ws) */
    private static String deriveHubWsUrl(String hubUrl) {
        String url = normalizeHubUrl(hubUrl);
        if (url.startsWith("https://")) return "wss://" + url.substring("https://".length()) + "/tunnel";
        if (url.startsWith("http://")) return "ws://" + url.substring("http://".length()) + "/tunnel";
        return "ws://" + url + "/tunnel";
    }

    /** 回环请求头纵深过滤 (hub 已滤一遍): 剥 hop-by-hop 与内部命名空间, 防伪造穿透 */
    private static Map<String, String> filterLoopbackHeaders(Object headers) {
        Map<String, String> out = new LinkedHashMap<>();
        if (!(headers instanceof Map)) {
            return out;
        }
        for (Map.Entry<?, ?> e : ((Map<?, ?>) headers).entrySet()) {
            if (e.getKey() == null) continue;
            String lk = String.valueOf(e.getKey()).toLowerCase(Locale.ROOT);
            if (HUB_HOP_HEADERS.contains(lk) || HUB_JDK_RESTRICTED_HEADERS.contains(lk)
                    || lk.startsWith("x-kisama-hub-") || lk.startsWith("x-forwarded-")) {
                continue;
            }
            out.put(lk, e.getValue() == null ? "" : String.valueOf(e.getValue()));
        }
        return out;
    }

    // ============================================================================
    // 📡 本地端口反代路由 (0.6.7, docs/API.MD 11.2): 回环转发核心 (一份实现两处消费,
    // 与 py/js 端同源契约)。hub req 帧路径 (HubTunnelManager.handleReq, whitelist=注册
    // ports=HUB 组聚合) 与本地路由路径 (/api/proxy/{port}/*, whitelist=本地组聚合,
    // forwardedFor=真实客户端 IP) 共用同一份实现。
    // ============================================================================
    /** agent 认证头不透传上游服务 (防密钥材料泄漏); hub 路径无此风险 (帧内无认证头) */
    private static final java.util.Set<String> PROXY_STRIPPED_AUTH_HEADERS = new java.util.HashSet<>(java.util.Arrays.asList(
            "x-nonce", "x-timestamp", "x-auth-token", "x-aes-encrypted", "x-encrypted", "x-agent-version"));
    /** 本地端口反代共享回环客户端: JDK HttpClient 字节保真 (不透明解压), 线程安全单例 */
    private static final java.net.http.HttpClient PROXY_HTTP_CLIENT = java.net.http.HttpClient.newBuilder()
            .version(java.net.http.HttpClient.Version.HTTP_1_1)
            .connectTimeout(java.time.Duration.ofSeconds(10))
            .build();

    /** 回环转发失败 (code: port_not_allowed / body_too_large / loopback_unreachable, 与 hub 错误映射对齐) */
    static class LoopbackRelayException extends RuntimeException {
        final String code;

        LoopbackRelayException(String code, String message) {
            super(message);
            this.code = code;
        }
    }

    /** 回环转发结果 (缓冲全量) */
    static final class LoopbackRelayResult {
        final int status;
        final Map<String, String> headers;
        final byte[] body;

        LoopbackRelayResult(int status, Map<String, String> headers, byte[] body) {
            this.status = status;
            this.headers = headers;
            this.body = body;
        }
    }

    /** 代理响应头过滤: 剥 content-length (按实长重算) 与 access-control-* (CORS 由本端统一裁定, 与 hub 同口径) */
    private static Map<String, String> filterProxyResponseHeaders(Map<String, String> headers) {
        Map<String, String> out = new LinkedHashMap<>();
        if (headers == null) {
            return out;
        }
        for (Map.Entry<String, String> e : headers.entrySet()) {
            String lk = String.valueOf(e.getKey()).toLowerCase(Locale.ROOT);
            if (HUB_HOP_HEADERS.contains(lk) || "content-length".equals(lk) || lk.startsWith("access-control-")) {
                continue;
            }
            out.put(e.getKey(), e.getValue());
        }
        return out;
    }

    /** 回环转发前置检查与构造 (0.6.7 一份实现多层共用): 白名单/请求体超限检查 + HttpRequest 构造。
     * 白名单拒绝不发起连接 (无扫描侧信道); 请求体超限回 body_too_large (响应头未发出, 可回 JSON) */
    private static java.net.http.HttpRequest loopbackRelayPrepare(int port, java.util.Set<Integer> whitelist,
                                                                  String method, String path, String query,
                                                                  Object headers, byte[] body,
                                                                  long maxBody, long relayTimeoutMs,
                                                                  String forwardedFor) {
        if (whitelist != null && !whitelist.contains(port)) {
            throw new LoopbackRelayException("port_not_allowed", "端口 " + port + " 未在反代白名单");
        }
        byte[] safeBody = body == null ? new byte[0] : body;
        if (safeBody.length > maxBody) {
            throw new LoopbackRelayException("body_too_large", "请求体超过 KISAMA_HUB_MAX_BODY (" + maxBody + " 字节)");
        }
        String url = "http://127.0.0.1:" + port + path;
        if (query != null && !query.isEmpty()) url += "?" + query;
        Map<String, String> reqHeaders = filterLoopbackHeaders(headers);
        if (forwardedFor != null && !forwardedFor.isEmpty()) {
            reqHeaders.put("x-forwarded-for", forwardedFor);
        }
        java.net.http.HttpRequest.Builder rb = java.net.http.HttpRequest.newBuilder(java.net.URI.create(url))
                .timeout(java.time.Duration.ofMillis(relayTimeoutMs));
        for (Map.Entry<String, String> h : reqHeaders.entrySet()) {
            rb.header(h.getKey(), h.getValue());
        }
        switch (method) {
            case "GET":
                // GET 缺省无 body; 携带 body 时走 method() 通路 (rb.GET() 无法挂 body)
                if (safeBody.length == 0) {
                    rb.GET();
                } else {
                    rb.method("GET", java.net.http.HttpRequest.BodyPublishers.ofByteArray(safeBody));
                }
                break;
            case "HEAD":
                rb.method("HEAD", java.net.http.HttpRequest.BodyPublishers.noBody());
                break;
            default:
                // DELETE/POST/PUT/PATCH 等统一走 method(): 签名绑定 body 摘要,
                // Builder.DELETE() 会丢弃 body 导致回环验签失败 (E2E 实测)
                rb.method(method, java.net.http.HttpRequest.BodyPublishers.ofByteArray(safeBody));
                break;
        }
        return rb.build();
    }

    /**
     * 回环流式转发原语 (本地 /api/proxy 路由用, 0.6.7): ofInputStream 响应体不受 KISAMA_HUB_MAX_BODY
     * 限制 (SSE/大文件)。JDK 的 HttpRequest.timeout 仅约束到响应头阶段, 流读取无空闲超时 (SSE
     * 友好, 与 py 的 sock_read 语义差异如实记录); 连接失败 throw LoopbackRelayException (响应头
     * 未发出, 调用方可回 JSON 错误体)。调用方负责消费与关闭 InputStream。
     */
    private static java.net.http.HttpResponse<java.io.InputStream> loopbackRelayStream(
            int port, java.util.Set<Integer> whitelist, String method, String path, String query,
            Object headers, byte[] body, long maxBody, long relayTimeoutMs,
            java.net.http.HttpClient httpClient, String forwardedFor) {
        java.net.http.HttpRequest request = loopbackRelayPrepare(port, whitelist, method, path, query,
                headers, body, maxBody, relayTimeoutMs, forwardedFor);
        try {
            java.net.http.HttpClient client = httpClient != null ? httpClient : PROXY_HTTP_CLIENT;
            return client.send(request, java.net.http.HttpResponse.BodyHandlers.ofInputStream());
        } catch (java.net.http.HttpTimeoutException e) {
            throw new LoopbackRelayException("loopback_unreachable", "loopback request timeout");
        } catch (Exception e) {
            String msg = e.getMessage() != null ? e.getMessage() : e.toString();
            throw new LoopbackRelayException("loopback_unreachable", hubTruncate(msg, 300));
        }
    }

    /**
     * 回环缓冲转发 (hub req 帧路径用, docs/API.MD 十二/11.2): 全量 read + 响应体超限检查,
     * 与本地路由共用前置检查层 (loopbackRelayPrepare) — 白名单语义一份实现。
     * whitelist=null: api 模式 (回环 agent 自身端口, 不做白名单校验); 传集合则 port 必须在列,
     * 拒绝时不发起连接 (无端口扫描侧信道, 与 hub 同语义)。headers 接受 hub 帧 Map 或本地路由 Map。
     */
    private static LoopbackRelayResult loopbackRelay(int port, java.util.Set<Integer> whitelist,
                                                     String method, String path, String query,
                                                     Object headers, byte[] body,
                                                     long maxBody, long relayTimeoutMs,
                                                     java.net.http.HttpClient httpClient,
                                                     String forwardedFor) {
        java.net.http.HttpRequest request = loopbackRelayPrepare(port, whitelist, method, path, query,
                headers, body, maxBody, relayTimeoutMs, forwardedFor);
        try {
            java.net.http.HttpClient client = httpClient != null ? httpClient : PROXY_HTTP_CLIENT;
            java.net.http.HttpResponse<byte[]> resp =
                    client.send(request, java.net.http.HttpResponse.BodyHandlers.ofByteArray());
            byte[] respBody = resp.body() == null ? new byte[0] : resp.body();
            if (respBody.length > maxBody) {
                throw new LoopbackRelayException("body_too_large", "响应体超过 KISAMA_HUB_MAX_BODY (" + maxBody + " 字节)");
            }
            Map<String, String> hh = new LinkedHashMap<>();
            for (Map.Entry<String, java.util.List<String>> e : resp.headers().map().entrySet()) {
                if (e.getValue() != null && !e.getValue().isEmpty()) {
                    hh.put(e.getKey(), e.getValue().get(0));
                }
            }
            return new LoopbackRelayResult(resp.statusCode(), hh, respBody);
        } catch (LoopbackRelayException e) {
            throw e;
        } catch (Exception e) {
            String msg = e.getMessage() != null ? e.getMessage() : e.toString();
            throw new LoopbackRelayException("loopback_unreachable", hubTruncate(msg, 300));
        }
    }

    /** KMODE=3 出站隧道管理器 (结构镜像 ArgoTunnelManager / 0.6.4 状态惯例) */
    private final class HubTunnelManager {
        final String hubUrl;
        final String kname;
        final int port;
        final java.util.Set<Integer> ports;   // 注册 ports 快照 (注册帧上报/页面展示)
        final String source;                  // startup | dynamic
        final String publicUrl;               // KHUB_PUBLIC_URL 修正值 (null=未配置, 上报本轮真实 Hub 基址)
        final String group;                   // 节点分组 (0.6.10 起, 空=根组; 仅订阅视图组织)
        volatile String resolvedHubUrl;       // 直连=hubUrl; 别名首次成功前 null, 之后保留最后成功值
        volatile String relayUrl;             // 上报基址 + /KNAME, 随本轮解析成功更新
        // 🛡️ 状态透明: 三态 + 失败原因, 供 GET /api/hub 暴露给 Panel
        volatile String status = "reconnecting";   // alive | reconnecting | failed
        volatile String lastError = null;
        volatile String lastErrorAt = null;
        volatile int consecutiveFailures = 0;
        volatile String lastConnectedAt = null;
        final java.util.concurrent.atomic.AtomicLong relayCount = new java.util.concurrent.atomic.AtomicLong();
        // 最近一次永久性注册错误 (HubRegisterError; 网络类置 null, 供 waitConnected 判别)
        volatile HubRegisterError registerError = null;
        // 行为参数 (env 可调, docs 十九; 下限钳制对齐 py)
        final long pingIntervalMs;
        final long retryBaseMs;
        final long retryMaxMs;
        final long relayTimeoutMs;
        final long maxBody;
        // 运行态
        final java.util.concurrent.atomic.AtomicBoolean stopped = new java.util.concurrent.atomic.AtomicBoolean(false);
        volatile java.net.http.WebSocket hubWs = null;
        final Map<Integer, HubWSStream> streams = new ConcurrentHashMap<>();
        final java.net.http.HttpClient http = java.net.http.HttpClient.newBuilder()
                .version(java.net.http.HttpClient.Version.HTTP_1_1)
                .connectTimeout(java.time.Duration.ofSeconds(10))
                .build();
        final ExecutorService reqExecutor;    // req/ws_open 分发 (阻塞回环请求不卡隧道读循环)
        final ExecutorService sendExecutor;   // hub ws 出站串行执行器 (JDK 单连接只允许一个未完成 send)
        final ScheduledExecutorService pingExecutor;
        Thread thread = null;

        HubTunnelManager(String hubUrl, String kname, int port, List<Integer> ports, String source, String group) {
            this.hubUrl = normalizeHubUrl(hubUrl);
            this.kname = kname == null ? "" : kname.trim().toLowerCase(Locale.ROOT);
            this.port = port;
            java.util.Set<Integer> ps = new java.util.TreeSet<>();
            if (ports != null) {
                for (Integer p : ports) {
                    if (p != null && p >= 1 && p <= 65535) ps.add(p);
                }
            }
            this.ports = ps;
            this.source = source;
            // KHUB_PUBLIC_URL 公网基址覆盖值 (可选): 注册时上报 public_url, hub 拼订阅/页面/ack url 优先用
            // 未配置时自动上报本轮实际 Hub 基址（直连为配置基址，别名为本轮解析出的真实基址）
            String configuredPublicUrl = trimHubUrl(KHUB_PUBLIC_URL);
            String pubErr = hubPublicUrlError(configuredPublicUrl);
            if (pubErr != null) {
                logWarn("[KMODE3] ⚠️ KHUB_PUBLIC_URL " + pubErr + ", 回退本轮实际 Hub 基址上报");
                this.publicUrl = null;
            } else {
                this.publicUrl = configuredPublicUrl.isEmpty() ? null : configuredPublicUrl;
            }
            // KHUB_GROUP 节点分组 (可选, 0.6.10 起): 注册时上报 group 字段, hub /sub 按组过滤;
            // 空缺省 = 根组; 非法值告警回退根组不阻断注册 (与 KHUB_PUBLIC_URL 非法回退同风格)
            String grpErr = hubGroupError(group);
            if (grpErr != null) {
                logWarn("[KMODE3] ⚠️ " + grpErr + " (源值 '" + group + "'), 回退根组上报");
                this.group = "";
            } else {
                this.group = group == null ? "" : group.trim().toLowerCase(Locale.ROOT);
            }
            // 中继地址: 上报基址 = 显式 publicUrl || 本轮解析基址 || 原 KHUB (与注册帧一致)
            this.resolvedHubUrl = isShzalHubAlias(this.hubUrl) ? null : this.hubUrl;
            this.relayUrl = (this.publicUrl != null ? this.publicUrl
                    : this.resolvedHubUrl != null ? this.resolvedHubUrl : this.hubUrl) + "/" + this.kname;
            this.pingIntervalMs = Math.max(5000L, KISAMA_HUB_PING_INTERVAL_MS);
            this.retryBaseMs = Math.max(500L, KISAMA_HUB_RETRY_BASE_MS);
            this.retryMaxMs = Math.max(this.retryBaseMs, KISAMA_HUB_RETRY_MAX_MS);
            this.relayTimeoutMs = Math.max(5000L, KISAMA_HUB_RELAY_TIMEOUT_MS);
            this.maxBody = Math.max(1L, KISAMA_HUB_MAX_BODY);
            this.reqExecutor = Executors.newCachedThreadPool(r -> {
                Thread t = new Thread(r, "hub-req-" + this.kname);
                t.setDaemon(true);
                return t;
            });
            this.sendExecutor = Executors.newSingleThreadExecutor(r -> {
                Thread t = new Thread(r, "hub-send-" + this.kname);
                t.setDaemon(true);
                return t;
            });
            this.pingExecutor = Executors.newSingleThreadScheduledExecutor(r -> {
                Thread t = new Thread(r, "hub-ping-" + this.kname);
                t.setDaemon(true);
                return t;
            });
        }

        // ---- 状态快照 (GET /api/hub) ----
        Map<String, Object> snapshot() {
            String resolvedHub = this.resolvedHubUrl;
            String effectivePublicUrl = this.publicUrl != null ? this.publicUrl
                    : resolvedHub != null ? resolvedHub : this.hubUrl;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("tunnel_status", status);
            m.put("source", source);
            m.put("hub", hubUrl);
            m.put("resolved_hub", resolvedHub);
            m.put("kname", kname);
            m.put("url", effectivePublicUrl + "/" + kname);
            m.put("public_url", effectivePublicUrl);   // 显式 publicUrl || 最后成功解析值 || 原 KHUB
            m.put("group", group);                     // 节点分组 (空=根组, 0.6.10 起 additive)
            m.put("ports", new ArrayList<>(ports));
            m.put("consecutive_failures", consecutiveFailures);
            m.put("last_error", lastError);
            m.put("last_error_at", lastErrorAt);
            m.put("last_connected_at", lastConnectedAt);
            m.put("relay_count", relayCount.get());
            return m;
        }

        /** 同步等待注册结果 (POST /api/hub 用): null=成功; HubRegisterError=永久性;
         * 其余 Exception=网络类 (unreachable, 注册项保留继续退避) */
        Exception waitConnected(long timeoutMs) {
            long deadline = System.currentTimeMillis() + Math.max(1000L, timeoutMs);
            while (System.currentTimeMillis() < deadline) {
                if (stopped.get()) return new IOException("tunnel stopped");
                HubRegisterError re = this.registerError;
                if (re != null) return re;
                if ("alive".equals(status)) return null;
                try {
                    Thread.sleep(200);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    return new IOException("interrupted");
                }
            }
            return new TimeoutException("register not confirmed in " + (Math.max(1000L, timeoutMs) / 1000) + "s");
        }

        void recordFailure(String message) {
            this.consecutiveFailures = this.consecutiveFailures + 1;
            this.status = "reconnecting";
            this.lastError = hubTruncate(message, 300);
            this.lastErrorAt = java.time.Instant.now().toString();
        }

        // 指数退避: base * 2^(failures-1), 上限 retry_max (对齐 argo 0.6.4 惯例)
        long backoffMs() {
            int f = Math.max(0, consecutiveFailures - 1);
            if (f > 30) f = 30;
            return Math.min(retryBaseMs * (1L << f), retryMaxMs);
        }

        // ---- 生命周期 ----
        void start() {
            if (this.thread != null && this.thread.isAlive()) return;
            this.stopped.set(false);
            Thread t = new Thread(this::run, "hub-tunnel-" + this.kname);
            t.setDaemon(true);
            this.thread = t;
            t.start();
        }

        void stop() {
            this.stopped.set(true);
            java.net.http.WebSocket w = this.hubWs;
            if (w != null) {
                try { w.abort(); } catch (Exception ignored) {}
            }
            this.reqExecutor.shutdownNow();
            this.sendExecutor.shutdownNow();
            this.pingExecutor.shutdownNow();
            Thread t = this.thread;
            if (t != null) {
                try { t.join(3000); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
            }
        }

        private void run() {
            while (!stopped.get()) {
                try {
                    connectOnce();   // 断开/失败一律抛出, 正常不返回
                } catch (HubRegisterError hre) {
                    // 🛡️ 永久性注册错误 (name_taken/full/invalid_*) 记录到 registerError,
                    // 供 waitConnected 判别; 网络类错误置 null (保留注册项继续退避)
                    this.registerError = hre;
                    recordFailure(hre.code + ": " + hre.message);
                } catch (Exception e) {
                    this.registerError = null;
                    recordFailure(e.getMessage() != null ? e.getMessage() : e.toString());
                }
                if (stopped.get()) break;
                long wait = backoffMs();
                logWarn("[KMODE3] ⚠️ 隧道断开 (" + this.lastError + "), " + (wait / 1000.0) + "s 后第 " + this.consecutiveFailures + " 次重连");
                interruptibleSleep(wait);
            }
        }

        // 分片睡眠, stop() 置位后最多 0.25s 内退出 (避免长退避拖住进程收尾)
        private void interruptibleSleep(long ms) {
            long deadline = System.currentTimeMillis() + ms;
            while (!stopped.get() && System.currentTimeMillis() < deadline) {
                try {
                    Thread.sleep(Math.min(250, Math.max(1, deadline - System.currentTimeMillis())));
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }

        /** 单条连接的全局状态 (ack 应答 / 连接关闭传播, listener 回调与 connectOnce 共享) */
        private static final class ConnectState {
            final CountDownLatch ackLatch = new CountDownLatch(1);
            volatile HubRegisterError ackFail = null;
            final CompletableFuture<Void> done = new CompletableFuture<>();
        }

        private void connectOnce() throws Exception {
            String aliasError = shzalHubAliasError(this.hubUrl);
            if (aliasError != null) {
                throw new IOException(aliasError);
            }
            String effectiveHubUrl = this.hubUrl;
            if (isShzalHubAlias(this.hubUrl)) {
                effectiveHubUrl = resolveShzalHubUrl(this.hubUrl);
            }
            // 仅在本次解析完全成功后才更新; 失败时保留旧值供状态展示, 但绝不用于本轮拨号
            this.resolvedHubUrl = effectiveHubUrl;
            this.relayUrl = (this.publicUrl != null ? this.publicUrl : effectiveHubUrl) + "/" + this.kname;
            final ConnectState st = new ConnectState();
            final StringBuilder textBuf = new StringBuilder();   // 分片聚合 (ws_data 大帧可能跨多个 onText 回调)
            java.net.http.WebSocket.Listener listener = new java.net.http.WebSocket.Listener() {
                @Override
                public void onOpen(java.net.http.WebSocket w) { w.request(1); }

                @Override
                public CompletableFuture<?> onText(java.net.http.WebSocket w, CharSequence data, boolean last) {
                    w.request(1);
                    String piece;
                    synchronized (textBuf) {
                        textBuf.append(data);
                        if (!last) return null;
                        piece = textBuf.toString();
                        textBuf.setLength(0);
                    }
                    try {
                        Object parsed = gson.fromJson(piece, new TypeToken<Map<String, Object>>() {}.getType());
                        if (parsed instanceof Map) {
                            handleTunnelFrame((Map<String, Object>) parsed, st);
                        }
                    } catch (Exception e) {
                        logDebug("[KMODE3] hub 帧处理失败: " + e.getMessage());
                    }
                    return null;
                }

                @Override
                public CompletableFuture<?> onBinary(java.net.http.WebSocket w, java.nio.ByteBuffer msg, boolean last) {
                    w.request(1);
                    return null;   // 隧道全为 JSON 文本帧, 二进制忽略
                }

                @Override
                public CompletableFuture<?> onPing(java.net.http.WebSocket w, java.nio.ByteBuffer msg) {
                    w.request(1);
                    return null;
                }

                @Override
                public CompletableFuture<?> onPong(java.net.http.WebSocket w, java.nio.ByteBuffer msg) {
                    w.request(1);
                    return null;
                }

                @Override
                public CompletionStage<?> onClose(java.net.http.WebSocket w, int statusCode, String reason) {
                    st.done.complete(null);
                    return null;
                }

                @Override
                public void onError(java.net.http.WebSocket w, Throwable error) {
                    st.done.completeExceptionally(error);
                }
            };
            java.net.http.WebSocket w = this.http.newWebSocketBuilder()
                    .connectTimeout(java.time.Duration.ofSeconds(10))
                    .buildAsync(java.net.URI.create(deriveHubWsUrl(effectiveHubUrl)), listener)
                    .get(15, TimeUnit.SECONDS);
            this.hubWs = w;
            try {
                Map<String, Object> reg = new LinkedHashMap<>();
                reg.put("t", "register");
                reg.put("v", 1);
                reg.put("kname", this.kname);
                reg.put("version", AGENT_VERSION);
                reg.put("ports", new ArrayList<>(this.ports));
                reg.put("public_url", this.publicUrl != null ? this.publicUrl : effectiveHubUrl);
                if (!this.group.isEmpty()) {
                    reg.put("group", this.group);  // 节点分组 (0.6.10 起, 仅非空携带; 旧 hub 忽略未知字段)
                }
                sendHubFrame(reg);
                if (!st.ackLatch.await(15, TimeUnit.SECONDS)) {
                    throw new IOException("hub 注册应答超时");
                }
                if (st.ackFail != null) {
                    throw st.ackFail;
                }
                // 注册成功 → 状态复位 (对齐 argo _run_loop 的 failures 归零)
                this.status = "alive";
                this.consecutiveFailures = 0;
                this.lastError = null;
                this.lastConnectedAt = java.time.Instant.now().toString();
                log("[KMODE3] ✅ 已连接 hub " + effectiveHubUrl + " (注册名 " + this.kname + ", 中继地址 " + this.relayUrl + ")");
                final java.net.http.WebSocket connWs = w;
                java.util.concurrent.ScheduledFuture<?> pingTask = this.pingExecutor.scheduleAtFixedRate(() -> {
                    if (!stopped.get() && hubWs == connWs) {
                        Map<String, Object> ping = new LinkedHashMap<>();
                        ping.put("t", "ping");
                        sendHubFrame(ping);
                    }
                }, pingIntervalMs, pingIntervalMs, TimeUnit.MILLISECONDS);
                try {
                    st.done.get();   // 阻塞直到连接关闭/错误 (onError 以 ExecutionException 传播, onClose 正常返回)
                } finally {
                    pingTask.cancel(false);
                    for (HubWSStream s : this.streams.values()) {
                        s.teardown();
                    }
                    this.streams.clear();
                }
                throw new IOException("hub 连接关闭");
            } finally {
                if (this.hubWs == w) this.hubWs = null;
                try { w.abort(); } catch (Exception ignored) {}
            }
        }

        private void handleTunnelFrame(Map<String, Object> f, ConnectState st) {
            String t = f.get("t") == null ? "" : String.valueOf(f.get("t"));
            if ("pong".equals(t)) {
                return;
            }
            if ("ack".equals(t)) {
                boolean ok = Boolean.TRUE.equals(f.get("ok"));
                if (!ok) {
                    st.ackFail = new HubRegisterError(
                            f.get("code") == null ? "unknown" : String.valueOf(f.get("code")),
                            f.get("message") == null ? "" : String.valueOf(f.get("message")));
                }
                st.ackLatch.countDown();
                return;
            }
            if ("req".equals(t)) {
                dispatchReq(f);
                return;
            }
            if ("ws_open".equals(t)) {
                openStream(f);
                return;
            }
            if ("ws_data".equals(t)) {
                HubWSStream s = this.streams.get(hubFrameId(f.get("id")));
                if (s != null) s.fromHub(f);
                return;
            }
            if ("ws_close".equals(t)) {
                HubWSStream s = this.streams.remove(hubFrameId(f.get("id")));
                if (s != null) s.closeFromHub();
            }
        }

        /** hub ws 出站串行发送 (JDK 单连接只允许一个未完成 send; 失败静默, 读循环将因连接断开退出) */
        void sendHubFrame(Map<String, Object> frame) {
            final java.net.http.WebSocket w = this.hubWs;
            if (w == null || stopped.get()) return;
            final String payload = gson.toJson(frame);
            try {
                this.sendExecutor.execute(() -> {
                    try {
                        w.sendText(payload, true).get(15, TimeUnit.SECONDS);
                    } catch (Exception ignored) {
                    }
                });
            } catch (RejectedExecutionException ignored) {
            }
        }

        void sendHubErr(int rid, String code, String message) {
            Map<String, Object> err = new LinkedHashMap<>();
            err.put("t", "err");
            err.put("id", rid);
            err.put("code", code);
            err.put("message", message == null ? "" : message);
            sendHubFrame(err);
        }

        // ---- HTTP 中继 req 分发 ----
        private void dispatchReq(Map<String, Object> f) {
            final int rid = hubFrameId(f.get("id"));
            final String mode = f.get("mode") == null ? "api" : String.valueOf(f.get("mode"));
            final String method = (f.get("method") == null ? "GET" : String.valueOf(f.get("method"))).toUpperCase(Locale.ROOT);
            final String path = f.get("path") == null ? "/" : String.valueOf(f.get("path"));
            final String query = f.get("query") == null ? "" : String.valueOf(f.get("query"));
            final byte[] body = hubDecodeB64(f.get("body_b64") == null ? null : String.valueOf(f.get("body_b64")));
            this.relayCount.incrementAndGet();
            try {
                this.reqExecutor.execute(() -> handleReq(rid, mode, method, path, query, body, f));
            } catch (RejectedExecutionException ignored) {
            }
        }

        private void handleReq(int rid, String mode, String method, String path, String query, byte[] body, Map<String, Object> f) {
            try {
                int port;
                java.util.Set<Integer> whitelist;
                if ("port".equals(mode)) {
                    port = hubFrameId(f.get("port"));
                    whitelist = proxyEffectivePorts("hub"); // HUB 组聚合 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六)
                } else {
                    port = this.port;
                    whitelist = null; // api 模式回环 agent 自身, 不做白名单校验
                }
                // 0.6.7 起委托共享回环转发核心 (本地 /api/proxy 路由共用同一份实现)
                LoopbackRelayResult r = loopbackRelay(port, whitelist, method, path, query,
                        f.get("headers"), body, this.maxBody, this.relayTimeoutMs, this.http, null);
                Map<String, Object> res = new LinkedHashMap<>();
                res.put("t", "res");
                res.put("id", rid);
                res.put("status", r.status);
                res.put("headers", r.headers);
                res.put("body_b64", Base64.getEncoder().encodeToString(r.body));
                sendHubFrame(res);
            } catch (LoopbackRelayException e) {
                try {
                    sendHubErr(rid, e.code, e.getMessage() == null ? "" : e.getMessage());
                } catch (Exception ignored) {
                }
            } catch (Exception e) {
                String msg = e.getMessage() != null ? e.getMessage() : e.toString();
                try {
                    sendHubErr(rid, "loopback_unreachable", hubTruncate(msg, 300));
                } catch (Exception ignored) {
                }
            }
        }

        private void openStream(Map<String, Object> f) {
            final int sid = hubFrameId(f.get("id"));
            HubWSStream s = new HubWSStream(sid, f);
            this.streams.put(sid, s);
            try {
                this.reqExecutor.execute(s::run);
            } catch (RejectedExecutionException e) {
                this.streams.remove(sid, s);
            }
        }

        /** 单条 WS 流: 回环拨号本地服务, hub↔local 帧级双向转发 (binary/text 保真)
         *
         * 两种模式 (ws_open 帧的 port 字段区分, 0.6.6 续批):
         * - api 模式 (无 port / port=0): 回环 agent 自身 /api/ws/* (终端, Noise/令牌透传)
         * - 端口反代模式 (port>0): 回环 127.0.0.1:{port} — HUB 组白名单校验 (拒绝时
         *   ws_ack ok:false, hub 以 close 3001 关客户端; 与 HTTP 端口反代同语义, 不发起回环连接)
         *
         * CONNECTING 缓冲: hub 会在本地 WS 握手完成前转发客户端帧, 拨号完成前先入队,
         * 泵线程打开后按序发出 (与 py asyncio.Queue / js _pendingFromHub 同源修复)。
         */
        private final class HubWSStream {
            final int sid;
            final String path;
            final String query;
            final int port;                          // >0 = 端口反代模式 (目标端口)
            volatile java.net.http.WebSocket localWs = null;
            volatile boolean stoppedByHub = false;   // hub 侧关闭/隧道收尾 → 不回发 ws_close
            volatile int localCloseCode = 1000;      // 本地侧关闭码 (LocalListener 采集)
            volatile boolean localDone = false;
            final LinkedBlockingQueue<Map<String, Object>> fromHubQueue = new LinkedBlockingQueue<>();

            HubWSStream(int sid, Map<String, Object> f) {
                this.sid = sid;
                this.path = f.get("path") == null ? "/api/ws/terminal" : String.valueOf(f.get("path"));
                this.query = f.get("query") == null ? "" : String.valueOf(f.get("query"));
                this.port = hubFrameId(f.get("port"));
            }

            void fromHub(Map<String, Object> f) {
                this.fromHubQueue.offer(f);
            }

            void closeFromHub() {
                // hub 侧关闭 → 断本地; 不回发 ws_close (hub 已删流, 回发亦被忽略)
                this.stoppedByHub = true;
                this.fromHubQueue.offer(HUB_STREAM_POISON);
            }

            void teardown() {
                // 隧道收尾: 断本地连接, 泵退出 (不回发 ws_close)
                this.stoppedByHub = true;
                this.fromHubQueue.offer(HUB_STREAM_POISON);
                java.net.http.WebSocket lw = this.localWs;
                if (lw != null) {
                    try { lw.abort(); } catch (Exception ignored) {}
                }
            }

            /** reqExecutor 线程体: 拨号 → ws_ack → hub→local 泵 → 收尾联动 */
            void run() {
                String url;
                if (this.port > 0) {
                    // 端口反代模式: HUB 组聚合白名单校验 (env KHUB_PORTS ∪ hub 运行时, 0.6.7 续批六;
                    // 拒绝时不发起连接, 无扫描侧信道)
                    if (!proxyEffectivePorts("hub").contains(this.port)) {
                        Map<String, Object> nack = new LinkedHashMap<>();
                        nack.put("t", "ws_ack");
                        nack.put("id", this.sid);
                        nack.put("ok", false);
                        nack.put("message", "端口 " + this.port + " 未在 HUB 反代白名单");
                        HubTunnelManager.this.sendHubFrame(nack);
                        return;
                    }
                    url = "ws://127.0.0.1:" + this.port + this.path;
                } else {
                    url = "ws://127.0.0.1:" + HubTunnelManager.this.port + this.path;
                }
                if (!this.query.isEmpty()) url += "?" + this.query;
                java.net.http.WebSocket lw;
                try {
                    lw = HubTunnelManager.this.http.newWebSocketBuilder()
                            .connectTimeout(java.time.Duration.ofSeconds(10))
                            .buildAsync(java.net.URI.create(url), new LocalListener())
                            .get(15, TimeUnit.SECONDS);
                } catch (Exception e) {
                    // 拨号失败 → ack 失败, hub 以 3001 关闭客户端
                    String msg = e.getMessage() != null ? e.getMessage() : e.toString();
                    Map<String, Object> nack = new LinkedHashMap<>();
                    nack.put("t", "ws_ack");
                    nack.put("id", this.sid);
                    nack.put("ok", false);
                    nack.put("message", hubTruncate(msg, 200));
                    HubTunnelManager.this.sendHubFrame(nack);
                    return;
                }
                this.localWs = lw;
                Map<String, Object> ack = new LinkedHashMap<>();
                ack.put("t", "ws_ack");
                ack.put("id", this.sid);
                ack.put("ok", true);
                HubTunnelManager.this.sendHubFrame(ack);
                // 泵: hub→local (CONNECTING 期间 hub 帧在队列缓冲, 打开后按序发出)
                try {
                    while (true) {
                        Map<String, Object> frame = this.fromHubQueue.poll(500, TimeUnit.MILLISECONDS);
                        if (frame == HUB_STREAM_POISON) return;
                        if (frame == null) {
                            if (this.localDone) return;
                            continue;
                        }
                        byte[] data = hubDecodeB64(frame.get("data_b64") == null ? null : String.valueOf(frame.get("data_b64")));
                        try {
                            if ("bin".equals(frame.get("bt"))) {
                                lw.sendBinary(java.nio.ByteBuffer.wrap(data), true).get(15, TimeUnit.SECONDS);
                            } else {
                                lw.sendText(new String(data, StandardCharsets.UTF_8), true).get(15, TimeUnit.SECONDS);
                            }
                        } catch (Exception se) {
                            return;   // 本地发送失败 → 结束 → ws_close 联动
                        }
                    }
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                } finally {
                    teardownLocal();
                    if (!this.stoppedByHub) {
                        Map<String, Object> close = new LinkedHashMap<>();
                        close.put("t", "ws_close");
                        close.put("id", this.sid);
                        close.put("ws_code", this.localCloseCode);
                        close.put("reason", "closed");
                        HubTunnelManager.this.sendHubFrame(close);
                    }
                    HubTunnelManager.this.streams.remove(this.sid, this);
                }
            }

            private void teardownLocal() {
                // 泵退出收尾: 本地未关闭时主动关闭 (py: local_ws.close(code=1001))
                java.net.http.WebSocket lw = this.localWs;
                if (lw == null) return;
                try {
                    lw.sendClose(1001, "").get(3, TimeUnit.SECONDS);
                } catch (Exception ignored) {
                }
                try { lw.abort(); } catch (Exception ignored) {}
            }

            /** 本地 WS 侦听器: local→hub 单向转发 (text/binary 保真), 关闭/错误 → 泵退出 */
            private final class LocalListener implements java.net.http.WebSocket.Listener {
                final StringBuilder textBuf = new StringBuilder();
                final java.io.ByteArrayOutputStream binBuf = new java.io.ByteArrayOutputStream();

                @Override
                public void onOpen(java.net.http.WebSocket w) { w.request(1); }

                @Override
                public CompletableFuture<?> onText(java.net.http.WebSocket w, CharSequence data, boolean last) {
                    w.request(1);
                    String piece;
                    synchronized (textBuf) {
                        textBuf.append(data);
                        if (!last) return null;
                        piece = textBuf.toString();
                        textBuf.setLength(0);
                    }
                    Map<String, Object> frame = new LinkedHashMap<>();
                    frame.put("t", "ws_data");
                    frame.put("id", HubWSStream.this.sid);
                    frame.put("bt", "txt");
                    frame.put("data_b64", Base64.getEncoder().encodeToString(piece.getBytes(StandardCharsets.UTF_8)));
                    HubTunnelManager.this.sendHubFrame(frame);
                    return null;
                }

                @Override
                public CompletableFuture<?> onBinary(java.net.http.WebSocket w, java.nio.ByteBuffer msg, boolean last) {
                    w.request(1);
                    synchronized (binBuf) {
                        java.nio.ByteBuffer c = msg.duplicate();
                        byte[] chunk = new byte[c.remaining()];
                        c.get(chunk);
                        binBuf.write(chunk, 0, chunk.length);
                        if (!last) return null;
                        byte[] all = binBuf.toByteArray();
                        binBuf.reset();
                        Map<String, Object> frame = new LinkedHashMap<>();
                        frame.put("t", "ws_data");
                        frame.put("id", HubWSStream.this.sid);
                        frame.put("bt", "bin");
                        frame.put("data_b64", Base64.getEncoder().encodeToString(all));
                        HubTunnelManager.this.sendHubFrame(frame);
                    }
                    return null;
                }

                @Override
                public CompletableFuture<?> onPing(java.net.http.WebSocket w, java.nio.ByteBuffer msg) {
                    w.request(1);
                    try { w.sendPong(msg); } catch (Exception ignored) {}
                    return null;
                }

                @Override
                public CompletableFuture<?> onPong(java.net.http.WebSocket w, java.nio.ByteBuffer msg) {
                    w.request(1);
                    return null;
                }

                @Override
                public CompletionStage<?> onClose(java.net.http.WebSocket w, int statusCode, String reason) {
                    HubWSStream.this.localCloseCode = statusCode > 0 ? statusCode : 1000;
                    HubWSStream.this.localDone = true;
                    HubWSStream.this.fromHubQueue.offer(HUB_STREAM_POISON);
                    return null;
                }

                @Override
                public void onError(java.net.http.WebSocket w, Throwable error) {
                    HubWSStream.this.localCloseCode = 1011;
                    HubWSStream.this.localDone = true;
                    HubWSStream.this.fromHubQueue.offer(HUB_STREAM_POISON);
                }
            }
        }
    }

    /** HubTunnelRegistrar — hub 注册表 (0.6.6 续批, docs/API.MD 端点 12.10)
     * 管理多条 HubTunnelManager (kname 唯一键): KMODE=3 静态项 (source=startup) 与
     * POST /api/hub 动态项 (source=dynamic, 持久化到 kstore data.hubregs) 共存;
     * register 同步等待注册结果 (waitConnected), 永久性错误 (name_taken 等) 不保留
     * 注册项, 网络类错误保留并继续退避 (状态后查 GET /api/hub)。 */
    private final class HubTunnelRegistrar {
        final Map<String, HubTunnelManager> items = new LinkedHashMap<>();

        /** hub 注册结果: snapshot + 错误分类 (code=null 成功; unreachable=网络类; 其余 HubRegisterError.code) */
        static final class HubRegisterResult {
            final Map<String, Object> snapshot;
            final String code;
            final String message;

            HubRegisterResult(Map<String, Object> snapshot, String code, String message) {
                this.snapshot = snapshot;
                this.code = code;
                this.message = message;
            }
        }

        HubRegisterResult register(String hubUrl, String kname, List<Integer> ports, String source, long waitTimeoutMs) {
            return register(hubUrl, kname, ports, source, waitTimeoutMs, "");
        }

        /** group: 节点分组 (0.6.10 起, 可选; 非法值由 HubTunnelManager 告警回退根组) */
        HubRegisterResult register(String hubUrl, String kname, List<Integer> ports, String source, long waitTimeoutMs, String group) {
            String nameErr = hubKnameError(kname);
            String normKname = kname == null ? "" : kname.trim().toLowerCase(Locale.ROOT);
            String normHub = normalizeHubUrl(hubUrl);
            if (nameErr != null) {
                Map<String, Object> snap = new LinkedHashMap<>();
                snap.put("tunnel_status", "failed");
                snap.put("source", source);
                snap.put("hub", normHub);
                snap.put("kname", normKname);
                snap.put("ports", ports == null ? new ArrayList<>() : new ArrayList<>(new java.util.TreeSet<>(ports)));
                return new HubRegisterResult(snap, "invalid_name", nameErr);
            }
            HubTunnelManager existing;
            synchronized (items) {
                existing = items.get(normKname);
            }
            if (existing != null) {
                // 本地 KNAME 冲突 (同 registrar 内) 同 name_taken 语义
                Map<String, Object> snap = existing.snapshot();
                snap.put("tunnel_status", "failed");
                return new HubRegisterResult(snap, "name_taken", "KNAME 已在本 agent 注册表中 (kname 唯一)");
            }
            HubTunnelManager manager = new HubTunnelManager(normHub, kname, PORT, ports, source, group);
            manager.start();
            Exception err = manager.waitConnected(waitTimeoutMs);
            if (err == null) {
                synchronized (items) { items.put(normKname, manager); }
                return new HubRegisterResult(manager.snapshot(), null, null);
            }
            if (err instanceof HubRegisterError) {
                // 失败分类: 永久性错误 → 移除不保留; 网络类 → 保留继续退避
                manager.stop();
                Map<String, Object> snap = manager.snapshot();
                snap.put("tunnel_status", "failed");
                HubRegisterError hre = (HubRegisterError) err;
                return new HubRegisterResult(snap, hre.code, hre.message);
            }
            Map<String, Object> snap = manager.snapshot();
            snap.put("tunnel_status", "reconnecting");
            synchronized (items) { items.put(normKname, manager); }
            return new HubRegisterResult(snap, "unreachable",
                    err.getMessage() == null ? err.toString() : err.getMessage());
        }

        /** 注销并停止隧道; 返回 snapshot (未注册 → null) */
        Map<String, Object> unregister(String kname) {
            String norm = kname == null ? "" : kname.trim().toLowerCase(Locale.ROOT);
            HubTunnelManager manager;
            synchronized (items) {
                manager = items.remove(norm);
            }
            if (manager == null) return null;
            Map<String, Object> snap = manager.snapshot();
            manager.stop();
            return snap;
        }

        HubTunnelManager get(String kname) {
            String norm = kname == null ? "" : kname.trim().toLowerCase(Locale.ROOT);
            synchronized (items) { return items.get(norm); }
        }

        List<Map<String, Object>> list() {
            List<HubTunnelManager> managers;
            synchronized (items) {
                managers = new ArrayList<>(items.values());
            }
            List<Map<String, Object>> out = new ArrayList<>();
            for (HubTunnelManager m : managers) {
                out.add(m.snapshot());
            }
            return out;
        }

        void stopAll() {
            List<HubTunnelManager> managers;
            synchronized (items) {
                managers = new ArrayList<>(items.values());
                items.clear();
            }
            for (HubTunnelManager m : managers) {
                m.stop();
            }
        }
    }

    // ==================== 任务持久化存储实现 (0.5.7, docs/API.MD 7.1) ====================

    // 解析 KSTORE/KSTORE_KEY (真实 env > .env > 宿主烘焙 9 参 > 缺省); KSTORE_KEY 是唯一密钥来源 (不落盘), 未设置/非法则关闭 (fail-closed)
    private void initTaskStore() {
        String bakedPath = resolveSetting("KSTORE", this.BAKED_KSTORE, null);
        String rawPath = bakedPath == null ? "" : bakedPath.trim();
        if (rawPath.equalsIgnoreCase("off") || rawPath.equals("0")
                || rawPath.equalsIgnoreCase("none") || rawPath.equalsIgnoreCase("false")) {
            log("[TaskStore] 💾 KSTORE=off, 任务持久化已显式关闭");
            return;
        }
        String rawKey = resolveSetting("KSTORE_KEY", this.BAKED_KSTORE_KEY, null);
        rawKey = rawKey == null ? "" : rawKey.trim();
        String rootPath = rawPath.isEmpty()
                ? Paths.get(taskStoreHomeDir(), ".tmp").toString()
                : kstoreRootDir(rawPath).toString();
        rawPath = Paths.get(rootPath, "store.enc").toString();
        byte[] key = parseTaskStoreKey(rawKey);
        if (key == null) {
            if (!rawKey.isEmpty()) {
                logError("[TaskStore] ❌ KSTORE_KEY 非法 (需 base64/hex 编码的 32 字节), 任务持久化保持关闭");
            } else {
                log("[TaskStore] 💾 KSTORE_KEY 未设置, 任务持久化未启用");
            }
            return;
        }
        this.taskStorePath = rawPath;
        this.taskStoreKey = key;
        this.taskStoreEnabled = true;
        log("[TaskStore] 💾 任务持久化已启用: " + rawPath);
    }

    // $HOME 解析链 (对齐 KMODE 域名文件 kmodeHomeDir): USERPROFILE → HOME → user.home → user.dir
    private static String taskStoreHomeDir() { // static: 管理器 (Manager.dataDir) 不构造实例即可取缺省目录
        for (String d : new String[]{System.getenv("USERPROFILE"), System.getenv("HOME"), System.getProperty("user.home")}) {
            if (d != null && Files.isDirectory(Paths.get(d))) {
                return d;
            }
        }
        return System.getProperty("user.dir");
    }

    // KSTORE 取值 → 数据根目录 (0.7.4): 新语义 KSTORE 即根目录, 任务库 <root>/store.enc; 兼容旧语义
    // (以 store.enc 结尾的文件路径取所在目录), 既有部署的任务库与协议文件位置保持不变
    private static Path kstoreRootDir(String raw) {
        Path p = Paths.get(raw).toAbsolutePath().normalize();
        Path name = p.getFileName();
        if (name != null && name.toString().equalsIgnoreCase("store.enc")) {
            Path parent = p.getParent();
            return parent != null ? parent : p;
        }
        return p;
    }

    // 接受 hex (64 字符) 或 std base64, 解码后必须恰为 32 字节
    private byte[] parseTaskStoreKey(String raw) {
        if (raw == null || raw.isEmpty()) {
            return null;
        }
        try {
            if (raw.length() == 64 && raw.matches("[0-9a-fA-F]{64}")) {
                return hexToBytes(raw);
            }
            byte[] key = Base64.getDecoder().decode(raw);
            return key.length == 32 ? key : null;
        } catch (Exception e) {
            return null;
        }
    }

    private static byte[] hexToBytes(String s) {
        byte[] out = new byte[s.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) ((Character.digit(s.charAt(2 * i), 16) << 4) + Character.digit(s.charAt(2 * i + 1), 16));
        }
        return out;
    }

    // 加载持久化任务; 文件缺失/损坏一律安全降级, 返回 {"onetasks":[...], "crontasks":{...}}
    // 同时把 hub 注册任务子类型 (data.hubregs, 0.6.6 起) 填充到 this.hubregs (启动恢复语义)
    @SuppressWarnings("unchecked")
    private Map<String, Object> loadTaskStore() {
        this.hubregs.clear();
        this.proxyportsHub.clear();
        this.proxyportsLocal.clear();
        this.argobinds.clear();
        Map<String, Object> restored = new LinkedHashMap<>();
        restored.put("onetasks", new ArrayList<String>());
        restored.put("crontasks", new LinkedHashMap<String, String>());
        if (!this.taskStoreEnabled) {
            return restored;
        }
        synchronized (this.taskStoreLock) {
            try {
                Path path = Paths.get(this.taskStorePath);
                if (!Files.isRegularFile(path)) {
                    return restored; // 文件缺失 = 首次运行
                }
                String payload = new String(Files.readAllBytes(path), StandardCharsets.UTF_8).trim();
                if (payload.isEmpty()) {
                    return restored;
                }
                String plaintext;
                try {
                    plaintext = decryptAesPayload(payload, this.taskStoreKey);
                } catch (Exception e) {
                    throw new IllegalStateException("解密失败 (密钥错误或数据被篡改): " + e.getMessage());
                }
                Map<String, Object> doc = this.gson.fromJson(plaintext, new TypeToken<Map<String, Object>>() {
                }.getType());
                if (doc == null || !TASK_STORE_MAGIC.equals(doc.get("magic"))) {
                    throw new IllegalStateException("magic 不匹配");
                }
                int version = doc.get("version") instanceof Number ? ((Number) doc.get("version")).intValue() : 0;
                if (version > TASK_STORE_VERSION) {
                    // 高版本数据: 保留原文件并锁定写, 防止旧版本 agent 覆盖
                    this.taskStoreLocked = true;
                    logError("[TaskStore] ❌ 存储版本 " + version + " 高于支持版本 " + TASK_STORE_VERSION
                            + ", 保留原文件不覆盖, 本次以空任务启动且持久化只读");
                    return restored;
                }
                if (version != TASK_STORE_VERSION) {
                    throw new IllegalStateException("不支持的版本 " + version);
                }
                Map<String, Object> data = doc.get("data") instanceof Map
                        ? (Map<String, Object>) doc.get("data") : new LinkedHashMap<>();
                List<String> onetasks = new ArrayList<>();
                if (data.get("onetasks") instanceof List) {
                    for (Object o : (List<?>) data.get("onetasks")) {
                        onetasks.add(String.valueOf(o));
                    }
                }
                Map<String, String> crontasks = new LinkedHashMap<>();
                if (data.get("crontasks") instanceof Map) {
                    for (Map.Entry<?, ?> e : ((Map<?, ?>) data.get("crontasks")).entrySet()) {
                        crontasks.put(String.valueOf(e.getKey()), String.valueOf(e.getValue()));
                    }
                }
                // hub 注册任务 (0.6.6): 结构化条目 {hub, kname, ports}, 非法条目静默过滤 (additive 键, 老版本回写会丢弃, 见 API.MD 7.1)
                List<Map<String, Object>> regs = new ArrayList<>();
                if (data.get("hubregs") instanceof List) {
                    for (Object o : (List<?>) data.get("hubregs")) {
                        if (!(o instanceof Map)) continue;
                        Map<?, ?> item = (Map<?, ?>) o;
                        Object hub = item.get("hub");
                        Object kname = item.get("kname");
                        if (!(hub instanceof String) || ((String) hub).isEmpty()
                                || !(kname instanceof String) || ((String) kname).isEmpty()) {
                            continue;
                        }
                        Map<String, Object> reg = new LinkedHashMap<>();
                        reg.put("hub", hub);
                        reg.put("kname", kname);
                        List<Integer> regPorts = new ArrayList<>();
                        if (item.get("ports") instanceof List) {
                            for (Object p : (List<?>) item.get("ports")) {
                                if (p instanceof Number) {
                                    int v = ((Number) p).intValue();
                                    if (v >= 1 && v <= 65535) regPorts.add(v);
                                }
                            }
                        }
                        reg.put("ports", regPorts);
                        // 0.6.10 起条目含可选 group (节点分组; 老版本条目缺省空=根组)
                        reg.put("group", item.get("group") == null ? "" : normalizeHubGroup(String.valueOf(item.get("group"))));
                        regs.add(reg);
                    }
                }
                this.taskStoreLastSavedAt = doc.get("saved_at") == null ? null : String.valueOf(doc.get("saved_at"));
                // 反代运行时白名单 (0.6.7 续批六, docs/API.MD 11.2.8): 对象形状 {"hub":[..],"local":[..]},
                // 各组整数端口列表, 非法条目静默过滤; 兼容旧平铺数组形状 (归入本地组)
                List<Integer> pportsHub = new ArrayList<>();
                List<Integer> pportsLocal = new ArrayList<>();
                if (data.get("proxyports") instanceof Map) {
                    Map<?, ?> pp = (Map<?, ?>) data.get("proxyports");
                    if (pp.get("hub") instanceof List) {
                        for (Object p : (List<?>) pp.get("hub")) {
                            if (p instanceof Number) {
                                int v = ((Number) p).intValue();
                                if (v >= 1 && v <= 65535) pportsHub.add(v);
                            }
                        }
                    }
                    if (pp.get("local") instanceof List) {
                        for (Object p : (List<?>) pp.get("local")) {
                            if (p instanceof Number) {
                                int v = ((Number) p).intValue();
                                if (v >= 1 && v <= 65535) pportsLocal.add(v);
                            }
                        }
                    }
                } else if (data.get("proxyports") instanceof List) {
                    for (Object p : (List<?>) data.get("proxyports")) {
                        if (p instanceof Number) {
                            int v = ((Number) p).intValue();
                            if (v >= 1 && v <= 65535) pportsLocal.add(v);
                        }
                    }
                }
                synchronized (this.proxyportsHub) {
                    this.proxyportsHub.clear();
                    this.proxyportsHub.addAll(pportsHub);
                }
                synchronized (this.proxyportsLocal) {
                    this.proxyportsLocal.clear();
                    this.proxyportsLocal.addAll(pportsLocal);
                }
                // argo shz.al 绑定 (0.6.8, docs/API.MD 十/7.1): 条目 {port, name, key?} — key 仅显式
                // 指定时持久化 (派生密钥 name+"123" 确定性可重算); 非法条目静默过滤
                List<Map<String, Object>> binds = new ArrayList<>();
                if (data.get("argobinds") instanceof List) {
                    for (Object o : (List<?>) data.get("argobinds")) {
                        if (!(o instanceof Map)) continue;
                        Map<?, ?> item = (Map<?, ?>) o;
                        Object name = item.get("name");
                        Object port = item.get("port");
                        if (!(name instanceof String) || ((String) name).isEmpty()
                                || !(port instanceof Number)) {
                            continue;
                        }
                        int pv = ((Number) port).intValue();
                        if (pv < 1 || pv > 65535) {
                            continue;
                        }
                        Map<String, Object> bind = new LinkedHashMap<>();
                        bind.put("port", pv);
                        bind.put("name", name);
                        if (item.get("key") instanceof String && !((String) item.get("key")).isEmpty()) {
                            bind.put("key", item.get("key"));
                        }
                        binds.add(bind);
                    }
                }
                synchronized (this.argobinds) {
                    this.argobinds.clear();
                    this.argobinds.addAll(binds);
                }
                log("[TaskStore] 💾 已恢复持久化任务: onetime=" + onetasks.size() + ", cron=" + crontasks.size()
                        + ", hubreg=" + regs.size() + ", proxyport(hub)=" + pportsHub.size()
                        + ", proxyport(local)=" + pportsLocal.size() + ", argobind=" + binds.size());
                this.hubregs.addAll(regs);
                restored.put("onetasks", onetasks);
                restored.put("crontasks", crontasks);
                return restored;
            } catch (Exception e) {
                quarantineTaskStore("加载失败: " + e.getMessage());
                return restored;
            }
        }
    }

    // 损坏文件隔离改名避免反复加载失败; 失败也不抛出
    private void quarantineTaskStore(String reason) {
        try {
            if (this.taskStorePath != null && Files.isRegularFile(Paths.get(this.taskStorePath))) {
                // 隔离名带随机后缀: 只用毫秒时间戳时, 同一毫秒内的两次隔离会互相覆盖 (js 端 Linux 实测), 丢掉一份损坏证据
                String bad = this.taskStorePath + ".bad-" + System.currentTimeMillis() + "-"
                        + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 8);
                Files.move(Paths.get(this.taskStorePath), Paths.get(bad), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                logError("[TaskStore] ❌ " + reason + ", 原文件已隔离: " + bad);
                return;
            }
        } catch (Exception ignored) {
        }
        logError("[TaskStore] ❌ " + reason);
    }

    // ==================== 🪪 任务元数据行 (0.6.2 契约, docs/API.MD 七) ====================
    // 任务身份 = 脚本首行保留注释 `kisama-task: id=<创建ms> updated=<修改ms>`
    // (Unix `#` / Windows `rem` 注释语法, 随脚本逐字往返; POST 设置时规范化盖章:
    //  同任务内容未变→幂等保留原 id/updated, 内容变化→保留 id 刷新 updated, 全新任务→赋 id=now)
    private static final String TASK_META_MARK = "kisama-task:";

    private static boolean isTaskMetaLine(String line) {
        if (line == null) return false;
        String t = line.trim();
        if (t.isEmpty()) return false;
        String rest;
        if (t.charAt(0) == '#') {
            rest = t.substring(1).trim();
        } else if (t.length() >= 3 && t.substring(0, 3).equalsIgnoreCase("rem")
                && (t.length() == 3 || Character.isWhitespace(t.charAt(3)))) {
            rest = t.substring(3).trim();
        } else {
            return false;
        }
        return rest.length() >= TASK_META_MARK.length()
                && rest.substring(0, TASK_META_MARK.length()).equalsIgnoreCase(TASK_META_MARK);
    }

    /** 从元数据行取 key=value 数字字段 (field: "id" / "updated"); 缺失返回 null */
    private static String metaTokenValue(String line, String field) {
        for (String token : line.trim().split("\\s+")) {
            int eq = token.indexOf('=');
            if (eq > 0 && token.substring(0, eq).equalsIgnoreCase(field)) {
                StringBuilder digits = new StringBuilder();
                for (char c : token.substring(eq + 1).toCharArray()) {
                    if (Character.isDigit(c)) digits.append(c);
                }
                return digits.length() > 0 ? digits.toString() : null;
            }
        }
        return null;
    }

    /** 从脚本前 3 行解析元数据行的指定字段 (契约位置: 首行, 或 `#!` shebang 后一行) */
    private static String taskMetaFieldIn(String script, String field) {
        if (script == null) return null;
        String[] lines = script.split("\n", -1);
        for (int i = 0; i < Math.min(3, lines.length); i++) {
            if (isTaskMetaLine(lines[i])) return metaTokenValue(lines[i], field);
        }
        return null;
    }

    private static String stripTaskMetaLine(String script) {
        if (script == null) return "";
        String[] lines = script.split("\n", -1);
        for (int i = 0; i < Math.min(3, lines.length); i++) {
            if (isTaskMetaLine(lines[i])) {
                StringBuilder sb = new StringBuilder();
                for (int j = 0; j < lines.length; j++) {
                    if (j == i) continue;
                    if (sb.length() > 0) sb.append('\n');
                    sb.append(lines[j]);
                }
                return sb.toString();
            }
        }
        return script;
    }

    private static String withTaskMeta(String script, String id, long updated) {
        String effective = stripTaskMetaLine(script);
        String comment = System.getProperty("os.name", "").toLowerCase().contains("win") ? "rem" : "#";
        String line = comment + " " + TASK_META_MARK + " id=" + id + " updated=" + updated;
        List<String> lines = new ArrayList<>(Arrays.asList(effective.split("\n", -1)));
        lines.add((lines.size() > 0 && lines.get(0).startsWith("#!")) ? 1 : 0, line);
        return String.join("\n", lines);
    }

    /** 身份解析视图: raw 原文 / id 任务身份 (空串=无行) / updated 修改时间 / eff 有效脚本 (剥行 trim) */
    private static final class ParsedTask {
        final String raw;
        final String id;
        final long updated;
        final String eff;

        ParsedTask(String raw) {
            this.raw = raw == null ? "" : raw;
            String id = taskMetaFieldIn(this.raw, "id");
            this.id = id == null ? "" : id;
            String u = taskMetaFieldIn(this.raw, "updated");
            long t = 0;
            if (u != null) {
                try {
                    t = Long.parseLong(u);
                } catch (NumberFormatException ignored) {
                }
            }
            this.updated = t;
            this.eff = stripTaskMetaLine(this.raw).trim();
        }
    }

    /** 身份感知整表规范化 (启动任务): 匹配优先级 id 跨位置 > 有效脚本全等 (任一侧无行时);
     *  存量中未被入参匹配的条目删除 (整表替换语义不变) */
    private static List<String> normalizeOnetimeTasks(List<String> incoming, List<String> stored) {
        long now = System.currentTimeMillis();
        String nowId = String.valueOf(now);
        List<ParsedTask> sp = new ArrayList<>();
        for (String s : (stored == null ? Collections.<String>emptyList() : stored)) sp.add(new ParsedTask(s));
        Set<Integer> consumed = new HashSet<>();
        List<String> out = new ArrayList<>();
        for (String raw : (incoming == null ? Collections.<String>emptyList() : incoming)) {
            ParsedTask p = new ParsedTask(raw);
            int hit = -1;
            if (!p.id.isEmpty()) {
                for (int i = 0; i < sp.size(); i++) {
                    if (!consumed.contains(i) && sp.get(i).id.equals(p.id)) {
                        hit = i;
                        break;
                    }
                }
            }
            if (hit < 0) {
                for (int i = 0; i < sp.size(); i++) {
                    if (!consumed.contains(i) && sp.get(i).eff.equals(p.eff) && (p.id.isEmpty() || sp.get(i).id.isEmpty())) {
                        hit = i;
                        break;
                    }
                }
            }
            if (hit < 0) {
                // 全新任务: 赋 id=now (入参行被剥掉, 面板暂授的 id 以响应回显为准)
                out.add(withTaskMeta(p.eff, nowId, now));
                continue;
            }
            ParsedTask s = sp.get(hit);
            consumed.add(hit);
            if (s.eff.equals(p.eff)) {
                // 内容未变: 幂等保留原 id/updated; 存量无行 (旧版遗留) 则采纳入参 id
                if (!s.id.isEmpty()) {
                    out.add(withTaskMeta(s.raw, s.id, s.updated));
                } else {
                    out.add(withTaskMeta(s.raw, p.id.isEmpty() ? nowId : p.id, p.updated > 0 ? p.updated : now));
                }
                continue;
            }
            // 内容变化: 保留身份 (存量 id 优先, 存量无行采纳入参 id), 刷新修改时间
            String keepId = !s.id.isEmpty() ? s.id : (!p.id.isEmpty() ? p.id : nowId);
            out.add(withTaskMeta(p.eff, keepId, now));
        }
        return out;
    }

    /** 启动任务身份: 元数据 id (无则空串) + 剥掉元数据行后的有效脚本 */
    private static String onetimeTaskIdentity(String script) {
        ParsedTask p = new ParsedTask(script);
        return p.id + "\u0000" + p.eff;
    }

    /** 新表中是否存在旧表没有的任务身份 (多重集差集); 仅删除/重排/元数据 updated 变化不触发 */
    private static boolean onetimeNeedsLaunch(List<String> oldTasks, List<String> newTasks) {
        Map<String, Integer> oldCounts = new HashMap<>();
        if (oldTasks != null) {
            for (String s : oldTasks) {
                String key = onetimeTaskIdentity(s);
                Integer n = oldCounts.get(key);
                oldCounts.put(key, n == null ? 1 : n + 1);
            }
        }
        if (newTasks != null) {
            for (String s : newTasks) {
                String key = onetimeTaskIdentity(s);
                Integer n = oldCounts.get(key);
                if (n == null || n <= 0) return true;
                oldCounts.put(key, n - 1);
            }
        }
        return false;
    }

    /** 执行给定启动任务快照并写日志环, 返回 [{cmd,exitcode,output,timeout}];
     *  调用方须持有 onetimeLaunchLock; 本方法维护 onetimeLaunching 执行中标志 */
    private List<Map<String, Object>> executeOnetimeTableLocked(List<String> tasks) {
        List<Map<String, Object>> results = new ArrayList<>();
        this.onetimeLaunching = true;
        try {
            for (String cmd : tasks) {
                Map<String, Object> r = executeCommandSync(cmd, null);
                Map<String, Object> logEntry = new LinkedHashMap<>();
                logEntry.put("ts", new Date().toString());
                logEntry.put("cmd", cmd);
                logEntry.put("output", r.get("result"));
                logEntry.put("exitcode", r.get("exitcode"));
                logEntry.put("type", "onetime");
                appendLogWithCap(this.onetime_log, logEntry);
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("cmd", cmd);
                item.put("exitcode", r.get("exitcode"));
                item.put("output", r.get("result"));
                item.put("timeout", r.get("timeout"));
                results.add(item);
            }
        } finally {
            this.onetimeLaunching = false;
        }
        return results;
    }

    /** 身份感知整表规范化 (定时任务): id 跨表达式匹配 (同一条任务改了调度时间仍是同一条),
     *  其次同表达式 + 有效脚本全等; 输出保持入参表达式顺序 */
    private static Map<String, String> normalizeCronTasks(Map<String, String> incoming, Map<String, String> stored) {
        long now = System.currentTimeMillis();
        String nowId = String.valueOf(now);
        List<String> spExpr = new ArrayList<>();
        List<ParsedTask> spTask = new ArrayList<>();
        for (Map.Entry<String, String> e : (stored == null ? Collections.<String, String>emptyMap() : stored).entrySet()) {
            spExpr.add(e.getKey());
            spTask.add(new ParsedTask(e.getValue()));
        }
        Set<Integer> consumed = new HashSet<>();
        Map<String, String> out = new LinkedHashMap<>();
        for (Map.Entry<String, String> e : (incoming == null ? Collections.<String, String>emptyMap() : incoming).entrySet()) {
            String expr = e.getKey();
            ParsedTask p = new ParsedTask(e.getValue());
            int hit = -1;
            if (!p.id.isEmpty()) {
                for (int i = 0; i < spTask.size(); i++) {
                    if (!consumed.contains(i) && spTask.get(i).id.equals(p.id)) {
                        hit = i;
                        break;
                    }
                }
            }
            if (hit < 0) {
                for (int i = 0; i < spTask.size(); i++) {
                    if (!consumed.contains(i) && spExpr.get(i).equals(expr) && spTask.get(i).eff.equals(p.eff)
                            && (p.id.isEmpty() || spTask.get(i).id.isEmpty())) {
                        hit = i;
                        break;
                    }
                }
            }
            if (hit < 0) {
                out.put(expr, withTaskMeta(p.eff, nowId, now));
                continue;
            }
            String storedExpr = spExpr.get(hit);
            ParsedTask s = spTask.get(hit);
            consumed.add(hit);
            if (s.eff.equals(p.eff) && storedExpr.equals(expr)) {
                if (!s.id.isEmpty()) {
                    out.put(expr, withTaskMeta(s.raw, s.id, s.updated));
                } else {
                    out.put(expr, withTaskMeta(s.raw, p.id.isEmpty() ? nowId : p.id, p.updated > 0 ? p.updated : now));
                }
                continue;
            }
            String keepId = !s.id.isEmpty() ? s.id : (!p.id.isEmpty() ? p.id : nowId);
            out.put(expr, withTaskMeta(p.eff, keepId, now));
        }
        return out;
    }

    // 原子落盘 (内存任务快照 → 加密 → tmp+move); 返回是否成功 (未启用/只读/失败均返回 false, 不抛出)
    private boolean saveTaskStore() {
        if (!this.taskStoreEnabled || this.taskStoreLocked) {
            return false;
        }
        synchronized (this.taskStoreLock) {
            String tmp = null;
            try {
                Map<String, Object> data = new LinkedHashMap<>();
                data.put("onetasks", new ArrayList<>(this.onetime));
                data.put("crontasks", new LinkedHashMap<>(this.crons));
                // hub 注册任务子类型一并写入容器 — 与 onetasks/crontasks 同生命周期 (0.6.6 起, additive 键)
                data.put("hubregs", new ArrayList<>(this.hubregs));
                // argo shz.al 绑定子类型一并写入 (0.6.8 起, additive 键; key 仅显式指定时携带)
                synchronized (this.argobinds) {
                    data.put("argobinds", new ArrayList<>(this.argobinds));
                }
                // 反代运行时白名单子类型一并写入 (0.6.7 续批六起两组对象形状, additive 键)
                data.put("proxyports", proxyGroupsSnapshot());
                String savedAt = java.time.Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS).toString();
                Map<String, Object> doc = new LinkedHashMap<>();
                doc.put("magic", TASK_STORE_MAGIC);
                doc.put("version", TASK_STORE_VERSION);
                doc.put("saved_at", savedAt);
                doc.put("data", data);
                String payload = encryptAesPayload(this.gson.toJson(doc).getBytes(StandardCharsets.UTF_8), this.taskStoreKey);
                Path path = Paths.get(this.taskStorePath);
                if (path.getParent() != null) {
                    Files.createDirectories(path.getParent());
                }
                tmp = this.taskStorePath + ".tmp-" + ProcessHandle.current().pid();
                Files.write(Paths.get(tmp), payload.getBytes(StandardCharsets.UTF_8));
                Files.move(Paths.get(tmp), path, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                this.taskStoreLastSavedAt = savedAt;
                return true;
            } catch (Exception e) {
                logError("[TaskStore] ❌ 保存失败 (内存任务不受影响): " + e.getMessage());
                try {
                    if (tmp != null) {
                        Files.deleteIfExists(Paths.get(tmp));
                    }
                } catch (Exception ignored) {
                }
                return false;
            }
        }
    }

    // 启动恢复用: 读取内存中的 hub 注册任务条目 (loadTaskStore 填充; 未启用 KSTORE 恒为空)
    private List<Map<String, Object>> getHubRegs() {
        synchronized (this.hubregs) {
            return new ArrayList<>(this.hubregs);
        }
    }

    // 落盘 hub 注册任务 (additive 键); 合并当前内存任务表整体原子写, 返回是否成功
    // 未启用/只读时直接返回 false 且不更新内存字段 (getHubRegs 仅反映启动恢复语义)
    private boolean saveHubRegs(List<Map<String, Object>> items) {
        if (!this.taskStoreEnabled || this.taskStoreLocked) {
            return false;
        }
        List<Map<String, Object>> regs = new ArrayList<>();
        if (items != null) {
            for (Map<String, Object> i : items) {
                if (i == null) continue;
                Object hub = i.get("hub");
                Object kname = i.get("kname");
                if (hub == null || String.valueOf(hub).isEmpty() || kname == null || String.valueOf(kname).isEmpty()) {
                    continue;
                }
                Map<String, Object> reg = new LinkedHashMap<>();
                reg.put("hub", String.valueOf(hub));
                reg.put("kname", String.valueOf(kname));
                List<Integer> regPorts = new ArrayList<>();
                if (i.get("ports") instanceof List) {
                    for (Object p : (List<?>) i.get("ports")) {
                        if (p instanceof Number) {
                            int v = ((Number) p).intValue();
                            if (v >= 1 && v <= 65535) regPorts.add(v);
                        }
                    }
                }
                reg.put("ports", regPorts);
                reg.put("group", i.get("group") == null ? "" : normalizeHubGroup(String.valueOf(i.get("group"))));
                regs.add(reg);
            }
        }
        synchronized (this.hubregs) {
            this.hubregs.clear();
            this.hubregs.addAll(regs);
        }
        return saveTaskStore();
    }

    // 把注册表当前状态落盘到 kstore data.hubregs (KSTORE 未启用时返回 false, 注册仅内存)
    private boolean persistHubRegs() {
        if (!this.taskStoreEnabled || this.taskStoreLocked) {
            return false;
        }
        return saveHubRegs(this.hubRegistrar.list());
    }

    // 启动恢复用: 读取内存中的 argo shz.al 绑定条目 ([{port, name, key?}];
    // loadTaskStore 填充; 未启用 KSTORE 恒为空)
    private List<Map<String, Object>> getArgobinds() {
        synchronized (this.argobinds) {
            return new ArrayList<>(this.argobinds);
        }
    }

    // 落盘 argo shz.al 绑定集合 (additive 键, 0.6.8 docs/API.MD 十/7.1); 合并当前内存任务表
    // 整体原子写, 返回是否成功。条目 {port, name, key?} — key 仅显式指定时持久化 (派生密钥
    // name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料); 未启用/只读时直接返回 false 且不更新内存字段
    private boolean saveArgobinds(List<Map<String, Object>> items) {
        if (!this.taskStoreEnabled || this.taskStoreLocked) {
            return false;
        }
        List<Map<String, Object>> binds = new ArrayList<>();
        if (items != null) {
            for (Map<String, Object> i : items) {
                if (i == null) continue;
                Object name = i.get("name");
                Object port = i.get("port");
                if (!(name instanceof String) || ((String) name).isEmpty() || !(port instanceof Number)) {
                    continue;
                }
                int pv = ((Number) port).intValue();
                if (pv < 1 || pv > 65535) {
                    continue;
                }
                Map<String, Object> bind = new LinkedHashMap<>();
                bind.put("port", pv);
                bind.put("name", name);
                if (i.get("key") instanceof String && !((String) i.get("key")).isEmpty()) {
                    bind.put("key", i.get("key"));
                }
                binds.add(bind);
            }
        }
        synchronized (this.argobinds) {
            this.argobinds.clear();
            this.argobinds.addAll(binds);
        }
        return saveTaskStore();
    }

    // ==================== 📡 反代运行时白名单 (0.6.7 续批六分组口径, docs/API.MD 11.2.2/11.2.8) ====================
    // 两组独立管理: HUB 组 (env KHUB_PORTS ∪ hub 运行时) 只约束 hub 链路端口反代 (0.6.6);
    // 本地组 (env KPROXY_PORTS ∪ 本地运行时) 只约束本地路由 /api/proxy(/ws)。运行时列表经
    // POST /api/proxy/config (scope 区分组, 整体覆盖) 设置, KSTORE data.proxyports 持久化重启恢复。
    // env 为部署者意愿下限, 运行时列表只增; 收紧清空回落 env。POST /api/hub 注册端口并入 HUB 组 (19.9)。
    private java.util.Set<Integer> proxyGroupSet(String group) {
        return "hub".equals(group) ? this.proxyportsHub : this.proxyportsLocal;
    }

    private java.util.Set<Integer> proxyEnvPorts(String group) {
        return "hub".equals(group) ? this.KHUB_PORTS : this.KPROXY_PORTS;
    }

    private java.util.Set<Integer> proxyEffectivePorts(String group) {
        java.util.TreeSet<Integer> out = new java.util.TreeSet<>(proxyEnvPorts(group));
        java.util.Set<Integer> runtime = proxyGroupSet(group);
        synchronized (runtime) {
            out.addAll(runtime);
        }
        return out;
    }

    // 整体覆盖组运行时白名单 (非法/越界条目静默过滤)
    private void proxySetRuntimePorts(String group, List<Integer> ports) {
        java.util.TreeSet<Integer> cleaned = new java.util.TreeSet<>();
        if (ports != null) {
            for (Integer p : ports) {
                if (p != null && p >= 1 && p <= 65535) cleaned.add(p);
            }
        }
        java.util.Set<Integer> runtime = proxyGroupSet(group);
        synchronized (runtime) {
            runtime.clear();
            runtime.addAll(cleaned);
        }
    }

    // 并入组运行时白名单 (POST /api/hub 注册端口并入 HUB 组, docs/API.MD 12.9/11.2.8);
    // 同组只增不覆盖, 非法/越界条目静默过滤
    private void proxyMergeRuntimePorts(String group, List<Integer> ports) {
        if (ports == null || ports.isEmpty()) {
            return;
        }
        java.util.Set<Integer> runtime = proxyGroupSet(group);
        synchronized (runtime) {
            for (Integer p : ports) {
                if (p != null && p >= 1 && p <= 65535) runtime.add(p);
            }
        }
    }

    // 启动恢复用: 读取组运行时白名单快照 (loadTaskStore 填充; 未启用 KSTORE 恒为空)
    private List<Integer> getProxyports(String group) {
        java.util.Set<Integer> runtime = proxyGroupSet(group);
        synchronized (runtime) {
            return new ArrayList<>(runtime);
        }
    }

    // 两组运行时快照 (KSTORE data.proxyports 对象形状落盘用)
    private java.util.Map<String, List<Integer>> proxyGroupsSnapshot() {
        java.util.Map<String, List<Integer>> out = new java.util.LinkedHashMap<>();
        out.put("hub", getProxyports("hub"));
        out.put("local", getProxyports("local"));
        return out;
    }

    // 落盘反代运行时白名单 (additive 键, 对象形状 {"hub":[..],"local":[..]}); 未启用/只读时返回 false 且不更新内存字段
    private boolean saveProxyports(java.util.Map<String, List<Integer>> groups) {
        if (!this.taskStoreEnabled || this.taskStoreLocked) {
            return false;
        }
        proxySetRuntimePorts("hub", groups == null ? null : groups.get("hub"));
        proxySetRuntimePorts("local", groups == null ? null : groups.get("local"));
        return saveTaskStore();
    }

    // ==================== 管理器 (0.7.3 起, docs/API.MD 十五) ====================
    // ⚠️ 约束: 本嵌套类只用 JDK 标准库 (不碰 Gson / Spark / BC 等第三方依赖, 不读外部类实例字段),
    //    代码保持精简且很少改动; agent 自身是否崩溃不重要, 管理器活着就能从磁盘换上新版本。
    //    文件名 / 退出码 / 环境变量即协议, 与 py/js/go 同名实现对齐; 改动即协议变更。
    //    实际运行的是 <DATA>/kisama-agent-<端>/agent.jar 载荷副本 (运行中的 jar 在 Windows 不可改名),
    //    用户执行的启动 jar 仅在载荷缺失、或比载荷更新 (mtime) 时被复制过去。
    public static final class Manager {
        private static final String END = "java";             // 协议文件名的端后缀 (同机多端共存时互不冲突)
        private static final int EXIT_RESTART = 80;              // 子进程退出码: 请求重启
        static final int EXIT_SWITCH = 81;                       // 子进程退出码: 请求切换版本 (已写 .new 与 .switch)
        private static final long READY_TIMEOUT_MS = 120_000L;   // 拉起后多久没写 .ready 视为启动失败
        private static final long STABLE_WINDOW_MS = 30_000L;    // 切换后新版本需就绪并存活多久才算切换成功
        private static final long STABLE_RESET_MS = 60_000L;     // 子进程就绪并存活多久后清零崩溃计数
        private static final long BACKOFF_MAX_S = 60;            // 崩溃重启退避上限 (秒, 1s 起倍增)
        private static final long STOP_GRACE_MS = 10_000L;       // 停止时给子进程的退出宽限, 超时强杀
        private static final long MAX_PAYLOAD = 256L << 20;      // 升级包上限 256 MiB
        private static final int MAX_REDIRECTS = 5;
        private static final String ALONE = "--alone";
        private static final boolean POSIX = java.nio.file.FileSystems.getDefault().supportedFileAttributeViews().contains("posix");
        private static final java.util.regex.Pattern VERSION_RE = java.util.regex.Pattern.compile("^[0-9A-Za-z._-]{1,32}$");
        private static final java.util.regex.Pattern SHA256_RE = java.util.regex.Pattern.compile("^[0-9a-f]{64}$");
        private static final java.util.regex.Pattern FIELD_RE = java.util.regex.Pattern.compile(
                "\"([^\"]+)\"\\s*:\\s*(?:\"((?:[^\"\\\\]|\\\\.)*)\"|(-?\\d+))");
        private static final java.util.concurrent.atomic.AtomicBoolean SIGNALLED = new java.util.concurrent.atomic.AtomicBoolean(false); // 收到 TERM/INT: 由 JVM 关闭钩子收尾

        private Manager() {
        }

        // ---------- agent 一侧: managed 判定 / 就绪报到 / 退出交棒 / 状态 / 暂存 ----------

        static boolean managed() {
            String d = System.getenv("KISAMA_MANAGED");
            return d != null && !d.isEmpty();
        }

        private static String dir() {
            return System.getenv("KISAMA_MANAGED");
        }

        private static Path proto(String suffix) {
            return Paths.get(dir(), "kisama-agent-" + END + suffix);
        }

        private static long pid() {
            return ProcessHandle.current().pid();
        }

        /** 监听建立后调用 (调用方先 Spark.awaitInitialization()): 写 .ready, 管理器据此判定启动成功 / 切换成功 */
        static void notifyReady(String version) {
            if (managed()) {
                writeJson(proto(".ready"), "version", version, "pid", pid());
            }
        }

        /** 响应已发出 1.5s 后以约定退出码结束进程, 由管理器重启 (EXIT_RESTART) 或切换版本 (EXIT_SWITCH) */
        static void requestExit(int code) {
            Thread exiter = new Thread(() -> {
                try {
                    Thread.sleep(1500);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                Runtime.getRuntime().halt(code);
            }, "kisama-manager-exit");
            exiter.setDaemon(true);
            exiter.start();
        }

        /** GET /api/upgrade 响应体; pending / last 两个 JSON 对象由路由层用 Gson 解析 readProto() 后补入 */
        static Map<String, Object> status(String version) {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("status", "ok");
            body.put("mode", managed() ? "managed" : "alone");
            body.put("version", version);
            body.put("pending", null);
            body.put("last", null);
            body.put("data_dir", null);
            body.put("staging", null);
            body.put("pid", null);
            if (managed()) {
                body.put("data_dir", dir());
                body.put("staging", proto(".new").toString());
                body.put("pid", pid());   // 控制端据此确认"进程确实换过了" (restart 的可靠判据)
            } else {
                body.put("message", "当前为 --alone 单进程模式, 不支持在线升级/重启");
            }
            return body;
        }

        /** 协议文件原文 (不存在返回 null) */
        static String readProto(String suffix) {
            if (!managed()) {
                return null;
            }
            try {
                return new String(Files.readAllBytes(proto(suffix)), StandardCharsets.UTF_8);
            } catch (IOException e) {
                return null;
            }
        }

        /** 升级被拒: HTTP 状态 + 机器可读 code (与 py/js/go 同名同义) */
        static final class Rejected extends Exception {
            final int status;
            final String code;

            Rejected(int status, String code, String message) {
                super(message);
                this.status = status;
                this.code = code;
            }
        }

        /** 校验升级请求并把新版本落到 .new、写 .switch 标记; 调用方随后响应并退出交棒, 由管理器负责落位、
         *  健康门控与失败回滚 (异步, 结果查 GET)。env 字段只对 py/js 端有意义 (文件头注入), 本端忽略。 */
        static Map<String, Object> stage(Map<String, Object> body, String current) throws Rejected {
            String version = scalar(body.get("version"));
            String expected = scalar(body.get("sha256")).trim().toLowerCase(Locale.ROOT);
            String path = scalar(body.get("path"));
            String url = scalar(body.get("url"));
            if (!VERSION_RE.matcher(version).matches()) {
                throw new Rejected(422, "invalid_version", "version 仅允许 [0-9A-Za-z._-], 1~32 位");
            }
            if (!SHA256_RE.matcher(expected).matches()) {
                throw new Rejected(422, "invalid_sha256", "sha256 必须是 64 位十六进制");
            }
            if (path.isEmpty() == url.isEmpty()) {
                throw new Rejected(422, "invalid_request", "path 与 url 必须且只能提供一个");
            }
            int cmp = compareVersions(version, current);
            if (cmp < 0 && !Boolean.TRUE.equals(body.get("allow_downgrade"))) {
                throw new Rejected(422, "downgrade_not_allowed",
                        version + " 低于当前 " + current + "; 确需降级请带 allow_downgrade=true");
            }
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("mode", "managed");
            if (cmp == 0) {
                out.put("result", "already_current");
                out.put("version", current);
                return out;
            }
            byte[] raw = path.isEmpty() ? download(url) : readCapped(resolveInData(path));
            String actual = hex(sha256(raw));
            if (!MessageDigest.isEqual(actual.getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8))) {
                throw new Rejected(422, "sha256_mismatch", "sha256 不符 (实际 " + actual + ")");
            }
            try {
                atomicWrite(proto(".new"), raw);
                atomicWrite(proto(".switch"), json("from", current, "to", version,
                        "at", System.currentTimeMillis() / 1000).getBytes(StandardCharsets.UTF_8));
            } catch (IOException e) {
                throw new Rejected(500, "stage_failed", "写入升级包失败: " + e);
            }
            out.put("result", "switching");
            out.put("from", current);
            out.put("to", version);
            return out;
        }

        private static String scalar(Object value) {
            return value == null ? "" : String.valueOf(value);
        }

        /** 版本号比较: 纯数字段按整数比较 (0.7.10 > 0.7.9), 端后缀 (-java) 不参与, 相等返回 0 */
        static int compareVersions(String a, String b) {
            String[] ka = a.split("-", 2)[0].split("\\.");
            String[] kb = b.split("-", 2)[0].split("\\.");
            for (int i = 0; i < ka.length || i < kb.length; i++) {
                String x = i < ka.length ? ka[i] : "";
                String y = i < kb.length ? kb[i] : "";
                if (x.equals(y)) {
                    continue;
                }
                int cmp;
                try {
                    cmp = Integer.compare(Integer.parseInt(x), Integer.parseInt(y));
                } catch (NumberFormatException e) {
                    cmp = x.compareTo(y);
                }
                if (cmp != 0) {
                    return cmp;
                }
            }
            return 0;
        }

        /** path 模式: 目标必须是协议目录内的普通文件 (toRealPath 防符号链接逃逸) */
        private static Path resolveInData(String p) throws Rejected {
            Path target;
            try {
                target = Paths.get(p);
            } catch (java.nio.file.InvalidPathException e) {
                throw new Rejected(422, "invalid_path", "path 必须是数据目录内文件的绝对路径");
            }
            if (!target.isAbsolute()) {
                throw new Rejected(422, "invalid_path", "path 必须是数据目录内文件的绝对路径");
            }
            Path real;
            Path dataReal;
            try {
                real = target.toRealPath();
                dataReal = Paths.get(dir()).toRealPath();
            } catch (IOException e) {
                throw new Rejected(422, "invalid_path", "path 不存在");
            }
            if (!real.startsWith(dataReal)) {
                throw new Rejected(422, "invalid_path", "path 必须位于数据目录内: " + dir());
            }
            if (!Files.isRegularFile(real)) {
                throw new Rejected(422, "invalid_path", "path 不是普通文件");
            }
            return real;
        }

        private static byte[] readCapped(Path file) throws Rejected {
            try {
                if (Files.size(file) > MAX_PAYLOAD) {
                    throw new Rejected(413, "too_large", "升级包超过大小上限");
                }
                return Files.readAllBytes(file);
            } catch (IOException e) {
                throw new Rejected(500, "stage_failed", "读取升级包失败: " + e);
            }
        }

        private static byte[] sha256(byte[] data) {
            try {
                return MessageDigest.getInstance("SHA-256").digest(data);
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException(e); // JDK 必带 SHA-256
            }
        }

        private static String hex(byte[] bytes) {
            StringBuilder sb = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        }

        private static URI httpUrl(String url) throws Rejected {
            URI u;
            try {
                u = new URI(url);
            } catch (java.net.URISyntaxException e) {
                throw new Rejected(422, "invalid_url", "url 仅支持 http/https");
            }
            String scheme = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
            if (!(scheme.equals("http") || scheme.equals("https")) || u.getHost() == null || u.getHost().isEmpty()) {
                throw new Rejected(422, "invalid_url", "url 仅支持 http/https");
            }
            return u;
        }

        /** url 模式: 跟随跳转 ≤5 次 (GitHub raw 会 302 到对象存储), 响应体受 MAX_PAYLOAD 约束;
         *  TLS 校验保持 JDK 默认开启; 流式读取不吃请求超时, 由看护线程到点强关流 */
        private static byte[] download(String url) throws Rejected {
            URI current = httpUrl(url.trim());
            HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15))
                    .followRedirects(HttpClient.Redirect.NEVER).build();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            try {
                for (int hop = 0; ; hop++) {
                    HttpResponse<InputStream> resp = client.send(HttpRequest.newBuilder(current)
                            .timeout(Duration.ofSeconds(600)).GET().build(), HttpResponse.BodyHandlers.ofInputStream());
                    int st = resp.statusCode();
                    Optional<String> location = resp.headers().firstValue("location");
                    if (st >= 300 && st < 400 && location.isPresent()) {
                        resp.body().close();
                        if (hop >= MAX_REDIRECTS) {
                            throw new Rejected(502, "download_failed", "跳转次数超过 " + MAX_REDIRECTS + " 次");
                        }
                        try {
                            current = httpUrl(current.resolve(location.get()).toString());
                        } catch (Rejected e) {
                            throw new Rejected(502, "download_failed", "跳转到了非 http/https 地址");
                        }
                        continue;
                    }
                    if (st != 200) {
                        resp.body().close();
                        throw new Rejected(502, "download_failed", "下载失败: HTTP " + st);
                    }
                    OptionalLong declared = resp.headers().firstValueAsLong("content-length");
                    if (declared.isPresent() && declared.getAsLong() > MAX_PAYLOAD) {
                        throw new Rejected(413, "too_large", "升级包超过大小上限");
                    }
                    InputStream in = resp.body();
                    Thread watchdog = new Thread(() -> {
                        try {
                            Thread.sleep(600_000);
                            in.close();
                        } catch (InterruptedException ignored) {
                            // 正常读完: 看护解除
                        } catch (IOException ignored) {
                            // 流已关闭
                        }
                    }, "kisama-download-watchdog");
                    watchdog.setDaemon(true);
                    watchdog.start();
                    try {
                        byte[] chunk = new byte[256 * 1024];
                        int n;
                        while ((n = in.read(chunk)) != -1) {
                            if (buf.size() + n > MAX_PAYLOAD) {
                                throw new Rejected(413, "too_large", "升级包超过大小上限");
                            }
                            buf.write(chunk, 0, n);
                        }
                    } finally {
                        watchdog.interrupt();
                        in.close();
                    }
                    return buf.toByteArray();
                }
            } catch (Rejected e) {
                throw e;
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new Rejected(502, "download_failed", "下载被中断");
            } catch (Exception e) {
                throw new Rejected(502, "download_failed", "下载失败: " + e);
            }
        }

        private static String jsonStr(String s) {
            StringBuilder sb = new StringBuilder("\"");
            for (int i = 0; i < s.length(); i++) {
                char c = s.charAt(i);
                if (c == '"' || c == '\\') {
                    sb.append('\\').append(c);
                } else if (c < 0x20) {
                    sb.append(String.format("\\u%04x", (int) c));
                } else {
                    sb.append(c);
                }
            }
            return sb.append('"').toString();
        }

        /** 键值交替的扁平 JSON 对象; 值仅限字符串 / 数字 / null */
        private static String json(Object... kv) {
            StringBuilder sb = new StringBuilder("{");
            for (int i = 0; i < kv.length; i += 2) {
                Object v = kv[i + 1];
                if (i > 0) {
                    sb.append(',');
                }
                sb.append(jsonStr(String.valueOf(kv[i]))).append(':')
                        .append(v == null ? "null" : v instanceof String ? jsonStr((String) v) : v.toString());
            }
            return sb.append('}').toString();
        }

        /** 协议文件原子写 (同目录临时文件 + rename), 0600; 写不进去时静默, 管理器会按"未就绪"处理 */
        private static void atomicWrite(Path path, byte[] data) throws IOException {
            Path tmp = path.resolveSibling(path.getFileName() + "." + pid() + ".tmp");
            if (POSIX) {
                Files.createFile(tmp, PosixFilePermissions.asFileAttribute(PosixFilePermissions.fromString("rw-------")));
                Files.write(tmp, data, StandardOpenOption.WRITE, StandardOpenOption.TRUNCATE_EXISTING);
            } else {
                Files.write(tmp, data);
            }
            try {
                moveReplacing(tmp, path, true);
            } catch (IOException e) {
                remove(tmp);
                throw e;
            }
        }

        /** rename 覆盖。Windows 上目标文件正被别的进程打开读取时 (panel 轮询状态, agent 就在读这些协议文件)
         *  move 报拒绝访问 / 共享冲突, 属瞬时错误: 退避重试约 1s, 用尽仍失败才抛出 */
        private static void moveReplacing(Path from, Path to, boolean atomic) throws IOException {
            for (int attempt = 0; ; attempt++) {
                try {
                    if (atomic) {
                        try {
                            Files.move(from, to, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
                        } catch (java.nio.file.AtomicMoveNotSupportedException e) {
                            Files.move(from, to, StandardCopyOption.REPLACE_EXISTING);
                        }
                    } else {
                        Files.move(from, to, StandardCopyOption.REPLACE_EXISTING);
                    }
                    return;
                } catch (java.nio.file.FileSystemException e) {
                    if (attempt >= 12) {
                        throw e;
                    }
                    sleep(Math.min(25L * (attempt + 1), 100));
                }
            }
        }

        private static void writeJson(Path path, Object... kv) {
            try {
                atomicWrite(path, json(kv).getBytes(StandardCharsets.UTF_8));
            } catch (IOException e) {
                // 看护循环不因单个协议文件写失败中断: 只记日志
                logWarn("⚠️ 协议文件写入失败 " + path.getFileName() + ": " + e);
            }
        }

        /** 读协议文件里的一个标量字段 (只服务本类自己写出的扁平对象): 字符串取内容, 数字取字面量, 缺失返回 "" */
        private static String field(Path path, String key) {
            String text;
            try {
                text = new String(Files.readAllBytes(path), StandardCharsets.UTF_8);
            } catch (IOException e) {
                return "";
            }
            java.util.regex.Matcher m = FIELD_RE.matcher(text);
            while (m.find()) {
                if (m.group(1).equals(key)) {
                    return m.group(2) != null ? m.group(2).replace("\\\"", "\"").replace("\\\\", "\\") : m.group(3);
                }
            }
            return "";
        }

        private static long num(String literal) {
            try {
                return Long.parseLong(literal.trim());
            } catch (NumberFormatException e) {
                return 0;
            }
        }

        private static void remove(Path path) {
            try {
                Files.deleteIfExists(path);
            } catch (IOException ignored) {
                // 删不掉不影响主流程
            }
        }

        // 管理器日志分级 (对齐 py/js/go): 缺省阈值 3 仅输出 ERROR; 阈值取外层 resolveLogLevel()
        // (DOTENV = 真实环境变量 ∪ 启动 jar 同目录 .env, 与子进程日志同一口径), 输出格式不变
        private static void logAt(int level, String msg) {
            if (level < resolveLogLevel()) {
                return;
            }
            System.err.println("[kisama-manager] " + msg);
        }

        private static void log(String msg) { logAt(LOG_LEVEL_INFO, msg); }          // INFO: 正常生命周期
        private static void logWarn(String msg) { logAt(LOG_LEVEL_WARN, msg); }     // WARN: 可继续的降级
        private static void logError(String msg) { logAt(LOG_LEVEL_ERROR, msg); }   // ERROR: 启动与看护故障

        private static void sleep(long ms) {
            try {
                Thread.sleep(ms);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        // ---------- 管理器一侧: main 入口 → 单实例 / 遗留清理 / 载荷准备 → 看护循环 ----------

        static boolean hasAlone(String[] args) {
            for (String a : args) {
                if (ALONE.equals(a)) {
                    return true;
                }
            }
            return false;
        }

        static String[] withoutAlone(String[] args) {
            List<String> out = new ArrayList<>();
            for (String a : args) {
                if (!ALONE.equals(a)) {
                    out.add(a);
                }
            }
            return out.toArray(new String[0]);
        }

        static boolean signalled() {
            return SIGNALLED.get();
        }

        static int run(String[] userArgs) {
            Path launch = launchJar();
            if (launch == null) {
                logError("无法确定启动 jar (管理器模式需以 java -jar 方式启动); 单进程模式请加 --alone");
                return 2;
            }
            Supervisor s;
            try {
                Path data = dataDir();
                Files.createDirectories(data);
                s = new Supervisor(launch, data);
            } catch (IOException | RuntimeException e) {
                logError("数据目录不可用: " + e + "; 请检查 KSTORE 目录, 或改用 --alone 启动");
                return 2;
            }

            // ---- 单实例 + 清理上一任管理器遗留的子进程 (先于载荷刷新: 残留子进程可能正占用载荷文件) ----
            long other = num(field(s.fPid, "manager_pid"));
            if (other != 0 && other != s.myPid && pidAlive(other)
                    && sameProcess(other, launch, field(s.fPid, "manager_start"))) {
                logError("已有管理器在运行 (pid " + other + "), 本次退出; 多实例请为各实例指定不同的 KSTORE 目录");
                return 2;
            }
            long stale = num(field(s.fPid, "agent_pid"));
            if (stale != 0 && pidAlive(stale)) {
                if (sameProcess(stale, s.payload, field(s.fPid, "agent_start"))) {
                    log("清理上一任管理器遗留的子进程 (pid " + stale + ")");
                    terminatePid(stale);
                } else {
                    logWarn("登记的子进程 pid " + stale + " 已被其他进程复用, 不做清理");
                }
            }
            writeJson(s.fPid, "manager_pid", s.myPid, "manager_start", s.myStart);
            try {
                ensurePayload(launch, s.payload);
            } catch (IOException e) {
                logError("无法准备载荷 " + s.payload + ": " + e);
                remove(s.fPid);
                return 2;
            }
            s.cmd.add(javaBin());
            for (String a : ManagementFactory.getRuntimeMXBean().getInputArguments()) { // JVM 参数原样下传 (-Xmx / -D / -javaagent)
                if (!a.startsWith("-cp") && !a.startsWith("-classpath") && !a.startsWith("--class-path")) {
                    s.cmd.add(a);
                }
            }
            s.cmd.add("-jar");
            s.cmd.add(s.payload.toString());
            s.cmd.add(ALONE);
            s.cmd.addAll(Arrays.asList(userArgs));
            s.env.putAll(System.getenv());
            s.env.put("KISAMA_HOME", launch.getParent().toString()); // 启动 jar 所在目录 (.env 基准)
            s.env.put("KISAMA_MANAGED", s.data.toString());           // 协议目录: 子进程据此进入 managed 语义
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {   // TERM/INT: 收回子进程后 JVM 自行退出
                SIGNALLED.set(true);
                s.stopping = true;
                s.killChild();
            }, "kisama-manager-shutdown"));
            log("管理模式启动: 子进程 = " + s.payload + "; 数据目录 = " + s.data + "; 单进程启动请加 --alone");
            return s.loop(); // INFO: 缺省阈值 3 下不输出 (LOG_LEVEL=1 或 DEBUG=true 才显示)
        }

        /** 用户执行的那个 jar (java -jar 启动时即本类所在 jar); 无法确定返回 null */
        private static Path launchJar() {
            try {
                Path self = Paths.get(kisama.class.getProtectionDomain().getCodeSource().getLocation().toURI())
                        .toAbsolutePath().normalize();
                String name = self.getFileName() == null ? "" : self.getFileName().toString().toLowerCase(Locale.ROOT);
                return Files.isRegularFile(self) && name.endsWith(".jar") ? self : null;
            } catch (Exception e) {
                return null;
            }
        }

        /** 管理器数据目录 = KSTORE 根目录 (兼容旧语义 store.enc 路径取所在目录), 与 initTaskStore 的
         *  resolveSetting 同源 (真实环境变量 > 启动 jar 同目录 .env; 宿主烘焙值只在构造函数里, 管理器
         *  不构造 agent, 无从取得); off/0/none/false 或未设置取 $HOME/.tmp */
        private static Path dataDir() {
            String raw = DOTENV.getOrDefault("KSTORE", "").trim();
            String lower = raw.toLowerCase(Locale.ROOT);
            if (!(lower.isEmpty() || lower.equals("off") || lower.equals("0") || lower.equals("none") || lower.equals("false"))) {
                return kstoreRootDir(raw);
            }
            return Paths.get(taskStoreHomeDir(), ".tmp");
        }

        private static String javaBin() {
            String exe = System.getProperty("os.name", "").toLowerCase(Locale.ROOT).startsWith("windows") ? "java.exe" : "java";
            Path bin = Paths.get(System.getProperty("java.home"), "bin", exe);
            return Files.isRegularFile(bin) ? bin.toString()
                    : ProcessHandle.current().info().command().orElse("java");
        }

        /** 载荷缺失、或启动 jar 比载荷更新 (手工替换 jar 后重启) 时把启动 jar 复制为载荷; 热升级后载荷比启动 jar 新, 保持不动 */
        private static void ensurePayload(Path launch, Path payload) throws IOException {
            long src = Files.getLastModifiedTime(launch).toMillis();
            Long dst = Files.isRegularFile(payload) ? Files.getLastModifiedTime(payload).toMillis() : null;
            if (dst != null && dst >= src) {
                return;
            }
            Files.createDirectories(payload.getParent());
            Path tmp = payload.resolveSibling(payload.getFileName() + "." + pid() + ".tmp");
            Files.copy(launch, tmp, StandardCopyOption.REPLACE_EXISTING);
            moveReplacing(tmp, payload, false);
        }

        /** 进程创建标识 (防 pid 复用): 取启动时刻的 epoch 毫秒, 平台不支持时返回 "" */
        private static String procStart(long pid) {
            return ProcessHandle.of(pid).map(ProcessHandle::info).flatMap(ProcessHandle.Info::startInstant)
                    .map(i -> String.valueOf(i.toEpochMilli())).orElse("");
        }

        private static String cmdline(long pid) {
            return ProcessHandle.of(pid).map(ProcessHandle::info).flatMap(ProcessHandle.Info::commandLine).orElse("");
        }

        /** pid 是否仍是登记时的那个进程 (防 pid 复用误杀/误判): 有创建标识时比对创建标识, 否则退回比对命令行是否含路径的文件名 */
        private static boolean sameProcess(long pid, Path pathHint, String start) {
            if (start != null && !start.isEmpty()) {
                String current = procStart(pid);
                return !current.isEmpty() && current.equals(start);
            }
            return cmdline(pid).contains(pathHint.getFileName().toString());
        }

        private static boolean pidAlive(long pid) {
            return ProcessHandle.of(pid).map(ProcessHandle::isAlive).orElse(false);
        }

        /** 结束上一任遗留的子进程: 先 TERM 给 5s 宽限, 仍在则 KILL */
        private static void terminatePid(long pid) {
            ProcessHandle.of(pid).ifPresent(ProcessHandle::destroy);
            long end = System.nanoTime() + 5_000_000_000L;
            while (pidAlive(pid) && System.nanoTime() < end) {
                sleep(100);
            }
            ProcessHandle.of(pid).ifPresent(ProcessHandle::destroyForcibly);
        }

        /** 管理器主循环的全部可变状态; 一个进程只会有一个实例 */
        private static final class Supervisor {
            final long myPid = pid();
            final String myStart = procStart(myPid);
            final Path launch;
            final Path data;
            final Path fPid, fReady, fSwitch, fLast, fNew, fBak, payload;
            final List<String> cmd = new ArrayList<>();
            final Map<String, String> env = new HashMap<>();
            volatile Process child;
            volatile boolean stopping;
            boolean switchOK;
            /** 本轮拉起失败的具体原因 (拉起即败 / 未就绪超时), 只在切换窗口内写进 .last.reason */
            String failDetail;
            int fails;

            Supervisor(Path launch, Path data) {
                this.launch = launch;
                this.data = data;
                String base = "kisama-agent-" + END;
                fPid = data.resolve(base + ".pid");
                fReady = data.resolve(base + ".ready");
                fSwitch = data.resolve(base + ".switch");
                fLast = data.resolve(base + ".last");
                fNew = data.resolve(base + ".new");
                fBak = data.resolve(base + ".bak");
                payload = data.resolve(base).resolve("agent.jar");
            }

            int loop() {
                try {
                    while (!stopping) {
                        boolean gated = Files.exists(fSwitch);
                        try {
                            if (gated) {
                                // 切换窗口: 新版本落位后拉起, 由 runChild 做健康门控。暂存文件缺失同样按安装失败处理 ——
                                // 否则本轮会带着切换标记启动旧载荷, 稳定后被误记成一次成功的切换
                                String from = field(fSwitch, "from");
                                String to = field(fSwitch, "to");
                                String reason = Files.exists(fNew) ? installNew() : "暂存文件 .new 缺失";
                                if (reason == null) {
                                    log("⬆️ 安装新版本 " + to + " (原 " + from + " 已备份)");
                                } else {
                                    writeJson(fLast, "result", "failed", "from", from, "to", to, "reason", reason,
                                            "at", System.currentTimeMillis() / 1000);
                                    remove(fSwitch);
                                    logError("❌ 安装 " + to + " 失败: " + reason);
                                }
                                gated = Files.exists(fSwitch); // 安装失败时标记已清除, 本轮按普通启动处理
                            }
                            Object[] r = runChild(gated);
                            String outcome = (String) r[0];
                            int code = (Integer) r[1];
                            if ("stop".equals(outcome)) {
                                break;
                            }
                            if (gated && !switchOK) {
                                rollback(switchFailReason(code, failDetail));
                                fails = 0;
                                pause(1000);
                                continue;
                            }
                            if (code == EXIT_SWITCH) {
                                continue; // 子进程已备好 .new: 下一轮安装并门控
                            }
                            if (code == EXIT_RESTART) {
                                fails = 0;
                                pause(300);
                                continue;
                            }
                            fails++;
                            long delay = (long) Math.min(BACKOFF_MAX_S, Math.pow(2, Math.min(fails - 1, 6)));
                            logError("子进程已退出 (code=" + code + "), " + delay + " 秒后重启");
                            pause(delay * 1000);
                        } catch (Exception e) {
                            // 看护循环不能被单次异常打断 (否则子进程失去看护): 收回可能在跑的子进程; 切换窗口内
                            // 出错一律回滚, 保证在役的仍是经过验证的版本; 随后按崩溃退避重来
                            logError("管理器异常: " + e);
                            killChild();
                            if (gated && !switchOK) {
                                rollback("管理器异常: " + e);
                            }
                            fails++;
                            pause((long) Math.min(BACKOFF_MAX_S, Math.pow(2, Math.min(fails - 1, 6))) * 1000);
                        }
                    }
                } finally {
                    stopping = true;
                    killChild();
                    remove(fPid);
                    log("管理器已停止");
                }
                return 0;
            }

            /** 拉起并看护一次; 返回 {outcome, 退出码}, outcome ∈ exit / not_ready / rollback / stop */
            private Object[] runChild(boolean gated) {
                switchOK = false;
                failDetail = null;
                remove(fReady);
                Process p;
                try {
                    ProcessBuilder pb = new ProcessBuilder(cmd);
                    pb.environment().putAll(env);
                    p = pb.inheritIO().start(); // stdio 全继承: 日志照旧, KMODE=1 的 stdin 照旧
                } catch (IOException e) {
                    logError("无法拉起子进程: " + e);
                    failDetail = "无法拉起: " + e; // 原因留给切换窗口写进 .last.reason (控制端读不到管理器 stderr)
                    return new Object[]{"not_ready", -1};
                }
                child = p;
                long childPid = p.pid();
                writeJson(fPid, "manager_pid", myPid, "manager_start", myStart,
                        "agent_pid", childPid, "agent_start", procStart(childPid));
                long started = System.nanoTime();
                Long readyAt = null;
                while (!stopping) {
                    if (!p.isAlive()) {
                        int code = p.exitValue();
                        if (readyAt == null) {
                            logError("子进程启动失败 (未就绪即退出, code=" + code + ")");
                            return new Object[]{"not_ready", code};
                        }
                        if (gated && !switchOK) {
                            return new Object[]{"rollback", code};
                        }
                        return new Object[]{"exit", code};
                    }
                    long now = System.nanoTime();
                    if (readyAt == null) {
                        if (num(field(fReady, "pid")) == childPid) {
                            readyAt = now;
                        } else if (now - started > READY_TIMEOUT_MS * 1_000_000L) {
                            logError("子进程 " + (now - started) / 1_000_000_000L + " 秒内未就绪, 终止后重试");
                            failDetail = "未能在 " + READY_TIMEOUT_MS / 1000 + " 秒内就绪";
                            killChild();
                            return new Object[]{"not_ready", -1};
                        }
                    } else {
                        if (gated && !switchOK && now - readyAt >= STABLE_WINDOW_MS * 1_000_000L) {
                            switchOK = true;
                            String from = field(fSwitch, "from");
                            String to = field(fSwitch, "to");
                            remove(fSwitch);
                            writeJson(fLast, "result", "ok", "from", from, "to", to, "at", System.currentTimeMillis() / 1000);
                            fails = 0;
                            log("✅ 已切换到 " + to + " (原 " + from + ")");
                        }
                        if (now - readyAt >= STABLE_RESET_MS * 1_000_000L) {
                            fails = 0;
                        }
                    }
                    sleep(250);
                }
                killChild();
                return new Object[]{"stop", 0};
            }

            /**
             * 切换窗口内失败时写进 .last.reason 的文案 (go / py / js 的同名实现): 拉起即败带 OS 错误原文、未就绪写超时秒数、
             * 普通退出写退出码。控制端只能读到协议文件, 管理器 stderr 在容器平台上通常拿不到 —— 此前拉起失败与就绪超时
             * 共用一句"未能在 N 秒内稳定运行", 与事实不符。JVM 看不到信号 (Process.exitValue 对信号致死只给 128+信号号),
             * 故不区分信号致死。
             */
            private String switchFailReason(int code, String detail) {
                if (detail != null) {
                    return "新版本" + detail;
                }
                return "新版本启动后退出 (code=" + code + ")";
            }

            private void killChild() {
                Process p = child;
                if (p == null || !p.isAlive()) {
                    return;
                }
                p.destroy();
                try {
                    if (!p.waitFor(STOP_GRACE_MS, TimeUnit.MILLISECONDS)) {
                        p.destroyForcibly().waitFor();
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    p.destroyForcibly();
                }
            }

            /** 现载荷 → .bak, .new → 载荷 (rename 原子落位); 返回 null 表示成功, 否则为失败原因 */
            private String installNew() {
                // 现载荷 → .bak, .new → 载荷 (rename 落位, 遇瞬时占用自动重试); 返回 null 表示成功
                Path tmp = fBak.resolveSibling(fBak.getFileName() + "." + myPid + ".tmp");
                try {
                    Files.copy(payload, tmp, StandardCopyOption.REPLACE_EXISTING);
                    moveReplacing(tmp, fBak, false);
                    moveReplacing(fNew, payload, false);
                    return null;
                } catch (IOException e) {
                    return String.valueOf(e);
                }
            }

            private void rollback(String reason) {
                // 回滚自身也不能抛: 它会在看护循环的异常兜底里被调用
                try {
                    String from = field(fSwitch, "from");
                    String to = field(fSwitch, "to");
                    writeJson(fLast, "result", "rolled_back", "from", from, "to", to, "reason", reason,
                            "at", System.currentTimeMillis() / 1000);
                    if (Files.exists(fBak)) {
                        try {
                            moveReplacing(fBak, payload, false);
                        } catch (IOException e) {
                            logError("⚠️ 回滚失败, 无法还原上一版: " + e);
                        }
                    }
                    remove(fSwitch);
                    logError("⏪ 切换到 " + to + " 失败 (" + reason + "), 已回滚到 " + from);
                } catch (Exception e) {
                    logError("⚠️ 回滚过程出错: " + e);
                }
            }

            /** 可被停止信号立即打断的休眠 */
            private void pause(long ms) {
                long end = System.nanoTime() + ms * 1_000_000L;
                while (!stopping && System.nanoTime() < end) {
                    sleep(50);
                }
            }
        }
    }

    public static void main(String[] args) throws Exception {
        if (!Manager.hasAlone(args)) {
            // 管理器模式 (0.7.3, docs/API.MD 十五): 到此为止, 不构造 agent (第三方依赖 / 配置 / 路由一概不执行),
            // 由 Manager 拉起 "java -jar <载荷> --alone" 子进程并看护; 单进程启动请带 --alone
            int code = Manager.run(Manager.withoutAlone(args));
            if (code != 0) {
                System.exit(code);
            } else if (!Manager.signalled()) {
                Runtime.getRuntime().halt(0); // 外层类静态初始化若留下非守护线程, 也不让空转的管理器进程滞留
            }
            return;
        }
        kisama agent = new kisama();
        agent.start();
        Thread.currentThread().join();
    }

    // ==================== 宿主自适配控制台通道 (Bukkit/Paper System.out Nag 规避) ====================
    // Paper 会对插件类直写 System.out/err.print 打 Nag 警告。类加载时探测 Bukkit 宿主: 命中则自动把控制台输出
    // 切换到服务端 JUL logger (反射取 Bukkit.getLogger(), 零编译期 Bukkit 依赖); 独立运行保持 System.out/err 直写
    // (对齐 py/go/js)。宿主可通过 setConsoleSink 显式覆盖自适配通道 (显式注入优先)。
    public interface ConsoleSink {
        void out(String line);   // 原 System.out 通道
        void err(String line);   // 原 System.err 通道
        void trace(Throwable t); // 原 printStackTrace 通道
    }

    private static volatile ConsoleSink consoleSink = detectHostSink();

    // 宿主显式注入输出通道, 优先于 Bukkit 自适配; standalone 无需调用
    public static void setConsoleSink(ConsoleSink sink) {
        consoleSink = sink;
    }

    // 运行时探测 Bukkit/Paper 宿主: Bukkit.getLogger() 返回 JDK JUL Logger, 可直接强转; 任意异常兜底回退默认通道
    private static ConsoleSink detectHostSink() {
        try {
            Class<?> bukkit = Class.forName("org.bukkit.Bukkit");
            final java.util.logging.Logger jul = (java.util.logging.Logger) bukkit.getMethod("getLogger").invoke(null);
            return new ConsoleSink() {
                @Override
                public void out(String line) {
                    jul.info(line);
                }

                @Override
                public void err(String line) {
                    jul.severe(line);
                }

                @Override
                public void trace(Throwable t) {
                    jul.log(java.util.logging.Level.SEVERE, "", t);
                }
            };
        } catch (Throwable ignored) {
            return null; // 非 Bukkit 宿主: 保持 System.out/err 直写
        }
    }

    // 控制台统一出口 (实例/静态代码共用): 有 sink 走 sink, 否则按原通道直写
    public static void consoleOut(String line) {
        ConsoleSink sink = consoleSink;
        if (sink != null) {
            sink.out(line);
            return;
        }
        System.out.println(line);
        System.out.flush();
    }

    public static void consoleErr(String line) {
        ConsoleSink sink = consoleSink;
        if (sink != null) {
            sink.err(line);
            return;
        }
        System.err.println(line);
    }

    public static void consoleTrace(Throwable t) {
        ConsoleSink sink = consoleSink;
        if (sink != null) {
            sink.trace(t);
            return;
        }
        t.printStackTrace();
    }

    // ==================== 辅助方法 (原 static 方法改造为实例方法) ====================
    public void log(String message) {
        logAt(LOG_LEVEL_INFO, message);
    }

    // DEBUG 级日志: LOG_LEVEL=0 或 DEBUG=true 时输出
    public void logDebug(String message) {
        logAt(LOG_LEVEL_DEBUG, message);
    }

    // WARN 级日志: LOG_LEVEL<=2 时输出
    public void logWarn(String message) {
        logAt(LOG_LEVEL_WARN, message);
    }

    // ERROR 级日志: 缺省阈值 (3) 下仍输出, 分流 stderr (对齐 py/go)
    public void logError(String message) {
        logAt(LOG_LEVEL_ERROR, message);
    }

    // 四级阈值输出 (对齐 js/go Logger): level >= logLevel 才输出, 统一带 [级别] 前缀
    private void logAt(int level, String message) {
        if (level < this.logLevel) {
            return;
        }
        String line = "[" + LOG_LEVEL_NAMES[level] + "] " + message;
        if (level == LOG_LEVEL_ERROR) {
            consoleErr(line);
        } else {
            consoleOut(line);
        }
    }

    private String getKeyWithFallback(String envVarName, String filename, String hardcodedDefault) {
        String envValue = DOTENV.get(envVarName);
        if (envValue != null && !envValue.isBlank()) {
            return envValue.trim();
        }
        String fileValue = readKeyFile(filename);
        if (fileValue != null && !fileValue.isBlank()) {
            return fileValue;
        }
        return hardcodedDefault;
    }

    // FILE_ROOT 校验: 候选目录必须真实存在，全部无效时降级到 user.dir (不自动创建，避免文件接口逐请求报错)
    private String resolveSafeFileRoot() {
        String root = DOTENV.get("FILE_ROOT");
        if (root != null && !root.isBlank()) {
            if (Files.isDirectory(Path.of(root))) {
                return root;
            }
            consoleErr("[WARN-INIT] ⚠️ FILE_ROOT 指向的目录不存在: " + root + ", 降级到工作目录");
        }
        String cwd = System.getProperty("user.dir");
        if (cwd != null && Files.isDirectory(Path.of(cwd))) {
            return cwd;
        }
        return ".";
    }

    // 路径归属校验: 判断目标经真实路径解析后是否仍位于 base 目录之内 (解压时防 zip-slip)。
    // 对尚不存在的目标 (解压写出路径), 校验其最深已存在祖先的 real path。
    private static boolean isPathInsideDirectory(Path p, Path base) {
        try {
            Path baseReal = base.toAbsolutePath().toRealPath();
            Path abs = p.toAbsolutePath().normalize();
            Path probe = abs;
            // NOFOLLOW 让悬空链接也作为已存在祖先参与 realpath 校验, 避免经链接把写入引到目标目录外。
            while (!Files.exists(probe, LinkOption.NOFOLLOW_LINKS)) {
                Path parent = probe.getParent();
                if (parent == null) return false;
                probe = parent;
            }
            Path realProbe = probe.toRealPath();
            if (!realProbe.startsWith(baseReal)) return false;
            Path remainder = probe.relativize(abs);
            for (Path part : remainder) {
                if (part.toString().equals("..")) return false;
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // ========== File API 契约辅助 (G-1/G-2/G-3) ==========

    private static String fileExceptionMessage(Throwable ex) {
        String message = ex.getMessage();
        return message == null || message.isEmpty() ? ex.toString() : message;
    }

    // Windows 对 file/child 可能只报 ENOENT; 识别中间文件祖先, 避免把真实 ENOTDIR 误记成缺项。
    private static boolean hasNonDirectoryAncestor(Path path) {
        Path probe = path.getParent();
        while (probe != null) {
            try {
                return !Files.readAttributes(probe, BasicFileAttributes.class).isDirectory();
            } catch (NoSuchFileException e) {
                probe = probe.getParent();
            } catch (Exception e) {
                return false;
            }
        }
        return false;
    }

    private static Map<String, Object> fileBatchItem(String from, String to, String status, String error) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("from", from);
        result.put("to", to);
        result.put("status", status);
        if (error != null) {
            result.put("error", error);
            result.put("message", error); // 旧调用方 message 兼容
        }
        return result;
    }

    // 非空全成功=ok; 部分成功=partial; 空批次或零成功=error。HTTP 状态由路由保持 200。
    static Map<String, Object> fileBatchResponse(List<Map<String, Object>> results) {
        int total = results.size();
        int success = 0;
        for (Map<String, Object> result : results) {
            if ("ok".equals(result.get("status"))) success++;
        }
        String status;
        String message = "";
        if (total > 0 && success == total) {
            status = "ok";
        } else if (total == 0) {
            status = "error";
            message = "No operations requested";
        } else if (success == 0) {
            status = "error";
            message = "All " + total + " operations failed";
        } else {
            status = "partial";
            message = (total - success) + " of " + total + " operations failed";
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", status);
        response.put("total", total);
        response.put("success", success);
        response.put("results", results);
        if (!message.isEmpty()) response.put("message", message);
        return response;
    }

    // 与 Go errnoName 对齐: 同时识别异常类型与平台错误文本, 并检查 cause 链。
    static String fileErrorReason(Throwable error) {
        if (error == null) return "unknown";
        boolean permission = false, notDirectory = false, exists = false, notFound = false, noSpace = false;
        StringBuilder messages = new StringBuilder();
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            permission |= cause instanceof AccessDeniedException || cause instanceof SecurityException;
            notDirectory |= cause instanceof NotDirectoryException;
            exists |= cause instanceof FileAlreadyExistsException;
            notFound |= cause instanceof NoSuchFileException;
            String message = cause.getMessage();
            if (message != null) messages.append(message).append('\n');
        }
        String text = messages.toString().toLowerCase(Locale.ROOT);
        noSpace = text.contains("no space left") || text.contains("enospc");
        if (text.contains("read-only file system")) return "read_only_file_system";
        if (permission || text.contains("permission denied")) return "permission_denied";
        if (notDirectory || text.contains("not a directory")) return "not_a_directory";
        if (exists || text.contains("file exists")) return "file_exists";
        if (notFound || text.contains("no such file")) return "not_found";
        if (noSpace) return "no_space";
        return "unknown";
    }

    private static Map<String, Object> fileErrorResponse(String message, Throwable error) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "error");
        response.put("error", message);
        response.put("message", message);
        response.put("reason", fileErrorReason(error));
        return response;
    }

    private static Map<String, Object> rawFileErrorResponse(String message, Throwable error) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "error");
        response.put("completed", false);
        response.put("error", message);
        response.put("message", message);
        response.put("reason", fileErrorReason(error));
        return response;
    }

    private Map<String, Object> fileBatchEntry(String from, String to, boolean copy) {
        Path src;
        Path dst;
        try {
            src = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(from).normalize();
            dst = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(to).normalize();
        } catch (Exception ex) {
            return fileBatchItem(from, to, "failed", fileExceptionMessage(ex));
        }
        try {
            // NOFOLLOW_LINKS 与 Go os.Lstat 对齐: 悬空链接也算存在, 由实际操作报告失败。
            Files.readAttributes(src, BasicFileAttributes.class, LinkOption.NOFOLLOW_LINKS);
        } catch (NoSuchFileException ex) {
            return fileBatchItem(from, to, "skipped", "source not found");
        } catch (Exception ex) {
            return fileBatchItem(from, to, "failed", fileExceptionMessage(ex));
        }

        Path parent = dst.getParent();
        if (parent != null) {
            try {
                Path ancestor = parent;
                while (!Files.exists(ancestor, LinkOption.NOFOLLOW_LINKS)) {
                    Path next = ancestor.getParent();
                    if (next == null) throw new NoSuchFileException(ancestor.toString());
                    ancestor = next;
                }
                BasicFileAttributes attrs = Files.readAttributes(ancestor, BasicFileAttributes.class);
                if (!attrs.isDirectory()) {
                    return fileBatchItem(from, to, "denied", "destination parent is not a directory");
                }
                Files.createDirectories(parent);
            } catch (NoSuchFileException ex) {
                // 最深祖先为悬空链接时同样不是可用的目标父目录。
                return fileBatchItem(from, to, "denied", "destination parent is not a directory");
            } catch (Exception ex) {
                return fileBatchItem(from, to, "failed", fileExceptionMessage(ex));
            }
        }

        try {
            if (copy) {
                if (Files.isDirectory(src, LinkOption.NOFOLLOW_LINKS)) {
                    if (isDestinationWithinSource(src, dst)) {
                        throw new IOException("destination is inside source directory");
                    }
                    copyDirectoryTree(src, dst);
                } else {
                    Files.copy(src, dst, LinkOption.NOFOLLOW_LINKS);
                }
            } else {
                Files.move(src, dst);
            }
            return fileBatchItem(from, to, "ok", null);
        } catch (Exception ex) {
            return fileBatchItem(from, to, "failed", fileExceptionMessage(ex));
        }
    }

    // 防止把目录复制到自身 (含经 symlink 解析后落入自身) 造成无界递归。
    private static boolean isDestinationWithinSource(Path src, Path dst) {
        Path source = src.toAbsolutePath().normalize();
        Path destination = dst.toAbsolutePath().normalize();
        if (destination.startsWith(source)) return true;
        try {
            Path sourceReal = source.toRealPath();
            Path probe = destination;
            while (!Files.exists(probe, LinkOption.NOFOLLOW_LINKS)) {
                Path next = probe.getParent();
                if (next == null) return false;
                probe = next;
            }
            return probe.toRealPath().startsWith(sourceReal);
        } catch (IOException ex) {
            return false;
        }
    }

    private static void copyDirectoryTree(Path src, Path dst) throws IOException {
        Files.walkFileTree(src, new SimpleFileVisitor<Path>() {
            @Override
            public FileVisitResult preVisitDirectory(Path dir, BasicFileAttributes attrs) throws IOException {
                Files.createDirectories(dst.resolve(src.relativize(dir)));
                return FileVisitResult.CONTINUE;
            }

            @Override
            public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                // 不跟随目录树内的符号链接: 原样复制链接本身, 防止把链接目标的大量内容带入副本。
                Files.copy(file, dst.resolve(src.relativize(file)), LinkOption.NOFOLLOW_LINKS);
                return FileVisitResult.CONTINUE;
            }
        });
    }

    private static String readLinuxMountInfo() {
        if (!System.getProperty("os.name", "").toLowerCase(Locale.ROOT).contains("linux")) return null;
        try {
            return new String(Files.readAllBytes(Paths.get("/proc/self/mountinfo")), StandardCharsets.UTF_8);
        } catch (Exception ignored) {
            return null;
        }
    }

    private static String decodeMountInfoField(String value) {
        StringBuilder decoded = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char ch = value.charAt(i);
            if (ch == '\\' && i + 3 < value.length()) {
                String escaped = value.substring(i + 1, i + 4);
                if (escaped.equals("040")) decoded.append(' ');
                else if (escaped.equals("011")) decoded.append('\t');
                else if (escaped.equals("012")) decoded.append('\n');
                else if (escaped.equals("134")) decoded.append('\\');
                else {
                    decoded.append(ch);
                    continue;
                }
                i += 3;
            } else {
                decoded.append(ch);
            }
        }
        return decoded.toString();
    }

    // mountinfo 使用 POSIX 路径; 在 Windows 测试环境下也不能按宿主 Path 规则解析反斜杠。
    private static String normalizeMountPath(String path) {
        if (path == null || !path.startsWith("/")) return null;
        Deque<String> parts = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!parts.isEmpty()) parts.removeLast();
            } else {
                parts.addLast(part);
            }
        }
        return parts.isEmpty() ? "/" : "/" + String.join("/", parts);
    }

    // target 必须已 toRealPath; 返回 null 表示未知, false 表示命中 rw 挂载。
    static Boolean mountReadOnlyFromMountInfo(String target, String mountInfo) {
        String normalizedTarget = normalizeMountPath(target);
        if (normalizedTarget == null || mountInfo == null || mountInfo.isEmpty()) return null;
        int bestLength = -1;
        Boolean result = null;
        for (String line : mountInfo.split("\\r?\\n")) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) continue;
            String[] fields = trimmed.split("\\s+");
            if (fields.length < 6) continue;
            String mountPoint = normalizeMountPath(decodeMountInfoField(fields[4]));
            if (mountPoint == null) continue;
            String prefix = mountPoint.equals("/") ? "/" : mountPoint + "/";
            if (!normalizedTarget.equals(mountPoint) && !normalizedTarget.startsWith(prefix)) continue;
            if (mountPoint.length() <= bestLength) continue;
            boolean readOnly = false;
            for (String option : fields[5].split(",")) {
                if (option.equals("ro")) {
                    readOnly = true;
                    break;
                }
            }
            result = readOnly;
            bestLength = mountPoint.length();
        }
        return result;
    }

    // ========== File ZIP/Unzip (0.5.4, docs/API.MD 端点 12.1/12.2) ==========

    // 限额: 条目数 / 解压总 uncompressed 字节; files 列表最多返回条数
    private static final int ZIP_MAX_ENTRIES = 20000;
    private static final long ZIP_MAX_TOTAL_BYTES = 512L * 1024 * 1024;
    private static final int ZIP_MAX_LISTED_FILES = 500;

    // 输出 ZIP 的真实 I/O 故障与单个源文件读取故障分开: 前者整体 500, 后者逐项 error。
    private static final class FileOperationError extends RuntimeException {
        FileOperationError(String message, Throwable cause) {
            super(message, cause);
        }
    }

    private static final class ZipSourceReadError extends IOException {
        ZipSourceReadError(Throwable cause) {
            super(cause.getMessage(), cause);
        }
    }

    private static final class ZipEntryLimitReached extends RuntimeException {
    }

    private String fileOperationHalt(String message, Throwable error) {
        halt(500, this.gson.toJson(fileErrorResponse(message, error)));
        return "";
    }

    // 以 FILE_ROOT 为基准的相对显示路径 (根外带 ../, 根显示为 ".")
    private String relDisplay(Path p) {
        try {
            String rel = Paths.get(this.FILE_ROOT).toAbsolutePath().relativize(p.toAbsolutePath()).toString();
            return rel.isEmpty() ? "." : rel;
        } catch (Exception e) {
            return p.toString();
        }
    }

    private Map<String, Object> zipItemRes(String item, String status, int added) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("item", item);
        r.put("status", status);
        r.put("added", added);
        return r;
    }

    private Map<String, Object> zipItemError(String item, int added, Throwable error) {
        Map<String, Object> r = zipItemRes(item, "error", added);
        r.put("error", fileExceptionMessage(error));
        r.put("reason", fileErrorReason(error));
        return r;
    }

    private static void zipPutNextEntry(ZipOutputStream zos, ZipEntry entry) throws IOException {
        try {
            zos.putNextEntry(entry);
        } catch (Exception e) {
            throw new FileOperationError("Failed to write zip", e);
        }
    }

    private static void zipWrite(ZipOutputStream zos, byte[] data, int offset, int length) throws IOException {
        try {
            zos.write(data, offset, length);
        } catch (Exception e) {
            throw new FileOperationError("Failed to write zip", e);
        }
    }

    private static void zipCloseEntry(ZipOutputStream zos) throws IOException {
        try {
            zos.closeEntry();
        } catch (Exception e) {
            throw new FileOperationError("Failed to write zip", e);
        }
    }

    // 只包装源输入侧故障; zos.write 的故障不经过此流, 仍由 FileOperationError 整体上抛。
    private static InputStream openZipSource(Path file) throws IOException {
        try {
            return new FilterInputStream(Files.newInputStream(file)) {
                @Override
                public int read() throws IOException {
                    try {
                        return super.read();
                    } catch (IOException | SecurityException e) {
                        throw new ZipSourceReadError(e);
                    }
                }

                @Override
                public int read(byte[] b, int off, int len) throws IOException {
                    try {
                        return super.read(b, off, len);
                    } catch (IOException | SecurityException e) {
                        throw new ZipSourceReadError(e);
                    }
                }

                @Override
                public void close() throws IOException {
                    try {
                        super.close();
                    } catch (IOException | SecurityException e) {
                        throw new ZipSourceReadError(e);
                    }
                }
            };
        } catch (IOException | SecurityException e) {
            throw new ZipSourceReadError(e);
        }
    }

    private void zipPutFile(ZipOutputStream zos, Path file, String entryName) throws IOException {
        ZipEntry entry = new ZipEntry(entryName.replace('\\', '/'));
        try {
            entry.setTime(Files.getLastModifiedTime(file).toMillis());
        } catch (IOException | SecurityException e) {
            throw new ZipSourceReadError(e);
        }
        zipPutNextEntry(zos, entry);
        ZipSourceReadError sourceError = null;
        try (InputStream in = openZipSource(file)) {
            byte[] buffer = new byte[64 * 1024];
            int count;
            while ((count = in.read(buffer)) >= 0) {
                if (count > 0) zipWrite(zos, buffer, 0, count);
            }
        } catch (ZipSourceReadError e) {
            sourceError = e;
        }
        try {
            // 源读取中途失败也要结束当前条目, 后续结果项才能继续写入。
            zipCloseEntry(zos);
        } catch (FileOperationError e) {
            if (sourceError != null) e.addSuppressed(sourceError);
            throw e;
        }
        if (sourceError != null) throw sourceError;
    }

    private void zipPutDir(ZipOutputStream zos, Path dir, String entryName) throws IOException {
        ZipEntry entry = new ZipEntry(entryName.replace('\\', '/') + "/"); // 目录条目带尾 / 保留空目录
        try {
            entry.setTime(Files.getLastModifiedTime(dir).toMillis());
        } catch (IOException | SecurityException e) {
            throw new ZipSourceReadError(e);
        }
        zipPutNextEntry(zos, entry);
        zipCloseEntry(zos);
    }

    // 压缩 ZIP: 父目录自动创建、已存在时覆盖重建 (等价 zip -r); 源读取故障逐项 error, 输出故障整体 500。
    private String fileZipImpl(Map<String, Object> body) {
        if (body == null || body.get("path") == null || body.get("path").toString().isBlank()) {
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "path required")));
        }
        Object itemsObj = body.get("items");
        if (!(itemsObj instanceof List) || ((List<?>) itemsObj).isEmpty()) {
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "items required (non-empty array)")));
        }
        List<?> items = (List<?>) itemsObj;
        boolean flat = Boolean.TRUE.equals(body.get("flat"));

        Path zipPath = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(Objects.toString(body.get("path"))).normalize();
        BasicFileAttributes zipAttrs = null;
        try {
            zipAttrs = Files.readAttributes(zipPath, BasicFileAttributes.class);
        } catch (NoSuchFileException ignored) {
        } catch (Exception e) {
            return fileOperationHalt("Failed to create zip", e);
        }
        if (zipAttrs != null && zipAttrs.isDirectory()) {
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "Target is a directory")));
        }
        try {
            if (zipPath.getParent() != null) Files.createDirectories(zipPath.getParent());
            Files.deleteIfExists(zipPath);
        } catch (Exception e) {
            return fileOperationHalt("Failed to create zip", e);
        }

        List<Map<String, Object>> results = new ArrayList<>();
        int addedTotal = 0;
        boolean truncated = false;
        int[] used = {0};

        try (ZipOutputStream zos = new ZipOutputStream(Files.newOutputStream(zipPath))) {
            for (Object itemObj : items) {
                String item = Objects.toString(itemObj, "");
                if (truncated) {
                    results.add(zipItemRes(item, "skipped", 0));
                    continue;
                }
                Path src;
                try {
                    src = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(item).normalize();
                } catch (Exception e) {
                    results.add(zipItemError(item, 0, e));
                    continue;
                }
                BasicFileAttributes attrs;
                try {
                    attrs = Files.readAttributes(src, BasicFileAttributes.class);
                } catch (NoSuchFileException e) {
                    if (hasNonDirectoryAncestor(src)) {
                        results.add(zipItemError(item, 0, new NotDirectoryException(src.toString())));
                    } else {
                        results.add(zipItemRes(item, "not_found", 0));
                    }
                    continue;
                } catch (Exception e) {
                    results.add(zipItemError(item, 0, e));
                    continue;
                }
                int[] added = {0};
                String topName = src.getFileName() == null ? "item" : src.getFileName().toString();
                if (attrs.isRegularFile()) {
                    if (used[0] >= ZIP_MAX_ENTRIES) {
                        truncated = true;
                        results.add(zipItemRes(item, "skipped", 0));
                        continue;
                    }
                    try {
                        zipPutFile(zos, src, topName);
                    } catch (FileOperationError e) {
                        throw e;
                    } catch (Exception e) {
                        results.add(zipItemError(item, 0, e));
                        continue;
                    }
                    used[0]++;
                    added[0] = 1;
                } else if (attrs.isDirectory()) {
                    // 不传 FOLLOW_LINKS: walkFileTree 默认不跟随链接; 嵌套链接必须作为真实故障逐项记录。
                    String base = flat ? "" : topName;
                    String status = "ok";
                    Exception itemError = null;
                    try {
                        Files.walkFileTree(src, new SimpleFileVisitor<Path>() {
                            @Override
                            public FileVisitResult preVisitDirectory(Path dir, BasicFileAttributes dirAttrs) throws IOException {
                                if (dir.equals(src)) return FileVisitResult.CONTINUE;
                                if (used[0] >= ZIP_MAX_ENTRIES) throw new ZipEntryLimitReached();
                                String rel = src.relativize(dir).toString();
                                String name = base.isEmpty() ? rel : base + "/" + rel;
                                zipPutDir(zos, dir, name);
                                used[0]++;
                                return FileVisitResult.CONTINUE;
                            }

                            @Override
                            public FileVisitResult visitFile(Path file, BasicFileAttributes fileAttrs) throws IOException {
                                String rel = src.relativize(file).toString();
                                if (fileAttrs.isSymbolicLink()) {
                                    throw new IOException("symbolic link not supported: " + rel);
                                }
                                if (!fileAttrs.isRegularFile()) {
                                    throw new IOException("Unsupported file type: " + rel);
                                }
                                if (used[0] >= ZIP_MAX_ENTRIES) throw new ZipEntryLimitReached();
                                String name = base.isEmpty() ? rel : base + "/" + rel;
                                zipPutFile(zos, file, name);
                                used[0]++;
                                added[0]++;
                                return FileVisitResult.CONTINUE;
                            }

                            @Override
                            public FileVisitResult visitFileFailed(Path file, IOException exc) throws IOException {
                                throw exc;
                            }
                        });
                    } catch (ZipEntryLimitReached e) {
                        status = "partial";
                        truncated = true;
                    } catch (FileOperationError e) {
                        throw e;
                    } catch (Exception e) {
                        itemError = e;
                    }
                    addedTotal += added[0];
                    results.add(itemError == null
                            ? zipItemRes(item, status, added[0])
                            : zipItemError(item, added[0], itemError));
                    continue;
                } else {
                    results.add(zipItemError(item, 0, new IOException("Unsupported file type")));
                    continue;
                }
                addedTotal += added[0];
                results.add(zipItemRes(item, "ok", added[0]));
            }
        } catch (FileOperationError e) {
            return fileOperationHalt(fileExceptionMessage(e), e);
        } catch (Exception e) {
            return fileOperationHalt("Failed to create zip", e);
        }

        long size;
        try {
            size = Files.size(zipPath);
        } catch (Exception e) {
            return fileOperationHalt("Failed to stat zip", e);
        }
        int failedItems = 0;
        int successfulItems = 0;
        for (Map<String, Object> result : results) {
            if ("error".equals(result.get("status"))) failedItems++;
            if ("ok".equals(result.get("status")) || "partial".equals(result.get("status"))) successfulItems++;
        }
        String status;
        String message = "";
        if (results.isEmpty()) {
            status = "error";
            message = "No items processed";
        } else if (failedItems == 0) {
            status = "ok";
        } else {
            status = successfulItems > 0 ? "partial" : "error";
            message = failedItems + " of " + results.size() + " items failed";
        }
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("status", status);
        resp.put("path", relDisplay(zipPath));
        resp.put("entries", addedTotal);
        resp.put("size", size);
        resp.put("results", results);
        if (!message.isEmpty()) resp.put("message", message);
        return this.gson.toJson(resp);
    }

    private static boolean isEncryptedZipEntry(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            String message = cause.getMessage();
            if (message != null && message.toLowerCase(Locale.ROOT).contains("encrypted")) return true;
        }
        return false;
    }

    private static boolean isUnsupportedZipMethod(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            String message = cause.getMessage();
            if (message != null && message.toLowerCase(Locale.ROOT).contains("compression method")) return true;
        }
        return false;
    }

    private static final class ZipCentralEntry {
        final long offset;
        final boolean encrypted;

        ZipCentralEntry(long offset, boolean encrypted) {
            this.offset = offset;
            this.encrypted = encrypted;
        }
    }

    private static final class FileZipSource implements AutoCloseable {
        final ZipFile zipFile;
        final Path temporary;
        final boolean[] encryptedEntries;
        int index;

        FileZipSource(ZipFile zipFile, Path temporary, boolean[] encryptedEntries) {
            this.zipFile = zipFile;
            this.temporary = temporary;
            this.encryptedEntries = encryptedEntries;
        }

        boolean consumeEncryptedFlag() {
            return encryptedEntries != null && encryptedEntries[index++];
        }

        @Override
        public void close() throws IOException {
            IOException failure = null;
            try {
                zipFile.close();
            } catch (IOException e) {
                failure = e;
            }
            if (temporary != null) {
                try {
                    Files.deleteIfExists(temporary);
                } catch (IOException e) {
                    if (failure == null) failure = e;
                    else failure.addSuppressed(e);
                }
            }
            if (failure != null) throw failure;
        }
    }

    private static int findZipEocd(byte[] tail) {
        for (int i = tail.length - 22; i >= 0; i--) {
            if (ByteBuffer.wrap(tail, i, 4).order(java.nio.ByteOrder.LITTLE_ENDIAN).getInt() != 0x06054b50) continue;
            int commentLength = Short.toUnsignedInt(ByteBuffer.wrap(tail)
                    .order(java.nio.ByteOrder.LITTLE_ENDIAN).getShort(i + 20));
            if (i + 22 + commentLength == tail.length) return i;
        }
        return -1;
    }

    // JDK ZipFile 会因任一条目加密而拒绝整个归档; 读取中央目录标记, 仅在临时副本清除该位后再交给 ZipFile。
    private static List<ZipCentralEntry> readZipCentralEntries(Path path) throws IOException {
        try (RandomAccessFile file = new RandomAccessFile(path.toFile(), "r")) {
            long length = file.length();
            if (length < 22) throw new ZipException("Zip central directory not found");
            int tailLength = (int) Math.min(length, 22 + 65535);
            byte[] tail = new byte[tailLength];
            file.seek(length - tailLength);
            file.readFully(tail);
            int eocd = findZipEocd(tail);
            if (eocd < 0) throw new ZipException("Zip central directory not found");
            ByteBuffer tailBuffer = ByteBuffer.wrap(tail).order(java.nio.ByteOrder.LITTLE_ENDIAN);
            long count = Short.toUnsignedInt(tailBuffer.getShort(eocd + 10));
            long centralSize = Integer.toUnsignedLong(tailBuffer.getInt(eocd + 12));
            long centralOffset = Integer.toUnsignedLong(tailBuffer.getInt(eocd + 16));
            if (count == 0xffffL || centralSize == 0xffffffffL || centralOffset == 0xffffffffL) {
                long locator = length - tailLength + eocd - 20;
                if (locator < 0) throw new ZipException("Zip64 locator not found");
                byte[] locatorBytes = new byte[20];
                file.seek(locator);
                file.readFully(locatorBytes);
                ByteBuffer locatorBuffer = ByteBuffer.wrap(locatorBytes).order(java.nio.ByteOrder.LITTLE_ENDIAN);
                if (locatorBuffer.getInt(0) != 0x07064b50) throw new ZipException("Zip64 locator not found");
                long zip64Offset = Integer.toUnsignedLong(locatorBuffer.getInt(8));
                byte[] zip64 = new byte[56];
                file.seek(zip64Offset);
                file.readFully(zip64);
                ByteBuffer zip64Buffer = ByteBuffer.wrap(zip64).order(java.nio.ByteOrder.LITTLE_ENDIAN);
                if (zip64Buffer.getInt(0) != 0x06064b50) throw new ZipException("Zip64 end record not found");
                count = zip64Buffer.getLong(32);
                centralSize = zip64Buffer.getLong(40);
                centralOffset = zip64Buffer.getLong(48);
            }
            if (count < 0 || count > Integer.MAX_VALUE || centralSize < 0 || centralOffset < 0
                    || centralOffset > length || centralSize > length - centralOffset || count > centralSize / 46) {
                throw new ZipException("Invalid zip central directory: count=" + count
                        + ", size=" + centralSize + ", offset=" + centralOffset + ", length=" + length);
            }
            List<ZipCentralEntry> entries = new ArrayList<>((int) Math.min(count, ZIP_MAX_ENTRIES));
            long position = centralOffset;
            long end = centralOffset + centralSize;
            for (long i = 0; i < count; i++) {
                if (position + 46 > end) throw new ZipException("Truncated zip central directory");
                byte[] header = new byte[46];
                file.seek(position);
                file.readFully(header);
                ByteBuffer buffer = ByteBuffer.wrap(header).order(java.nio.ByteOrder.LITTLE_ENDIAN);
                if (buffer.getInt(0) != 0x02014b50) throw new ZipException("Invalid zip central directory");
                int flags = Short.toUnsignedInt(buffer.getShort(8));
                int nameLength = Short.toUnsignedInt(buffer.getShort(28));
                int extraLength = Short.toUnsignedInt(buffer.getShort(30));
                int commentLength = Short.toUnsignedInt(buffer.getShort(32));
                long next = position + 46L + nameLength + extraLength + commentLength;
                if (next > end) throw new ZipException("Truncated zip central directory");
                entries.add(new ZipCentralEntry(position, (flags & 1) != 0));
                position = next;
            }
            return entries;
        }
    }

    private static boolean[] sanitizeEncryptedZip(Path source, Path temporary) throws IOException {
        List<ZipCentralEntry> entries = readZipCentralEntries(source);
        boolean[] encrypted = new boolean[entries.size()];
        boolean found = false;
        Files.copy(source, temporary, StandardCopyOption.REPLACE_EXISTING);
        try (RandomAccessFile file = new RandomAccessFile(temporary.toFile(), "rw")) {
            for (int i = 0; i < entries.size(); i++) {
                ZipCentralEntry entry = entries.get(i);
                if (!entry.encrypted) continue;
                file.seek(entry.offset + 8);
                int flags = (file.read() & 0xff) | ((file.read() & 0xff) << 8);
                int sanitized = flags & ~1;
                file.seek(entry.offset + 8);
                file.write(new byte[]{(byte) sanitized, (byte) (sanitized >>> 8)});
                encrypted[i] = true;
                found = true;
            }
        }
        if (!found) throw new ZipException("Encrypted zip entry not found");
        return encrypted;
    }

    private static FileZipSource openFileZipSource(Path path) throws IOException {
        try {
            return new FileZipSource(new ZipFile(path.toFile()), null, null);
        } catch (ZipException e) {
            if (!isEncryptedZipEntry(e)) throw e;
            Path temporary = Files.createTempFile("kisama-unzip-", ".zip");
            try {
                boolean[] encrypted = sanitizeEncryptedZip(path, temporary);
                return new FileZipSource(new ZipFile(temporary.toFile()), temporary, encrypted);
            } catch (Exception copyError) {
                try {
                    Files.deleteIfExists(temporary);
                } catch (IOException deleteError) {
                    copyError.addSuppressed(deleteError);
                }
                throw new FileOperationError("Failed to read zip entries", copyError);
            }
        }
    }

    // 只按实际写出的字节计数, 并在超限前多读 1 字节识别伪造 entry.getSize() 的条目。
    private static long copyZipEntryLimited(InputStream in, OutputStream out, long remaining) throws IOException {
        return copyZipEntryLimited(in, out, remaining, null);
    }

    private static long copyZipEntryLimited(InputStream in, OutputStream out, long remaining,
                                            CRC32 crc) throws IOException {
        byte[] buffer = new byte[64 * 1024];
        long written = 0;
        while (true) {
            int wanted = (int) Math.min(buffer.length, remaining - written + 1);
            int count = in.read(buffer, 0, wanted);
            if (count < 0) break;
            if (count == 0) continue;
            if ((long) count > remaining - written) {
                throw new ZipException("zip entry exceeds total extraction limit");
            }
            out.write(buffer, 0, count);
            if (crc != null) crc.update(buffer, 0, count);
            written += count;
        }
        return written;
    }

    // 解压 ZIP: 缺省解压到 zip 所在目录; 防 zip-slip (逃出目标目录的条目计入 skipped 不报错);
    // 限额 20000 条目 / 512MB, 超出部分计入 skipped; 真实读取/写盘故障统一 500。
    private String fileUnzipImpl(Map<String, Object> body) {
        if (body == null || body.get("path") == null || body.get("path").toString().isBlank()) {
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "path required")));
        }
        Path zipPath = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(Objects.toString(body.get("path"))).normalize();
        BasicFileAttributes zipAttrs;
        try {
            zipAttrs = Files.readAttributes(zipPath, BasicFileAttributes.class);
        } catch (NoSuchFileException e) {
            if (hasNonDirectoryAncestor(zipPath)) {
                return fileOperationHalt("Failed to open zip", new NotDirectoryException(zipPath.toString()));
            }
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "Zip not found")));
            return "";
        } catch (Exception e) {
            return fileOperationHalt("Failed to open zip", e);
        }
        if (zipAttrs.isDirectory()) {
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "Path is a directory")));
        }

        Path dest;
        Object destObj = body.get("dest_path");
        if (destObj != null && !destObj.toString().isBlank()) {
            dest = Paths.get(this.FILE_ROOT).toAbsolutePath().resolve(destObj.toString()).normalize();
            BasicFileAttributes destAttrs = null;
            try {
                destAttrs = Files.readAttributes(dest, BasicFileAttributes.class);
            } catch (NoSuchFileException ignored) {
            } catch (Exception e) {
                return fileOperationHalt("Failed to create directory", e);
            }
            if (destAttrs != null && !destAttrs.isDirectory()) {
                halt(400, this.gson.toJson(Map.of("status", "error", "message", "Destination is a file")));
            }
        } else {
            dest = zipPath.getParent();
        }
        try {
            Files.createDirectories(dest);
        } catch (Exception e) {
            return fileOperationHalt("Failed to create directory", e);
        }

        boolean overwrite = !Boolean.FALSE.equals(body.get("overwrite"));
        List<String> filters = new ArrayList<>();
        Object entriesObj = body.get("entries");
        if (entriesObj instanceof List) {
            for (Object o : (List<?>) entriesObj) {
                if (o != null && !o.toString().isEmpty()) filters.add(o.toString().replace('\\', '/'));
            }
        }

        int extracted = 0, skipped = 0;
        long totalBytes = 0;
        List<String> files = new ArrayList<>();
        boolean filesTruncated = false;

        FileZipSource source;
        try {
            source = openFileZipSource(zipPath);
        } catch (FileOperationError e) {
            return fileOperationHalt(fileExceptionMessage(e), e);
        } catch (ZipException e) {
            if (isUnsupportedZipMethod(e)) return fileOperationHalt("Failed to read zip entry", e);
            halt(400, this.gson.toJson(Map.of("status", "error", "message", "Not a zip file")));
            return "";
        } catch (Exception e) {
            return fileOperationHalt("Failed to open zip", e);
        }
        try (source) {
            Enumeration<? extends ZipEntry> en = source.zipFile.entries();
            while (en.hasMoreElements()) {
                ZipEntry entry = en.nextElement();
                boolean encrypted = source.consumeEncryptedFlag();
                if (entry.isDirectory()) continue; // 目录条目: 按需由父级 createDirectories 创建
                if (extracted + skipped >= ZIP_MAX_ENTRIES || totalBytes >= ZIP_MAX_TOTAL_BYTES) {
                    skipped++;
                    continue;
                }
                String name = entry.getName().replace('\\', '/');
                if (!filters.isEmpty()) {
                    String base = name.contains("/") ? name.substring(name.lastIndexOf('/') + 1) : name;
                    if (!filters.contains(name) && !filters.contains(base)) {
                        skipped++;
                        continue;
                    }
                }
                if (encrypted) {
                    skipped++;
                    continue;
                }
                long declaredSize = entry.getSize();
                if (declaredSize >= 0 && declaredSize > ZIP_MAX_TOTAL_BYTES - totalBytes) {
                    skipped++;
                    continue;
                }
                Path out = dest.resolve(name).normalize();
                // 词法 zip-slip 与目标目录真实路径边界分别校验, 已有链接不得把写入引到目标目录外。
                if (!out.startsWith(dest) || out.equals(dest) || !isPathInsideDirectory(out, dest)) {
                    skipped++;
                    continue;
                }
                if (!overwrite && Files.exists(out, LinkOption.NOFOLLOW_LINKS)) {
                    skipped++;
                    continue;
                }
                InputStream in;
                try {
                    // JDK 在此阶段拒绝加密和不支持的压缩方法; 加密按策略跳过, 其余作为读取失败 500。
                    in = source.zipFile.getInputStream(entry);
                } catch (ZipException e) {
                    if (isEncryptedZipEntry(e)) {
                        skipped++;
                        continue;
                    }
                    throw new FileOperationError("Failed to read zip entry", e);
                } catch (Exception e) {
                    throw new FileOperationError("Failed to read zip entry", e);
                }
                boolean outputOpened = false;
                boolean removeIncomplete = false;
                long written;
                try (in) {
                    Files.createDirectories(out.getParent());
                    StandardOpenOption writeMode = overwrite
                            ? StandardOpenOption.TRUNCATE_EXISTING
                            : StandardOpenOption.CREATE_NEW;
                    // newOutputStream 也可能在创建文件后失败; 在打开前标记需要清理的候选目标。
                    removeIncomplete = overwrite || !Files.exists(out, LinkOption.NOFOLLOW_LINKS);
                    try (OutputStream output = Files.newOutputStream(out,
                            StandardOpenOption.CREATE, writeMode, StandardOpenOption.WRITE)) {
                        outputOpened = true;
                        CRC32 crc = new CRC32();
                        written = copyZipEntryLimited(in, output, ZIP_MAX_TOTAL_BYTES - totalBytes, crc);
                        long expectedCrc = entry.getCrc();
                        if ((declaredSize >= 0 && written != declaredSize)
                                || (expectedCrc >= 0 && crc.getValue() != expectedCrc)) {
                            throw new ZipException("zip entry size or CRC mismatch");
                        }
                    }
                } catch (Exception e) {
                    boolean racedWithExisting = !overwrite && !outputOpened
                            && e instanceof FileAlreadyExistsException;
                    if (outputOpened || (removeIncomplete && !racedWithExisting)) {
                        try {
                            Files.deleteIfExists(out);
                        } catch (Exception deleteError) {
                            e.addSuppressed(deleteError);
                        }
                    }
                    throw new FileOperationError("Failed to extract zip entry", e);
                }
                extracted++;
                totalBytes += written;
                if (files.size() < ZIP_MAX_LISTED_FILES) {
                    files.add(relDisplay(out));
                } else {
                    filesTruncated = true;
                }
            }
        } catch (FileOperationError e) {
            return fileOperationHalt(fileExceptionMessage(e), e);
        } catch (Exception e) {
            return fileOperationHalt("Failed to extract zip entry", e);
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("status", "ok");
        resp.put("path", relDisplay(zipPath));
        resp.put("dest", relDisplay(dest));
        resp.put("extracted", extracted);
        resp.put("skipped", skipped);
        resp.put("files", files);
        resp.put("files_truncated", filesTruncated);
        return this.gson.toJson(resp);
    }

    private String bytesToHex(byte[] bytes) {
        if (bytes == null) return "null";
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private void applyCorsHeaders(spark.Response res) {
        res.raw().setHeader("Access-Control-Allow-Origin", "*");
        res.raw().setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        res.raw().setHeader("Access-Control-Allow-Headers", "content-type, user-agent, authorization, x-nonce, x-timestamp, x-auth-token, x-aes-encrypted, x-debug,x-chunk-id,x-file-name,x-file-path,x-total-chunks, mcp-protocol-version, mcp-method, mcp-name");
        res.raw().setHeader("Access-Control-Expose-Headers", "x-encrypted, x-agent-version, x-file-size, x-original-path");
        res.raw().setHeader("Access-Control-Max-Age", "86400");
    }

    private void applyMcpCorsHeaders(spark.Response res) {
        res.raw().setHeader("Access-Control-Allow-Origin", "*");
        res.raw().setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.raw().setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, X-Target-Host");
        res.raw().setHeader("Access-Control-Max-Age", "600");
    }

    private void appendLogWithCap(List<Map<String, Object>> logList, Map<String, Object> entry) {
        synchronized (logList) {
            if (logList.size() >= 100) {
                logList.remove(0);
            }
            logList.add(entry);
        }
    }
    // 🌟 新增：解析 /proc/net/dev 动态计算瞬时网速和累计流量
    private Map<String, Long> getNetworkInfo() {
        long currentRx = 0;
        long currentTx = 0;
        long now = System.currentTimeMillis();

        Path p = Paths.get("/proc/net/dev");
        if (Files.isReadable(p)) {
            try {
                List<String> lines = Files.readAllLines(p, StandardCharsets.UTF_8);
                String[] excludePatterns = {"lo", "docker", "veth", "br-", "tun", "virbr"};
                
                for (String line : lines) {
                    line = line.trim();
                    if (!line.contains(":")) continue;
                    
                    String[] parts = line.split(":");
                    String iface = parts[0].trim();
                    
                    // 过滤虚拟网卡
                    boolean exclude = false;
                    for (String pattern : excludePatterns) {
                        if (iface.contains(pattern)) { exclude = true; break; }
                    }
                    if (exclude) continue;
                    
                    String dataStr = parts[1].trim();
                    String[] stats = dataStr.split("\\s+");
                    if (stats.length >= 9) {
                        currentRx += Long.parseLong(stats[0]); // 接收字节数
                        currentTx += Long.parseLong(stats[8]); // 发送字节数
                    }
                }
            } catch (Exception ignored) {}
        }

        long upSpeed = 0;
        long downSpeed = 0;

        synchronized (netLock) {
            if (lastNetworkTime > 0) {
                double timeDiff = (now - lastNetworkTime) / 1000.0;
                if (timeDiff > 0) {
                    downSpeed = Math.max(0, (long) ((currentRx - lastNetworkRx) / timeDiff));
                    upSpeed = Math.max(0, (long) ((currentTx - lastNetworkTx) / timeDiff));
                }
            }
            totalNetworkDown = currentRx;
            totalNetworkUp = currentTx;
            
            lastNetworkRx = currentRx;
            lastNetworkTx = currentTx;
            lastNetworkTime = now;
        }

        Map<String, Long> res = new HashMap<>();
        res.put("up", upSpeed);
        res.put("down", downSpeed);
        res.put("totalUp", totalNetworkUp);
        res.put("totalDown", totalNetworkDown);
        return res;
    }

    // 🌟 新增：解析 /proc/net/tcp(udp) 统计当前处于 ESTABLISHED 状态的真实连接数
    private int getConnectionCount(String protocol) {
        Path p = Paths.get("/proc/net/" + protocol);
        if (!Files.isReadable(p)) return 0;
        try {
            List<String> lines = Files.readAllLines(p, StandardCharsets.UTF_8);
            if (lines.size() <= 1) return 0;
            if ("tcp".equalsIgnoreCase(protocol)) {
                int established = 0;
                for (int i = 1; i < lines.size(); i++) {
                    String[] parts = lines.get(i).trim().split("\\s+");
                    // TCP 状态码 "01" 代表 ESTABLISHED
                    if (parts.length >= 4 && "01".equals(parts[3])) {
                        established++;
                    }
                }
                return established;
            }
            return lines.size() - 1; // UDP 直接返回连接行数
        } catch (Exception e) {
            return 0;
        }
    }
    // ==================== baseinfo P/T 分级快照 + marks 探测 (docs/API.MD 4.3/十六) ====================
    // 快照只含系统字段, 凭证在路由层按请求装配; P 级失败写兜底且进程内不重试,
    // T 组失败沿用上次成功值且 60s 内不重试 (无历史值按类型兜底)
    private long baseInfoNowMs() {
        return System.nanoTime() / 1_000_000L;
    }

    private Map<String, Object> getBaseInfoPSnapshot() {
        synchronized (baseInfoCacheLock) {
            if (baseInfoPSnapshot != null) return new LinkedHashMap<>(baseInfoPSnapshot);
        }
        Map<String, Object> built;
        try {
            built = collectBaseInfoP();
        } catch (Exception e) {
            logDebug("[TRACE-CACHE] ⚠️ BaseInfo P 级探测失败, 使用兜底值且不再重试: " + e.getMessage());
            built = pFallbackFields();
        }
        synchronized (baseInfoCacheLock) {
            if (baseInfoPSnapshot == null) baseInfoPSnapshot = built;
            return new LinkedHashMap<>(baseInfoPSnapshot);
        }
    }

    private Map<String, Object> getBaseInfoLocalSnapshot() {
        long now = baseInfoNowMs();
        synchronized (baseInfoCacheLock) {
            if (baseInfoLocalSnapshot != null && (now - lastBaseInfoLocalTime) < BASEINFO_LOCAL_TTL_MS) {
                return new LinkedHashMap<>(baseInfoLocalSnapshot);
            }
            if (baseInfoLocalFailTime > 0 && (now - baseInfoLocalFailTime) < BASEINFO_FAIL_BACKOFF_MS) {
                return new LinkedHashMap<>(baseInfoLocalSnapshot != null ? baseInfoLocalSnapshot : localFallbackFields());
            }
        }
        Map<String, Object> built;
        try {
            built = collectBaseInfoLocal();
        } catch (Exception e) {
            logDebug("[TRACE-CACHE] ⚠️ BaseInfo local 组探测失败, 沿用上次成功值: " + e.getMessage());
            synchronized (baseInfoCacheLock) {
                baseInfoLocalFailTime = baseInfoNowMs();
                return new LinkedHashMap<>(baseInfoLocalSnapshot != null ? baseInfoLocalSnapshot : localFallbackFields());
            }
        }
        synchronized (baseInfoCacheLock) {
            baseInfoLocalSnapshot = built;
            lastBaseInfoLocalTime = baseInfoNowMs();
            baseInfoLocalFailTime = 0;
            return new LinkedHashMap<>(baseInfoLocalSnapshot);
        }
    }

    private Map<String, Object> getBaseInfoNetSnapshot() {
        long now = baseInfoNowMs();
        synchronized (baseInfoCacheLock) {
            if (baseInfoNetSnapshot != null && (now - lastBaseInfoNetTime) < BASEINFO_CACHE_TTL_MS) {
                return new LinkedHashMap<>(baseInfoNetSnapshot);
            }
            if (baseInfoNetFailTime > 0 && (now - baseInfoNetFailTime) < BASEINFO_FAIL_BACKOFF_MS) {
                return new LinkedHashMap<>(baseInfoNetSnapshot != null ? baseInfoNetSnapshot : netFallbackFields());
            }
        }
        Map<String, Object> built;
        try {
            built = collectBaseInfoNet();
        } catch (Exception e) {
            logDebug("[TRACE-CACHE] ⚠️ BaseInfo net 组探测失败, 沿用上次成功值: " + e.getMessage());
            synchronized (baseInfoCacheLock) {
                baseInfoNetFailTime = baseInfoNowMs();
                return new LinkedHashMap<>(baseInfoNetSnapshot != null ? baseInfoNetSnapshot : netFallbackFields());
            }
        }
        synchronized (baseInfoCacheLock) {
            baseInfoNetSnapshot = built;
            lastBaseInfoNetTime = baseInfoNowMs();
            baseInfoNetFailTime = 0;
            return new LinkedHashMap<>(baseInfoNetSnapshot);
        }
    }

    private Map<String, Object> collectBaseInfoP() {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("arch", normalizeArch(System.getProperty("os.arch", " ")));
        p.put("cpu_cores", Runtime.getRuntime().availableProcessors());
        p.put("cpu_name", safeProbe(this::getCpuName, ""));
        p.put("gpu_name", safeProbe(this::getGpuName, ""));
        p.put("os", safeProbe(this::getOsPrettyName, ""));
        p.put("kernel_version", safeProbe(this::getKernelVersion, ""));
        p.put("version", AGENT_VERSION);
        p.put("virtualization", safeProbe(this::getVirtualization, ""));
        p.put("marks", safeProbe(this::detectMarks, new ArrayList<String>()));
        return p;
    }

    private Map<String, Object> collectBaseInfoLocal() {
        Map<String, Object> local = new LinkedHashMap<>();
        long diskTotal = 0L;
        try {
            diskTotal = Files.getFileStore(Paths.get(this.FILE_ROOT)).getTotalSpace();
        } catch (Exception e) {
            logDebug("[TRACE-CACHE] ⚠️ 获取磁盘总容量失败: " + e.getMessage());
        }
        local.put("disk_total", diskTotal);
        local.put("mem_total", getTotalMemoryBytes());
        local.put("swap_total", getTotalSwapBytes());
        return local;
    }

    private Map<String, Object> collectBaseInfoNet() {
        Map<String, String> ips = getPrimaryIpAddresses();
        Map<String, Object> net = new LinkedHashMap<>();
        net.put("ipv4", emptyToNull(ips.get("ipv4")));
        net.put("ipv6", emptyToNull(ips.get("ipv6")));
        return net;
    }

    private <T> T safeProbe(java.util.function.Supplier<T> probe, T fallback) {
        try {
            T value = probe.get();
            return value != null ? value : fallback;
        } catch (Exception e) {
            logDebug("[TRACE-CACHE] ⚠️ 系统信息字段探测失败(非致命): " + e.getMessage());
            return fallback;
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> assembleBaseInfo(Map<String, Object> p, Map<String, Object> local, Map<String, Object> net) {
        // 字段顺序固定, 便于面板 diff; 凭证不在此处装配
        Map<String, Object> obj = new LinkedHashMap<>();
        obj.put("arch", p.getOrDefault("arch", " "));
        obj.put("cpu_cores", p.getOrDefault("cpu_cores", 0));
        obj.put("cpu_name", p.getOrDefault("cpu_name", ""));
        obj.put("disk_total", local.getOrDefault("disk_total", 0L));
        obj.put("gpu_name", p.getOrDefault("gpu_name", ""));
        obj.put("ipv4", net.get("ipv4"));
        obj.put("ipv6", net.get("ipv6"));
        obj.put("mem_total", local.getOrDefault("mem_total", 0L));
        obj.put("os", p.getOrDefault("os", ""));
        obj.put("kernel_version", p.getOrDefault("kernel_version", ""));
        obj.put("swap_total", local.getOrDefault("swap_total", 0L));
        obj.put("version", p.getOrDefault("version", AGENT_VERSION));
        obj.put("virtualization", p.getOrDefault("virtualization", ""));
        Object marks = p.get("marks");
        obj.put("marks", marks instanceof List ? new ArrayList<>((List<String>) marks) : new ArrayList<String>());
        return obj;
    }

    private Map<String, Object> pFallbackFields() {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("arch", "");
        p.put("cpu_cores", 0);
        p.put("cpu_name", "");
        p.put("gpu_name", "");
        p.put("os", "");
        p.put("kernel_version", "");
        p.put("version", AGENT_VERSION);
        p.put("virtualization", "");
        p.put("marks", new ArrayList<String>());
        return p;
    }

    private Map<String, Object> localFallbackFields() {
        Map<String, Object> local = new LinkedHashMap<>();
        local.put("disk_total", 0L);
        local.put("mem_total", 0L);
        local.put("swap_total", 0L);
        return local;
    }

    private Map<String, Object> netFallbackFields() {
        Map<String, Object> net = new LinkedHashMap<>();
        net.put("ipv4", null);
        net.put("ipv6", null);
        return net;
    }

    // ---------------- 主机标记 marks 探测 (只读/无子进程/无网络, 见 API.MD 4.3) ----------------
    private static final String MARKS_PROC_ROOT = "/proc";
    private static final String MARKS_DEV_ROOT = "/dev";
    private static final String MARKS_ETC_ROOT = "/etc";
    private static final String MARKS_RUN_ROOT = "/run";
    private static final String MARKS_ROOT = "/";
    private static final int MARKS_READ_LIMIT = 1024 * 1024;
    private static final int MARKS_CHUNK = 8192;
    private static final java.util.regex.Pattern MARKS_UUID_RE = java.util.regex.Pattern.compile(
            "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");

    private List<String> detectMarks() {
        List<String> marks = new ArrayList<>();
        // 主机探测标记仅 Linux 语义; 配置类标记与平台无关 (docs/API.MD 4.3.1)
        if (System.getProperty("os.name", "").toLowerCase(Locale.ROOT).contains("linux")) {
            Map<String, java.util.function.BooleanSupplier> probes = new LinkedHashMap<>();
            probes.put("root", this::markRoot);
            probes.put("kvm", this::markKvm);
            probes.put("pterodactyl", this::markPterodactyl);
            probes.put("systemd", this::markSystemd);
            probes.put("fuse", this::markFuse);
            probes.put("netadmin", this::markNetadmin);
            for (Map.Entry<String, java.util.function.BooleanSupplier> probe : probes.entrySet()) {
                try {
                    if (probe.getValue().getAsBoolean()) marks.add(probe.getKey());
                } catch (Throwable t) {
                    logDebug("[TRACE-MARKS] marks 探测失败 [" + probe.getKey() + "]: " + t.getMessage());
                }
            }
        }
        // 配置类标记 (kstore/kmode1/kmode2/kmode3, docs/API.MD 4.3.8-4.3.16): agent 自身配置事实,
        // 非 Linux 同样输出; KMODE 已由 parseKmode 归一化 (1q/1quic → 1, 2q/2quic → 2)
        Map<String, java.util.function.BooleanSupplier> configProbes = new LinkedHashMap<>();
        configProbes.put("kstore", this::markKstore);
        configProbes.put("kmode1", this::markKmode1);
        configProbes.put("kmode2", this::markKmode2);
        configProbes.put("kmode3", this::markKmode3);
        for (Map.Entry<String, java.util.function.BooleanSupplier> probe : configProbes.entrySet()) {
            try {
                if (probe.getValue().getAsBoolean()) marks.add(probe.getKey());
            } catch (Throwable t) {
                logDebug("[TRACE-MARKS] marks 探测失败 [" + probe.getKey() + "]: " + t.getMessage());
            }
        }
        // 仅输出标记名, 禁止打印 environ/mountinfo/passwd 原文
        logDebug("[TRACE-MARKS] marks 命中: " + (marks.isEmpty() ? "(none)" : String.join(",", marks)));
        return marks;
    }

    private boolean markKstore() {
        // 任务持久化已启用 (initTaskStore 解析 KSTORE/KSTORE_KEY 的结果, start() 先于路由初始化)
        return this.taskStoreEnabled;
    }

    private boolean markKmode1() {
        // KMODE 配置为 1 (含 1q/1quic, parseKmode 归一化后为 1; 隧道 + 域名文件 + stdin)
        return this.KMODE == 1;
    }

    private boolean markKmode2() {
        // KMODE 配置为 2 (含 2q/2quic, parseKmode 归一化后为 2; 按配置值判定, 不校验 knameValid 生效条件)
        return this.KMODE == 2;
    }

    private boolean markKmode3() {
        // KMODE 配置为 3 (kisama-hub 公网中继, docs/API.MD 十二/4.3.16; 按配置值判定, 不校验 KHUB/KNAME 生效条件)
        return this.KMODE == 3;
    }

    private boolean markRoot() {
        String status = readLimitedText(MARKS_PROC_ROOT + "/self/status");
        if (status == null) return false;
        Long uid = null;
        Long gid = null;
        for (String line : status.split("\\R")) {
            if (line.startsWith("Uid:")) uid = secondFieldAsLong(line);
            else if (line.startsWith("Gid:")) gid = secondFieldAsLong(line);
        }
        return uid != null && uid == 0L && gid != null && gid == 0L;
    }

    private boolean markKvm() {
        return charDeviceRW(MARKS_DEV_ROOT + "/kvm", 10, 232);
    }

    private boolean markFuse() {
        if (!charDeviceRW(MARKS_DEV_ROOT + "/fuse", 10, 229)) return false;
        if (capEffBit(21)) return true;
        for (String relative : new String[]{"usr/bin/fusermount3", "bin/fusermount3", "usr/bin/fusermount", "bin/fusermount"}) {
            try {
                long mode = ((Number) Files.getAttribute(Paths.get(MARKS_ROOT, relative), "unix:mode")).longValue();
                // 普通文件 + setuid + 至少一个可执行位 (当前用户可执行)
                if ((mode & 0170000L) == 0100000L && (mode & 04000L) != 0 && (mode & 0111L) != 0) return true;
            } catch (Exception ignored) {
            }
        }
        return false;
    }

    private boolean markNetadmin() {
        // CapEff bit12 (CAP_NET_ADMIN): 可创建/配置网络接口并重定向流量; 不依据 root 推断
        return capEffBit(12);
    }

    private boolean markPterodactyl() {
        // 强特征 1: mountinfo 源路径
        if (fileContains(MARKS_PROC_ROOT + "/self/mountinfo",
                "/var/lib/pterodactyl/".getBytes(StandardCharsets.UTF_8), MARKS_READ_LIMIT, MARKS_CHUNK)) {
            return true;
        }
        // 强特征 2: environ 同时含两个 P_SERVER_* 键
        for (String pid : new String[]{"self", "1"}) {
            String raw = readLimitedText(MARKS_PROC_ROOT + "/" + pid + "/environ");
            if (raw == null || raw.isEmpty()) continue;
            boolean hasUuid = false;
            boolean hasLocation = false;
            for (String entry : raw.split("\0", -1)) {
                if (entry.startsWith("P_SERVER_UUID=")) hasUuid = true;
                else if (entry.startsWith("P_SERVER_LOCATION=")) hasLocation = true;
            }
            if (hasUuid && hasLocation) return true;
        }
        // 弱特征四条件必须全部满足: UUID hostname + /home/container + passwd 无 euid 条目 + 容器标记
        String hostname = readLimitedText(MARKS_ETC_ROOT + "/hostname");
        if (hostname == null) return false;
        hostname = hostname.trim().toLowerCase(Locale.ROOT);
        if (!MARKS_UUID_RE.matcher(hostname).matches()) return false;
        if (!Files.isDirectory(Paths.get(MARKS_ROOT, "home", "container"))) return false;
        String passwd = readLimitedText(MARKS_ETC_ROOT + "/passwd");
        if (passwd == null) return false;
        long euid = effectiveUid();
        if (euid < 0) return false;
        for (String line : passwd.split("\\R")) {
            String[] fields = line.split(":", -1);
            if (fields.length > 2) {
                try {
                    if (Long.parseLong(fields[2].trim()) == euid) return false;
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return Files.exists(Paths.get(MARKS_ROOT, ".dockerenv"))
                || Files.exists(Paths.get(MARKS_RUN_ROOT, ".containerenv"));
    }

    private boolean markSystemd() {
        if (!Files.isDirectory(Paths.get(MARKS_RUN_ROOT, "systemd", "system"))) return false;
        if (!Files.exists(Paths.get(MARKS_RUN_ROOT, "systemd", "private"))
                && !Files.exists(Paths.get(MARKS_RUN_ROOT, "dbus", "system_bus_socket"))) {
            return false;
        }
        if (!systemctlLocatable()) return false;
        String comm = readLimitedText(MARKS_PROC_ROOT + "/1/comm");
        if (comm != null) {
            String trimmed = comm.trim();
            if (!trimmed.isEmpty()) return trimmed.toLowerCase(Locale.ROOT).contains("systemd");
        }
        try {
            String exe = Files.readSymbolicLink(Paths.get(MARKS_PROC_ROOT, "1", "exe")).getFileName().toString();
            if (!exe.isEmpty() && !exe.toLowerCase(Locale.ROOT).contains("systemd")) return false;
        } catch (Exception ignored) {
            // 读不到 /proc/1/exe 不否决
        }
        return true;
    }

    private boolean systemctlLocatable() {
        for (String relative : new String[]{"usr/bin/systemctl", "bin/systemctl", "usr/local/bin/systemctl"}) {
            if (executable(Paths.get(MARKS_ROOT, relative))) return true;
        }
        String pathEnv = System.getenv("PATH");
        if (pathEnv != null) {
            for (String dir : pathEnv.split(java.io.File.pathSeparator)) {
                if (!dir.isEmpty() && executable(Paths.get(dir, "systemctl"))) return true;
            }
        }
        return false;
    }

    private boolean executable(Path p) {
        try {
            return Files.isRegularFile(p) && Files.isExecutable(p);
        } catch (Exception e) {
            return false;
        }
    }

    private boolean charDeviceRW(String path, long major, long minor) {
        try {
            Path p = Paths.get(path);
            long mode = ((Number) Files.getAttribute(p, "unix:mode", LinkOption.NOFOLLOW_LINKS)).longValue();
            if ((mode & 0170000L) != 0020000L) return false; // S_IFCHR
            long rdev = ((Number) Files.getAttribute(p, "unix:rdev", LinkOption.NOFOLLOW_LINKS)).longValue();
            if (devMajor(rdev) != major || devMinor(rdev) != minor) return false;
            try (java.nio.channels.SeekableByteChannel ignored =
                         Files.newByteChannel(p, EnumSet.of(StandardOpenOption.READ, StandardOpenOption.WRITE))) {
                return true;
            }
        } catch (Exception e) {
            return false;
        }
    }

    private static long devMajor(long rdev) {
        // Linux dev_t: major = ((rdev >> 8) & 0xfff) | ((rdev >> 32) & ~0xfff)
        return ((rdev >> 8) & 0xfffL) | ((rdev >> 32) & ~0xfffL);
    }

    private static long devMinor(long rdev) {
        return (rdev & 0xffL) | ((rdev >> 12) & 0xfff00L);
    }

    private boolean capEffBit(int bit) {
        String status = readLimitedText(MARKS_PROC_ROOT + "/self/status");
        if (status == null) return false;
        for (String line : status.split("\\R")) {
            if (line.startsWith("CapEff:")) {
                String[] fields = line.trim().split("\\s+");
                if (fields.length < 2) return false;
                try {
                    return ((Long.parseUnsignedLong(fields[1], 16) >>> bit) & 1L) == 1L;
                } catch (NumberFormatException e) {
                    return false;
                }
            }
        }
        return false;
    }

    private long effectiveUid() {
        String status = readLimitedText(MARKS_PROC_ROOT + "/self/status");
        if (status == null) return -1L;
        for (String line : status.split("\\R")) {
            if (line.startsWith("Uid:")) {
                Long uid = secondFieldAsLong(line);
                if (uid != null) return uid;
            }
        }
        return -1L;
    }

    private String readLimitedText(String path) {
        try (InputStream in = Files.newInputStream(Paths.get(path))) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int total = 0;
            int n;
            while (total < MARKS_READ_LIMIT
                    && (n = in.read(buf, 0, Math.min(buf.length, MARKS_READ_LIMIT - total))) > 0) {
                out.write(buf, 0, n);
                total += n;
            }
            return out.toString(StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    private boolean fileContains(String path, byte[] needle, int limit, int chunk) {
        try (InputStream in = Files.newInputStream(Paths.get(path))) {
            byte[] carry = new byte[0];
            byte[] block = new byte[chunk];
            int remaining = limit;
            while (remaining > 0) {
                int n = in.read(block, 0, Math.min(chunk, remaining));
                if (n <= 0) break;
                remaining -= n;
                byte[] window = new byte[carry.length + n];
                System.arraycopy(carry, 0, window, 0, carry.length);
                System.arraycopy(block, 0, window, carry.length, n);
                if (indexOf(window, needle) >= 0) return true;
                int overlap = Math.max(0, needle.length - 1);
                carry = overlap > 0 && window.length > overlap
                        ? Arrays.copyOfRange(window, window.length - overlap, window.length)
                        : new byte[0];
            }
        } catch (Exception e) {
            return false;
        }
        return false;
    }

    private static int indexOf(byte[] haystack, byte[] needle) {
        if (needle.length == 0) return 0;
        outer:
        for (int i = 0; i + needle.length <= haystack.length; i++) {
            for (int j = 0; j < needle.length; j++) {
                if (haystack[i + j] != needle[j]) continue outer;
            }
            return i;
        }
        return -1;
    }

    private static Long secondFieldAsLong(String line) {
        String[] fields = line.trim().split("\\s+");
        if (fields.length < 2) return null;
        try {
            return Long.parseLong(fields[1]);
        } catch (NumberFormatException e) {
            return null;
        }
    }
    // 🌟 新增：提取高能耗的实时监控快照生成器 (涉及频繁读取 /proc/net 文件系统)
    private Map<String, Object> buildRawStatusInfo() throws Exception {
        // 1. 获取实时网络流量与连接数
        Map<String, Long> netInfo = getNetworkInfo();
        int tcpCount = getConnectionCount("tcp");
        int udpCount = getConnectionCount("udp");
        
        // 2. 获取 JVM 级别的系统 CPU 使用率
        double cpuUsage = 0.0;
        try {
            java.lang.management.OperatingSystemMXBean bean = ManagementFactory.getOperatingSystemMXBean();
            if (bean instanceof com.sun.management.OperatingSystemMXBean) {
                com.sun.management.OperatingSystemMXBean sunBean = (com.sun.management.OperatingSystemMXBean) bean;
                cpuUsage = sunBean.getCpuLoad() * 100.0;
                if (cpuUsage < 0) cpuUsage = 0.0;
            }
        } catch (Exception ignored) {}

        // 3. 全面的 cgroup 容器级总上限与净已用内存计算
        long totalMem = getTotalMemoryBytes();
        long usedMem = getMemoryUsedBytes();
        if (usedMem > totalMem) {
            usedMem = totalMem;
        }

        Map<String, Object> st = new LinkedHashMap<>();
        st.put("cpu", Map.of("usage", Math.round(cpuUsage * 100) / 100.0));
        st.put("ram", Map.of("total", totalMem, "used", usedMem));
        st.put("swap", Map.of("total", getTotalSwapBytes(), "used", 0));
        st.put("load", Map.of("load1", 0.1, "load5", 0.05, "load15", 0.01));
        st.put("disk", Map.of("total", Files.getFileStore(Paths.get(this.FILE_ROOT)).getTotalSpace(), "used", Files.getFileStore(Paths.get(this.FILE_ROOT)).getTotalSpace() - Files.getFileStore(Paths.get(this.FILE_ROOT)).getUsableSpace()));
        
        st.put("network", Map.of(
            "up", netInfo.get("up"),
            "down", netInfo.get("down"),
            "totalUp", netInfo.get("totalUp"),
            "totalDown", netInfo.get("totalDown")
        ));
        
        st.put("connections", Map.of(
            "tcp", tcpCount,
            "udp", udpCount
        ));
        
        st.put("uptime", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);
        st.put("process", 1);
        st.put("message", " ");
        return st;
    }
    private String normalizeArch(String arch) {
        if (arch == null) return " ";
        String a = arch.toLowerCase(Locale.ROOT);
        if ("amd64".equals(a) || "x86-64".equals(a)) return "x86_64";
        if ("aarch64".equals(a) || "arm64".equals(a)) return "aarch64";
        if ("i386".equals(a) || "i486".equals(a) || "i586".equals(a) || "i686".equals(a) || "x86".equals(a)) return "x86";
        return arch;
    }

    private Object emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private String getCpuName() {
        String cpu = readProcCpuInfoValue("model name");
        if (cpu == null) cpu = readProcCpuInfoValue("Hardware");
        if (cpu == null) cpu = readProcCpuInfoValue("Processor");
        if (cpu == null) cpu = firstLine(runCommand(1500, "sysctl", "-n", "machdep.cpu.brand_string"));
        if (cpu == null || cpu.isBlank()) cpu = DOTENV.get("PROCESSOR_IDENTIFIER");
        if (cpu == null || cpu.isBlank()) cpu = System.getProperty("os.arch", "UnknownCPU");
        return cpu.trim();
    }

    private String readProcCpuInfoValue(String key) {
        Path p = Paths.get("/proc/cpuinfo");
        if (!Files.isReadable(p)) return null;
        try {
            for (String line : Files.readAllLines(p, StandardCharsets.UTF_8)) {
                int idx = line.indexOf(':');
                if (idx <= 0) continue;
                String k = line.substring(0, idx).trim();
                if (k.equalsIgnoreCase(key)) {
                    String v = line.substring(idx + 1).trim();
                    if (!v.isBlank()) return v;
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }
    // 🌟 新增：获取容器或宿主机真实的、不含 Cache/Buffers 的已用内存（字节单位）
    private long getMemoryUsedBytes() {
        // 1. 尝试 cgroup v2 (现代 Linux 宿主机 / K8s 1.25+ 环境)
        Path v2Current = Paths.get("/sys/fs/cgroup/memory.current");
        Path v2Stat = Paths.get("/sys/fs/cgroup/memory.stat");
        if (Files.isReadable(v2Current) && Files.isReadable(v2Stat)) {
            try {
                long currentRaw = Long.parseLong(Files.readString(v2Current).trim());
                long fileCache = 0;
                for (String line : Files.readAllLines(v2Stat, StandardCharsets.UTF_8)) {
                    String[] parts = line.trim().split("\\s+");
                    if (parts.length == 2 && "file".equals(parts[0])) {
                        fileCache = Long.parseLong(parts[1]);
                        break;
                    }
                }
                return Math.max(0, currentRaw - fileCache);
            } catch (Exception ignored) {}
        }

        // 2. 尝试 cgroup v1 (经典 Docker / 较旧的容器环境)
        Path v1Usage = Paths.get("/sys/fs/cgroup/memory/memory.usage_in_bytes");
        Path v1Stat = Paths.get("/sys/fs/cgroup/memory/memory.stat");
        if (Files.isReadable(v1Usage) && Files.isReadable(v1Stat)) {
            try {
                long currentRaw = Long.parseLong(Files.readString(v1Usage).trim());
                long cache = 0;
                for (String line : Files.readAllLines(v1Stat, StandardCharsets.UTF_8)) {
                    String[] parts = line.trim().split("\\s+");
                    if (parts.length == 2 && "cache".equals(parts[0])) {
                        cache = Long.parseLong(parts[1]);
                        break;
                    }
                }
                return Math.max(0, currentRaw - cache);
            } catch (Exception ignored) {}
        }

        // 3. 非容器环境降级：直接分析宿主机 /proc/meminfo 
        // 真实已用 = Total - Free - Buffers - Cached - SReclaimable
        Path meminfoPath = Paths.get("/proc/meminfo");
        if (Files.isReadable(meminfoPath)) {
            try {
                long memTotal = 0, memFree = 0, buffers = 0, cached = 0, sReclaimable = 0;
                for (String line : Files.readAllLines(meminfoPath, StandardCharsets.UTF_8)) {
                    String[] parts = line.trim().split("\\s+");
                    if (parts.length >= 2) {
                        String key = parts[0];
                        long val = Long.parseLong(parts[1]) * 1024L; // kB 转换为 Byte
                        if ("MemTotal:".equals(key)) memTotal = val;
                        else if ("MemFree:".equals(key)) memFree = val;
                        else if ("Buffers:".equals(key)) buffers = val;
                        else if ("Cached:".equals(key)) cached = val;
                        else if ("SReclaimable:".equals(key)) sReclaimable = val;
                    }
                }
                if (memTotal > 0) {
                    return Math.max(0, memTotal - memFree - buffers - cached - sReclaimable);
                }
            } catch (Exception ignored) {}
        }

        // 4. 终极保底：若以上皆失败，回退计算 JVM 当前已申请并占用的净内存
        return Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory();
    }
    private long getTotalMemoryBytes() {
        long memInfo = readMemInfoBytes("MemTotal");
        long cgroupLimit = readCgroupMemoryLimitBytes();
        if (memInfo > 0 && cgroupLimit > 0) {
            return Math.min(memInfo, cgroupLimit);
        }
        if (cgroupLimit > 0) return cgroupLimit;
        if (memInfo > 0) return memInfo;
        try {
            java.lang.management.OperatingSystemMXBean bean = ManagementFactory.getOperatingSystemMXBean();
            if (bean instanceof com.sun.management.OperatingSystemMXBean) {
                com.sun.management.OperatingSystemMXBean sunBean = (com.sun.management.OperatingSystemMXBean) bean;
                long total = sunBean.getTotalPhysicalMemorySize();
                if (total > 0) return total;
            }
        } catch (Exception ignored) {
        }
        return 0L;
    }

    private long getTotalSwapBytes() {
        long swap = readMemInfoBytes("SwapTotal");
        if (swap > 0) return swap;
        try {
            java.lang.management.OperatingSystemMXBean bean = ManagementFactory.getOperatingSystemMXBean();
            if (bean instanceof com.sun.management.OperatingSystemMXBean) {
                com.sun.management.OperatingSystemMXBean sunBean = (com.sun.management.OperatingSystemMXBean) bean;
                long total = sunBean.getTotalSwapSpaceSize();
                if (total > 0) return total;
            }
        } catch (Exception ignored) {
        }
        return 0L;
    }

    private long readMemInfoBytes(String key) {
        Path p = Paths.get("/proc/meminfo");
        if (!Files.isReadable(p)) return 0L;
        try {
            for (String line : Files.readAllLines(p, StandardCharsets.UTF_8)) {
                if (!line.startsWith(key + ":")) continue;
                String[] parts = line.split("\\s+");
                if (parts.length >= 2) {
                    return Long.parseLong(parts[1]) * 1024L;
                }
            }
        } catch (Exception ignored) {
        }
        return 0L;
    }

    private long readCgroupMemoryLimitBytes() {
        String[] candidates = {
                "/sys/fs/cgroup/memory.max",
                "/sys/fs/cgroup/memory/memory.limit_in_bytes"
        };
        for (String c : candidates) {
            try {
                Path p = Paths.get(c);
                if (!Files.isReadable(p)) continue;
                String raw = Files.readString(p).trim();
                if (raw.isBlank() || "max".equalsIgnoreCase(raw)) continue;
                long v = Long.parseLong(raw);
                if (v > 0 && v < Long.MAX_VALUE / 4096L) return v;
            } catch (Exception ignored) {
            }
        }
        return 0L;
    }

    private String getOsPrettyName() {
        Path p = Paths.get("/etc/os-release");
        if (Files.isReadable(p)) {
            try {
                for (String line : Files.readAllLines(p, StandardCharsets.UTF_8)) {
                    if (line.startsWith("PRETTY_NAME=")) {
                        return stripShellQuotes(line.substring("PRETTY_NAME=".length()).trim());
                    }
                }
            } catch (Exception ignored) {
            }
        }
        String name = System.getProperty("os.name", " ");
        String version = System.getProperty("os.version", " ");
        return (name + " " + version).trim();
    }

    private String getKernelVersion() {
        String kernel = firstLine(runCommand(1500, "uname", "-r"));
        if (kernel != null && !kernel.isBlank()) return kernel.trim();
        return System.getProperty("os.version", " ");
    }

    private Map<String, String> getPrimaryIpAddresses() {
        // 对齐 go/py: v4/v6 分族探测——外部服务优先且内容须校验, 本地网卡只作兜底
        String ipv4 = fetchExternalIp(false);
        String ipv6 = fetchExternalIp(true);
        if (ipv4 == null || ipv6 == null) {
            try {
                Enumeration<java.net.NetworkInterface> nics = java.net.NetworkInterface.getNetworkInterfaces();
                while (nics != null && nics.hasMoreElements()) {
                    java.net.NetworkInterface nic = nics.nextElement();
                    try {
                        if (!nic.isUp() || nic.isLoopback() || nic.isVirtual()) continue;
                    } catch (Exception ignored) {
                        continue;
                    }
                    Enumeration<java.net.InetAddress> addrs = nic.getInetAddresses();
                    while (addrs.hasMoreElements()) {
                        java.net.InetAddress addr = addrs.nextElement();
                        if (addr.isLoopbackAddress() || addr.isLinkLocalAddress()) continue;
                        if (ipv4 == null && addr instanceof java.net.Inet4Address) {
                            ipv4 = addr.getHostAddress();
                        } else if (ipv6 == null && addr instanceof java.net.Inet6Address) {
                            String h = addr.getHostAddress();
                            int zone = h.indexOf('%');
                            h = zone >= 0 ? h.substring(0, zone) : h;
                            // 本地兜底只接受公网全局单播 (2000::/3): ULA(fc00::/7)/多播/映射地址一律跳过,
                            // 避免 docker 内网 IPv6 (如 fdXX::) 冒充公网 IPv6 上报 (0.6.0 实测线上 fdBA:: 泄漏)
                            if (isGlobalUnicastIpv6Text(h)) {
                                ipv6 = h;
                            }
                        }
                        if (ipv4 != null && ipv6 != null) {
                            break;
                        }
                    }
                    if (ipv4 != null && ipv6 != null) {
                        break;
                    }
                }
            } catch (Exception ignored) {
            }
        }
        Map<String, String> result = new HashMap<>();
        result.put("ipv4", ipv4);
        result.put("ipv6", ipv6);
        return result;
    }

    private String fetchExternalIp(boolean wantV6) {
        // v6 用专用服务列表 (api6/v6.ident/api64 均解析或回显 v6), 探测结果还须通过全局单播校验;
        // 无公网 IPv6 时返回 null, baseinfo/status 据此对该字段报 null (对齐 go/py/js)
        String[] services = wantV6
                ? new String[]{
                        "https://api6.ipify.org",
                        "https://v6.ident.me",
                        "https://api64.ipify.org",
                        "https://icanhazip.com",
                        "https://api.openai.com/cdn-cgi/trace",
                        "https://api.anthropic.com/cdn-cgi/trace",
                        "https://api.groq.com/cdn-cgi/trace",
                        "https://api.mistral.ai/cdn-cgi/trace",
                        "https://gateway.discord.gg/cdn-cgi/trace"
                }
                : new String[]{
                        "https://api.ipify.org",
                        "https://icanhazip.com",
                        "https://checkip.amazonaws.com",
                        "https://ifconfig.me/ip",
                        "https://ipecho.net/plain",
                        "https://ipinfo.io/ip",
                        "https://myexternalip.com/raw",
                        "https://api.openai.com/cdn-cgi/trace",
                        "https://api.anthropic.com/cdn-cgi/trace",
                        "https://api.groq.com/cdn-cgi/trace",
                        "https://api.mistral.ai/cdn-cgi/trace",
                        "https://gateway.discord.gg/cdn-cgi/trace"
                };
        Map<String, String> ipProbeHeaders = new HashMap<>();
        ipProbeHeaders.put("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) KisamaAgent/0.1.0");
        for (String service : services) {
            try {
                // KISAMA_DNS=on 时经内置 DoH 解析探测服务域名 (secureSend), off 时行为不变
                java.net.http.HttpResponse<String> response = secureSend(2, service, "GET", ipProbeHeaders,
                        null, java.time.Duration.ofSeconds(2));
                if (response.statusCode() == 200) {
                    String ip = extractIpFromBody(response.body());
                    boolean valid = wantV6 ? isGlobalUnicastIpv6Text(ip) : isValidIpv4Text(ip);
                    if (valid) {
                        if (wantV6) {
                            log("[TRACE-NET] 成功通过外部接口获取公网 IPv6: " + ip);
                        } else {
                            log("[TRACE-NET] 成功通过外部接口获取公网 IPv4: " + ip);
                        }
                        return ip;
                    }
                }
            } catch (Exception e) {
                if (this.DEBUG) {
                    log("[TRACE-NET] 外部接口 " + service + " 连接失败，正在尝试下一个...");
                }
            }
        }
        return null;
    }

    // 从回显响应提取 IP: /cdn-cgi/trace 取 ip= 行, 普通纯文本响应原样返回
    private static String extractIpFromBody(String body) {
        String text = body == null ? "" : body.trim();
        for (String line : text.split("\\R")) {
            String s = line.trim();
            if (s.startsWith("ip=")) return s.substring(3).trim();
        }
        return text;
    }

    // 严格点分十进制 IPv4 文本校验: 拒绝含 ':' 的 v6 文本与越界八位组 (语义对齐 go isValidIPv4)
    private static boolean isValidIpv4Text(String ip) {
        if (ip == null || ip.contains(":")) return false;
        if (!ip.matches("(\\d{1,3}\\.){3}\\d{1,3}")) return false;
        for (String p : ip.split("\\.", -1)) {
            if (Integer.parseInt(p) > 255) return false;
        }
        return true;
    }

    // 公网全局单播 IPv6 文本校验 (2000::/3): 剥离 %zone 后首个 hextet 须以 2/3 开头且满 4 位;
    // 排除 ULA(fc00::/7)/链路本地(fe80::/10)/多播(ff00::/8)/回环/未指定/IPv4-mapped 等内网形态
    private static boolean isGlobalUnicastIpv6Text(String ip) {
        if (ip == null || ip.isBlank() || !ip.contains(":")) return false;
        if (!ip.matches("[0-9a-fA-F:]+")) return false;
        if (ip.indexOf('%') >= 0 || ip.indexOf('.') >= 0) return false;
        String first = ip.substring(0, ip.indexOf(':'));
        return first.matches("[23][0-9a-fA-F]{3}");
    }

    private String getGpuName() {
        String gpu = firstLine(runCommand(2000, "nvidia-smi", "--query-gpu=name", "--format=csv,noheader"));
        if (gpu != null && !gpu.isBlank()) return gpu.trim();
        String lspci = runCommand(2000, "lspci");
        if (lspci != null) {
            for (String line : lspci.split("\\R")) {
                String lower = line.toLowerCase(Locale.ROOT);
                if (lower.contains("vga compatible controller") || lower.contains("3d controller") || lower.contains("display controller")) {
                    int idx = line.lastIndexOf(':');
                    return idx >= 0 ? line.substring(idx + 1).trim() : line.trim();
                }
            }
        }
        return " ";
    }

    private String getVirtualization() {
        if (Files.exists(Paths.get("/.dockerenv"))) return "Docker";
        if (DOTENV.get("KUBERNETES_SERVICE_HOST") != null) return "Kubernetes";
        String cgroup = readSmallFile("/proc/1/cgroup");
        if (cgroup != null) {
            String lower = cgroup.toLowerCase(Locale.ROOT);
            if (lower.contains("docker")) return "Docker";
            if (lower.contains("kubepods") || lower.contains("kubernetes")) return "Kubernetes";
            if (lower.contains("lxc")) return "LXC";
            if (lower.contains("containerd")) return "containerd";
        }
        String wsl = DOTENV.get("WSL_DISTRO_NAME");
        if (wsl != null && !wsl.isBlank()) return "WSL";
        String detected = firstLine(runCommand(1500, "systemd-detect-virt"));
        if (detected != null && !detected.isBlank() && !"none".equalsIgnoreCase(detected.trim())) {
            return detected.trim();
        }
        return "None";
    }

    private String readSmallFile(String path) {
        try {
            Path p = Paths.get(path);
            if (Files.isReadable(p)) return Files.readString(p);
        } catch (Exception ignored) {
        }
        return null;
    }

    private String stripShellQuotes(String s) {
        if (s == null || s.length() < 2) return s;
        if ((s.startsWith("\"") && s.endsWith("\"")) || (s.startsWith("'") && s.endsWith("'"))) {
            return s.substring(1, s.length() - 1);
        }
        return s;
    }

    private String firstLine(String s) {
        if (s == null) return null;
        for (String line : s.split("\\R")) {
            if (!line.isBlank()) return line.trim();
        }
        return null;
    }

    private String runCommand(long timeoutMs, String... cmd) {
        try {
            ProcessBuilder pb = new ProcessBuilder(cmd);
            pb.redirectErrorStream(true);
            Process p = pb.start();
            boolean ok = p.waitFor(timeoutMs, TimeUnit.MILLISECONDS);
            if (!ok) {
                p.destroyForcibly();
                return null;
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            p.getInputStream().transferTo(baos);
            if (p.exitValue() != 0) return null;
            return baos.toString(StandardCharsets.UTF_8);
        } catch (Exception ignored) {
            return null;
        }
    }

    private Map<String, Object> executeCommandSync(String cmd, String cwd) {
        Map<String, Object> out = new HashMap<>();
        if (cmd == null) cmd = " ";
        try {
            // 🚀 Windows 分支: cmd.exe /C (对齐 Go shellCommand / py shell=True); Unix 保持 /bin/sh -c
            List<String> parts;
            if (System.getProperty("os.name", "").toLowerCase().contains("win")) {
                String comspec = DOTENV.get("COMSPEC");
                if (comspec == null || comspec.isBlank()) comspec = "cmd.exe";
                parts = Arrays.asList(comspec, "/C", cmd);
            } else {
                parts = Arrays.asList("/bin/sh", "-c", cmd);
            }
            ProcessBuilder pb = new ProcessBuilder(parts);
            if (cwd != null && !cwd.isBlank()) pb.directory(new File(cwd));
            pb.redirectErrorStream(true);
            Process p = pb.start();

            // 🔐 A-3: 有界读取输出 + 有界等待，防止单请求挂死工作线程/耗尽内存
            final int maxOutputBytes = 10 * 1024 * 1024; // 输出上限 10MB
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            boolean outputTruncated = false;
            try (java.io.InputStream in = p.getInputStream()) {
                while ((n = in.read(buf)) != -1) {
                    if (baos.size() + n > maxOutputBytes) {
                        baos.write(buf, 0, Math.max(0, maxOutputBytes - baos.size()));
                        outputTruncated = true;
                        break; // 超限后停止读取；子进程随后被超时/兜底逻辑终止
                    }
                    baos.write(buf, 0, n);
                }
            }

            long timeoutSeconds = 300;
            try {
                String t = DOTENV.get("EXEC_TIMEOUT");
                if (t != null && !t.isBlank()) timeoutSeconds = Long.parseLong(t.trim());
            } catch (NumberFormatException ignored) {
            }
            boolean timedOut = !p.waitFor(timeoutSeconds, java.util.concurrent.TimeUnit.SECONDS);
            if (timedOut) {
                p.destroyForcibly();
                out.put("result", baos.toString(StandardCharsets.UTF_8) + (outputTruncated ? "\n[输出已达上限被截断]" : "") + "\n[执行超时 " + timeoutSeconds + "s, 进程已终止]");
                out.put("exitcode", -1);
                out.put("timeout", true);
                return out;
            }
            // 读取流在上限截断但进程已正常退出时，补一句截断提示
            if (outputTruncated && baos.size() >= maxOutputBytes) {
                baos.write("\n[输出已达上限被截断]".getBytes(StandardCharsets.UTF_8));
            }
            out.put("result", baos.toString(StandardCharsets.UTF_8));
            out.put("exitcode", p.exitValue());
            out.put("timeout", false);
        } catch (Exception e) {
            out.put("result", e.getMessage());
            out.put("exitcode", -1);
            out.put("timeout", false);
        }
        return out;
    }

    private List<Map<String, Object>> listFiles(String dirPath, boolean recursive) throws IOException {
        Path dir = Paths.get(this.FILE_ROOT).resolve(dirPath).normalize();
        List<Map<String, Object>> out = new ArrayList<>();
        if (!Files.exists(dir)) return out;
        try (var stream = Files.list(dir)) {
            stream.forEach(p -> {
                try {
                    var s = Files.readAttributes(p, java.nio.file.attribute.BasicFileAttributes.class);
                    Map<String, Object> info = new LinkedHashMap<>();
                    info.put("name", p.getFileName().toString());
                    info.put("path", Paths.get(this.FILE_ROOT).relativize(p).toString());
                    info.put("type", s.isDirectory() ? "directory" : "file");
                    info.put("size", s.size());
                    info.put("mtime", new Date(s.lastModifiedTime().toMillis()).toString());
                    info.put("mode", "-rw-r--r--");
                    info.put("mode_octal", "0o644");
                    info.put("owner", "0:0");
                    out.add(info);
                } catch (Exception ignored) {
                }
            });
        }
        return out;
    }

    private boolean isBinary(byte[] data) {
        for (int i = 0; i < Math.min(512, data.length); i++) if (data[i] == 0) return true;
        return false;
    }

    private void initCrypto() {
        log("[TRACE-CRYPTO] 注册 BouncyCastle 核心密码学环境提供者...");
        if (Security.getProvider(BouncyCastleProvider.PROVIDER_NAME) == null) {
            Security.addProvider(new BouncyCastleProvider());
        }

        // 🌟 核心拦截点 1：硬编码占位符与空值防刷校验 (DEBUG 模式跳过，对齐 JS Config.validate)
        String ecdsaStr = this.ECDSA_PUBLIC_KEY_B64;
        String eciesStr = this.ECIES_PUBLIC_KEY_B64;

        if (!this.DEBUG) {
            if (ecdsaStr == null || ecdsaStr.isBlank() || ecdsaStr.contains("YOUR_HARDCODED_ECDSA_PUBLIC_KEY_HERE")) {
                consoleErr("[FATAL-INIT] ❌ 启动熔断: ECDSA 公钥未配置，或仍在使用默认占位符！");
                System.exit(1);
            }
            if (eciesStr == null || eciesStr.isBlank() || eciesStr.contains("YOUR_HARDCODED_ECIES_PUBLIC_KEY_HERE")) {
                consoleErr("[FATAL-INIT] ❌ 启动熔断: ECIES 公钥未配置，或仍在使用默认占位符！");
                System.exit(1);
            }
        }

        // 初始化超级终端 Noise 静态拓扑密钥链 (保持原逻辑)
        try {
            byte[] ctrlPriv = new byte[32];
            byte[] ctrlPub = new byte[32];
            byte[] agentPriv = new byte[32];
            byte[] agentPub = new byte[32];
            SecureRandom rand = new SecureRandom();
            org.bouncycastle.math.ec.rfc7748.X25519.generatePrivateKey(rand, ctrlPriv);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(ctrlPriv, 0, ctrlPub, 0);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePrivateKey(rand, agentPriv);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(agentPriv, 0, agentPub, 0);
            this.CTRL_PRIVATE_KEY_B64 = Base64.getEncoder().encodeToString(ctrlPriv);
            this.AGENT_PUBLIC_KEY_B64 = Base64.getEncoder().encodeToString(agentPub);
            System.arraycopy(agentPriv, 0, this.AGENT_PRIVATE_KEY, 0, 32);
            System.arraycopy(ctrlPub, 0, this.CONTROL_PUBLIC_KEY, 0, 32);
            log("[TRACE-CRYPTO] ✅ 成功激活全局超级终端 Noise 静态拓扑密钥链");
        } catch (Exception e) {
            consoleErr("[FATAL-INIT] ❌ 启动流产: 初始化 Noise 临时本地密钥发生崩溃 -> " + e.getMessage());
            System.exit(1);
        }

        // 🌟 核心拦截点 2：强验密钥合法性，解析失败立即拒绝启动 (DEBUG 模式尽力加载，失败仅告警)
        if (this.DEBUG) {
            try {
                this.ECDSA_PUBLIC_KEY = loadEcdsaPublicKey(ecdsaStr);
                log("[TRACE-CRYPTO] ✅ ECDSA 安全公钥加载成功 (DEBUG)。");
            } catch (Exception e) {
                logWarn("[TRACE-CRYPTO] ⚠️ DEBUG 模式: ECDSA 公钥未配置或非法，已跳过 (" + e.getMessage() + ")");
            }
            try {
                this.ECIES_PUBLIC_KEY = Base64.getDecoder().decode(eciesStr.trim());
                log("[TRACE-CRYPTO] ✅ ECIES 安全公钥 Base64 解码成功 (DEBUG)。");
            } catch (Exception e) {
                logWarn("[TRACE-CRYPTO] ⚠️ DEBUG 模式: ECIES 公钥未配置或非法，已跳过 (" + e.getMessage() + ")");
            }
        } else {
            try {
                this.ECDSA_PUBLIC_KEY = loadEcdsaPublicKey(ecdsaStr);
                log("[TRACE-CRYPTO] ✅ ECDSA 安全公钥加载成功并通过结构化拓扑校验。");
            } catch (Exception e) {
                consoleErr("[FATAL-INIT] ❌ 启动熔断: ECDSA 公钥内容破坏或格式不合法！损坏凭证: [" + ecdsaStr + "]");
                consoleErr("[FATAL-INIT] 💡 异常堆栈信息: ");
                consoleTrace(e);
                System.exit(1);
            }

            try {
                this.ECIES_PUBLIC_KEY = Base64.getDecoder().decode(eciesStr.trim());
                log("[TRACE-CRYPTO] ✅ ECIES 安全公钥 Base64 逆向解码合规性核验成功。");
            } catch (Exception e) {
                consoleErr("[FATAL-INIT] ❌ 启动熔断: ECIES 公钥非合法的标准 Base64 编码流！损坏凭证: [" + eciesStr + "]");
                consoleErr("[FATAL-INIT] 💡 异常堆栈信息: ");
                consoleTrace(e);
                System.exit(1);
            }
        }
    }

    private String readKeyFile(String filename) {
        Path path = Paths.get(this.KEYS_DIR).resolve(filename).toAbsolutePath();
        log("[TRACE-INIT] 🔍 正在尝试从文件系统检索密钥: " + path);
        if (Files.exists(path)) {
            try {
                return Files.readString(path).trim();
            } catch (IOException e) {
                // 杜绝静默吞掉异常，暴漏真实的权限或 I/O 错误
                consoleErr("[FATAL-INIT] ❌ 读取密钥文件失败: " + path + ", 原因: " + e.getMessage());
            }
        } else {
            logWarn("[TRACE-INIT] ⚠️ 密钥文件未找到: " + path + "，将尝试后续逻辑。");
        }
        return null;
    }

    private PublicKey loadEcdsaPublicKey(String keyText) throws Exception {
        String s = keyText.trim();
        if (s.contains("-----BEGIN PUBLIC KEY-----")) {
            String normalized = s
                    .replace("-----BEGIN PUBLIC KEY-----", "")
                    .replace("-----END PUBLIC KEY-----", "")
                    .replaceAll("\\s+", "");
            X509EncodedKeySpec spec = new X509EncodedKeySpec(Base64.getDecoder().decode(normalized));
            return KeyFactory.getInstance("EC", "BC").generatePublic(spec);
        }
        byte[] raw = Base64.getDecoder().decode(s.replaceAll("\\s+", " "));
        boolean compressedPoint = raw.length == 33 && (raw[0] == 0x02 || raw[0] == 0x03);
        boolean uncompressedPoint = raw.length == 65 && raw[0] == 0x04;
        if (compressedPoint || uncompressedPoint) {
            ECNamedCurveParameterSpec ecSpec = ECNamedCurveTable.getParameterSpec("secp256r1");
            if (ecSpec == null) {
                ecSpec = ECNamedCurveTable.getParameterSpec("prime256v1");
            }
            ECPoint q = ecSpec.getCurve().decodePoint(raw).normalize();
            ECPublicKeySpec pubSpec = new ECPublicKeySpec(q, ecSpec);
            return KeyFactory.getInstance("EC", "BC").generatePublic(pubSpec);
        }
        X509EncodedKeySpec spec = new X509EncodedKeySpec(raw);
        return KeyFactory.getInstance("EC", "BC").generatePublic(spec);
    }

    // ==================== 🔌 MCP Streamable HTTP 适配 (0.7.3, docs/mcp.MD) ====================
    // - 认证复用 /api/tempkey 扁平字段 mcp_token (Bearer 仅 /mcp 与 /api/mcp 有效)
    // - 无状态 JSON-RPC 2.0, application/json, 兼容 2026-07-28 与 2025-11-25
    // - 工具调用经本机回环复用既有 /api/* 路由 (临时 ECDSA 私钥签名 + AES 响应解密)
    // - 不暴露 /api/tempkey (防自我续期) 与终端 WS / 反代数据面
    private static final String MCP_PROTOCOL_VERSION_MODERN = "2026-07-28";
    private static final String MCP_PROTOCOL_VERSION_LEGACY = "2025-11-25";
    private static final List<String> MCP_PROTOCOL_VERSIONS =
            Collections.unmodifiableList(Arrays.asList(MCP_PROTOCOL_VERSION_MODERN, MCP_PROTOCOL_VERSION_LEGACY));
    private static final int MCP_MAX_REQUEST_BYTES = 8 * 1024 * 1024;
    private static final int MCP_MAX_OUTPUT_BYTES = 1024 * 1024;

    private static final class McpInvalidParams extends Exception {
        McpInvalidParams(String message) {
            super(message);
        }
    }

    private static final class McpCallOutcome {
        final Object data;
        final boolean isError;

        McpCallOutcome(Object data, boolean isError) {
            this.data = data;
            this.isError = isError;
        }
    }

    private static final class McpLoopbackResult {
        final int status;
        final Object data;

        McpLoopbackResult(int status, Object data) {
            this.status = status;
            this.data = data;
        }
    }

    private static Map<String, Object> mcpProps(Object... pairs) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            m.put(String.valueOf(pairs[i]), pairs[i + 1]);
        }
        return m;
    }

    private static List<String> mcpNames(String... values) {
        return new ArrayList<>(Arrays.asList(values));
    }

    private static Map<String, Object> mcpStr(String description) {
        return mcpProps("type", "string", "description", description);
    }

    private static Map<String, Object> mcpBool(String description, Boolean dflt) {
        Map<String, Object> m = mcpProps("type", "boolean", "description", description);
        if (dflt != null) m.put("default", dflt);
        return m;
    }

    private static Map<String, Object> mcpInt(String description, Integer dflt) {
        Map<String, Object> m = mcpProps("type", "integer", "description", description);
        if (dflt != null) m.put("default", dflt);
        return m;
    }

    private static Map<String, Object> mcpArr(String description, Object items) {
        return mcpProps("type", "array", "items", items, "description", description);
    }

    private static Map<String, Object> mcpObj(String description) {
        return mcpObj(description, null);
    }

    private static Map<String, Object> mcpObj(String description, Object additionalProperties) {
        Map<String, Object> m = mcpProps("type", "object", "description", description);
        if (additionalProperties != null) m.put("additionalProperties", additionalProperties);
        return m;
    }

    private static Map<String, Object> mcpEnum(String description, String... values) {
        return mcpProps("type", "string", "enum", new ArrayList<>(Arrays.asList(values)), "description", description);
    }

    private static Map<String, Object> mcpTool(String name, String description, Map<String, Object> properties,
                                               List<String> required, String method, String path,
                                               String bodyMode, String bodyField, List<String> queryArgs,
                                               boolean readonly, boolean destructive) {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "object");
        schema.put("properties", properties == null ? new LinkedHashMap<String, Object>() : properties);
        if (required != null && !required.isEmpty()) schema.put("required", new ArrayList<>(required));
        Map<String, Object> annotations = new LinkedHashMap<>();
        annotations.put("title", name);
        annotations.put("readOnlyHint", readonly);
        annotations.put("destructiveHint", destructive);
        annotations.put("openWorldHint", false);
        Map<String, Object> tool = new LinkedHashMap<>();
        tool.put("name", name);
        tool.put("description", description);
        tool.put("inputSchema", schema);
        tool.put("annotations", annotations);
        tool.put("_method", method);
        tool.put("_path", path);
        tool.put("_bodyMode", bodyMode);
        tool.put("_bodyField", bodyField);
        tool.put("_queryArgs", queryArgs == null ? new ArrayList<String>() : new ArrayList<>(queryArgs));
        return tool;
    }

    private static Map<String, Object> mcpResource(String uri, String name, String description, String tool) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("uri", uri);
        r.put("name", name);
        r.put("description", description);
        r.put("mimeType", "application/json");
        r.put("_tool", tool);
        return r;
    }

    private static List<Map<String, Object>> buildMcpTools() {
        List<Map<String, Object>> tools = new ArrayList<>();
        tools.add(mcpTool("kisama_baseinfo", "获取代理端基础信息 (已剥离 session_key/noise_key)",
                mcpProps(), null, "GET", "/api/baseinfo", null, null, null, true, false));
        tools.add(mcpTool("kisama_status", "获取代理端实时监控状态 (CPU/内存/磁盘/网络)",
                mcpProps(), null, "GET", "/api/status", null, null, null, true, false));
        tools.add(mcpTool("kisama_exec", "在代理端执行一条非交互式系统命令 (破坏性)",
                mcpProps("cmd", mcpStr("要执行的命令"), "cwd", mcpStr("工作目录 (可选)"),
                        "env", mcpObj("额外环境变量 (可选)", mcpStr("环境变量值"))),
                mcpNames("cmd"), "POST", "/api/exec", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_list", "列出远程目录文件",
                mcpProps("path", mcpStr("目录路径"), "recursive", mcpBool("是否递归", false)),
                null, "POST", "/api/file/list", "args", null, null, true, false));
        tools.add(mcpTool("kisama_file_cat", "查看远程文本文件内容",
                mcpProps("path", mcpStr("文件路径")), mcpNames("path"),
                "POST", "/api/file/cat", "args", null, null, true, false));
        tools.add(mcpTool("kisama_file_authority_get", "查询远程路径权限",
                mcpProps("paths", mcpArr("路径列表", mcpStr("路径"))), mcpNames("paths"),
                "POST", "/api/file/authority", "args", null, null, true, false));
        tools.add(mcpTool("kisama_file_authority_set", "设置远程路径权限 (破坏性)",
                mcpProps("permissions", mcpObj("路径到权限模式 (如 644) 的映射", mcpStr("权限模式")),
                        "recursive", mcpBool("是否递归", false)),
                mcpNames("permissions"), "PUT", "/api/file/authority", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_mkdir", "新建远程目录 (写入)",
                mcpProps("path", mcpStr("新目录路径")), mcpNames("path"),
                "POST", "/api/file/new", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_move", "移动/重命名远程文件或目录 (破坏性)",
                mcpProps("mapping", mcpObj("源路径到目标路径的映射", mcpStr("目标路径"))),
                mcpNames("mapping"), "PUT", "/api/file", "raw", "mapping", null, false, true));
        tools.add(mcpTool("kisama_file_copy", "复制远程文件或目录 (写入)",
                mcpProps("mapping", mcpObj("源路径到目标路径的映射", mcpStr("目标路径"))),
                mcpNames("mapping"), "POST", "/api/file/cp", "raw", "mapping", null, false, true));
        tools.add(mcpTool("kisama_file_delete", "删除远程文件或目录 (破坏性)",
                mcpProps("paths", mcpArr("待删除路径列表", mcpStr("路径"))), mcpNames("paths"),
                "DELETE", "/api/file", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_upload", "上传文件内容 (base64, 支持分块) (破坏性)",
                mcpProps("path", mcpStr("目标目录或文件路径"), "filename", mcpStr("文件名 (path 为目录时必填)"),
                        "content", mcpStr("文件内容 base64"), "chunk_id", mcpInt("分块索引 (可选)", null),
                        "total_chunks", mcpInt("总分块数 (可选)", null)),
                mcpNames("path", "content"), "POST", "/api/file", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_download", "下载远程文件 (返回 base64 内容)",
                mcpProps("path", mcpStr("文件路径")), mcpNames("path"),
                "POST", "/api/file/download", "args", null, null, true, false));
        tools.add(mcpTool("kisama_file_zip", "创建或覆盖 ZIP 压缩包 (写入)",
                mcpProps("path", mcpStr("目标 zip 路径"), "items", mcpArr("待压缩条目", mcpStr("条目")),
                        "flat", mcpBool("目录内容不带顶层前缀", false)),
                mcpNames("path", "items"), "POST", "/api/file/zip", "args", null, null, false, true));
        tools.add(mcpTool("kisama_file_unzip", "解压 ZIP 压缩包 (破坏性)",
                mcpProps("path", mcpStr("zip 路径"), "dest_path", mcpStr("解压目标目录 (可选)"),
                        "overwrite", mcpBool("是否覆盖已有文件", true),
                        "entries", mcpArr("仅解压匹配条目", mcpStr("条目"))),
                mcpNames("path"), "POST", "/api/file/unzip", "args", null, null, false, true));
        tools.add(mcpTool("kisama_task_onetime_get", "获取启动任务列表",
                mcpProps(), null, "GET", "/api/task/onetime", null, null, null, true, false));
        tools.add(mcpTool("kisama_task_onetime_set", "设置启动任务整表 (破坏性)",
                mcpProps("tasks", mcpArr("启动任务脚本列表", mcpStr("脚本"))), mcpNames("tasks"),
                "POST", "/api/task/onetime", "raw", "tasks", null, false, true));
        tools.add(mcpTool("kisama_task_onetime_execute", "手动触发启动任务执行 (破坏性)",
                mcpProps(), null, "POST", "/api/task/onetime/execute", null, null, null, false, true));
        tools.add(mcpTool("kisama_task_cron_get", "获取定时任务映射",
                mcpProps(), null, "GET", "/api/task/cron", null, null, null, true, false));
        tools.add(mcpTool("kisama_task_cron_set", "设置定时任务整表 (破坏性)",
                mcpProps("tasks", mcpObj("Cron 表达式到命令的映射", mcpStr("命令"))), mcpNames("tasks"),
                "POST", "/api/task/cron", "raw", "tasks", null, false, true));
        tools.add(mcpTool("kisama_task_status", "获取任务模块与持久化状态",
                mcpProps(), null, "GET", "/api/task/status", null, null, null, true, false));
        tools.add(mcpTool("kisama_task_log_get", "查询任务执行日志",
                mcpProps("kind", mcpEnum("日志类型", "onetime", "cron"), "limit", mcpInt("返回条数 1-100", 100)),
                mcpNames("kind"), "GET", "/api/task/log/{kind}", null, null, mcpNames("limit"), true, false));
        tools.add(mcpTool("kisama_task_log_clear", "清空任务执行日志 (破坏性)",
                mcpProps("kind", mcpEnum("日志类型", "onetime", "cron")), mcpNames("kind"),
                "DELETE", "/api/task/log/{kind}", null, null, null, false, true));
        tools.add(mcpTool("kisama_task_log_summary", "获取任务日志统计摘要",
                mcpProps(), null, "GET", "/api/task/log/summary", null, null, null, true, false));
        tools.add(mcpTool("kisama_argo_list", "查询 Cloudflare 临时隧道列表",
                mcpProps(), null, "GET", "/api/argo", null, null, null, true, false));
        tools.add(mcpTool("kisama_argo_create", "创建 Cloudflare 临时隧道 (可绑定 shz.al 上报) (破坏性)",
                mcpProps("port", mcpInt("转发端口 (缺省 agent 端口)", null),
                        "duplicate", mcpBool("允许同端口重复创建", null),
                        "quic", mcpBool("使用 QUIC 边缘", null),
                        "shz", mcpBool("创建后上报 shz.al", null),
                        "shz_name", mcpStr("shz 上报名 (可选)"),
                        "shz_key", mcpStr("shz 管理密钥 (可选)")),
                null, "POST", "/api/argo", "args", null, null, false, true));
        tools.add(mcpTool("kisama_argo_delete", "删除指定端口的临时隧道 (破坏性)",
                mcpProps("port", mcpInt("转发端口", null), "tunnel_domain", mcpStr("同端口多隧道时定位域名")),
                mcpNames("port"), "DELETE", "/api/argo", "args", null, null, false, true));
        tools.add(mcpTool("kisama_argo_bind", "给隧道绑定 shz.al 上报 (破坏性)",
                mcpProps("port", mcpInt("转发端口", null), "tunnel_domain", mcpStr("隧道域名 (可选)"),
                        "shz_name", mcpStr("shz 上报名 (可选)"), "shz_key", mcpStr("shz 管理密钥 (可选)")),
                mcpNames("port"), "POST", "/api/argo/bind", "args", null, null, false, true));
        tools.add(mcpTool("kisama_argo_unbind", "解绑隧道的 shz.al 上报 (破坏性)",
                mcpProps("port", mcpInt("转发端口", null), "tunnel_domain", mcpStr("隧道域名 (可选)")),
                mcpNames("port"), "DELETE", "/api/argo/bind", "args", null, null, false, true));
        tools.add(mcpTool("kisama_hub_status", "查询 kisama-hub 中继状态与动态注册列表",
                mcpProps(), null, "GET", "/api/hub", null, null, null, true, false));
        tools.add(mcpTool("kisama_hub_register", "动态注册到 kisama-hub (破坏性)",
                mcpProps("hub", mcpStr("hub 地址 (http/https)"), "kname", mcpStr("注册名"),
                        "ports", mcpArr("端口列表 (可选)", mcpProps("type", "integer")),
                        "group", mcpStr("节点分组 (可选)")),
                mcpNames("hub", "kname"), "POST", "/api/hub", "args", null, null, false, true));
        tools.add(mcpTool("kisama_hub_unregister", "注销一条 kisama-hub 动态注册 (破坏性)",
                mcpProps("kname", mcpStr("注册名")), mcpNames("kname"),
                "DELETE", "/api/hub", "args", null, null, false, true));
        tools.add(mcpTool("kisama_proxy_config_get", "查询本地端口反代白名单配置",
                mcpProps(), null, "GET", "/api/proxy/config", null, null, null, true, false));
        tools.add(mcpTool("kisama_proxy_config_set", "覆盖设置反代运行时端口白名单 (破坏性)",
                mcpProps("ports", mcpArr("端口列表", mcpProps("type", "integer")),
                        "scope", mcpEnum("分组 (缺省 local)", "local", "hub")),
                mcpNames("ports"), "POST", "/api/proxy/config", "args", null, null, false, true));
        tools.add(mcpTool("kisama_proxy_config_clear", "清空反代运行时端口白名单并回落 env (破坏性)",
                mcpProps("scope", mcpEnum("分组 (缺省全部)", "local", "hub")),
                null, "DELETE", "/api/proxy/config", null, null, mcpNames("scope"), false, true));
        return tools;
    }

    private static final List<Map<String, Object>> MCP_TOOLS =
            Collections.unmodifiableList(buildMcpTools());
    private static final Map<String, Map<String, Object>> MCP_TOOL_MAP = buildMcpToolMap();
    private static final List<Map<String, Object>> MCP_RESOURCES = buildMcpResources();
    private static final Map<String, Map<String, Object>> MCP_RESOURCE_MAP = buildMcpResourceMap();

    private static Map<String, Map<String, Object>> buildMcpToolMap() {
        Map<String, Map<String, Object>> m = new LinkedHashMap<>();
        for (Map<String, Object> tool : MCP_TOOLS) m.put((String) tool.get("name"), tool);
        return m;
    }

    private static List<Map<String, Object>> buildMcpResources() {
        List<Map<String, Object>> resources = new ArrayList<>();
        resources.add(mcpResource("kisama-agent://baseinfo", "baseinfo",
                "代理端基础信息 (已脱敏)", "kisama_baseinfo"));
        resources.add(mcpResource("kisama-agent://status", "status",
                "代理端实时状态", "kisama_status"));
        resources.add(mcpResource("kisama-agent://task/log/summary", "task-log-summary",
                "任务日志统计摘要", "kisama_task_log_summary"));
        resources.add(mcpResource("kisama-agent://argo", "argo",
                "临时隧道列表", "kisama_argo_list"));
        resources.add(mcpResource("kisama-agent://hub", "hub",
                "hub 中继状态", "kisama_hub_status"));
        resources.add(mcpResource("kisama-agent://proxy/config", "proxy-config",
                "反代白名单配置", "kisama_proxy_config_get"));
        return resources;
    }

    private static Map<String, Map<String, Object>> buildMcpResourceMap() {
        Map<String, Map<String, Object>> m = new LinkedHashMap<>();
        for (Map<String, Object> r : MCP_RESOURCES) m.put((String) r.get("uri"), r);
        return m;
    }

    @SuppressWarnings("unchecked")
    private static Object mcpJsonToJava(JsonElement el) {
        if (el == null || el.isJsonNull()) return null;
        if (el.isJsonPrimitive()) {
            JsonPrimitive p = el.getAsJsonPrimitive();
            if (p.isBoolean()) return p.getAsBoolean();
            if (p.isString()) return p.getAsString();
            if (p.isNumber()) {
                String s = p.getAsString();
                try {
                    return Long.parseLong(s);
                } catch (NumberFormatException e) {
                    try {
                        return Double.parseDouble(s);
                    } catch (NumberFormatException ignored) {
                        return p.getAsNumber();
                    }
                }
            }
        }
        if (el.isJsonArray()) {
            List<Object> list = new ArrayList<>();
            for (JsonElement item : el.getAsJsonArray()) list.add(mcpJsonToJava(item));
            return list;
        }
        if (el.isJsonObject()) {
            Map<String, Object> map = new LinkedHashMap<>();
            for (Map.Entry<String, JsonElement> e : el.getAsJsonObject().entrySet()) {
                map.put(e.getKey(), mcpJsonToJava(e.getValue()));
            }
            return map;
        }
        return null;
    }

    private static Map<String, Object> mcpPublicMap(Map<String, Object> source) {
        Map<String, Object> out = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : source.entrySet()) {
            if (!e.getKey().startsWith("_")) out.put(e.getKey(), e.getValue());
        }
        return out;
    }

    private static void mcpValidateArgs(Map<String, Object> spec, Map<String, Object> args) throws McpInvalidParams {
        if (args == null) throw new McpInvalidParams("arguments must be an object");
        Map<String, Object> schema = (Map<String, Object>) spec.get("inputSchema");
        Map<String, Object> props = (Map<String, Object>) schema.get("properties");
        Object requiredObj = schema.get("required");
        if (requiredObj instanceof List) {
            for (Object reqObj : (List<?>) requiredObj) {
                String req = String.valueOf(reqObj);
                if (!args.containsKey(req) || args.get(req) == null) {
                    throw new McpInvalidParams("Missing required argument: " + req);
                }
            }
        }
        for (Map.Entry<String, Object> e : args.entrySet()) {
            String key = e.getKey();
            Object value = e.getValue();
            if (value == null || props == null || !props.containsKey(key)) continue;
            Map<String, Object> propSchema = (Map<String, Object>) props.get(key);
            Object expectedObj = propSchema.get("type");
            String expected = expectedObj == null ? "" : String.valueOf(expectedObj);
            boolean ok = true;
            if ("string".equals(expected)) {
                ok = value instanceof String;
            } else if ("boolean".equals(expected)) {
                ok = value instanceof Boolean;
            } else if ("integer".equals(expected)) {
                ok = value instanceof Byte || value instanceof Short || value instanceof Integer
                        || value instanceof Long;
                if (!ok && (value instanceof Double || value instanceof Float)) {
                    double d = ((Number) value).doubleValue();
                    ok = !Double.isNaN(d) && !Double.isInfinite(d) && d == Math.floor(d);
                } else if (!ok && value instanceof java.math.BigDecimal) {
                    ok = ((java.math.BigDecimal) value).stripTrailingZeros().scale() <= 0;
                }
            } else if ("number".equals(expected)) {
                ok = value instanceof Number;
            } else if ("array".equals(expected)) {
                ok = value instanceof List;
            } else if ("object".equals(expected)) {
                ok = value instanceof Map;
            }
            if (!ok) throw new McpInvalidParams("Invalid type for argument: " + key);
            Object enumObj = propSchema.get("enum");
            if (enumObj instanceof List && !((List<?>) enumObj).contains(value)) {
                throw new McpInvalidParams("Invalid value for argument: " + key);
            }
        }
    }

    private static byte[] mcpTruncateUtf8(byte[] raw, int limit) {
        if (raw.length <= limit) return raw;
        int i = 0;
        while (i < raw.length) {
            int b = raw[i] & 0xFF;
            int n;
            if ((b & 0x80) == 0) n = 1;
            else if ((b & 0xE0) == 0xC0) n = 2;
            else if ((b & 0xF0) == 0xE0) n = 3;
            else if ((b & 0xF8) == 0xF0) n = 4;
            else n = 1;
            if (i + n > limit) break;
            i += n;
        }
        return Arrays.copyOf(raw, Math.min(i, raw.length));
    }

    private Map<String, Object> mcpToolResult(Object data, boolean isError) {
        String text;
        try {
            text = this.mcpGson.toJson(data);
        } catch (Exception e) {
            text = String.valueOf(data);
        }
        if (text == null) text = "null";
        byte[] rawText = text.getBytes(StandardCharsets.UTF_8);
        boolean truncated = rawText.length > MCP_MAX_OUTPUT_BYTES;
        if (truncated) {
            text = new String(mcpTruncateUtf8(rawText, MCP_MAX_OUTPUT_BYTES), StandardCharsets.UTF_8)
                    + "\n...[truncated]";
        }
        Map<String, Object> contentItem = new LinkedHashMap<>();
        contentItem.put("type", "text");
        contentItem.put("text", text);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("content", Collections.singletonList(contentItem));
        result.put("isError", isError);
        if (truncated) {
            result.put("truncated", true);
            result.put("structuredContent", mcpProps("truncated", true));
        } else {
            result.put("structuredContent", data);
        }
        return result;
    }

    private static Map<String, Object> mcpServerCapabilities() {
        Map<String, Object> toolsCap = new LinkedHashMap<>();
        toolsCap.put("listChanged", false);
        Map<String, Object> resourcesCap = new LinkedHashMap<>();
        resourcesCap.put("subscribe", false);
        resourcesCap.put("listChanged", false);
        Map<String, Object> caps = new LinkedHashMap<>();
        caps.put("tools", toolsCap);
        caps.put("resources", resourcesCap);
        return caps;
    }

    private Map<String, Object> mcpServerInfo() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("name", "kisama-agent");
        info.put("version", AGENT_VERSION);
        return info;
    }

    private String mcpError(spark.Response res, Object id, int code, String message, int httpStatus) {
        Map<String, Object> err = new LinkedHashMap<>();
        err.put("code", code);
        err.put("message", message);
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("jsonrpc", "2.0");
        root.put("id", id);
        root.put("error", err);
        res.status(httpStatus);
        res.type("application/json");
        return this.mcpGson.toJson(root);
    }

    private String mcpSuccess(spark.Response res, Object id, Map<String, Object> result, boolean modern) {
        Map<String, Object> outResult = result;
        if (modern) {
            outResult = new LinkedHashMap<>(result);
            if (!outResult.containsKey("resultType")) outResult.put("resultType", "complete");
        }
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("jsonrpc", "2.0");
        root.put("id", id);
        root.put("result", outResult);
        res.status(200);
        res.type("application/json");
        return this.mcpGson.toJson(root);
    }

    private McpLoopbackResult mcpLoopback(String method, String path, Map<String, String> query, Object body)
            throws Exception {
        String host = this.HOST;
        if (host == null || host.isEmpty() || "0.0.0.0".equals(host)) host = "127.0.0.1";
        else if ("::".equals(host) || "0:0:0:0:0:0:0:0".equals(host)) host = "::1";
        if (host.contains(":") && !host.startsWith("[")) host = "[" + host + "]";
        StringBuilder url = new StringBuilder("http://").append(host).append(':').append(this.PORT).append(path);
        if (query != null && !query.isEmpty()) {
            url.append('?');
            boolean first = true;
            for (Map.Entry<String, String> e : query.entrySet()) {
                if (!first) url.append('&');
                first = false;
                url.append(URLEncoder.encode(e.getKey(), "UTF-8"));
                url.append('=');
                url.append(URLEncoder.encode(e.getValue(), "UTF-8"));
            }
        }
        String bodyStr = body == null ? "" : this.mcpGson.toJson(body);
        HttpRequest.Builder rb = HttpRequest.newBuilder()
                .uri(URI.create(url.toString()))
                .timeout(Duration.ofSeconds(30))
                .header("User-Agent", "kisama-mcp-internal");
        if (!bodyStr.isEmpty()) {
            rb.header("Content-Type", "application/json");
        }
        boolean publicRead = "GET".equals(method)
                && ("/api/baseinfo".equals(path) || "/api/status".equals(path));
        if (!publicRead) {
            PrivateKey sk = this.tempKeyManager.getActiveEcdsaSk();
            if (sk == null) throw new IllegalStateException("No active temp key grant");
            String timestamp = String.valueOf(System.currentTimeMillis() / 1000);
            byte[] nonceBytes = new byte[16];
            new SecureRandom().nextBytes(nonceBytes);
            String nonce = bytesToHex(nonceBytes);
            String bodyHash = bodyStr.isEmpty() ? ""
                    : bytesToHex(MessageDigest.getInstance("SHA-256")
                    .digest(bodyStr.getBytes(StandardCharsets.UTF_8)));
            String message = buildSignatureMessage(method, path, bodyHash, nonce, timestamp);
            Signature signer = Signature.getInstance("SHA256withECDSA");
            signer.initSign(sk);
            signer.update(message.getBytes(StandardCharsets.UTF_8));
            String authToken = Base64.getEncoder().encodeToString(signer.sign());
            rb.header("x-nonce", nonce);
            rb.header("x-timestamp", timestamp);
            rb.header("x-auth-token", authToken);
        }
        HttpRequest.BodyPublisher publisher = bodyStr.isEmpty()
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(bodyStr, StandardCharsets.UTF_8);
        rb.method(method, publisher);
        HttpResponse<byte[]> resp = this.mcpHttpClient.send(rb.build(), HttpResponse.BodyHandlers.ofByteArray());
        byte[] raw = resp.body() == null ? new byte[0] : resp.body();
        String text = new String(raw, StandardCharsets.UTF_8);
        String encHeader = resp.headers().firstValue("x-encrypted").orElse("");
        if ("true".equalsIgnoreCase(encHeader.trim())) {
            text = decryptAesPayload(text, this.SESSION_KEY);
            raw = text.getBytes(StandardCharsets.UTF_8);
        }
        String contentType = resp.headers().firstValue("content-type").orElse("");
        Object data;
        if (contentType.toLowerCase(Locale.ROOT).contains("application/json")) {
            if (text.trim().isEmpty()) {
                data = new LinkedHashMap<String, Object>();
            } else {
                try {
                    data = mcpJsonToJava(JsonParser.parseString(text));
                } catch (Exception e) {
                    Map<String, Object> fallback = new LinkedHashMap<>();
                    fallback.put("raw", text);
                    data = fallback;
                }
            }
        } else {
            int status = resp.statusCode();
            Map<String, Object> wrapped = new LinkedHashMap<>();
            wrapped.put("status", status >= 200 && status < 300 ? "ok" : "error");
            wrapped.put("http_status", status);
            wrapped.put("content_type", contentType);
            wrapped.put("encoding", "base64");
            wrapped.put("content", Base64.getEncoder().encodeToString(raw));
            wrapped.put("size", raw.length);
            data = wrapped;
        }
        return new McpLoopbackResult(resp.statusCode(), data);
    }

    @SuppressWarnings("unchecked")
    private McpCallOutcome mcpCallTool(String name, Map<String, Object> spec, Map<String, Object> args)
            throws Exception {
        mcpValidateArgs(spec, args);
        Map<String, Object> schema = (Map<String, Object>) spec.get("inputSchema");
        Map<String, Object> props = (Map<String, Object>) schema.get("properties");
        String path = (String) spec.get("_path");
        java.util.regex.Matcher matcher = java.util.regex.Pattern.compile("\\{(\\w+)\\}").matcher(path);
        StringBuffer sb = new StringBuffer();
        while (matcher.find()) {
            String key = matcher.group(1);
            Object value = args.get(key);
            if (value == null) throw new McpInvalidParams("Missing required argument: " + key);
            matcher.appendReplacement(sb, java.util.regex.Matcher.quoteReplacement(String.valueOf(value)));
        }
        matcher.appendTail(sb);
        path = sb.toString();
        Map<String, String> query = new LinkedHashMap<>();
        Object queryArgsObj = spec.get("_queryArgs");
        if (queryArgsObj instanceof List) {
            for (Object q : (List<?>) queryArgsObj) {
                String key = String.valueOf(q);
                if (args.containsKey(key) && args.get(key) != null) {
                    query.put(key, String.valueOf(args.get(key)));
                }
            }
        }
        Object body = null;
        String mode = spec.get("_bodyMode") == null ? null : String.valueOf(spec.get("_bodyMode"));
        if ("args".equals(mode)) {
            Map<String, Object> payload = new LinkedHashMap<>();
            for (Map.Entry<String, Object> e : args.entrySet()) {
                if (props != null && props.containsKey(e.getKey())) payload.put(e.getKey(), e.getValue());
            }
            body = payload;
        } else if ("raw".equals(mode)) {
            String field = (String) spec.get("_bodyField");
            Object rawBody = args.get(field);
            Map<String, Object> fieldSchema = props == null ? null : (Map<String, Object>) props.get(field);
            String expected = fieldSchema == null ? null : String.valueOf(fieldSchema.get("type"));
            if ("object".equals(expected) && !(rawBody instanceof Map)) {
                throw new McpInvalidParams("Invalid type for argument: " + field);
            }
            if ("array".equals(expected) && !(rawBody instanceof List)) {
                throw new McpInvalidParams("Invalid type for argument: " + field);
            }
            body = rawBody;
        }
        McpLoopbackResult loop = mcpLoopback((String) spec.get("_method"), path, query, body);
        Object data = loop.data;
        if ("kisama_baseinfo".equals(name) && data instanceof Map) {
            ((Map<String, Object>) data).remove("session_key");
            ((Map<String, Object>) data).remove("noise_key");
        }
        return new McpCallOutcome(data, loop.status >= 400);
    }

    private String handleMcp(spark.Request req, spark.Response res) {
        String raw = req.body();
        if (raw == null) raw = "";
        if (raw.getBytes(StandardCharsets.UTF_8).length > MCP_MAX_REQUEST_BYTES) {
            return mcpError(res, null, -32600, "Request body too large", 413);
        }
        if (raw.isEmpty()) {
            // 空请求体按 Invalid Request (-32600) 统一口径；空白/非法 JSON 仍按 Parse error (-32700)
            return mcpError(res, null, -32600, "Invalid Request", 400);
        }
        JsonElement parsed;
        try {
            parsed = JsonParser.parseString(raw);
        } catch (Exception e) {
            return mcpError(res, null, -32700, "Parse error", 400);
        }
        if (parsed == null || parsed.isJsonArray()) {
            return mcpError(res, null, -32600, "Batch requests are not supported", 400);
        }
        if (!parsed.isJsonObject()) {
            return mcpError(res, null, -32600, "Invalid Request", 400);
        }
        JsonObject payload = parsed.getAsJsonObject();
        boolean isNotification = !payload.has("id");
        Object reqId = payload.has("id") ? mcpJsonToJava(payload.get("id")) : null;
        String method = null;
        if (payload.has("method") && payload.get("method").isJsonPrimitive()
                && payload.get("method").getAsJsonPrimitive().isString()) {
            method = payload.get("method").getAsString();
        }
        String jsonrpc = null;
        if (payload.has("jsonrpc") && payload.get("jsonrpc").isJsonPrimitive()
                && payload.get("jsonrpc").getAsJsonPrimitive().isString()) {
            jsonrpc = payload.get("jsonrpc").getAsString();
        }
        if (!"2.0".equals(jsonrpc) || method == null || method.isEmpty()) {
            return mcpError(res, reqId, -32600, "Invalid Request", 400);
        }
        if (isNotification) {
            res.status(202);
            return "";
        }
        String protoHeader = req.headers("MCP-Protocol-Version");
        if (protoHeader != null && !protoHeader.isEmpty() && !MCP_PROTOCOL_VERSIONS.contains(protoHeader)) {
            return mcpError(res, reqId, -32000, "Unsupported protocol version: " + protoHeader, 400);
        }
        boolean modern = MCP_PROTOCOL_VERSION_MODERN.equals(protoHeader);
        String methodHeader = req.headers("Mcp-Method");
        if (methodHeader != null && !methodHeader.isEmpty() && !methodHeader.equals(method)) {
            return mcpError(res, reqId, -32020, "HeaderMismatch", 400);
        }
        Object paramsObj = new LinkedHashMap<String, Object>();
        if (payload.has("params") && !payload.get("params").isJsonNull()) {
            if (!payload.get("params").isJsonObject()) {
                return mcpError(res, reqId, -32602, "Invalid params", 200);
            }
            paramsObj = mcpJsonToJava(payload.get("params"));
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> params = (Map<String, Object>) paramsObj;
        String nameHeader = req.headers("Mcp-Name");
        if (nameHeader != null && !nameHeader.isEmpty()) {
            boolean hasExpected = false;
            Object expected = null;
            if ("tools/call".equals(method) && params.containsKey("name") && params.get("name") != null) {
                expected = params.get("name");
                hasExpected = true;
            } else if ("resources/read".equals(method) && params.containsKey("uri") && params.get("uri") != null) {
                expected = params.get("uri");
                hasExpected = true;
            }
            if (hasExpected && (!(expected instanceof String) || !nameHeader.equals(expected))) {
                return mcpError(res, reqId, -32020, "HeaderMismatch", 400);
            }
        }
        try {
            if ("initialize".equals(method)) {
                Object requestedObj = params.get("protocolVersion");
                String requested = (requestedObj instanceof String && !((String) requestedObj).isEmpty())
                        ? (String) requestedObj : MCP_PROTOCOL_VERSION_LEGACY;
                String negotiated = MCP_PROTOCOL_VERSIONS.contains(requested)
                        ? requested : MCP_PROTOCOL_VERSION_LEGACY;
                if (MCP_PROTOCOL_VERSION_MODERN.equals(requested)) modern = true;
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("protocolVersion", negotiated);
                result.put("capabilities", mcpServerCapabilities());
                result.put("serverInfo", mcpServerInfo());
                return mcpSuccess(res, reqId, result, modern);
            }
            if ("server/discover".equals(method)) {
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("protocolVersions", new ArrayList<>(MCP_PROTOCOL_VERSIONS));
                result.put("capabilities", mcpServerCapabilities());
                result.put("serverInfo", mcpServerInfo());
                return mcpSuccess(res, reqId, result, true);
            }
            if ("ping".equals(method)) {
                return mcpSuccess(res, reqId, new LinkedHashMap<String, Object>(), modern);
            }
            if ("tools/list".equals(method)) {
                List<Map<String, Object>> publicTools = new ArrayList<>();
                for (Map<String, Object> tool : MCP_TOOLS) publicTools.add(mcpPublicMap(tool));
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("tools", publicTools);
                result.put("ttlMs", 0);
                result.put("cacheScope", "private");
                return mcpSuccess(res, reqId, result, modern);
            }
            if ("tools/call".equals(method)) {
                Object nameObj = params.get("name");
                if (!(nameObj instanceof String) || ((String) nameObj).isEmpty()) {
                    throw new McpInvalidParams("Missing tool name");
                }
                String name = (String) nameObj;
                Object argumentsObj = params.get("arguments");
                Map<String, Object> arguments = new LinkedHashMap<>();
                if (argumentsObj != null) {
                    if (!(argumentsObj instanceof Map)) throw new McpInvalidParams("arguments must be an object");
                    arguments = (Map<String, Object>) argumentsObj;
                }
                Map<String, Object> spec = MCP_TOOL_MAP.get(name);
                if (spec == null) throw new McpInvalidParams("Unknown tool: " + name);
                McpCallOutcome outcome = mcpCallTool(name, spec, arguments);
                return mcpSuccess(res, reqId, mcpToolResult(outcome.data, outcome.isError), modern);
            }
            if ("resources/list".equals(method)) {
                List<Map<String, Object>> publicResources = new ArrayList<>();
                for (Map<String, Object> r : MCP_RESOURCES) publicResources.add(mcpPublicMap(r));
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("resources", publicResources);
                result.put("ttlMs", 0);
                result.put("cacheScope", "private");
                return mcpSuccess(res, reqId, result, modern);
            }
            if ("resources/read".equals(method)) {
                Object uriObj = params.get("uri");
                Map<String, Object> resource = uriObj instanceof String
                        ? MCP_RESOURCE_MAP.get(uriObj) : null;
                if (resource == null) {
                    throw new McpInvalidParams("Unknown resource: " + uriObj);
                }
                String toolName = (String) resource.get("_tool");
                Map<String, Object> spec = MCP_TOOL_MAP.get(toolName);
                if (spec == null) throw new IllegalStateException("Unknown resource tool: " + toolName);
                McpCallOutcome outcome = mcpCallTool(toolName, spec, new LinkedHashMap<String, Object>());
                if (outcome.isError) {
                    return mcpError(res, reqId, -32603, "Resource read failed", 200);
                }
                Map<String, Object> content = new LinkedHashMap<>();
                content.put("uri", uriObj);
                content.put("mimeType", "application/json");
                content.put("text", this.mcpGson.toJson(outcome.data));
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("contents", Collections.singletonList(content));
                return mcpSuccess(res, reqId, result, modern);
            }
            return mcpError(res, reqId, -32601, "Method not found: " + method, 200);
        } catch (McpInvalidParams e) {
            return mcpError(res, reqId, -32602, e.getMessage(), 200);
        } catch (Exception e) {
            logError("[MCP] 工具调用异常: " + e.getMessage());
            return mcpError(res, reqId, -32603, "Internal error", 200);
        }
    }

    // ==================== 🔑 临时密钥管理器 (与 Python/JS 版语义一致) ====================
    // 有效期内且 ttl 与当前密钥一致时幂等返回同一密钥对; ttl 变更或过期后自动生成新的密钥对, 旧密钥立即作废
    private final class TempKeyManager {
        private final Object lock = new Object();
        private long expiresAt = 0;
        private long ttlSeconds = 0;
        private long createdAt = 0;
        private String keyId = "";
        private String ecdsaPrivatePem = "";
        private String ecdsaPublicPem = "";
        private String eciesPrivateHex = "";
        private String eciesPublicHex = "";
        // 下发字段 (format=short 短格式, 0.5.8 docs/API.MD 9.1)
        private String ecdsaPrivateHex = "";
        private String ecdsaPublicB64 = "";
        private String eciesPublicB64 = "";
        private PublicKey ecdsaVk = null;
        private PrivateKey ecdsaSk = null;
        // MCP Streamable HTTP Bearer Token (0.7.3, docs/mcp.MD): 与临时密钥共用生命周期
        private String mcpToken = "";
        private byte[] eciesPub = null;
        // 🔐 凭证生命周期钩子: tempkey 过期被检测到时触发一次长期密钥轮换
        private final Runnable onExpired;

        TempKeyManager() {
            // tempkey 过期 → 轮换 SESSION_KEY 与控制端 Noise 密钥对
            this.onExpired = () -> rotateOperationalSecrets();
        }

        Map<String, Object> getKeys(int ttlHours) throws Exception {
            synchronized (lock) {
                expireIfNeededLocked();
                if (expiresAt > 0) {
                    if (ttlSeconds == (long) ttlHours * 3600) {
                        return snapshot();
                    }
                    // 🔐 ttl 变更: 旧密钥提前作废, 与自然过期同一安全依据触发轮换回调
                    log("[TEMPKEY] 🔄 请求 ttl 变更, 旧临时密钥提前作废: key_id=" + keyId);
                    expiresAt = 0;
                    ecdsaVk = null;
                    ecdsaSk = null;
                    mcpToken = "";
                    eciesPub = null;
                    try {
                        onExpired.run();
                    } catch (Exception e) {
                        logError("[TEMPKEY] ❌ ttl 变更轮换失败: " + e.getMessage());
                    }
                }
                generate(ttlHours);
                log("[TEMPKEY] 🔑 新临时密钥已生成: key_id=" + keyId + ", 有效期 " + ttlHours + " 小时");
                return snapshot();
            }
        }

        PublicKey getActiveEcdsaVk() {
            synchronized (lock) {
                expireIfNeededLocked();
                return expiresAt > 0 ? ecdsaVk : null;
            }
        }

        PrivateKey getActiveEcdsaSk() {
            synchronized (lock) {
                expireIfNeededLocked();
                return expiresAt > 0 ? ecdsaSk : null;
            }
        }

        // 🔐 MCP Bearer Token 校验: 仅有效期内的临时密钥 grant 对应 token 有效 (常量时间比较)
        boolean validateMcpToken(String token) {
            synchronized (lock) {
                expireIfNeededLocked();
                if (expiresAt <= 0 || mcpToken == null || mcpToken.isEmpty() || token == null || token.isEmpty()) {
                    return false;
                }
                return MessageDigest.isEqual(mcpToken.getBytes(StandardCharsets.UTF_8),
                        token.getBytes(StandardCharsets.UTF_8));
            }
        }

        byte[] getActiveEciesPub() {
            synchronized (lock) {
                expireIfNeededLocked();
                return expiresAt > 0 ? eciesPub : null;
            }
        }

        // 🔐 tempkey 过期即作废并触发一次轮换回调。调用方需持有 lock; 回调不得回头调用本管理器。
        private void expireIfNeededLocked() {
            if (expiresAt > 0 && System.currentTimeMillis() / 1000 >= expiresAt) {
                log("[TEMPKEY] 🔄 临时密钥已过期: key_id=" + keyId);
                expiresAt = 0;
                ecdsaVk = null;
                ecdsaSk = null;
                mcpToken = "";
                eciesPub = null;
                try {
                    onExpired.run();
                } catch (Exception e) {
                    logError("[TEMPKEY] ❌ 过期轮换失败: " + e.getMessage());
                }
            }
        }

        private Map<String, Object> snapshot() {
            long now = System.currentTimeMillis() / 1000;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("key_id", keyId);
            m.put("ttl_seconds", expiresAt - now);
            m.put("created_at", createdAt);
            m.put("expires_at", expiresAt);
            m.put("ecdsa_private_key", ecdsaPrivatePem);
            m.put("ecdsa_public_key", ecdsaPublicPem);
            m.put("ecies_private_key", eciesPrivateHex);
            m.put("ecies_public_key", eciesPublicHex);
            m.put("ecdsa_private_hex", ecdsaPrivateHex);
            m.put("ecdsa_public_b64", ecdsaPublicB64);
            m.put("ecies_public_b64", eciesPublicB64);
            m.put("mcp_token", mcpToken);
            return m;
        }

        private void generate(int ttlHours) throws Exception {
            // 1. ECDSA P-256 (secp256r1): PKCS#8 私钥 + SPKI 公钥 PEM
            ECNamedCurveParameterSpec p256 = ECNamedCurveTable.getParameterSpec("secp256r1");
            if (p256 == null) p256 = ECNamedCurveTable.getParameterSpec("prime256v1");
            KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC", "BC");
            kpg.initialize(p256);
            KeyPair pair = kpg.generateKeyPair();
            this.ecdsaPrivatePem = pemWrap(pair.getPrivate().getEncoded(), "PRIVATE KEY");
            this.ecdsaPublicPem = pemWrap(pair.getPublic().getEncoded(), "PUBLIC KEY");
            this.ecdsaVk = pair.getPublic();
            this.ecdsaSk = pair.getPrivate();

            // 2. ECIES secp256k1: 32字节随机私钥 + 65字节未压缩公钥
            byte[] priv32 = new byte[32];
            new SecureRandom().nextBytes(priv32);
            BigInteger d = new BigInteger(1, priv32);
            ECNamedCurveParameterSpec k1 = ECNamedCurveTable.getParameterSpec("secp256k1");
            ECPoint eciesQ = k1.getG().multiply(d).normalize();
            byte[] pub65 = eciesQ.getEncoded(false);
            this.eciesPrivateHex = toHex(priv32);
            this.eciesPublicHex = toHex(pub65);
            this.eciesPub = pub65;

            // 3. 短格式下发字段 (0.5.8, docs/API.MD 9.1): ECDSA 私钥标量 hex(64) +
            //    双曲线 33 字节压缩公钥 Base64 (BC getEncoded(true), 与五端 short 契约一致)
            java.security.interfaces.ECPrivateKey ecPriv = (java.security.interfaces.ECPrivateKey) pair.getPrivate();
            ECPoint ecdsaQ = p256.getG().multiply(ecPriv.getS()).normalize();
            this.ecdsaPrivateHex = toHex(bigIntToFixed32(ecPriv.getS()));
            this.ecdsaPublicB64 = Base64.getEncoder().encodeToString(ecdsaQ.getEncoded(true));
            this.eciesPublicB64 = Base64.getEncoder().encodeToString(eciesQ.getEncoded(true));

            byte[] id8 = new byte[8];
            new SecureRandom().nextBytes(id8);
            this.keyId = toHex(id8);

            // MCP Bearer Token: 32 字节随机数 base64url 无填充 (43 字符)
            byte[] tokenBytes = new byte[32];
            new SecureRandom().nextBytes(tokenBytes);
            this.mcpToken = Base64.getUrlEncoder().withoutPadding().encodeToString(tokenBytes);

            long now = System.currentTimeMillis() / 1000;
            this.createdAt = now;
            this.ttlSeconds = (long) ttlHours * 3600;
            this.expiresAt = now + (long) ttlHours * 3600;
        }

        private static byte[] bigIntToFixed32(BigInteger v) {
            byte[] src = v.toByteArray();
            byte[] out = new byte[32];
            if (src.length >= 32) {
                System.arraycopy(src, src.length - 32, out, 0, 32);
            } else {
                System.arraycopy(src, 0, out, 32 - src.length, src.length);
            }
            return out;
        }

        private static String pemWrap(byte[] der, String label) {
            String b64 = Base64.getEncoder().encodeToString(der);
            StringBuilder sb = new StringBuilder("-----BEGIN ").append(label).append("-----\n");
            for (int i = 0; i < b64.length(); i += 64) {
                sb.append(b64, i, Math.min(i + 64, b64.length())).append('\n');
            }
            return sb.append("-----END ").append(label).append("-----").toString();
        }

        private static String toHex(byte[] bytes) {
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        }
    }

    private static String isoGmt(long epochSeconds) {
        return java.time.Instant.ofEpochSecond(epochSeconds).atZone(java.time.ZoneOffset.UTC)
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'Z'"));
    }

    // 🔐 签名消息组装 (五版本统一): method\npath\nsha256hex(body)\nnonce\ntimestamp
    // 签名绑定 method/path/body 摘要，捕获的签名头无法改换请求体后重放。
    // 空请求体使用 sha256("")；/api/fileraw (大文件裸流) 客户端与服务端统一按空 body 计算。
    private String buildSignatureMessage(String method, String path, String bodyHash,
                                         String nonce, String timestamp) throws Exception {
        if (bodyHash == null || bodyHash.isEmpty()) {
            bodyHash = bytesToHex(MessageDigest.getInstance("SHA-256").digest(new byte[0]));
        }
        return method + "\n" + path + "\n" + bodyHash + "\n" + nonce + "\n" + timestamp;
    }

    private String verifySignature(String method, String path, String bodyHash,
                                   String nonce, String timestamp, String authToken, PublicKey tempVk) throws Exception {
        if (this.ECDSA_PUBLIC_KEY == null) throw new IllegalStateException("ECDSA public key not configured");
        long ts = Long.parseLong(timestamp);
        if (Math.abs((System.currentTimeMillis() / 1000) - ts) > 3600)
            throw new IllegalArgumentException("Timestamp expired");
        byte[] message = buildSignatureMessage(method, path, bodyHash, nonce, timestamp).getBytes(StandardCharsets.UTF_8);
        if (tryVerify(this.ECDSA_PUBLIC_KEY, message, authToken)) return "static";
        if (tempVk != null && tryVerify(tempVk, message, authToken)) return "temp";
        throw new IllegalArgumentException("Signature mismatch");
    }

    private boolean tryVerify(PublicKey pub, byte[] message, String authToken) {
        try {
            Signature sig = Signature.getInstance("SHA256withECDSA");
            sig.initVerify(pub);
            sig.update(message);
            return sig.verify(Base64.getDecoder().decode(authToken));
        } catch (Exception e) {
            return false;
        }
    }

    private byte[] hkdfSha256(byte[] ikm, int outLen) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256", "BC");
        mac.init(new SecretKeySpec(new byte[32], "HmacSHA256"));
        byte[] prk = mac.doFinal(ikm);
        mac.init(new SecretKeySpec(prk, "HmacSHA256"));
        mac.update(new byte[]{0x01});
        byte[] okm = mac.doFinal();
        byte[] result = new byte[outLen];
        System.arraycopy(okm, 0, result, 0, outLen);
        return result;
    }

    private String encryptResponse(byte[] plaintext) throws Exception {
        return encryptResponse(plaintext, this.ECIES_PUBLIC_KEY);
    }

    private String encryptResponse(byte[] plaintext, byte[] targetPubKey) throws Exception {
        if (targetPubKey == null) return null;
        // 🚀 0.5.6 性能: 逐步骤 trace 日志的字符串拼接 (bytesToHex/Base64 截取) 在低日志级别
        // 下也照常执行, 每个加密响应都要白白付出这份开销; 统一收口到日志级别判断内
        boolean traceLog = this.logLevel <= LOG_LEVEL_INFO;
        if (traceLog) log("[TRACE-ECIES] 启动标准 ECIES 加密包封装...  ");
        ECNamedCurveParameterSpec ecSpec = ECNamedCurveTable.getParameterSpec("secp256k1");
        ECPoint receiverPoint = ecSpec.getCurve().decodePoint(targetPubKey);
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC", "BC");
        kpg.initialize(ecSpec);
        KeyPair ephemeralKeyPair = kpg.generateKeyPair();
        org.bouncycastle.jce.interfaces.ECPublicKey ecEphemPubKey = (org.bouncycastle.jce.interfaces.ECPublicKey) ephemeralKeyPair.getPublic();
        byte[] ephemeralPubKeyBytes = ecEphemPubKey.getQ().getEncoded(false);
        if (traceLog) log("  -> [Step 1] 产生会话非压缩临时公钥 (65字节): " + bytesToHex(ephemeralPubKeyBytes));
        org.bouncycastle.jce.interfaces.ECPrivateKey ecPrivKey = (org.bouncycastle.jce.interfaces.ECPrivateKey) ephemeralKeyPair.getPrivate();
        ECPoint sharedPoint = receiverPoint.multiply(ecPrivKey.getD()).normalize();
        byte[] sharedPointBytes = sharedPoint.getEncoded(false);
        byte[] master = new byte[ephemeralPubKeyBytes.length + sharedPointBytes.length];
        System.arraycopy(ephemeralPubKeyBytes, 0, master, 0, ephemeralPubKeyBytes.length);
        System.arraycopy(sharedPointBytes, 0, master, ephemeralPubKeyBytes.length, sharedPointBytes.length);
        byte[] aesKey = hkdfSha256(master, 32);
        if (traceLog) log("  -> [Step 2] ECIES HKDF master 长度: " + master.length + " = ephemeralPubKey(" + ephemeralPubKeyBytes.length + ") + sharedPoint(" + sharedPointBytes.length + ")");
        if (traceLog) log("  -> [Step 3] HKDF 派生 AES-256 key 完成 (内容不落日志)");
        byte[] nonce = new byte[16];
        new SecureRandom().nextBytes(nonce);
        if (traceLog) log("  -> [Step 4] 已生成 16 字节标准 AES-GCM 传输 Nonce (内容不落日志)");
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding", "BC");
        GCMParameterSpec gcmSpec = new GCMParameterSpec(128, nonce);
        cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(aesKey, "AES"), gcmSpec);
        byte[] ciphertextWithTag = cipher.doFinal(plaintext);
        if (traceLog) log("  -> [Step 5] 对称运算完成，复合密文流（含尾部 Tag）长度: " + ciphertextWithTag.length + "字节  ");
        int ciphertextLen = ciphertextWithTag.length - 16;
        byte[] ciphertextPure = new byte[ciphertextLen];
        byte[] tag = new byte[16];
        System.arraycopy(ciphertextWithTag, 0, ciphertextPure, 0, ciphertextLen);
        System.arraycopy(ciphertextWithTag, ciphertextLen, tag, 0, 16);
        byte[] result = new byte[65 + 16 + 16 + ciphertextLen];
        System.arraycopy(ephemeralPubKeyBytes, 0, result, 0, 65);
        System.arraycopy(nonce, 0, result, 65, 16);
        System.arraycopy(tag, 0, result, 81, 16);
        System.arraycopy(ciphertextPure, 0, result, 97, ciphertextLen);
        String finalB64 = Base64.getEncoder().encodeToString(result);
        if (traceLog) log("  -> [Step 6] 🏁 ECIES 官方标准打包合流完成。Base64 前30位: " + finalB64.substring(0, Math.min(30, finalB64.length())));
        return finalB64;
    }

    private String decryptAesPayload(String outerBase64Json, byte[] key) throws Exception {
        byte[] outer = Base64.getDecoder().decode(outerBase64Json);
        Map<String, String> m = this.gson.fromJson(new String(outer, StandardCharsets.UTF_8), new TypeToken<Map<String, String>>() {
        }.getType());
        byte[] iv = Base64.getDecoder().decode(m.get("nonce"));
        byte[] tag = Base64.getDecoder().decode(m.get("tag"));
        byte[] cipher = Base64.getDecoder().decode(m.get("ciphertext"));
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding", "BC");
        GCMParameterSpec spec = new GCMParameterSpec(128, iv);
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), spec);
        byte[] ctWithTag = new byte[cipher.length + tag.length];
        System.arraycopy(cipher, 0, ctWithTag, 0, cipher.length);
        System.arraycopy(tag, 0, ctWithTag, cipher.length, tag.length);
        return new String(c.doFinal(ctWithTag), StandardCharsets.UTF_8);
    }

    // 🔐 encryptAesPayload: decryptAesPayload 的对称操作 (0.5.6 响应加密用, docs/API.MD 2.4)。
    // 输出 Base64(JSON{nonce, tag, ciphertext}), nonce 每次随机 12 字节, 与控制端 aes_gcm_open 契约一致。
    private String encryptAesPayload(byte[] plaintext, byte[] key) throws Exception {
        byte[] nonce = new byte[12];
        new SecureRandom().nextBytes(nonce);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding", "BC");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, nonce));
        byte[] ciphertextWithTag = c.doFinal(plaintext);
        int cipherLen = ciphertextWithTag.length - 16;
        byte[] ciphertextPure = new byte[cipherLen];
        byte[] tag = new byte[16];
        System.arraycopy(ciphertextWithTag, 0, ciphertextPure, 0, cipherLen);
        System.arraycopy(ciphertextWithTag, cipherLen, tag, 0, 16);
        Map<String, String> m = new LinkedHashMap<>();
        m.put("nonce", Base64.getEncoder().encodeToString(nonce));
        m.put("tag", Base64.getEncoder().encodeToString(tag));
        m.put("ciphertext", Base64.getEncoder().encodeToString(ciphertextPure));
        String outerJson = this.gson.toJson(m);
        return Base64.getEncoder().encodeToString(outerJson.getBytes(StandardCharsets.UTF_8));
    }

    // ==================== 内部类重构：改为 static 静态内部类，彻底解决反射膨胀 Bug ====================
    @WebSocket
    public static class KisamaWebSocketHandler {
        private final kisama agent; // 👈 显式持有外部引用
        private final Map<Session, TerminalSession> activeSessions = new ConcurrentHashMap<>();

        public KisamaWebSocketHandler(kisama agent) {
            this.agent = agent;
        }

        @OnWebSocketConnect
        public void onConnect(Session session) {
            try {
                Map<String, List<String>> queryParams = session.getUpgradeRequest().getParameterMap();
                List<String> rIds = queryParams.get("request_id");
                if (rIds == null || rIds.isEmpty()) {
                    session.close(1008, "Missing request_id");
                    return;
                }
                String requestId = rIds.get(0);
                List<String> tokens = queryParams.get("token");
                String token = (tokens != null && !tokens.isEmpty()) ? tokens.get(0) : null;
                // meta=1: 面板可解析控制帧, 请求 welcome 元数据帧; incognito=1: 请求原生无痕会话
                List<String> metas = queryParams.get("meta");
                boolean metaRequested = metas != null && !metas.isEmpty() && "1".equals(metas.get(0));
                List<String> incogs = queryParams.get("incognito");
                boolean incognitoRequested = incogs != null && !incogs.isEmpty() && "1".equals(incogs.get(0));
                agent.log("[TRACE-WS] 收到超级终端连接请求, request_id: " + requestId);

                // WSS 降级模式(token 认证)：token 必须等于 HMAC(SESSION_KEY) 降级令牌（常数时间比较）。
                // 🔐 安全修复：不再接受"agent 公钥"作 token —— 该值可被任意 Noise 握手发起方从 msg2 解出。
                if (token != null && !token.isBlank()) {
                    String expectToken = this.agent.wsDowngradeToken();
                    boolean tokOk = expectToken != null && MessageDigest.isEqual(
                            token.getBytes(StandardCharsets.UTF_8), expectToken.getBytes(StandardCharsets.UTF_8));
                    if (!tokOk) {
                        agent.log("[TRACE-WS] 🚨 [终端会话 " + requestId + "] 认证失败，非法 Token！");
                        session.close(1008, "Authentication failed: Invalid Token");
                        return;
                    }
                }
                
                // 传入 agent 实例
                TerminalSession terminalSession = new TerminalSession(this.agent, session, requestId, token, metaRequested, incognitoRequested);
                activeSessions.put(session, terminalSession);
                terminalSession.start();
            } catch (Exception e) {
                agent.log("[TRACE-WS] 终端进程初始化失败: " + e.getMessage());
                session.close(1011, "Internal server error");
            }
        }

        @OnWebSocketMessage
        public void onTextMessage(Session session, String message) {
            TerminalSession ts = activeSessions.get(session);
            if (ts != null) {
                ts.handleTextMessage(message);
            }
        }

        @OnWebSocketMessage
        public void onBinaryMessage(Session session, byte[] payload, int offset, int len) {
            TerminalSession ts = activeSessions.get(session);
            if (ts != null) {
                byte[] cleanData = Arrays.copyOfRange(payload, offset, offset + len);
                ts.handleBinaryMessage(cleanData);
            }
        }

        @OnWebSocketClose
        public void onClose(Session session, int statusCode, String reason) {
            TerminalSession ts = activeSessions.remove(session);
            if (ts != null) {
                ts.cleanup();
            }
            agent.log("[TRACE-WS] 超级终端会话正常断开: Code=" + statusCode + ", Reason=" + reason);
        }

        @OnWebSocketError
        public void onError(Session session, Throwable error) {
            TerminalSession ts = activeSessions.remove(session);
            if (ts != null) {
                ts.cleanup();
            }
            // 🌟 修正：通过 agent 实例调用非静态方法
            agent.log("[TRACE-WS] 超级终端异常捕获: " + error.getMessage());
            consoleTrace(error);
            if (error.getCause() != null) {
                agent.log("[TRACE-WS] 🚨 发现隐藏在框架底层的真实元凶：");
                consoleTrace(error.getCause());
            }
        }
    }

    // ==================== 📡 本地端口反代 WS 透传 (0.6.7, docs/API.MD 11.2.6) ====================
    // 白名单唯一门禁 (匿名放行, Owner 拍板 2026-11-18) —— 回环拨 JDK WebSocket 双向泵
    // (text/binary 保真); 白名单拒绝不发起回环连接 (close 1008, 与 HTTP 端口反代 403 同语义);
    // CONNECTING 缓冲: 回环拨号完成前到达的客户端帧先入队, 拨号完成后按序发出 (0.6.6 教训)
    @WebSocket
    public class ProxyWebSocketHandler {
        private final kisama agent;
        private final Map<Session, java.net.http.WebSocket> activeRelays = new ConcurrentHashMap<>();
        private final Map<Session, List<Object>> pendingFrames = new ConcurrentHashMap<>();

        public ProxyWebSocketHandler(kisama agent) {
            this.agent = agent;
        }

        @OnWebSocketConnect
        public void onConnect(Session session) {
            try {
                String path = session.getUpgradeRequest().getRequestURI().getPath();
                // WS 专属前缀 /api/proxyws/ (与 HTTP 反代路径完全分离 —— Spark matcher 会把
                // upgrade 请求匹配进 /api/proxy/:port 的 HTTP 路由(:port=ws), 前缀不重叠才落到 ws servlet)
                String rest = path != null && path.startsWith("/api/proxyws/")
                        ? path.substring("/api/proxyws/".length()) : "";
                int slash = rest.indexOf('/');
                String portStr = slash >= 0 ? rest.substring(0, slash) : rest;
                String tail = slash >= 0 ? rest.substring(slash + 1) : "";
                int port;
                try {
                    port = Integer.parseInt(portStr);
                    if (port < 1 || port > 65535) {
                        throw new NumberFormatException();
                    }
                } catch (NumberFormatException e) {
                    session.close(1008, "invalid_port: " + hubTruncate(portStr, 60));
                    return;
                }
                if (!proxyEffectivePorts("local").contains(port)) {
                    session.close(1008, "port_not_allowed: 端口 " + port + " 未在本地反代白名单");
                    return;
                }
                String query = session.getUpgradeRequest().getQueryString();
                String url = "ws://127.0.0.1:" + port + "/" + tail
                        + (query != null && !query.isEmpty() ? "?" + query : "");
                // 拨号头: 剥 hop-by-hop/host 与 sec-websocket-* (防 permessage-deflate 协商错乱, 对齐 py/js 端)
                // 与 agent 认证头; JDK 受限头携带即 IllegalArgumentException —— 逐个安全加 (host 等剥除跳过)
                Map<String, String> dialHeaders = new LinkedHashMap<>();
                for (Map.Entry<String, List<String>> h : session.getUpgradeRequest().getHeaders().entrySet()) {
                    String lk = h.getKey().toLowerCase(Locale.ROOT);
                    if (HUB_HOP_HEADERS.contains(lk) || lk.startsWith("sec-websocket-") || lk.startsWith("x-kisama-hub-")) {
                        continue;
                    }
                    if (PROXY_STRIPPED_AUTH_HEADERS.contains(lk)) {
                        continue;
                    }
                    if (h.getValue() != null && !h.getValue().isEmpty()) {
                        dialHeaders.put(lk, h.getValue().get(0));
                    }
                }
                final StringBuilder textBuf = new StringBuilder();
                final java.io.ByteArrayOutputStream binBuf = new java.io.ByteArrayOutputStream();
                java.net.http.WebSocket.Listener listener = new java.net.http.WebSocket.Listener() {
                    @Override
                    public void onOpen(java.net.http.WebSocket w) {
                        w.request(1);
                    }

                    @Override
                    public CompletableFuture<?> onText(java.net.http.WebSocket w, CharSequence data, boolean last) {
                        w.request(1);
                        String piece;
                        synchronized (textBuf) {
                            textBuf.append(data);
                            if (!last) return null;
                            piece = textBuf.toString();
                            textBuf.setLength(0);
                        }
                        try {
                            session.getRemote().sendString(piece);
                        } catch (Exception ignored) {
                        }
                        return null;
                    }

                    @Override
                    public CompletableFuture<?> onBinary(java.net.http.WebSocket w, java.nio.ByteBuffer msg, boolean last) {
                        w.request(1);
                        synchronized (binBuf) {
                            java.nio.ByteBuffer c = msg.duplicate();
                            byte[] chunk = new byte[c.remaining()];
                            c.get(chunk);
                            binBuf.write(chunk, 0, chunk.length);
                            if (!last) return null;
                            byte[] all = binBuf.toByteArray();
                            binBuf.reset();
                            try {
                                session.getRemote().sendBytes(java.nio.ByteBuffer.wrap(all));
                            } catch (Exception ignored) {
                            }
                        }
                        return null;
                    }

                    @Override
                    public CompletableFuture<?> onPing(java.net.http.WebSocket w, java.nio.ByteBuffer msg) {
                        w.request(1);
                        try {
                            w.sendPong(msg);
                        } catch (Exception ignored) {
                        }
                        return null;
                    }

                    @Override
                    public CompletionStage<?> onClose(java.net.http.WebSocket w, int statusCode, String reason) {
                        w.request(1);
                        try {
                            session.close(statusCode > 0 ? statusCode : 1000,
                                    hubTruncate(reason == null ? "closed" : reason, 100));
                        } catch (Exception ignored) {
                        }
                        activeRelays.remove(session);
                        return null;
                    }

                    @Override
                    public void onError(java.net.http.WebSocket w, Throwable error) {
                        agent.log("[ProxyWS] ❌ 上游流错误: " + error);
                        try {
                            session.close(1011, "upstream error");
                        } catch (Exception ignored) {
                        }
                        activeRelays.remove(session);
                    }
                };
                java.net.http.WebSocket.Builder wb = PROXY_HTTP_CLIENT.newWebSocketBuilder()
                        .connectTimeout(java.time.Duration.ofSeconds(10));
                for (Map.Entry<String, String> h : dialHeaders.entrySet()) {
                    try {
                        wb.header(h.getKey(), h.getValue());
                    } catch (IllegalArgumentException ignored) {
                    }
                }
                java.net.http.WebSocket lw = wb.buildAsync(java.net.URI.create(url), listener)
                        .get(15, TimeUnit.SECONDS);
                activeRelays.put(session, lw);
                agent.log("[ProxyWS] ✅ 回环拨号成功: " + url);
                // CONNECTING 缓冲 flush: 拨号完成前到达的客户端帧按序发出
                List<Object> pending = pendingFrames.remove(session);
                if (pending != null) {
                    for (Object f : pending) {
                        if (f instanceof byte[]) {
                            lw.sendBinary(java.nio.ByteBuffer.wrap((byte[]) f), true);
                        } else {
                            lw.sendText(String.valueOf(f), true);
                        }
                    }
                }
            } catch (Exception e) {
                Throwable cause = e.getCause() != null ? e.getCause() : e;
                agent.log("[ProxyWS] ❌ 回环拨号失败: " + cause
                        + (cause.getCause() != null ? " <- " + cause.getCause() : ""));
                pendingFrames.remove(session);
                try {
                    session.close(1011, hubTruncate(String.valueOf(e.getMessage()), 80));
                } catch (Exception ignored) {
                }
            }
        }

        @OnWebSocketMessage
        public void onTextMessage(Session session, String message) {
            java.net.http.WebSocket lw = activeRelays.get(session);
            if (lw != null) {
                try {
                    lw.sendText(message, true);
                } catch (Exception e) {
                    agent.log("[ProxyWS] ❌ 客户端帧转发失败: " + e);
                }
            } else {
                pendingFrames.computeIfAbsent(session, k -> Collections.synchronizedList(new ArrayList<>()))
                        .add(message);
            }
        }

        @OnWebSocketMessage
        public void onBinaryMessage(Session session, byte[] payload, int offset, int length) {
            byte[] frame = new byte[length];
            System.arraycopy(payload, offset, frame, 0, length);
            java.net.http.WebSocket lw = activeRelays.get(session);
            if (lw != null) {
                try {
                    lw.sendBinary(java.nio.ByteBuffer.wrap(frame), true);
                } catch (Exception ignored) {
                }
            } else {
                pendingFrames.computeIfAbsent(session, k -> Collections.synchronizedList(new ArrayList<>()))
                        .add(frame);
            }
        }

        @OnWebSocketClose
        public void onClose(Session session, int statusCode, String reason) {
            java.net.http.WebSocket lw = activeRelays.remove(session);
            pendingFrames.remove(session);
            if (lw != null) {
                try {
                    lw.sendClose(statusCode > 0 ? statusCode : 1000,
                            hubTruncate(reason == null ? "closed" : reason, 100));
                } catch (Exception ignored) {
                }
            }
        }

        @OnWebSocketError
        public void onError(Session session, Throwable error) {
            java.net.http.WebSocket lw = activeRelays.remove(session);
            pendingFrames.remove(session);
            if (lw != null) {
                try {
                    lw.sendClose(1011, "client error");
                } catch (Exception ignored) {
                }
            }
        }
    }

    // 👈 改为 static
    private static class TerminalSession {
        private final kisama agent; // 👈 显式持有外部引用
        private final Session wsSession;
        private final String requestId;
        private final String token;
        private final boolean useNoise;
        private final boolean metaRequested;      // 面板请求 welcome 元数据帧 (meta=1)
        private final boolean incognitoRequested; // 面板请求原生无痕会话 (incognito=1)
        private static final boolean IS_WINDOWS = System.getProperty("os.name", "").toLowerCase().contains("win");
        private PtyProcess ptyProcess;
        private int handshakePhase = 1;
        private NoiseSession noiseCipher;
        private OutputStream processStdin;
        private Thread pipeOutputThread;
        private volatile boolean isRunning = true;
        // 终端帧发送锁：加密(消耗发送 nonce)与写 socket 必须原子完成
        private final Object wsSendLock = new Object();

        public TerminalSession(kisama agent, Session wsSession, String requestId, String token,
                               boolean metaRequested, boolean incognitoRequested) {
            this.agent = agent;
            this.wsSession = wsSession;
            this.requestId = requestId;
            this.token = token;
            this.useNoise = (token == null || token.isBlank());
            this.metaRequested = metaRequested;
            this.incognitoRequested = incognitoRequested;
            if (this.useNoise) {
                this.noiseCipher = new NoiseSession(agent.AGENT_PRIVATE_KEY, agent.CONTROL_PUBLIC_KEY);
            }
        }

        /**
         * 串行化终端帧发送：Noise 加密（消耗发送 nonce）与写 socket 必须原子完成。
         * PTY 输出线程与 WebSocket 读线程（心跳回包）并发时，若先加密再发送，
         * nonce 顺序与线路帧顺序可能颠倒，客户端解密将永久失序
         * (NOISE_ERROR_MAC_FAILURE，超级终端假死)。与 py/go 版发送锁语义对齐。
         */
        private void sendEncryptedFrame(byte[] payload) throws java.io.IOException {
            synchronized (wsSendLock) {
                byte[] frame = payload;
                if (useNoise && handshakePhase == 4) {
                    frame = noiseCipher.encryptTransport(frame);
                }
                wsSession.getRemote().sendBytes(ByteBuffer.wrap(frame));
            }
        }
        // 🚀 新增：依据优先级多维定位当前系统可用的最佳 Shell 进程
        private String getAvailableShell() {
            // 🚀 Windows 分支：优先 PowerShell，退而求其次 COMSPEC，最后 cmd.exe (对齐 py/Go/JS defaultTerminalShell)
            if (IS_WINDOWS) {
                String systemRoot = DOTENV.get("SystemRoot");
                if (systemRoot == null || systemRoot.isBlank()) systemRoot = "C:\\Windows";
                String[] windowsShells = {
                        systemRoot + "\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
                        DOTENV.get("COMSPEC"),
                        systemRoot + "\\System32\\cmd.exe"
                };
                for (String sh : windowsShells) {
                    if (sh != null && !sh.isBlank() && new File(sh).exists()) {
                        return sh;
                    }
                }
                return "cmd.exe";
            }
            // 1. 核心修复：优先寻找体验更佳的高级富文本 Shell，具备执行权限才予以放行
            String[] advancedShells = {"/bin/bash", "/bin/zsh", "/bin/ash"};
            for (String sh : advancedShells) {
                File f = new File(sh);
                if (f.exists() && f.canExecute()) {
                    return sh; // 只要系统里有更好的高级 Shell，直接采用
                }
            }

            // 2. 如果没有高级 Shell，再退一步听从全局环境变量 SHELL 的强制安排
            String envShell = DOTENV.get("SHELL");
            if (envShell != null && !envShell.isBlank()) {
                File f = new File(envShell.trim());
                if (f.exists() && f.canExecute()) {
                    return f.getAbsolutePath();
                }
            }

            // 3. 最后的兜底平衡
            return "/bin/sh";
        }

        // welcome 帧用的 shell 归一化名: basename + 去 .exe 后缀 (powershell.exe -> powershell)
        private static String normalizeShellName(String shellPath) {
            if (shellPath == null || shellPath.isBlank()) return "sh";
            String name = shellPath.replace('\\', '/');
            int idx = name.lastIndexOf('/');
            name = (idx >= 0 ? name.substring(idx + 1) : name).trim().toLowerCase();
            if (name.endsWith(".exe")) name = name.substring(0, name.length() - 4);
            return name.isEmpty() ? "sh" : name;
        }

        // 本次 spawn 的 shell 是否已满足无痕要求 (面板据此决定是否退回命令注入 hack)。
        // Unix: HISTFILE=/dev/null 已注入 -> true; Windows: powershell 已带 SaveNothing 参数,
        // cmd 本身无持久历史 -> true; 其余未知 shell (可能落盘历史, 如 pwsh) -> false
        private static boolean incognitoNativeApplied(String shellPath) {
            if (!IS_WINDOWS) return true;
            String base = normalizeShellName(shellPath);
            return "powershell".equals(base) || "cmd".equals(base);
        }

        // 无痕模式下的 spawn 命令: PowerShell 附加 SaveNothing 启动参数 (-Command 在 profile
        // 之后执行, 可覆盖用户配置); cmd 无持久历史, 维持裸 shell
        private String[] buildShellCommand(String shell) {
            if (incognitoRequested && IS_WINDOWS && "powershell".equals(normalizeShellName(shell))) {
                return new String[]{shell, "-NoExit", "-Command", "Set-PSReadLineOption -HistorySaveStyle SaveNothing"};
            }
            return new String[]{shell};
        }

        // meta=1 时在 PTY 输出泵启动前主动推 welcome 元数据帧 (复刻心跳回包的加密发送路径)。
        // WS 帧有序: 面板保证先收到本帧再见到首字节 shell 回显
        private void sendWelcome(String shellPath) {
            if (!metaRequested) return;
            try {
                Map<String, Object> payload = new HashMap<>();
                payload.put("type", "welcome");
                payload.put("shell", normalizeShellName(shellPath));
                payload.put("path", shellPath);
                payload.put("incognito", incognitoRequested && incognitoNativeApplied(shellPath));
                sendEncryptedFrame(agent.gson.toJson(payload).getBytes(StandardCharsets.UTF_8));
            } catch (Exception e) {
                agent.log("[TRACE-WS] [" + requestId + "] welcome 帧发送失败: " + e.getMessage());
            }
        }

        public void start() throws Exception {
            if (!useNoise) {
                startProcess();
            } else {
                agent.log("[TRACE-WS] [" + requestId + "] 已就绪，挂起外壳进程，死等待 Noise 三次交互加密握手机制...");
            }
        }

        private void startProcess() throws Exception {
            Map<String, String> env = new HashMap<>(DOTENV);
            env.remove("PROMPT_COMMAND");
            env.put("TERM", "xterm-256color");
            env.putIfAbsent("LANG", "C.UTF-8");

            // 🕶️ 原生无痕模式 (0.5.5): 面板经 WS query incognito=1 请求后，在 spawn 现场
            // 注入 HISTFILE=/dev/null（仅 Unix；bash/zsh/ash 均认该变量，退出时历史写往
            // /dev/null，内存内 ↑↑ 历史保留），替代旧版面板的命令注入 hack
            if (incognitoRequested && !IS_WINDOWS) {
                env.put("HISTFILE", "/dev/null");
            }

            agent.log("[TRACE-WS] 🚀 正在使用 Pty4J 启动真正的原生伪终端...");

            // 🚀 核心替换：通过动态探测器替换原本硬编码的 /bin/bash 判定逻辑
            String shell = getAvailableShell();
            agent.log("[TRACE-WS] 🐚 优先级队列选定 Shell 路径: " + shell);

            // Windows 下 USERPROFILE 优先，无则回退 HOME/FILE_ROOT；均校验目录真实存在，避免指向不存在路径时 chdir 失败 (如 Git Bash 下的 /home/kis)
            String workDir = agent.FILE_ROOT;
            if (IS_WINDOWS) {
                for (String candidate : new String[]{ DOTENV.get("USERPROFILE"), DOTENV.get("HOME"), agent.FILE_ROOT }) {
                    if (candidate != null && !candidate.isBlank() && Files.isDirectory(Path.of(candidate))) {
                        workDir = candidate;
                        break;
                    }
                }
            }

            this.ptyProcess = new PtyProcessBuilder()
                    .setCommand(buildShellCommand(shell)) // 注入动态计算出的富文本 Shell (无痕时为 PowerShell 附加 SaveNothing 参数)
                    .setEnvironment(env)
                    .setDirectory(workDir)
                    .start();

            this.processStdin = ptyProcess.getOutputStream();

            // welcome 帧先于输出泵: 面板永远先拿到 shell 元数据再见到首字节回显
            sendWelcome(shell);

            this.pipeOutputThread = new Thread(() -> {
                byte[] buffer = new byte[1024];
                try (InputStream processStdout = ptyProcess.getInputStream()) {
                    int readBytes;
                    while (isRunning && (readBytes = processStdout.read(buffer)) != -1) {
                        if (readBytes > 0) {
                            byte[] rawOutput = Arrays.copyOf(buffer, readBytes);
                            if (wsSession.isOpen()) {
                                // 加密与发送原子化，防止与心跳回包线程竞争导致 nonce 失序
                                sendEncryptedFrame(rawOutput);
                            }
                        }
                    }
                } catch (Exception ignored) {
                } finally {
                    cleanup();
                }
            });
            this.pipeOutputThread.setDaemon(true);
            this.pipeOutputThread.start();
        }

        public void handleTextMessage(String text) {
            if (useNoise && handshakePhase != 4) {
                agent.log("[TRACE-WS] 握手建立前拒绝处理任何明文文本包。");
                return;
            }
            processIncomingPayload(text.getBytes(StandardCharsets.UTF_8));
        }

        public void handleBinaryMessage(byte[] data) {
            if (useNoise) {
                if (handshakePhase == 1) {
                    try {
                        agent.log("[TRACE-WS] [" + requestId + "] 捕获 Noise 握手包 [Msg 1], 长度: " + data.length);
                        noiseCipher.readMsg1(data);
                        byte[] msg2 = noiseCipher.writeMsg2();
                        agent.log("[TRACE-WS] [" + requestId + "] 回发加密响应包 [Msg 2], 长度: " + msg2.length);
                        wsSession.getRemote().sendBytes(ByteBuffer.wrap(msg2));
                        handshakePhase = 3;
                    } catch (Exception e) {
                        agent.log("[TRACE-WS] Noise 第一阶段握手崩溃流产: " + e.getMessage());
                        cleanup();
                    }
                    return;
                } else if (handshakePhase == 3) {
                    try {
                        agent.log("[TRACE-WS] [" + requestId + "] 捕获最终确认包 [Msg 3], 长度: " + data.length);
                        noiseCipher.readMsg3(data);
                        agent.log("[TRACE-WS] ✅ Noise 握手大获成功！端到端隧道已锁定安全边界。");
                        handshakePhase = 4;
                        startProcess();
                    } catch (Throwable t) { // 🌟 核心修改：由 Exception 改为 Throwable，确保能捕获底层的 LinkageError
                        agent.log("[TRACE-WS] Noise 第二阶段核验或伪终端启动瞬间爆裂: " + t.getMessage());
                        consoleTrace(t); // 打印底层真实的 Error 堆栈
                        cleanup();
                    }
                    return;
                } else if (handshakePhase == 4) {
                    try {
                        byte[] decrypted = noiseCipher.decryptTransport(data);
                        processIncomingPayload(decrypted);
                    } catch (Exception e) {
                        agent.log("[TRACE-WS] 运行期数据面解密 MAC 失败: " + e.getMessage());
                    }
                    return;
                }
            } else {
                processIncomingPayload(data);
            }
        }

        private void processIncomingPayload(byte[] payload) {
            if (!isRunning) return;
            try {
                String textMsg = new String(payload, StandardCharsets.UTF_8).trim();
                if (textMsg.startsWith("{")) {
                    try {
                        Map<String, Object> data = agent.gson.fromJson(textMsg, new TypeToken<Map<String, Object>>() {}.getType());
                        if (data != null && data.containsKey("type")) {
                            String frameType = Objects.toString(data.get("type"), "");
                            if ("heartbeat".equals(frameType)) {
                                // 经 sendEncryptedFrame 回包：修复明文泄漏 + 与 PTY 输出线程保持 nonce 顺序一致
                                sendEncryptedFrame(agent.gson.toJson(Map.of("type", "heartbeat")).getBytes(StandardCharsets.UTF_8));
                                return;
                            }
                            if ("resize".equals(frameType)) {
                                int cols = ((Double) data.getOrDefault("cols", 80.0)).intValue();
                                int rows = ((Double) data.getOrDefault("rows", 24.0)).intValue();
                                if (this.ptyProcess != null) {
                                    this.ptyProcess.setWinSize(new com.pty4j.WinSize(cols, rows));
                                }
                                return;
                            }
                            if ("input".equals(frameType) && data.containsKey("data")) {
                                String inputPayload = Objects.toString(data.get("data"), "");
                                if ("base64".equals(data.get("encoding"))) {
                                    writeRaw(Base64.getDecoder().decode(inputPayload));
                                } else {
                                    writeRaw(inputPayload.getBytes(StandardCharsets.UTF_8));
                                }
                                return;
                            }
                        }
                    } catch (Exception ignored) {
                    }
                }
                writeRaw(payload);
            } catch (Exception e) {
                agent.log("[TRACE-WS] 流洗涤分发器发生内部错误: " + e.getMessage());
            }
        }

        private void writeRaw(byte[] b) throws IOException {
            if (processStdin != null && isRunning) {
                processStdin.write(b);
                processStdin.flush();
            }
        }

        public void cleanup() {
            if (!isRunning) return;
            isRunning = false;
            try {
                // Windows: taskkill 强制结束整个进程树 (对齐 py/Go/JS KillTree)，再关闭 ConPTY/winpty
                if (IS_WINDOWS && ptyProcess != null) {
                    try {
                        new ProcessBuilder("taskkill", "/F", "/T", "/PID", String.valueOf(ptyProcess.pid()))
                                .redirectErrorStream(true).start();
                    } catch (Exception ignored) {
                    }
                }
                if (ptyProcess != null) ptyProcess.destroyForcibly();
                if (wsSession.isOpen()) wsSession.close();
            } catch (Exception ignored) {
            }
        }
    }

    // 👈 改为 static
    private static class NoiseSession {
        byte[] ck = new byte[32];
        byte[] h = new byte[32];
        byte[] s_priv = new byte[32];
        byte[] s_pub = new byte[32];
        byte[] e_priv = new byte[32];
        byte[] e_pub = new byte[32];
        byte[] re = new byte[32];
        byte[] rs = new byte[32];
        byte[] k_send = new byte[32];
        byte[] k_recv = new byte[32];
        long n_send = 0;
        long n_recv = 0;
        byte[] k_handshake = new byte[32];
        long n_handshake = 0;
        boolean hasKey = false;
        byte[] expectedRemotePub = null;

        public NoiseSession(byte[] localStaticPriv, byte[] expectedRemoteStaticPub) {
            System.arraycopy(localStaticPriv, 0, this.s_priv, 0, 32);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(this.s_priv, 0, this.s_pub, 0);
            this.expectedRemotePub = new byte[32];
            System.arraycopy(expectedRemoteStaticPub, 0, this.expectedRemotePub, 0, 32);
            initialize();
        }

        private void initialize() {
            byte[] protocolName = "Noise_XX_25519_ChaChaPoly_BLAKE2s".getBytes(StandardCharsets.UTF_8);
            h = blake2s(protocolName);
            System.arraycopy(h, 0, ck, 0, 32);
            mixHash("kisama_terminal_v1".getBytes(StandardCharsets.UTF_8));
        }

        private byte[] blake2s(byte[]... inputs) {
            org.bouncycastle.crypto.digests.Blake2sDigest digest = new org.bouncycastle.crypto.digests.Blake2sDigest();
            for (byte[] input : inputs) {
                digest.update(input, 0, input.length);
            }
            byte[] out = new byte[digest.getDigestSize()];
            digest.doFinal(out, 0);
            return out;
        }

        private byte[] hmacBlake2s(byte[] key, byte[]... datas) {
            org.bouncycastle.crypto.macs.HMac hmac = new org.bouncycastle.crypto.macs.HMac(new org.bouncycastle.crypto.digests.Blake2sDigest());
            hmac.init(new org.bouncycastle.crypto.params.KeyParameter(key));
            for (byte[] data : datas) {
                hmac.update(data, 0, data.length);
            }
            byte[] out = new byte[hmac.getMacSize()];
            hmac.doFinal(out, 0);
            return out;
        }

        void mixHash(byte[] data) {
            h = blake2s(h, data);
        }

        void mixKey(byte[] ikm) {
            byte[] prk = hmacBlake2s(ck, ikm);
            ck = hmacBlake2s(prk, new byte[]{1});
            byte[] tempK = hmacBlake2s(prk, ck, new byte[]{2});
            System.arraycopy(tempK, 0, k_handshake, 0, 32);
            n_handshake = 0;
            hasKey = true;
        }

        byte[] dh(byte[] privateKey, byte[] publicKey) {
            byte[] shared = new byte[32];
            org.bouncycastle.math.ec.rfc7748.X25519.scalarMult(privateKey, 0, publicKey, 0, shared, 0);
            return shared;
        }

        byte[] encryptHandshake(byte[] plaintext) {
            byte[] res = hasKey ? chacha20Poly1305(true, k_handshake, n_handshake++, h, plaintext) : plaintext;
            mixHash(res);
            return res;
        }

        byte[] decryptHandshake(byte[] ciphertext) {
            byte[] res = hasKey ? chacha20Poly1305(false, k_handshake, n_handshake++, h, ciphertext) : ciphertext;
            mixHash(ciphertext);
            return res;
        }

        // synchronized：防止未来调用点跨线程并发导致发送/接收 nonce 字段竞争
        public synchronized byte[] encryptTransport(byte[] plaintext) {
            return chacha20Poly1305(true, k_send, n_send++, new byte[0], plaintext);
        }

        public synchronized byte[] decryptTransport(byte[] ciphertext) {
            return chacha20Poly1305(false, k_recv, n_recv++, new byte[0], ciphertext);
        }

        private byte[] chacha20Poly1305(boolean isEncrypt, byte[] key, long nonceVal, byte[] ad, byte[] input) {
            try {
                byte[] iv = new byte[12];
                for (int i = 0; i < 8; i++) iv[4 + i] = (byte) ((nonceVal >> (i * 8)) & 0xFF);
                org.bouncycastle.crypto.modes.ChaCha20Poly1305 aead = new org.bouncycastle.crypto.modes.ChaCha20Poly1305();
                aead.init(isEncrypt, new org.bouncycastle.crypto.params.ParametersWithIV(new org.bouncycastle.crypto.params.KeyParameter(key), iv));
                aead.processAADBytes(ad, 0, ad.length);
                byte[] out = new byte[aead.getOutputSize(input.length)];
                int len = aead.processBytes(input, 0, input.length, out, 0);
                aead.doFinal(out, len);
                return out;
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        }

        public void readMsg1(byte[] msg1) {
            if (msg1.length < 32) throw new IllegalArgumentException("Msg1 握手断片不足 32 字节");
            System.arraycopy(msg1, 0, re, 0, 32);
            mixHash(re);
            byte[] payloadCipher = new byte[msg1.length - 32];
            System.arraycopy(msg1, 32, payloadCipher, 0, payloadCipher.length);
            decryptHandshake(payloadCipher);
        }

        public byte[] writeMsg2() {
            SecureRandom rand = new SecureRandom();
            org.bouncycastle.math.ec.rfc7748.X25519.generatePrivateKey(rand, e_priv);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(e_priv, 0, e_pub, 0);
            mixHash(e_pub);
            mixKey(dh(e_priv, re));
            byte[] encS = encryptHandshake(s_pub);
            mixKey(dh(s_priv, re));
            byte[] encPayload = encryptHandshake(new byte[0]);
            byte[] msg2 = new byte[32 + encS.length + encPayload.length];
            System.arraycopy(e_pub, 0, msg2, 0, 32);
            System.arraycopy(encS, 0, msg2, 32, encS.length);
            System.arraycopy(encPayload, 0, msg2, 32 + encS.length, encPayload.length);
            return msg2;
        }

        public void readMsg3(byte[] msg3) {
            if (msg3.length < 64) throw new IllegalArgumentException("Msg3 载荷混淆损坏，长度必须 >= 64");
            byte[] encS = new byte[48];
            System.arraycopy(msg3, 0, encS, 0, 48);
            byte[] decryptedS = decryptHandshake(encS);
            System.arraycopy(decryptedS, 0, rs, 0, 32);
            // Noise XX 的认证边界：发起方静态公钥必须与预置控制端公钥一致 (常量时间比对)，不一致即视为未认证，中止握手
            if (this.expectedRemotePub == null || !MessageDigest.isEqual(this.expectedRemotePub, rs)) {
                throw new SecurityException("Noise handshake failed: remote static key mismatch");
            }
            mixKey(dh(e_priv, rs));
            byte[] encPayload = new byte[msg3.length - 48];
            System.arraycopy(msg3, 48, encPayload, 0, encPayload.length);
            decryptHandshake(encPayload);
            byte[] prk = hmacBlake2s(ck, new byte[0]);
            byte[] tempK1 = hmacBlake2s(prk, new byte[]{1});
            byte[] tempK2 = hmacBlake2s(prk, tempK1, new byte[]{2});
            System.arraycopy(tempK2, 0, k_send, 0, 32);
            System.arraycopy(tempK1, 0, k_recv, 0, 32);
            n_send = 0;
            n_recv = 0;
        }
    }


    // ==================== 🌟 Argo 临时隧道模块 (纯 Java 移植 Cloudflare Quick Tunnel 协议) ====================
    // 与 js/agent.js + cftunnel-product.js 语义完全一致: 手写 HTTP/2 + HPACK + Cap'n Proto 协议栈
    private static final String QUICK_SERVICE = "https://api.trycloudflare.com";

    // edge 入口可用 KISAMA_EDGE_HOSTS 覆盖 (逗号分隔); 守护自愈测试借此模拟"连续连不上 edge"
    private static final String[] EDGE_HOSTS = edgeHosts();

    private static String[] edgeHosts() {
        String raw = DOTENV.get("KISAMA_EDGE_HOSTS");
        List<String> hosts = new ArrayList<>();
        if (raw != null && !raw.isBlank()) {
            for (String h : raw.split(",")) {
                if (!h.isBlank()) {
                    hosts.add(h.trim());
                }
            }
        }
        if (hosts.isEmpty()) {
            hosts.add("region1.v2.argotunnel.com");
            hosts.add("region2.v2.argotunnel.com");
        }
        return hosts.toArray(new String[0]);
    }

    private static final int EDGE_PORT = 7844;
    private static final String CONTROL_HEADER = "cf-cloudflared-proxy-connection-upgrade";
    private static final String CONTROL_STREAM = "control-stream";
    private static final int MAX_FRAME_SIZE = 16384;

    // 🛡️ 守护自愈: trycloudflare 临时资源在 edge 连接全断后会被 Cloudflare 回收, 旧凭据重连
    // 注册永远失败 (域名永久失效, 即"ECONNRESET 后连不上"的根因)。连续失败 N 次后重新注册
    // 换取新域名并回调通知 (KMODE=2 自动再上报 / KMODE=1 自动重写域名文件)。
    private static final int ARGO_REREGISTER_AFTER = argoEnvInt("KISAMA_ARGO_REREGISTER_AFTER", 5, 2);
    private static final long ARGO_REREGISTER_RETRY_SECONDS = 30;   // 重新注册失败后的退避 (兼容保留, 退避序列中会被指数公式覆盖)
    // 指数退避 + 封顶低频巡检: 短失败 2s 起、指数增长封顶 300s, 失败越久等越久, 成功清零
    private static final int ARGO_RETRY_BASE_SECONDS = argoEnvInt("KISAMA_ARGO_RETRY_BASE_SECONDS", 2, 1);
    private static final int ARGO_RETRY_MAX_SECONDS = argoEnvInt("KISAMA_ARGO_RETRY_MAX_SECONDS", 300, 60);
    private static long argoBackoffSeconds(int failures) {
        if (failures <= 0) return ARGO_RETRY_BASE_SECONDS;
        long exp = Math.min(failures - 1L, 10L);
        return Math.min(ARGO_RETRY_BASE_SECONDS * (1L << exp), ARGO_RETRY_MAX_SECONDS);
    }
    private static String argoTruncateError(String msg) {
        if (msg == null) return null;
        return msg.length() > 300 ? msg.substring(0, 300) : msg;
    }
    private static String argoNowIso() {
        return java.time.Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS).toString();
    }
    // 读空闲超时 (秒): edge 有周期 PING, 长时间无任何入站数据 = 半开假死, 主动断开走重连; 0=禁用
    private static final int ARGO_IDLE_TIMEOUT = argoIdleTimeout();

    private static int argoEnvInt(String name, int fallback, int minimum) {
        String raw = DOTENV.get(name);
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            int value = Integer.parseInt(raw.trim());
            return value < minimum ? fallback : value;
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static int argoIdleTimeout() {
        // 0=禁用; 未设置/非法回退 300; 生效值最小 10 秒 (过小会把正常空闲误判为断线)
        String raw = DOTENV.get("KISAMA_ARGO_IDLE_TIMEOUT");
        if (raw != null && raw.trim().equals("0")) {
            return 0;
        }
        return argoEnvInt("KISAMA_ARGO_IDLE_TIMEOUT", 300, 10);
    }

    private static final java.util.regex.Pattern UUID_RE = java.util.regex.Pattern.compile(
            "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$");

    private static final Map<String, String> MIME_TYPES = buildMimeTypes();

    private static Map<String, String> buildMimeTypes() {
        Map<String, String> m = new HashMap<>();
        m.put(".js", "text/javascript; charset=utf-8");
        m.put(".mjs", "text/javascript; charset=utf-8");
        m.put(".css", "text/css; charset=utf-8");
        m.put(".json", "application/json; charset=utf-8");
        m.put(".map", "application/json; charset=utf-8");
        m.put(".wasm", "application/wasm");
        m.put(".html", "text/html; charset=utf-8");
        m.put(".htm", "text/html; charset=utf-8");
        m.put(".svg", "image/svg+xml");
        m.put(".xml", "application/xml");
        m.put(".woff", "font/woff2");
        m.put(".woff2", "font/woff2");
        m.put(".png", "image/png");
        m.put(".jpg", "image/jpeg");
        m.put(".jpeg", "image/jpeg");
        m.put(".gif", "image/gif");
        m.put(".ico", "image/x-icon");
        return Collections.unmodifiableMap(m);
    }

    private static final String[][] STATIC_TABLE = {
            {":authority", ""},
            {":method", "GET"},
            {":method", "POST"},
            {":path", "/"},
            {":path", "/index.html"},
            {":scheme", "http"},
            {":scheme", "https"},
            {":status", "200"},
            {":status", "204"},
            {":status", "206"},
            {":status", "304"},
            {":status", "400"},
            {":status", "404"},
            {":status", "500"},
            {"accept-charset", ""},
            {"accept-encoding", "gzip, deflate"},
            {"accept-language", ""},
            {"accept-ranges", ""},
            {"accept", ""},
            {"access-control-allow-origin", ""},
            {"age", ""},
            {"allow", ""},
            {"authorization", ""},
            {"cache-control", ""},
            {"content-disposition", ""},
            {"content-encoding", ""},
            {"content-language", ""},
            {"content-length", ""},
            {"content-location", ""},
            {"content-range", ""},
            {"content-type", ""},
            {"cookie", ""},
            {"date", ""},
            {"etag", ""},
            {"expect", ""},
            {"expires", ""},
            {"from", ""},
            {"host", ""},
            {"if-match", ""},
            {"if-modified-since", ""},
            {"if-none-match", ""},
            {"if-range", ""},
            {"if-unmodified-since", ""},
            {"last-modified", ""},
            {"link", ""},
            {"location", ""},
            {"max-forwards", ""},
            {"proxy-authenticate", ""},
            {"proxy-authorization", ""},
            {"range", ""},
            {"referer", ""},
            {"refresh", ""},
            {"retry-after", ""},
            {"server", ""},
            {"set-cookie", ""},
            {"strict-transport-security", ""},
            {"transfer-encoding", ""},
            {"user-agent", ""},
            {"vary", ""},
            {"via", ""},
            {"www-authenticate", ""},
    };

    private static final int[] HUFFMAN_CODES = {
            8184, 8388568, 268435426, 268435427, 268435428, 268435429, 268435430, 268435431, 268435432, 16777194, 1073741820, 268435433, 
            268435434, 1073741821, 268435435, 268435436, 268435437, 268435438, 268435439, 268435440, 268435441, 268435442, 1073741822, 268435443, 
            268435444, 268435445, 268435446, 268435447, 268435448, 268435449, 268435450, 268435451, 20, 1016, 1017, 4090, 
            8185, 21, 248, 2042, 1018, 1019, 249, 2043, 250, 22, 23, 24, 
            0, 1, 2, 25, 26, 27, 28, 29, 30, 31, 92, 251, 
            32764, 32, 4091, 1020, 8186, 33, 93, 94, 95, 96, 97, 98, 
            99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 
            111, 112, 113, 114, 252, 115, 253, 8187, 524272, 8188, 16380, 34, 
            32765, 3, 35, 4, 36, 5, 37, 38, 39, 6, 116, 117, 
            40, 41, 42, 7, 43, 118, 44, 8, 9, 45, 119, 120, 
            121, 122, 123, 32766, 2044, 16381, 8189, 268435452, 1048550, 4194258, 1048551, 1048552, 
            4194259, 4194260, 4194261, 8388569, 4194262, 8388570, 8388571, 8388572, 8388573, 8388574, 16777195, 8388575, 
            16777196, 16777197, 4194263, 8388576, 16777198, 8388577, 8388578, 8388579, 8388580, 2097116, 4194264, 8388581, 
            4194265, 8388582, 8388583, 16777199, 4194266, 2097117, 1048553, 4194267, 4194268, 8388584, 8388585, 2097118, 
            8388586, 4194269, 4194270, 16777200, 2097119, 4194271, 8388587, 8388588, 2097120, 2097121, 4194272, 2097122, 
            8388589, 4194273, 8388590, 8388591, 1048554, 4194274, 4194275, 4194276, 8388592, 4194277, 4194278, 8388593, 
            67108832, 67108833, 1048555, 524273, 4194279, 8388594, 4194280, 33554412, 67108834, 67108835, 67108836, 134217694, 
            134217695, 67108837, 16777201, 33554413, 524274, 2097123, 67108838, 134217696, 134217697, 67108839, 134217698, 16777202, 
            2097124, 2097125, 67108840, 67108841, 268435453, 134217699, 134217700, 134217701, 1048556, 16777203, 1048557, 2097126, 
            4194281, 2097127, 2097128, 8388595, 4194282, 4194283, 33554414, 33554415, 16777204, 16777205, 67108842, 8388596, 
            67108843, 134217702, 67108844, 67108845, 134217703, 134217704, 134217705, 134217706, 134217707, 268435454, 134217708, 134217709, 
            134217710, 134217711, 134217712, 67108846, 1073741823, 
    };

    private static final int[] HUFFMAN_LENGTHS = {
            13, 23, 28, 28, 28, 28, 28, 28, 28, 24, 30, 28, 
            28, 30, 28, 28, 28, 28, 28, 28, 28, 28, 30, 28, 
            28, 28, 28, 28, 28, 28, 28, 28, 6, 10, 10, 12, 
            13, 6, 8, 11, 10, 10, 8, 11, 8, 6, 6, 6, 
            5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 7, 8, 
            15, 6, 12, 10, 13, 6, 7, 7, 7, 7, 7, 7, 
            7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 
            7, 7, 7, 7, 8, 7, 8, 13, 19, 13, 14, 6, 
            15, 5, 6, 5, 6, 5, 6, 6, 6, 5, 7, 7, 
            6, 6, 6, 5, 6, 7, 6, 5, 5, 6, 7, 7, 
            7, 7, 7, 15, 11, 14, 13, 28, 20, 22, 20, 20, 
            22, 22, 22, 23, 22, 23, 23, 23, 23, 23, 24, 23, 
            24, 24, 22, 23, 24, 23, 23, 23, 23, 21, 22, 23, 
            22, 23, 23, 24, 22, 21, 20, 22, 22, 23, 23, 21, 
            23, 22, 22, 24, 21, 22, 23, 23, 21, 21, 22, 21, 
            23, 22, 23, 23, 20, 22, 22, 22, 23, 22, 22, 23, 
            26, 26, 20, 19, 22, 23, 22, 25, 26, 26, 26, 27, 
            27, 26, 24, 25, 19, 21, 26, 27, 27, 26, 27, 24, 
            21, 21, 26, 26, 28, 27, 27, 27, 20, 24, 20, 21, 
            22, 21, 21, 23, 22, 22, 25, 25, 24, 24, 26, 23, 
            26, 27, 26, 26, 27, 27, 27, 27, 27, 28, 27, 27, 
            27, 27, 27, 26, 30, 
    };

    // ==================== HPACK 编解码 (对齐 cftunnel-product.js) ====================
    private static final int[][] HUFFMAN_TREE = buildHuffmanTree();

    private static int[][] buildHuffmanTree() {
        List<int[]> nodes = new ArrayList<>();
        nodes.add(new int[]{-1, -1, -1});
        for (int symbol = 0; symbol < HUFFMAN_CODES.length; symbol++) {
            int code = HUFFMAN_CODES[symbol];
            int length = HUFFMAN_LENGTHS[symbol];
            int node = 0;
            for (int shift = length - 1; shift >= 0; shift--) {
                int bit = (code >>> shift) & 1;
                int next = nodes.get(node)[bit];
                if (next < 0) {
                    next = nodes.size();
                    nodes.add(new int[]{-1, -1, -1});
                    nodes.get(node)[bit] = next;
                }
                node = next;
            }
            nodes.get(node)[2] = symbol;
        }
        return nodes.toArray(new int[0][]);
    }

    private static byte[] decodeHuffman(byte[] data) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        int node = 0;
        int pendingBits = 0;
        int pendingLength = 0;
        for (byte b : data) {
            for (int shift = 7; shift >= 0; shift--) {
                int bit = (b >>> shift) & 1;
                pendingBits = (pendingBits << 1) | bit;
                pendingLength++;
                int next = HUFFMAN_TREE[node][bit];
                if (next < 0) {
                    throw new IllegalStateException("invalid HPACK Huffman string");
                }
                node = next;
                int symbol = HUFFMAN_TREE[node][2];
                if (symbol >= 0) {
                    if (symbol == 256) {
                        throw new IllegalStateException("HPACK Huffman EOS inside string");
                    }
                    out.write(symbol);
                    node = 0;
                    pendingBits = 0;
                    pendingLength = 0;
                }
            }
        }
        if (pendingLength > 7 || pendingBits != (1 << pendingLength) - 1) {
            throw new IllegalStateException("invalid HPACK Huffman padding");
        }
        return out.toByteArray();
    }

    private static int[] readInteger(byte[] data, int pos, int prefixBits) {
        if (pos >= data.length) {
            throw new IllegalStateException("truncated HPACK integer");
        }
        int first = data[pos] & 0xFF;
        pos++;
        int mask = (1 << prefixBits) - 1;
        int value = first & mask;
        if (value < mask) {
            return new int[]{value, pos};
        }
        int shift = 0;
        while (true) {
            if (pos >= data.length) {
                throw new IllegalStateException("truncated HPACK integer");
            }
            int b = data[pos] & 0xFF;
            pos++;
            value += (b & 127) * (1 << shift);
            if ((b & 128) == 0) {
                return new int[]{value, pos};
            }
            shift += 7;
            if (shift > 28) {
                throw new IllegalStateException("HPACK integer too large");
            }
        }
    }

    private static final class HpackString {
        final byte[] value;
        final int end;

        HpackString(byte[] value, int end) {
            this.value = value;
            this.end = end;
        }
    }

    private static HpackString readString(byte[] data, int pos) {
        if (pos >= data.length) {
            throw new IllegalStateException("truncated HPACK string");
        }
        boolean huffman = (data[pos] & 128) != 0;
        int[] r = readInteger(data, pos, 7);
        int length = r[0];
        pos = r[1];
        int end = pos + length;
        if (end > data.length) {
            throw new IllegalStateException("truncated HPACK string data");
        }
        byte[] value = Arrays.copyOfRange(data, pos, end);
        return new HpackString(huffman ? decodeHuffman(value) : value, end);
    }

    private static final class HpackDecoder {
        final List<String[]> dynamic = new ArrayList<>();
        int dynamicSize = 0;
        int maxSize = 4096;

        String[] tableEntry(int index) {
            if (index <= 0) {
                throw new IllegalStateException("invalid HPACK index");
            }
            if (index <= STATIC_TABLE.length) {
                return STATIC_TABLE[index - 1];
            }
            int dynamicIndex = index - STATIC_TABLE.length - 1;
            if (dynamicIndex < 0 || dynamicIndex >= dynamic.size()) {
                throw new IllegalStateException("HPACK dynamic index out of range");
            }
            return dynamic.get(dynamicIndex);
        }

        void add(String name, String value) {
            int size = 32 + name.getBytes(StandardCharsets.UTF_8).length + value.getBytes(StandardCharsets.UTF_8).length;
            if (size > maxSize) {
                dynamic.clear();
                dynamicSize = 0;
                return;
            }
            while (!dynamic.isEmpty() && dynamicSize + size > maxSize) {
                String[] old = dynamic.remove(dynamic.size() - 1);
                dynamicSize -= 32 + old[0].getBytes(StandardCharsets.UTF_8).length + old[1].getBytes(StandardCharsets.UTF_8).length;
            }
            dynamic.add(0, new String[]{name, value});
            dynamicSize += size;
        }

        List<String[]> decode(byte[] data) {
            List<String[]> result = new ArrayList<>();
            int pos = 0;
            while (pos < data.length) {
                int first = data[pos] & 0xFF;
                if ((first & 128) != 0) {
                    int[] r = readInteger(data, pos, 7);
                    result.add(tableEntry(r[0]));
                    pos = r[1];
                    continue;
                }
                if ((first & 64) != 0) {
                    int[] r = readInteger(data, pos, 6);
                    pos = r[1];
                    String name;
                    if (r[0] != 0) {
                        name = tableEntry(r[0])[0];
                    } else {
                        HpackString nameStr = readString(data, pos);
                        pos = nameStr.end;
                        name = new String(nameStr.value, StandardCharsets.UTF_8).toLowerCase(Locale.ROOT);
                    }
                    HpackString valueStr = readString(data, pos);
                    pos = valueStr.end;
                    String value = new String(valueStr.value, StandardCharsets.UTF_8);
                    add(name, value);
                    result.add(new String[]{name, value});
                    continue;
                }
                if ((first & 32) != 0) {
                    int[] r = readInteger(data, pos, 5);
                    pos = r[1];
                    int size = r[0];
                    if (size > 4096) {
                        throw new IllegalStateException("HPACK table size exceeds limit");
                    }
                    maxSize = size;
                    while (!dynamic.isEmpty() && dynamicSize > size) {
                        String[] old = dynamic.remove(dynamic.size() - 1);
                        dynamicSize -= 32 + old[0].getBytes(StandardCharsets.UTF_8).length + old[1].getBytes(StandardCharsets.UTF_8).length;
                    }
                    continue;
                }
                int[] r = readInteger(data, pos, 4);
                pos = r[1];
                String name;
                if (r[0] != 0) {
                    name = tableEntry(r[0])[0];
                } else {
                    HpackString nameStr = readString(data, pos);
                    pos = nameStr.end;
                    name = new String(nameStr.value, StandardCharsets.UTF_8).toLowerCase(Locale.ROOT);
                }
                HpackString valueStr = readString(data, pos);
                pos = valueStr.end;
                result.add(new String[]{name, new String(valueStr.value, StandardCharsets.UTF_8)});
            }
            return result;
        }
    }

    private static byte[] encodeInteger(int value, int prefixBits, int prefix) {
        int limit = (1 << prefixBits) - 1;
        if (value < limit) {
            return new byte[]{(byte) (prefix | value)};
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(prefix | limit);
        value -= limit;
        while (value >= 128) {
            out.write((value & 127) | 128);
            value /= 128;
        }
        out.write(value);
        return out.toByteArray();
    }

    private static byte[] encodeString(String value) {
        byte[] raw = value.getBytes(StandardCharsets.UTF_8);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.writeBytes(encodeInteger(raw.length, 7, 0));
        out.writeBytes(raw);
        return out.toByteArray();
    }

    private static byte[] encodeHeaders(List<String[]> headers) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        for (String[] pair : headers) {
            String name = pair[0];
            String value = pair[1];
            if (":status".equals(name) && "200".equals(value)) {
                out.write(0x88);
            } else if (":status".equals(name) && "204".equals(value)) {
                out.write(0x89);
            } else if (":status".equals(name) && "206".equals(value)) {
                out.write(0x8A);
            } else if (":status".equals(name) && "304".equals(value)) {
                out.write(0x8B);
            } else if (":status".equals(name) && "400".equals(value)) {
                out.write(0x8C);
            } else if (":status".equals(name) && "404".equals(value)) {
                out.write(0x8D);
            } else if (":status".equals(name) && "500".equals(value)) {
                out.write(0x8E);
            } else {
                out.writeBytes(encodeInteger(0, 4, 0));
                out.writeBytes(encodeString(name));
                out.writeBytes(encodeString(value));
            }
        }
        return out.toByteArray();
    }

    private static String serializeHeaders(List<String[]> headers) {
        List<String> parts = new ArrayList<>();
        for (String[] pair : headers) {
            parts.add(Base64.getEncoder().encodeToString(pair[0].getBytes(StandardCharsets.UTF_8)).replaceAll("=+$", "")
                    + ":"
                    + Base64.getEncoder().encodeToString(pair[1].getBytes(StandardCharsets.UTF_8)).replaceAll("=+$", ""));
        }
        return String.join(";", parts);
    }

    private static String inferContentType(String requestPath) {
        String base = requestPath.endsWith("/") ? requestPath.substring(0, requestPath.length() - 1) : requestPath;
        int dot = base.lastIndexOf('.');
        if (dot < 0) {
            return "";
        }
        return MIME_TYPES.getOrDefault(base.substring(dot).toLowerCase(Locale.ROOT), "");
    }

    private static byte[] b64Secret(String value) {
        String padded = value + "=".repeat((-value.length()) % 4);
        return Base64.getDecoder().decode(padded);
    }

    private static byte[] hexDecode(String hex) {
        byte[] out = new byte[hex.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) Integer.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
        }
        return out;
    }

    // ==================== Cap'n Proto (对齐 cftunnel-product.js) ====================
    private static final class CapnpBuilder {
        private long[] words = new long[64];
        private int len = 0;

        int alloc(int count) {
            int offset = len;
            ensure(len + count);
            len += count;
            return offset;
        }

        private void ensure(int n) {
            if (n > words.length) {
                words = Arrays.copyOf(words, Math.max(n, words.length * 2));
            }
        }

        void structPtr(int ptrWord, int targetWord, int dataWords, int pointerWords) {
            long offset = (long) targetWord - ptrWord - 1;
            long low = (offset << 2) & 0xFFFFFFFCL;
            long high = (long) (dataWords & 0xFFFF) | ((long) (pointerWords & 0xFFFF) << 16);
            words[ptrWord] = low | (high << 32);
        }

        void setU8(int word, int byteOffset, int value) {
            long mask = 0xFFL << (byteOffset * 8);
            words[word] = (words[word] & ~mask) | ((long) (value & 0xFF) << (byteOffset * 8));
        }

        void setU16(int word, int byteOffset, int value) {
            long mask = 0xFFFFL << (byteOffset * 8);
            words[word] = (words[word] & ~mask) | ((long) (value & 0xFFFF) << (byteOffset * 8));
        }

        void setU32(int word, int byteOffset, long value) {
            long mask = 0xFFFFFFFFL << (byteOffset * 8);
            words[word] = (words[word] & ~mask) | ((value & 0xFFFFFFFFL) << (byteOffset * 8));
        }

        void setU64(int word, long value) {
            words[word] = value;
        }

        void writeBytes(int ptrWord, byte[] raw, boolean text) {
            int count = raw.length + (text ? 1 : 0);
            int content = alloc((count + 7) / 8);
            for (int i = 0; i < raw.length; i++) {
                setU8(content + i / 8, i % 8, raw[i] & 0xFF);
            }
            long offset = content - ptrWord - 1;
            long low = (((offset << 2) | 1) & 0xFFFFFFFFL);
            long high = 2L | ((long) (count & 0x1FFFFFFF) << 3);
            words[ptrWord] = low | (high << 32);
        }

        void writeTextList(int ptrWord, List<String> values) {
            if (values.isEmpty()) {
                words[ptrWord] = 0;
                return;
            }
            int items = alloc(values.size());
            long offset = items - ptrWord - 1;
            words[ptrWord] = (((offset << 2) | 1) & 0xFFFFFFFFL) | ((6L | ((long) values.size() << 3)) << 32);
            for (int i = 0; i < values.size(); i++) {
                writeBytes(items + i, values.get(i).getBytes(StandardCharsets.UTF_8), true);
            }
        }

        // composite struct list (list type 7): 指针 offset 字段存元素数, size 字段存每元素
        // data/pointer 字数; 目标处 tag 字重复元素数与布局供读取方解析 — ConnectResponse.metadata
        // 的 (key, value) 双 Text 字段列表 (0 data + 2 pointer words)
        void writeStructList(int ptrWord, List<String[]> values) {
            if (values.isEmpty()) {
                words[ptrWord] = 0;
                return;
            }
            int tag = alloc(1);
            int stride = 2;
            int items = alloc(values.size() * stride);
            long offset = tag - ptrWord - 1;
            words[ptrWord] = (((offset << 2) | 1) & 0xFFFFFFFFL)
                    | ((((long) values.size() * stride) << 3 | 7) << 32);
            words[tag] = ((long) values.size() << 2) | (2L << 48);
            for (int i = 0; i < values.size(); i++) {
                int base = items + i * stride;
                writeBytes(base, values.get(i)[0].getBytes(StandardCharsets.UTF_8), true);
                writeBytes(base + 1, values.get(i)[1].getBytes(StandardCharsets.UTF_8), true);
            }
        }

        byte[] finish() {
            byte[] out = new byte[8 + len * 8];
            out[0] = 0;
            out[1] = 0;
            out[2] = 0;
            out[3] = 0;
            out[4] = (byte) (len & 0xFF);
            out[5] = (byte) ((len >> 8) & 0xFF);
            out[6] = (byte) ((len >> 16) & 0xFF);
            out[7] = (byte) ((len >> 24) & 0xFF);
            for (int i = 0; i < len; i++) {
                long w = words[i];
                int base = 8 + i * 8;
                for (int j = 0; j < 8; j++) {
                    out[base + j] = (byte) (w >>> (j * 8));
                }
            }
            return out;
        }
    }

    private static byte[] capnpBootstrap(int questionId) {
        CapnpBuilder msg = new CapnpBuilder();
        int root = msg.alloc(1), msgData = msg.alloc(1), msgPtr = msg.alloc(1);
        msg.structPtr(root, msgData, 1, 1);
        msg.setU16(msgData, 0, 8);
        int bootstrapData = msg.alloc(1);
        msg.alloc(1);
        msg.structPtr(msgPtr, bootstrapData, 1, 1);
        msg.setU32(bootstrapData, 0, questionId);
        return msg.finish();
    }

    private static byte[] capnpRegister(int questionId, int bootstrapQuestionId, String accountTag, byte[] tunnelSecret, byte[] tunnelId, int connIndex) {
        CapnpBuilder msg = new CapnpBuilder();
        int root = msg.alloc(1), msgData = msg.alloc(1), msgPtr = msg.alloc(1);
        msg.structPtr(root, msgData, 1, 1);
        msg.setU16(msgData, 0, 2);
        int callData0 = msg.alloc(1), callData1 = msg.alloc(1);
        msg.alloc(1);
        int callPtr0 = msg.alloc(1), callPtr1 = msg.alloc(1);
        msg.alloc(1);
        msg.structPtr(msgPtr, callData0, 3, 3);
        msg.setU32(callData0, 0, questionId);
        msg.setU64(callData1, 0xF71695EC7FE85497L);
        int mtData = msg.alloc(1), mtPtr = msg.alloc(1);
        msg.structPtr(callPtr0, mtData, 1, 1);
        msg.setU16(mtData, 4, 1);
        int paData = msg.alloc(1);
        msg.alloc(1);
        msg.structPtr(mtPtr, paData, 1, 1);
        msg.setU32(paData, 0, bootstrapQuestionId);
        int payloadPtr0 = msg.alloc(1);
        msg.alloc(1);
        msg.structPtr(callPtr1, payloadPtr0, 0, 2);
        int paramsData = msg.alloc(1), paramsPtr0 = msg.alloc(1), paramsPtr1 = msg.alloc(1), paramsPtr2 = msg.alloc(1);
        msg.structPtr(payloadPtr0, paramsData, 1, 3);
        msg.setU8(paramsData, 0, connIndex);
        int authPtr0 = msg.alloc(1), authPtr1 = msg.alloc(1);
        msg.structPtr(paramsPtr0, authPtr0, 0, 2);
        msg.writeBytes(authPtr0, accountTag.getBytes(StandardCharsets.UTF_8), true);
        msg.writeBytes(authPtr1, tunnelSecret, false);
        msg.writeBytes(paramsPtr1, tunnelId, false);
        int optData = msg.alloc(1), optPtr0 = msg.alloc(1);
        msg.alloc(1);
        msg.structPtr(paramsPtr2, optData, 1, 2);
        int clientPtr0 = msg.alloc(1), clientPtr1 = msg.alloc(1), clientPtr2 = msg.alloc(1), clientPtr3 = msg.alloc(1);
        msg.structPtr(optPtr0, clientPtr0, 0, 4);
        byte[] clientId = new byte[16];
        new SecureRandom().nextBytes(clientId);
        clientId[6] = (byte) ((clientId[6] & 0x0F) | 0x40);
        clientId[8] = (byte) ((clientId[8] & 0x3F) | 0x80);
        msg.writeBytes(clientPtr0, clientId, false);
        msg.writeTextList(clientPtr1, Arrays.asList("serialized_headers", "allow_remote_config"));
        msg.writeBytes(clientPtr2, "2024.10.0-Nexus".getBytes(StandardCharsets.UTF_8), true);
        msg.writeBytes(clientPtr3, "Nexus-Python".getBytes(StandardCharsets.UTF_8), true);
        return msg.finish();
    }

    private static final class CapnpMessagesResult {
        final List<byte[]> messages;
        final byte[] rest;

        CapnpMessagesResult(List<byte[]> messages, byte[] rest) {
            this.messages = messages;
            this.rest = rest;
        }
    }

    private static long u32le(byte[] b, int off) {
        return (b[off] & 0xFFL) | ((b[off + 1] & 0xFFL) << 8) | ((b[off + 2] & 0xFFL) << 16) | ((b[off + 3] & 0xFFL) << 24);
    }

    private static CapnpMessagesResult capnpMessages(byte[] buffer) {
        List<byte[]> messages = new ArrayList<>();
        int pos = 0;
        while (buffer.length - pos >= 8) {
            long segmentsMinusOne = u32le(buffer, pos);
            long firstWords = u32le(buffer, pos + 4);
            int segments = (int) segmentsMinusOne + 1;
            // 标准 Cap'n Proto 流分帧: 段表 = 4B 段数-1 + 4B*段数, 8 字节对齐 —
            // 单段消息表长 8B (曾误作 16B, 与 js/py 同源问题)
            int headerWords = segments + 1;
            int headerSize = headerWords * 4;
            if (headerSize % 8 != 0) {
                headerSize += 4;
            }
            if (buffer.length - pos < headerSize) {
                break;
            }
            long total = headerSize;
            total += firstWords * 8;
            for (int i = 1; i < segments; i++) {
                total += u32le(buffer, pos + 4 + i * 4) * 8;
            }
            if (buffer.length - pos < total) {
                break;
            }
            if (segments != 1) {
                throw new IllegalStateException("multi-segment Cap'n Proto message is not supported");
            }
            messages.add(Arrays.copyOfRange(buffer, pos + headerSize, pos + (int) total));
            pos += (int) total;
        }
        return new CapnpMessagesResult(messages, Arrays.copyOfRange(buffer, pos, buffer.length));
    }

    private static int[] capnpStruct(long[] words, int pointerWord) {
        if (pointerWord >= words.length) {
            throw new IllegalStateException("Cap'n Proto pointer out of bounds");
        }
        long pointer = words[pointerWord];
        if ((pointer & 3L) != 0L) {
            throw new IllegalStateException("expected Cap'n Proto struct pointer");
        }
        long offset = (pointer >>> 2) & 0x3FFFFFFFL;
        if ((offset & 0x20000000L) != 0) {
            offset -= 0x40000000L;
        }
        long target = pointerWord + 1 + offset;
        int dataWords = (int) ((pointer >>> 32) & 0xFFFFL);
        int pointerWords = (int) ((pointer >>> 48) & 0xFFFFL);
        if (target < 0 || target + dataWords + pointerWords > words.length) {
            throw new IllegalStateException("Cap'n Proto pointer out of bounds");
        }
        return new int[]{(int) target, dataWords, pointerWords};
    }

    private static String capnpText(long[] words, int pointerWord) {
        if (pointerWord >= words.length) {
            return "";
        }
        long pointer = words[pointerWord];
        if ((pointer & 3L) != 1L) {
            return "";
        }
        long offset = (pointer >>> 2) & 0x3FFFFFFFL;
        if ((offset & 0x20000000L) != 0) {
            offset -= 0x40000000L;
        }
        long target = pointerWord + 1 + offset;
        long elementSize = (pointer >>> 32) & 7L;
        long count = pointer >>> 35;
        long wordCount = (count + 7) / 8;
        if (elementSize != 2 || target < 0 || target + wordCount > words.length) {
            return "";
        }
        byte[] raw = new byte[(int) (wordCount * 8)];
        for (int i = 0; i < wordCount; i++) {
            long w = words[(int) (target + i)];
            for (int j = 0; j < 8; j++) {
                raw[i * 8 + j] = (byte) (w >>> (j * 8));
            }
        }
        String s = new String(raw, 0, (int) count, StandardCharsets.UTF_8);
        // 剥离 capnp Text 的尾部 NUL 填充 (py 用 rstrip(b"\0") 同语义)。不能用正则
        // replaceAll("\\0+$",""): Java 正则 \0 后必须再跟八进制数字, 单独 \0 编译即抛
        // "Illegal octal escape sequence" — 曾致 capnpText 每次调用必抛, 注册应答永远解析失败
        int end = s.length();
        while (end > 0 && s.charAt(end - 1) == '\0') {
            end--;
        }
        return s.substring(0, end);
    }

    private static final class CapnpReturnResult {
        final boolean ok;
        final String location;
        final boolean remoteManaged;
        final String error;

        CapnpReturnResult(boolean ok, String location, boolean remoteManaged, String error) {
            this.ok = ok;
            this.location = location;
            this.remoteManaged = remoteManaged;
            this.error = error;
        }
    }

    private static CapnpReturnResult capnpReturnResult(byte[] data) {
        if (data.length % 8 != 0 || data.length < 24) {
            throw new IllegalStateException("short Cap'n Proto return");
        }
        long[] words = new long[data.length / 8];
        for (int i = 0; i < words.length; i++) {
            long w = 0;
            for (int j = 0; j < 8; j++) {
                w |= (data[i * 8 + j] & 0xFFL) << (j * 8);
            }
            words[i] = w;
        }
        int[] msgInfo = capnpStruct(words, 0);
        int msgTarget = msgInfo[0], msgData = msgInfo[1];
        if (msgData < 1 || (words[msgTarget] & 0xFFFFL) != 3L) {
            throw new IllegalStateException("not an RPC return message");
        }
        int[] retInfo = capnpStruct(words, msgTarget + msgData);
        int retTarget = retInfo[0], retData = retInfo[1];
        // 标准 capnp RPC: Return{answerId:u32 @data0, releaseParamCaps @data0.b4, union tag @data0.b6-7, ptr0}
        long which = (words[retTarget] >>> 48) & 0xFFFFL;
        if (which == 4) {
            // exception@6: Exception{reason@0:Text, ...}
            int[] excInfo = capnpStruct(words, retTarget + retData);
            String reason = capnpText(words, excInfo[0] + excInfo[1]);
            return new CapnpReturnResult(false, null, false, reason == null || reason.isEmpty() ? "unknown error" : reason);
        }
        if (which != 0) {
            return new CapnpReturnResult(false, null, false, "RPC return union " + which);
        }
        int[] payloadInfo = capnpStruct(words, retTarget + retData);
        int payloadTarget = payloadInfo[0], payloadData = payloadInfo[1];
        if (payloadInfo[2] < 1) {
            return new CapnpReturnResult(false, null, false, "empty RPC payload");
        }
        long contentPtr = words[payloadTarget + payloadData];
        if ((contentPtr & 3L) == 3L) {
            // bootstrap 应答: content = CapDescriptor (capability 指针), 非注册结果
            return new CapnpReturnResult(false, null, false, "bootstrap");
        }
        int[] contentInfo = capnpStruct(words, payloadTarget + payloadData);
        int node = contentInfo[0], nodeData = contentInfo[1], nodePtrs = contentInfo[2];
        // 边缘实机取证 (2026-10-31, QUIC 注册应答): content 外多一层信封 (data=0, ptrs=1)
        if (nodeData == 0 && nodePtrs == 1) {
            int[] inner = capnpStruct(words, node + nodeData);
            node = inner[0];
            nodeData = inner[1];
        }
        long unionWhich = nodeData > 0 ? words[node] & 0xFFFFL : 0L;
        if (unionWhich == 1L) {
            int[] detailsInfo = capnpStruct(words, node + nodeData);
            String location = capnpText(words, detailsInfo[0] + detailsInfo[1] + 1);
            return new CapnpReturnResult(true, location, true, null);
        }
        String cause = capnpText(words, node + nodeData);
        return new CapnpReturnResult(false, null, false, cause == null || cause.isEmpty() ? "unknown error" : cause);
    }

    // ==================== Quick Tunnel 注册与边缘连接 (对齐 cftunnel-product.js) ====================
    private static final class QuickTunnelInfo {
        final String hostname;
        final String accountTag;
        final byte[] secret;
        final byte[] tunnelId;

        QuickTunnelInfo(String hostname, String accountTag, byte[] secret, byte[] tunnelId) {
            this.hostname = hostname;
            this.accountTag = accountTag;
            this.secret = secret;
            this.tunnelId = tunnelId;
        }
    }

    private static QuickTunnelInfo requestQuickTunnel(String service) throws Exception {
        Map<String, String> headers = new HashMap<>();
        headers.put("Content-Type", "application/json");
        headers.put("User-Agent", "cftunnel.js/1.0");
        java.net.http.HttpResponse<String> response;
        try {
            // KISAMA_DNS=on 时经内置 DoH 解析 api.trycloudflare.com (secureSend), off 时行为不变
            response = secureSend(10, service.replaceAll("/+$", "") + "/tunnel", "POST", headers,
                    java.net.http.HttpRequest.BodyPublishers.noBody(), java.time.Duration.ofSeconds(15));
        } catch (Exception e) {
            throw new Exception("requesting quick tunnel failed: " + e.getMessage());
        }
        String body = response.body();
        com.google.gson.JsonObject data;
        try {
            data = com.google.gson.JsonParser.parseString(body).getAsJsonObject();
        } catch (Exception e) {
            throw new Exception("quick tunnel returned non-JSON (" + response.statusCode() + "): "
                    + body.substring(0, Math.min(300, body.length())));
        }
        // 失败响应的 result 以 null 出现: has() 对 JsonNull 同样为 true, 直接 getAsJsonObject 会抛
        // ClassCastException 盖掉真正的错误体 (实机: 日志只剩 "JsonNull cannot be cast to JsonObject");
        // 按类型取值, 让 success=false 的响应走到下面的 rejected 分支并把 errors 原样报出
        com.google.gson.JsonElement resultElement = data.get("result");
        com.google.gson.JsonObject result = resultElement != null && resultElement.isJsonObject()
                ? resultElement.getAsJsonObject() : null;
        boolean success = !data.has("success") || data.get("success").getAsBoolean();
        if (!success || result == null) {
            String errors = data.has("errors") ? data.get("errors").toString() : "unknown";
            throw new Exception("quick tunnel request was rejected: " + errors);
        }
        try {
            String idStr = result.get("id").getAsString();
            if (!UUID_RE.matcher(idStr).matches()) {
                throw new Exception("bad tunnel id");
            }
            String accountTag = result.get("account_tag").getAsString();
            String hostname = result.get("hostname").getAsString();
            if (accountTag == null || hostname == null) {
                throw new Exception("bad account tag or hostname");
            }
            byte[] secret = b64Secret(result.get("secret").getAsString());
            byte[] tunnelId = hexDecode(idStr.replace("-", ""));
            return new QuickTunnelInfo(hostname, accountTag, secret, tunnelId);
        } catch (Exception e) {
            throw new Exception("invalid quick tunnel response: " + e.getMessage());
        }
    }

    private static javax.net.ssl.SSLContext trustAllContext() throws Exception {
        javax.net.ssl.TrustManager[] trustAll = {new javax.net.ssl.X509TrustManager() {
            public void checkClientTrusted(java.security.cert.X509Certificate[] chain, String authType) {
            }

            public void checkServerTrusted(java.security.cert.X509Certificate[] chain, String authType) {
            }

            public java.security.cert.X509Certificate[] getAcceptedIssuers() {
                return new java.security.cert.X509Certificate[0];
            }
        }
};
        javax.net.ssl.SSLContext ctx = javax.net.ssl.SSLContext.getInstance("TLS");
        ctx.init(null, trustAll, new SecureRandom());
        return ctx;
    }

    private static javax.net.ssl.SSLContext originSslContext() throws Exception {
        // 🔐 A-2: origin https 走系统信任库默认校验; 自定义链路确需豁免时 KISAMA_EDGE_INSECURE=true
        String insecure = DOTENV.get("KISAMA_EDGE_INSECURE");
        if (insecure != null && insecure.equalsIgnoreCase("true")) {
            return trustAllContext();
        }
        return javax.net.ssl.SSLContext.getDefault();
    }

    private static void verifyEdgeCertificate(javax.net.ssl.SSLSocket sock) throws Exception {
        // 🔐 A-2 折中校验: Cloudflare edge (7844) 的证书由其私有 "CloudFlare Origin SSL" CA 签发,
        // 不在公共信任库 (cf. cloudflared tlsconfig/cloudflare_ca.go 内置固定根), 系统根证书永远验不过。
        // 因此不固定证书, 握手后校验对端确为 Cloudflare Origin SSL 体系签发且域名匹配, 失败即断开。
        String insecure = DOTENV.get("KISAMA_EDGE_INSECURE");
        if (insecure != null && insecure.equalsIgnoreCase("true")) {
            return;
        }
        java.security.cert.Certificate[] chain = sock.getSession().getPeerCertificates();
        if (chain == null || chain.length == 0 || !(chain[0] instanceof java.security.cert.X509Certificate)) {
            throw new Exception("edge certificate verification failed: no peer certificate");
        }
        java.security.cert.X509Certificate cert = (java.security.cert.X509Certificate) chain[0];
        // RFC2253 编码中 "CloudFlare, Inc." 的逗号会转义为 \, 前缀匹配不受影响
        String issuer = cert.getIssuerX500Principal().getName();
        String subject = cert.getSubjectX500Principal().getName();
        if (!issuer.contains("O=CloudFlare")) {
            throw new Exception("edge certificate verification failed: issuer O mismatch");
        }
        if (!issuer.contains("OU=CloudFlare Origin SSL")) {
            throw new Exception("edge certificate verification failed: issuer OU mismatch");
        }
        if (!subject.contains("CN=CloudFlare Origin Certificate")) {
            throw new Exception("edge certificate verification failed: subject CN mismatch");
        }
        boolean sanCovered = false;
        if (cert.getSubjectAlternativeNames() != null) {
            for (java.util.List<?> entry : cert.getSubjectAlternativeNames()) {
                if (entry == null || entry.size() < 2 || !Integer.valueOf(2).equals(entry.get(0))) {
                    continue;
                }
                String dns = String.valueOf(entry.get(1)).toLowerCase();
                if (dns.equals("h2.cftunnel.com") || dns.equals("cftunnel.com")
                        || (dns.startsWith("*.") && "h2.cftunnel.com".endsWith(dns.substring(1)))) {
                    sanCovered = true;
                    break;
                }
            }
        }
        if (!sanCovered) {
            throw new Exception("edge certificate verification failed: SAN does not cover h2.cftunnel.com");
        }
    }

    private static javax.net.ssl.SSLSocket connectEdge(kisama agent) throws Exception {
        List<String> hosts = new ArrayList<>(Arrays.asList(EDGE_HOSTS));
        Collections.shuffle(hosts);
        Exception lastError = null;
        for (String host : hosts) {
            try {
                return connectEdgeHost(agent, host);
            } catch (Exception e) {
                lastError = e;
                agent.logWarn("[TRACE-ARGO] ⚠️ 边缘节点 " + host + " 连接失败: " + e.getMessage());
            }
        }
        throw new Exception("all Cloudflare edges failed: " + (lastError != null ? lastError.getMessage() : "unknown"));
    }

    private static javax.net.ssl.SSLSocket connectEdgeHost(kisama agent, String host) throws Exception {
        // KISAMA_DNS=on 时 edge 入口经内置 DoH 解析后按 IP 建连 (逐 IP 尝试); SNI
        // (h2.cftunnel.com) 与握手后自研证书校验 (verifyEdgeCertificate) 语义不变
        List<String> connectTargets;
        if (DNS_MODE_ON && !isIpLiteralText(host)) {
            List<String> ips = SECURE_DNS.resolve(host, 0);
            if (ips == null) {
                warnDnsFallbackOnce(host);
                connectTargets = Collections.singletonList(host);   // DoH 全失败 → 系统解析
            } else if (ips.isEmpty()) {
                throw new Exception("DNS: no record for " + host + " (secure dns)");
            } else {
                connectTargets = ips;
            }
        } else {
            connectTargets = Collections.singletonList(host);
        }
        Exception lastError = null;
        for (String target : connectTargets) {
            try {
                return connectEdgeHostTo(target);
            } catch (Exception e) {
                lastError = e;
            }
        }
        throw lastError != null ? lastError : new Exception("edge connect failed: " + host);
    }

    private static javax.net.ssl.SSLSocket connectEdgeHostTo(String connectHost) throws Exception {
        javax.net.ssl.SSLSocket sock = (javax.net.ssl.SSLSocket) trustAllContext().getSocketFactory().createSocket();
        sock.connect(new java.net.InetSocketAddress(connectHost, EDGE_PORT), 10000);
        javax.net.ssl.SSLParameters params = sock.getSSLParameters();
        params.setApplicationProtocols(new String[]{"h2"});
        params.setServerNames(Collections.singletonList(new javax.net.ssl.SNIHostName("h2.cftunnel.com")));
        sock.setSSLParameters(params);
        sock.setSoTimeout(10000);
        sock.startHandshake();
        verifyEdgeCertificate(sock);
        String alpn = sock.getApplicationProtocol();
        if (alpn != null && !alpn.isEmpty() && !"h2".equals(alpn)) {
            sock.close();
            throw new Exception("edge did not negotiate h2");
        }
        // 🛡️ 空闲超时防半开假死: 超时从 readFrame 以 SocketTimeoutException 冒泡, 整条连接作废走重连
        sock.setSoTimeout(ARGO_IDLE_TIMEOUT > 0 ? ARGO_IDLE_TIMEOUT * 1000 : 0);
        return sock;
    }

    private static final class Http1Response {
        int status;
        List<String[]> headers;
        byte[] rest;
    }

    private static final class HttpProxyResponse {
        int status;
        List<String[]> headers;
        InputStream body;
    }

    private static java.net.Socket openOriginSocket(String origin) throws Exception {
        java.net.URI parsed;
        try {
            parsed = java.net.URI.create(origin);
        } catch (Exception e) {
            throw new Exception("origin must be an http:// or https:// URL");
        }
        if (!("http".equals(parsed.getScheme()) || "https".equals(parsed.getScheme())) || parsed.getHost() == null) {
            throw new Exception("origin must be an http:// or https:// URL");
        }
        boolean isHttps = "https".equals(parsed.getScheme());
        int port = parsed.getPort() > 0 ? parsed.getPort() : (isHttps ? 443 : 80);
        java.net.Socket raw = new java.net.Socket();
        raw.connect(new java.net.InetSocketAddress(parsed.getHost(), port), 30000);
        raw.setSoTimeout(0);
        if (!isHttps) {
            return raw;
        }
        javax.net.ssl.SSLSocket tlsSock = (javax.net.ssl.SSLSocket) originSslContext().getSocketFactory()
                .createSocket(raw, parsed.getHost(), port, true);
        javax.net.ssl.SSLParameters params = tlsSock.getSSLParameters();
        params.setServerNames(Collections.singletonList(new javax.net.ssl.SNIHostName(parsed.getHost())));
        tlsSock.setSSLParameters(params);
        tlsSock.startHandshake();
        return tlsSock;
    }

    private static Http1Response readHttp1Response(java.net.Socket sock) throws IOException {
        InputStream in = sock.getInputStream();
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        int state = 0;
        while (state < 4) {
            int b = in.read();
            if (b == -1) {
                throw new IOException("origin closed before response headers");
            }
            buffer.write(b);
            if (state == 0 && b == '\r') state = 1;
            else if (state == 1 && b == '\n') state = 2;
            else if (state == 2 && b == '\r') state = 3;
            else if (state == 3 && b == '\n') state = 4;
            else state = 0;
        }
        byte[] all = buffer.toByteArray();
        String head = new String(all, 0, all.length - 4, StandardCharsets.ISO_8859_1);
        String[] lines = head.split("\r\n", -1);
        String[] parts = lines[0].split(" ");
        int status;
        try {
            status = Integer.parseInt(parts[1]);
        } catch (Exception e) {
            throw new IOException("malformed HTTP/1.1 response status");
        }
        Http1Response resp = new Http1Response();
        resp.status = status;
        resp.headers = new ArrayList<>();
        for (int i = 1; i < lines.length; i++) {
            String line = lines[i];
            if (line.isEmpty()) {
                continue;
            }
            int colon = line.indexOf(':');
            if (colon > 0) {
                resp.headers.add(new String[]{line.substring(0, colon).trim(), line.substring(colon + 1).trim()});
            }
        }
        resp.rest = new byte[0];
        return resp;
    }

    private static HttpProxyResponse proxyToOrigin(String origin, String method, String requestPath, List<String[]> incomingHeaders, byte[] body) throws Exception {
        java.net.URI parsed;
        try {
            parsed = java.net.URI.create(origin);
        } catch (Exception e) {
            throw new Exception("origin must be an http:// or https:// URL");
        }
        if (!("http".equals(parsed.getScheme()) || "https".equals(parsed.getScheme())) || parsed.getHost() == null) {
            throw new Exception("origin must be an http:// or https:// URL");
        }
        String target = requestPath.startsWith("/") ? requestPath : "/" + requestPath;
        java.net.http.HttpClient client = java.net.http.HttpClient.newBuilder()
                .connectTimeout(java.time.Duration.ofSeconds(30))
                .build();
        java.net.http.HttpRequest.Builder builder = java.net.http.HttpRequest.newBuilder()
                .uri(java.net.URI.create(origin + target))
                .timeout(java.time.Duration.ofSeconds(30));
        for (String[] pair : incomingHeaders) {
            String lower = pair[0].toLowerCase(Locale.ROOT);
            if ("host".equals(lower) || "connection".equals(lower) || "transfer-encoding".equals(lower)
                    || "content-length".equals(lower) || "upgrade".equals(lower)) {
                continue;
            }
            try {
                builder.header(pair[0], pair[1]);
            } catch (Exception ignored) {
            }
        }
        if (body.length > 0) {
            builder.method(method, java.net.http.HttpRequest.BodyPublishers.ofByteArray(body));
        } else {
            builder.method(method, java.net.http.HttpRequest.BodyPublishers.noBody());
        }
        java.net.http.HttpResponse<InputStream> response = client.send(builder.build(),
                java.net.http.HttpResponse.BodyHandlers.ofInputStream());
        HttpProxyResponse r = new HttpProxyResponse();
        r.status = response.statusCode();
        r.headers = new ArrayList<>();
        response.headers().map().forEach((name, values) -> {
            for (String value : values) {
                r.headers.add(new String[]{name, value});
            }
        });
        r.body = response.body();
        return r;
    }

    private static int toArgoPort(Object port) {
        if (port instanceof Number) {
            double d = ((Number) port).doubleValue();
            if (d == Math.rint(d) && d >= Integer.MIN_VALUE && d <= Integer.MAX_VALUE) {
                return (int) d;
            }
            return -1;
        }
        if (port == null) {
            return -1;
        }
        try {
            return Integer.parseInt(String.valueOf(port).trim());
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    // 0.6.8 绑定路由用: 取 body 字符串参数 (null/空串归一为 null, 供派生规则判空)
    private static String bindStrParam(Map<String, Object> body, String key) {
        if (body == null) {
            return null;
        }
        Object v = body.get(key);
        if (v == null) {
            return null;
        }
        String s = String.valueOf(v);
        return s.isEmpty() ? null : s;
    }
    // ==================== HTTP/2 客户端连接 (对齐 cftunnel-product.js 的 H2Connection) ====================
    private static final class Frame {
        final int frameType;
        final int flags;
        final int streamId;
        final byte[] payload;

        Frame(int frameType, int flags, int streamId, byte[] payload) {
            this.frameType = frameType;
            this.flags = flags;
            this.streamId = streamId;
            this.payload = payload;
        }
    }

    private static final class StreamState {
        String method = "GET";
        String path = "/";
        String authority = "";
        final List<String[]> headers = new ArrayList<>();
        final ByteArrayOutputStream body = new ByteArrayOutputStream();
        String upgrade = "";
        boolean websocket = false;
        boolean ended = false;
        boolean finished = false;
        WebSocketProxy websocketProxy = null;
    }

    private static final class H2Connection {
        private static final byte[] PREFACE = "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n".getBytes(StandardCharsets.US_ASCII);

        final kisama agent;
        final javax.net.ssl.SSLSocket sock;
        final InputStream in;
        final OutputStream out;
        final String origin;
        final String accountTag;
        final byte[] tunnelSecret;
        final byte[] tunnelId;
        final int connIndex;
        final HpackDecoder decoder = new HpackDecoder();
        long connectionWindow = 65535;
        final Map<Integer, Long> streamWindows = new HashMap<>();
        int peerMaxFrame = MAX_FRAME_SIZE;
        final Map<Integer, StreamState> streams = new HashMap<>();
        ControlStream control = null;
        volatile boolean stopped = false;
        volatile boolean registered = false;
        volatile boolean registrationFailed = false;

        H2Connection(kisama agent, javax.net.ssl.SSLSocket sock, String origin, String accountTag,
                     byte[] tunnelSecret, byte[] tunnelId, int connIndex) throws IOException {
            this.agent = agent;
            this.sock = sock;
            this.origin = origin;
            this.accountTag = accountTag;
            this.tunnelSecret = tunnelSecret;
            this.tunnelId = tunnelId;
            this.connIndex = connIndex;
            this.in = sock.getInputStream();
            this.out = sock.getOutputStream();
        }

        void sendFrame(int frameType, int flags, int streamId, byte[] payload) throws IOException {
            if (payload.length > 0xFFFFFF) {
                throw new IOException("HTTP/2 frame too large");
            }
            byte[] header = new byte[9];
            header[0] = (byte) ((payload.length >> 16) & 0xFF);
            header[1] = (byte) ((payload.length >> 8) & 0xFF);
            header[2] = (byte) (payload.length & 0xFF);
            header[3] = (byte) frameType;
            header[4] = (byte) flags;
            header[5] = (byte) ((streamId >> 24) & 0x7F);
            header[6] = (byte) ((streamId >> 16) & 0xFF);
            header[7] = (byte) ((streamId >> 8) & 0xFF);
            header[8] = (byte) (streamId & 0xFF);
            synchronized (out) {
                out.write(header);
                out.write(payload);
                out.flush();
            }
        }

        void sendHeaders(int streamId, List<String[]> headers, boolean endStream) throws IOException {
            byte[] payload = encodeHeaders(headers);
            int flags = 4 | (endStream ? 1 : 0);
            sendFrame(1, flags, streamId, payload);
        }

        private void waitWindow(int streamId) throws InterruptedException {
            synchronized (this) {
                while (connectionWindow <= 0 || streamWindows.getOrDefault(streamId, 65535L) <= 0) {
                    if (stopped) {
                        return;
                    }
                    this.wait();
                }
            }
        }

        void sendData(int streamId, byte[] payload, boolean endStream) throws IOException {
            int len = payload.length;
            int offset = 0;
            do {
                try {
                    waitWindow(streamId);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
                if (stopped) {
                    return;
                }
                synchronized (this) {
                    long streamWindow = streamWindows.getOrDefault(streamId, 65535L);
                    long amount = Math.min(len - offset, Math.min(connectionWindow, Math.min(streamWindow, peerMaxFrame)));
                    boolean end = endStream && offset + amount >= len;
                    byte[] chunk = Arrays.copyOfRange(payload, offset, offset + (int) amount);
                    connectionWindow -= amount;
                    streamWindows.put(streamId, streamWindow - amount);
                    offset += (int) amount;
                    sendFrame(0, end ? 1 : 0, streamId, chunk);
                }
            } while (offset < len);
        }

        void sendWindowUpdate(int streamId, int increment) throws IOException {
            if (increment > 0) {
                byte[] payload = new byte[4];
                payload[0] = (byte) ((increment >> 24) & 0x7F);
                payload[1] = (byte) ((increment >> 16) & 0xFF);
                payload[2] = (byte) ((increment >> 8) & 0xFF);
                payload[3] = (byte) (increment & 0xFF);
                sendFrame(8, 0, streamId, payload);
            }
        }

        private Frame readFrame() throws IOException {
            byte[] header = in.readNBytes(9);
            if (header.length < 9) {
                throw new IOException("connection closed");
            }
            int length = ((header[0] & 0xFF) << 16) | ((header[1] & 0xFF) << 8) | (header[2] & 0xFF);
            int frameType = header[3] & 0xFF;
            int flags = header[4] & 0xFF;
            int streamId = ((header[5] & 0x7F) << 24) | ((header[6] & 0xFF) << 16) | ((header[7] & 0xFF) << 8) | (header[8] & 0xFF);
            byte[] payload = in.readNBytes(length);
            if (payload.length < length) {
                throw new IOException("connection closed");
            }
            return new Frame(frameType, flags, streamId, payload);
        }

        private List<String[]> readHeaders(int flags, int streamId, byte[] payload) throws IOException {
            if ((flags & 8) != 0) {
                int padLength = payload[0] & 0xFF;
                payload = Arrays.copyOfRange(payload, 1, payload.length);
                if (padLength > payload.length) {
                    throw new IOException("invalid HTTP/2 padding");
                }
                payload = padLength > 0 ? Arrays.copyOfRange(payload, 0, payload.length - padLength) : payload;
            }
            if ((flags & 32) != 0) {
                payload = Arrays.copyOfRange(payload, 5, payload.length);
            }
            ByteArrayOutputStream blocks = new ByteArrayOutputStream();
            blocks.write(payload, 0, payload.length);
            while ((flags & 4) == 0) {
                Frame frame = readFrame();
                if (frame.frameType != 9 || frame.streamId != streamId) {
                    throw new IOException("expected CONTINUATION frame");
                }
                blocks.write(frame.payload, 0, frame.payload.length);
                flags = frame.flags;
            }
            return decoder.decode(blocks.toByteArray());
        }

        private void openControl(int streamId) throws IOException {
            if (control != null) {
                return;
            }
            control = new ControlStream(this, streamId);
            sendHeaders(streamId, List.<String[]>of(new String[]{":status", "200"}), false);
            control.start(accountTag, tunnelSecret, tunnelId, connIndex);
        }

        private void updateConfig(int streamId, byte[] body) throws IOException {
            int version = 0;
            try {
                String text = new String(body, StandardCharsets.UTF_8);
                com.google.gson.JsonObject data = text.isBlank() ? new com.google.gson.JsonObject()
                        : com.google.gson.JsonParser.parseString(text).getAsJsonObject();
                if (data.has("version")) {
                    try {
                        version = Integer.parseInt(String.valueOf(data.get("version").getAsString()));
                    } catch (Exception ignored) {
                    }
                }
            } catch (Exception ignored) {
            }
            byte[] response = agent.gson.toJson(Map.of("latestAppliedVersion", version)).getBytes(StandardCharsets.UTF_8);
            List<String[]> outHeaders = new ArrayList<>();
            outHeaders.add(new String[]{":status", "200"});
            outHeaders.add(new String[]{"content-type", "application/json"});
            outHeaders.add(new String[]{"content-length", String.valueOf(response.length)});
            sendHeaders(streamId, outHeaders, false);
            sendData(streamId, response, true);
        }

        private void requestFinished(int streamId, StreamState request) throws IOException {
            if ("update-configuration".equals(request.upgrade)) {
                updateConfig(streamId, request.body.toByteArray());
                return;
            }
            if (request.websocket) {
                return;
            }
            if (request.finished) {
                return;
            }
            request.finished = true;
            Thread t = new Thread(() -> {
                try {
                    proxyRequest(streamId, request);
                } catch (Exception ignored) {
                }
            }, "argo-proxy-" + streamId);
            t.setDaemon(true);
            t.start();
        }

        private void proxyRequest(int streamId, StreamState request) {
            try {
                HttpProxyResponse response = proxyToOrigin(origin, request.method, request.path, request.headers,
                        request.body.toByteArray());
                List<String[]> userHeaders = new ArrayList<>();
                List<String[]> directHeaders = new ArrayList<>();
                for (String[] pair : response.headers) {
                    String lower = pair[0].toLowerCase(Locale.ROOT);
                    if ("content-length".equals(lower)) {
                        directHeaders.add(new String[]{lower, pair[1]});
                    }
                    boolean internal = lower.startsWith("cf-int-") || lower.startsWith("cf-cloudflared-")
                            || lower.startsWith("cf-proxy-") || lower.startsWith(":");
                    if (!internal || "connection".equals(lower) || "upgrade".equals(lower) || "sec-websocket-accept".equals(lower)) {
                        userHeaders.add(new String[]{lower, pair[1]});
                    }
                }
                boolean hasContentType = false;
                for (String[] pair : userHeaders) {
                    if ("content-type".equals(pair[0])) {
                        hasContentType = true;
                        break;
                    }
                }
                if (!hasContentType) {
                    String inferred = inferContentType(request.path);
                    if (!inferred.isEmpty()) {
                        userHeaders.add(new String[]{"content-type", inferred});
                    }
                }
                String serialized = serializeHeaders(userHeaders);
                int status = response.status == 101 ? 200 : response.status;
                List<String[]> outHeaders = new ArrayList<>();
                outHeaders.add(new String[]{":status", String.valueOf(status)});
                outHeaders.addAll(directHeaders);
                outHeaders.add(new String[]{"cf-cloudflared-response-headers", serialized});
                outHeaders.add(new String[]{"cf-cloudflared-response-meta", "{\"src\":\"origin\",\"flow_rate_limited\":false}"});
                sendHeaders(streamId, outHeaders, false);
                InputStream bodyStream = response.body;
                byte[] buffer = new byte[16384];
                int n;
                while (!stopped && (n = bodyStream.read(buffer)) != -1) {
                    sendData(streamId, Arrays.copyOf(buffer, n), false);
                }
                if (!stopped) {
                    sendData(streamId, new byte[0], true);
                }
            } catch (Exception e) {
                agent.logWarn("[TRACE-ARGO] ⚠️ 流 " + streamId + " 代理失败: " + e.getMessage());
                try {
                    sendHeaders(streamId, List.<String[]>of(new String[]{":status", "502"}), true);
                } catch (Exception ignored) {
                }
            }
        }

        void run() throws IOException {
            byte[] preface = in.readNBytes(24);
            if (!Arrays.equals(preface, PREFACE)) {
                throw new IOException("edge did not send the HTTP/2 client preface");
            }
            byte[] settings = new byte[6];
            settings[0] = 0;
            settings[1] = 3;
            settings[2] = 0;
            settings[3] = 0;
            settings[4] = 0;
            settings[5] = 100;
            sendFrame(4, 0, 0, settings);
            try {
                while (!stopped) {
                    Frame frame = readFrame();
                    if (frame.frameType == 4) {
                        if ((frame.flags & 1) == 0) {
                            if (frame.payload.length % 6 != 0) {
                                throw new IOException("invalid SETTINGS payload");
                            }
                            for (int pos = 0; pos < frame.payload.length; pos += 6) {
                                int setting = ((frame.payload[pos] & 0xFF) << 8) | (frame.payload[pos + 1] & 0xFF);
                                long value = ((long) (frame.payload[pos + 2] & 0xFF) << 24)
                                        | ((long) (frame.payload[pos + 3] & 0xFF) << 16)
                                        | ((long) (frame.payload[pos + 4] & 0xFF) << 8)
                                        | (frame.payload[pos + 5] & 0xFFL);
                                if (setting == 4) {
                                    long delta = value - 65535;
                                    synchronized (this) {
                                        for (Integer key : new ArrayList<>(streamWindows.keySet())) {
                                            streamWindows.put(key, Math.max(0, streamWindows.get(key) + delta));
                                        }
                                    }
                                } else if (setting == 5 && value >= 16384 && value <= 16777215) {
                                    peerMaxFrame = (int) value;
                                }
                            }
                            sendFrame(4, 1, 0, new byte[0]);
                        }
                        continue;
                    }
                    if (frame.frameType == 6) {
                        if ((frame.flags & 1) == 0) {
                            sendFrame(6, 1, 0, frame.payload);
                        }
                        continue;
                    }
                    if (frame.frameType == 8) {
                        if (frame.payload.length != 4) {
                            continue;
                        }
                        long increment = ((long) (frame.payload[0] & 0x7F) << 24)
                                | ((long) (frame.payload[1] & 0xFF) << 16)
                                | ((long) (frame.payload[2] & 0xFF) << 8)
                                | (frame.payload[3] & 0xFFL);
                        synchronized (this) {
                            if (frame.streamId == 0) {
                                connectionWindow += increment;
                            } else {
                                streamWindows.put(frame.streamId, streamWindows.getOrDefault(frame.streamId, 65535L) + increment);
                            }
                            notifyAll();
                        }
                        continue;
                    }
                    if (frame.frameType == 3) {
                        synchronized (this) {
                            streams.remove(frame.streamId);
                        }
                        continue;
                    }
                    if (frame.frameType == 7) {
                        break;
                    }
                    if (frame.frameType == 1) {
                        List<String[]> headers = readHeaders(frame.flags, frame.streamId, frame.payload);
                        synchronized (this) {
                            if (!streamWindows.containsKey(frame.streamId)) {
                                streamWindows.put(frame.streamId, 65535L);
                            }
                        }
                        handleHeaders(frame.streamId, frame.flags, headers);
                        continue;
                    }
                    if (frame.frameType == 0) {
                        handleData(frame.streamId, frame.flags, frame.payload);
                        continue;
                    }
                }
            } finally {
                stopped = true;
                synchronized (this) {
                    notifyAll();
                }
                for (StreamState request : streams.values()) {
                    if (request.websocketProxy != null) {
                        request.websocketProxy.stop();
                    }
                }
                try {
                    sock.close();
                } catch (Exception ignored) {
                }
            }
        }

        private void handleHeaders(int streamId, int flags, List<String[]> headers) throws IOException {
            Map<String, String> headerMap = new LinkedHashMap<>();
            for (String[] pair : headers) {
                if (pair[0].startsWith(":")) {
                    headerMap.put(pair[0], pair[1]);
                } else {
                    headerMap.put(pair[0].toLowerCase(Locale.ROOT), pair[1]);
                }
            }
            String upgrade = headerMap.getOrDefault(CONTROL_HEADER, "").trim().toLowerCase(Locale.ROOT);
            if (CONTROL_STREAM.equals(upgrade)) {
                openControl(streamId);
                if ((flags & 1) != 0) {
                    if (control != null) {
                        control.finished = true;
                    }
                }
                return;
            }
            StreamState request = new StreamState();
            request.method = headerMap.getOrDefault(":method", "GET");
            request.path = headerMap.getOrDefault(":path", "/");
            request.authority = headerMap.getOrDefault(":authority", "");
            request.upgrade = upgrade;
            request.websocket = "websocket".equals(upgrade)
                    || "websocket".equals(headerMap.getOrDefault(":protocol", "").toLowerCase(Locale.ROOT));
            request.ended = (flags & 1) != 0;
            for (String[] pair : headers) {
                if (!pair[0].startsWith(":")) {
                    request.headers.add(pair);
                }
            }
            streams.put(streamId, request);
            if (request.websocket) {
                request.websocketProxy = new WebSocketProxy(this, streamId, request);
                request.websocketProxy.start();
            } else if (request.ended) {
                requestFinished(streamId, request);
            }
        }

        private void handleData(int streamId, int flags, byte[] payload) throws IOException {
            sendWindowUpdate(0, payload.length);
            sendWindowUpdate(streamId, payload.length);
            if (control != null && control.streamId == streamId) {
                control.feed(payload);
                if ((flags & 1) != 0) {
                    control.finished = true;
                }
                return;
            }
            StreamState request = streams.get(streamId);
            if (request == null) {
                return;
            }
            if (request.websocketProxy != null) {
                request.websocketProxy.feed(payload, (flags & 1) != 0);
                return;
            }
            if (payload.length > 0) {
                request.body.write(payload, 0, payload.length);
            }
            if ((flags & 1) != 0) {
                request.ended = true;
                requestFinished(streamId, request);
            }
        }
    }

    // ==================== 控制流: bootstrap + register (对齐 cftunnel-product.js) ====================
    // ============================================================================
    // 🚀 QUIC 边缘传输 (移植自 cftunnel-product.js 经 js 端实机验证的版本, BC 加密原语)
    // 与 h2 路径同端口 7844, 但走 UDP: SNI 固定 quic.cftunnel.com, ALPN argotunnel。
    // 注册协议 (Cap'n Proto bootstrap/register) 与 h2 完全共用, 传输可按隧道独立选择。
    // 实机协议取证 (2026-10-31, js 端同源): 传输参数整数值按 varint 变长编码; 客户端
    // 所有 Initial 包填充至 1200 字节 (RFC 9000 §14.1); 控制流 (流 0) 直接承载 capnp
    // RPC 不写签名前导; websocket 类型响应经 ConnectResponse metadata 上报真实 101。
    // ============================================================================
    private static final String QUIC_SERVER_NAME = "quic.cftunnel.com";
    private static final String QUIC_ALPN = "argotunnel";
    private static final byte[] QUIC_DATA_STREAM_PREAMBLE = bytesFromHex("0a36cd12a13e3031");
    private static final int QUIC_VERSION = 0x00000001;
    private static final byte[] QUIC_INITIAL_SALT = bytesFromHex("38762cf7f55934b34d179ae6a4c80cadccbb7f0a");
    private static final byte[] QUIC_HRR_RANDOM = bytesFromHex("cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c");
    private static final int QUIC_SAMPLE_SIZE = 16;
    private static final int QUIC_PN_LEN = 4;
    private static final int QUIC_MAX_PACKET = 1232;
    private static final int QUIC_MIN_INITIAL = 1200;
    private static final int QUIC_EPOCH_INITIAL = 0;
    private static final int QUIC_EPOCH_HANDSHAKE = 1;
    private static final int QUIC_EPOCH_APPLICATION = 2;
    private static final int QUIC_FRAME_PING = 0x01;
    private static final int QUIC_FRAME_ACK = 0x02;
    private static final int QUIC_FRAME_RESET_STREAM = 0x04;
    private static final int QUIC_FRAME_STOP_SENDING = 0x05;
    private static final int QUIC_FRAME_NEW_TOKEN = 0x07;
    private static final int QUIC_FRAME_ACK_ECN = 0x03;
    private static final int QUIC_FRAME_CRYPTO = 0x06;
    private static final int QUIC_FRAME_STREAM = 0x08;
    private static final int QUIC_FRAME_MAX_DATA = 0x10;
    private static final int QUIC_FRAME_MAX_STREAM_DATA = 0x11;
    private static final int QUIC_FRAME_MAX_STREAMS_BIDI = 0x12;
    private static final int QUIC_FRAME_MAX_STREAMS_UNI = 0x13;
    private static final int QUIC_FRAME_NEW_CONNECTION_ID = 0x18;
    private static final int QUIC_FRAME_RETIRE_CONNECTION_ID = 0x19;
    private static final int QUIC_FRAME_PATH_CHALLENGE = 0x1A;
    private static final int QUIC_FRAME_PATH_RESPONSE = 0x1B;
    private static final int QUIC_FRAME_TRANSPORT_CLOSE = 0x1C;
    private static final int QUIC_FRAME_APPLICATION_CLOSE = 0x1D;
    private static final int QUIC_FRAME_HANDSHAKE_DONE = 0x1E;
    private static final int QUIC_FRAME_DATAGRAM = 0x30;
    private static final int QUIC_FRAME_DATAGRAM_LEN = 0x31;
    private static final int QUIC_PARAM_MAX_IDLE_TIMEOUT = 0x01;
    private static final int QUIC_PARAM_MAX_UDP_PAYLOAD_SIZE = 0x03;
    private static final int QUIC_PARAM_INITIAL_MAX_DATA = 0x04;
    private static final int QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_LOCAL = 0x05;
    private static final int QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_REMOTE = 0x06;
    private static final int QUIC_PARAM_INITIAL_MAX_STREAM_DATA_UNI = 0x07;
    private static final int QUIC_PARAM_INITIAL_MAX_STREAMS_BIDI = 0x08;
    private static final int QUIC_PARAM_INITIAL_MAX_STREAMS_UNI = 0x09;
    private static final int QUIC_PARAM_MAX_ACK_DELAY = 0x0B;
    private static final int QUIC_PARAM_ACTIVE_CONNECTION_ID_LIMIT = 0x0E;
    private static final int QUIC_PARAM_INITIAL_SOURCE_CONNECTION_ID = 0x0F;
    private static final String QUIC_META_METHOD = "HttpMethod";
    private static final String QUIC_META_HOST = "HttpHost";
    private static final String QUIC_META_STATUS = "HttpStatus";
    private static final String QUIC_META_HEADER = "HttpHeader";

    private static byte[] bytesFromHex(String hex) {
        byte[] out = new byte[hex.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) Integer.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
        }
        return out;
    }

    private static int quicVarintSize(long value) {
        if (value < 0x40L) return 1;
        if (value < 0x4000L) return 2;
        if (value < 0x40000000L) return 4;
        return 8;
    }

    private static byte[] quicWriteVarint(long value) {
        int size = quicVarintSize(value);
        byte[] out = new byte[size];
        long v = value;
        long prefix;
        if (size == 1) prefix = 0L;
        else if (size == 2) prefix = 0x40L;
        else if (size == 4) prefix = 0x80L;
        else prefix = 0xC0L;
        for (int i = size - 1; i > 0; i--) {
            out[i] = (byte) (v & 0xFF);
            v >>>= 8;
        }
        out[0] = (byte) ((v & 0x3F) | prefix);
        return out;
    }

    private static long[] quicReadVarint(byte[] buffer, int offset) {
        if (buffer.length - offset < 1) return null;
        int first = buffer[offset] & 0xFF;
        int size = 1 << (first >> 6);
        if (buffer.length - offset < size) return null;
        long v = first & 0x3F;
        for (int i = 1; i < size; i++) {
            v = (v << 8) | (buffer[offset + i] & 0xFFL);
        }
        return new long[]{v, size};
    }

    private static final class QuicRange {
        long start;
        long length;
        byte[] bytes = new byte[0];
        boolean retransmitted = false;
        boolean fin = false;
        QuicRange(long s, long l) { start = s; length = l; }
    }

    private static List<QuicRange> quicRangesRemove(List<QuicRange> list, long start, long end) {
        List<QuicRange> out = new ArrayList<>();
        for (QuicRange item : list) {
            long itemEnd = item.start + item.length;
            if (itemEnd <= start || item.start >= end) {
                out.add(item);
                continue;
            }
            if (item.start < start) out.add(new QuicRange(item.start, start - item.start));
            if (itemEnd > end) out.add(new QuicRange(end, itemEnd - end));
        }
        return out;
    }

    private static List<QuicRange> quicRangesUnion(List<QuicRange> a, List<QuicRange> b) {
        List<QuicRange> merged = new ArrayList<>(a);
        merged.addAll(b);
        final List<QuicRange> ref = merged;
        ref.sort((x, y) -> Long.compare(x.start, y.start));
        List<QuicRange> out = new ArrayList<>();
        for (QuicRange item : ref) {
            long itemEnd = item.start + item.length;
            if (!out.isEmpty()) {
                QuicRange last = out.get(out.size() - 1);
                if (item.start <= last.start + last.length) {
                    last.length = Math.max(last.length, itemEnd - last.start);
                    continue;
                }
            }
            out.add(new QuicRange(item.start, item.length));
        }
        return out;
    }

    // QUIC v1 Initial 密钥固定 SHA-256 (RFC 9001 §5.2), 与协商套件无关
    private static byte[] quicHkdfExtract(byte[] salt, byte[] ikm) {
        return quicHkdfExtract("sha256", salt, ikm);
    }

    // TLS 层 HKDF-Extract 跟随协商套件的哈希 (sha384 = TLS_AES_256_GCM_SHA384);
    // 曾固定 SHA-256: 边缘若选中 0x1302 则 early / handshake / master secret 全部算错, 握手必败
    // (py 的 _hkdf_extract / js 的 hkdfExtract 一直按协商哈希取, 此处对齐)
    private static byte[] quicHkdfExtract(String hash, byte[] salt, byte[] ikm) {
        org.bouncycastle.crypto.Digest digest;
        if (hash.equals("sha384")) digest = new org.bouncycastle.crypto.digests.SHA384Digest();
        else digest = new org.bouncycastle.crypto.digests.SHA256Digest();
        org.bouncycastle.crypto.macs.HMac hmac = new org.bouncycastle.crypto.macs.HMac(digest);
        hmac.init(new org.bouncycastle.crypto.params.KeyParameter(salt));
        byte[] out = new byte[hmac.getMacSize()];
        hmac.update(ikm, 0, ikm.length);
        hmac.doFinal(out, 0);
        return out;
    }

    private static byte[] quicHkdfExpand(String hash, byte[] prk, byte[] info, int length) {
        org.bouncycastle.crypto.Digest digest;
        if (hash.equals("sha384")) digest = new org.bouncycastle.crypto.digests.SHA384Digest();
        else digest = new org.bouncycastle.crypto.digests.SHA256Digest();
        org.bouncycastle.crypto.macs.HMac hmac = new org.bouncycastle.crypto.macs.HMac(digest);
        hmac.init(new org.bouncycastle.crypto.params.KeyParameter(prk));
        byte[] out = new byte[length];
        byte[] block = new byte[hmac.getMacSize()];
        int generated = 0;
        int counter = 1;
        while (generated < length) {
            hmac.reset();
            if (generated > 0) hmac.update(block, 0, block.length);
            hmac.update(info, 0, info.length);
            hmac.update((byte) counter);
            hmac.doFinal(block, 0);
            int take = Math.min(block.length, length - generated);
            System.arraycopy(block, 0, out, generated, take);
            generated += take;
            counter++;
        }
        return out;
    }

    private static byte[] quicHkdfExpandLabel(String hash, byte[] secret, String label, byte[] context, int length) {
        byte[] fullLabel = ("tls13 " + label).getBytes(StandardCharsets.UTF_8);
        byte[] ctx = context == null ? new byte[0] : context;
        byte[] info = new byte[2 + 1 + fullLabel.length + 1 + ctx.length];
        info[0] = (byte) ((length >> 8) & 0xFF);
        info[1] = (byte) (length & 0xFF);
        info[2] = (byte) fullLabel.length;
        System.arraycopy(fullLabel, 0, info, 3, fullLabel.length);
        info[3 + fullLabel.length] = (byte) ctx.length;
        System.arraycopy(ctx, 0, info, 4 + fullLabel.length, ctx.length);
        return quicHkdfExpand(hash, secret, info, length);
    }

    private static final class QuicKeys {
        final String hash;
        final String cipherName;
        final byte[] secret;
        final byte[] key;
        final byte[] iv;
        byte[] hpKey;

        QuicKeys(String hash, String cipherName, byte[] secret) {
            this.hash = hash;
            this.cipherName = cipherName;
            this.secret = secret;
            int keyLength = cipherName.equals("aes-256-gcm") ? 32 : 16;
            this.key = quicHkdfExpandLabel(hash, secret, "quic key", new byte[0], keyLength);
            this.iv = quicHkdfExpandLabel(hash, secret, "quic iv", new byte[0], 12);
            this.hpKey = quicHkdfExpandLabel(hash, secret, "quic hp", new byte[0], keyLength);
        }

        byte[] nonce(long packetNumber) {
            byte[] n = iv.clone();
            long rest = packetNumber;
            for (int i = 0; i < 8; i++) {
                n[11 - i] ^= (byte) (rest & 0xFF);
                rest >>>= 8;
            }
            return n;
        }

        byte[] mask(byte[] sample) {
            org.bouncycastle.crypto.engines.AESEngine engine = new org.bouncycastle.crypto.engines.AESEngine();
            engine.init(true, new org.bouncycastle.crypto.params.KeyParameter(hpKey));
            byte[] block = new byte[16];
            engine.processBlock(sample, 0, block, 0);
            return java.util.Arrays.copyOf(block, 5);
        }

        byte[] seal(long packetNumber, byte[] plainHeader, byte[] payload) throws Exception {
            org.bouncycastle.crypto.modes.GCMBlockCipher cipher = new org.bouncycastle.crypto.modes.GCMBlockCipher(new org.bouncycastle.crypto.engines.AESEngine());
            cipher.init(true, new org.bouncycastle.crypto.params.AEADParameters(
                    new org.bouncycastle.crypto.params.KeyParameter(key), 128, nonce(packetNumber), plainHeader));
            byte[] out = new byte[payload.length + 16];
            int written = cipher.processBytes(payload, 0, payload.length, out, 0);
            written += cipher.doFinal(out, written);
            return java.util.Arrays.copyOf(out, written);
        }

        byte[] open(long packetNumber, byte[] plainHeader, byte[] ciphertext) throws Exception {
            org.bouncycastle.crypto.modes.GCMBlockCipher cipher = new org.bouncycastle.crypto.modes.GCMBlockCipher(new org.bouncycastle.crypto.engines.AESEngine());
            cipher.init(false, new org.bouncycastle.crypto.params.AEADParameters(
                    new org.bouncycastle.crypto.params.KeyParameter(key), 128, nonce(packetNumber), plainHeader));
            byte[] out = new byte[Math.max(0, ciphertext.length - 16)];
            int written = cipher.processBytes(ciphertext, 0, ciphertext.length, out, 0);
            written += cipher.doFinal(out, written);
            return java.util.Arrays.copyOf(out, written);
        }
    }

    private static QuicKeys quicNextKeys(QuicKeys keys, boolean keepHeaderProtection) {
        QuicKeys next = new QuicKeys(keys.hash, keys.cipherName,
                quicHkdfExpandLabel(keys.hash, keys.secret, "quic ku", new byte[0], keys.secret.length));
        if (keepHeaderProtection) {
            // argo 边缘跨 key update 保留原 header protection key
            next.hpKey = keys.hpKey;
        }
        return next;
    }

    private static QuicKeys[] quicInitialKeys(byte[] cid, boolean isClient) {
        byte[] initial = quicHkdfExtract(QUIC_INITIAL_SALT, cid);
        return new QuicKeys[]{
                new QuicKeys("sha256", "aes-128-gcm", quicHkdfExpandLabel("sha256", initial, isClient ? "client in" : "server in", new byte[0], 32)),
                new QuicKeys("sha256", "aes-128-gcm", quicHkdfExpandLabel("sha256", initial, isClient ? "server in" : "client in", new byte[0], 32)),
        };
    }

    private static final class QuicByteSender {
        final QuicConnection connection;
        final java.util.List<QuicRange> pending = new ArrayList<>();
        final java.util.List<QuicRange> unacked = new ArrayList<>();
        byte[] data = new byte[0];
        long frontier = 0;
        boolean fin = false;
        boolean finUnacked = false;

        QuicByteSender(QuicConnection connection) { this.connection = connection; }

        void append(byte[] payload, boolean end) {
            if (payload.length > 0) {
                byte[] old = data;
                data = new byte[old.length + payload.length];
                System.arraycopy(old, 0, data, 0, old.length);
                System.arraycopy(payload, 0, data, old.length, payload.length);
                pending.add(new QuicRange(old.length, payload.length));
            }
            if (end) {
                fin = true;
                finUnacked = true;
            }
        }

        QuicRange take(long budget) {
            if (pending.isEmpty() || budget <= 0) return null;
            QuicRange range = pending.get(0);
            long length = Math.min(range.length, budget);
            QuicRange chunk = new QuicRange(range.start, length);
            range.start += length;
            range.length -= length;
            if (range.length == 0) pending.remove(0);
            chunk.bytes = java.util.Arrays.copyOfRange(data, (int) chunk.start, (int) (chunk.start + length));
            chunk.retransmitted = chunk.start < frontier;
            frontier = Math.max(frontier, chunk.start + length);
            unacked.add(new QuicRange(chunk.start, length));
            return chunk;
        }

        boolean takeFin() {
            if (!fin || !finUnacked || !pending.isEmpty() || !unacked.isEmpty()) return false;
            finUnacked = false;
            return true;
        }

        void ack(long start, long length, boolean includeFin) {
            java.util.List<QuicRange> kept = quicRangesRemove(unacked, start, start + length);
            unacked.clear();
            unacked.addAll(kept);
            if (includeFin && fin && start + length >= data.length) finUnacked = false;
            connection.onSendProgress();
        }

        void lossAll() {
            if (!unacked.isEmpty()) {
                frontier = unacked.get(0).start;
                pending.addAll(unacked);
                pending.sort((x, y) -> Long.compare(x.start, y.start));
                unacked.clear();
            }
            if (fin) finUnacked = true;
        }

        void lossRanges(List<QuicRange> items) {
            for (QuicRange item : items) {
                if (item.length == 0) {
                    if (item.fin && fin) finUnacked = true;
                    continue;
                }
                java.util.List<QuicRange> kept = quicRangesRemove(unacked, item.start, item.start + item.length);
                unacked.clear();
                unacked.addAll(kept);
                pending.add(new QuicRange(item.start, item.length));
                pending.sort((x, y) -> Long.compare(x.start, y.start));
            }
        }

        boolean idle() {
            return pending.isEmpty() && unacked.isEmpty() && !finUnacked;
        }
    }

    private static final class QuicOffsetBuffer {
        long contiguous = 0;
        private final java.util.List<Object[]> pending = new ArrayList<>();

        byte[] accept(long start, byte[] bytes) {
            if (start > contiguous + 1048576) return new byte[0];
            if (start < contiguous) {
                long drop = contiguous - start;
                if (drop >= bytes.length) return new byte[0];
                bytes = java.util.Arrays.copyOfRange(bytes, (int) drop, bytes.length);
                start = contiguous;
            }
            if (bytes.length == 0) return new byte[0];
            if (start != contiguous) {
                pending.add(new Object[]{Long.valueOf(start), bytes.clone()});
                return new byte[0];
            }
            java.util.List<byte[]> out = new ArrayList<>();
            out.add(bytes);
            contiguous += bytes.length;
            boolean progress = true;
            while (progress) {
                progress = false;
                for (int i = 0; i < pending.size(); i++) {
                    if (((Long) pending.get(i)[0]).longValue() == contiguous) {
                        byte[] chunk = (byte[]) pending.get(i)[1];
                        out.add(chunk);
                        contiguous += chunk.length;
                        pending.remove(i);
                        progress = true;
                        break;
                    }
                }
            }
            int total = 0;
            for (byte[] b : out) total += b.length;
            byte[] merged = new byte[total];
            int p = 0;
            for (byte[] b : out) {
                System.arraycopy(b, 0, merged, p, b.length);
                p += b.length;
            }
            return merged;
        }
    }

    private static byte[] quicApplyProtection(QuicKeys keys, byte[] packet, int pnOffset, boolean isLong) {
        if (packet.length < pnOffset + 4 + QUIC_SAMPLE_SIZE) return null;
        byte[] mask = keys.mask(java.util.Arrays.copyOfRange(packet, pnOffset + 4, pnOffset + 4 + QUIC_SAMPLE_SIZE));
        byte[] out = packet.clone();
        out[0] ^= mask[0] & (isLong ? 0x0F : 0x1F);
        for (int i = 0; i < QUIC_PN_LEN; i++) {
            out[pnOffset + i] ^= mask[1 + i];
        }
        return out;
    }

    private static Object[] quicRemoveProtection(QuicKeys keys, byte[] packet, int pnOffset, boolean isLong) {
        if (packet.length < pnOffset + 4 + QUIC_SAMPLE_SIZE) return null;
        byte[] mask = keys.mask(java.util.Arrays.copyOfRange(packet, pnOffset + 4, pnOffset + 4 + QUIC_SAMPLE_SIZE));
        byte[] copy = packet.clone();
        copy[0] ^= mask[0] & (isLong ? 0x0F : 0x1F);
        int pnLength = (copy[0] & 0x03) + 1;
        for (int i = 0; i < pnLength; i++) {
            copy[pnOffset + i] ^= mask[1 + i];
        }
        long packetNumber = 0;
        for (int i = 0; i < pnLength; i++) {
            packetNumber = packetNumber * 256 + (copy[pnOffset + i] & 0xFF);
        }
        return new Object[]{java.util.Arrays.copyOf(copy, pnOffset + pnLength), Long.valueOf(packetNumber)};
    }

    private static long quicDecodePacketNumber(long largest, int bits, long truncated) {
        long expected = largest + 1;
        long mask = (1L << bits) - 1;
        long candidate = (expected & ~mask) | truncated;
        long half = 1L << (bits - 1);
        if (candidate + half <= expected) {
            candidate += 1L << bits;
        } else if (candidate > expected + half && candidate >= (1L << bits)) {
            candidate -= 1L << bits;
        }
        return candidate;
    }

    private static byte[] quicEncodeAck(List<QuicRange> ranges) {
        java.util.List<QuicRange> sorted = new ArrayList<>(ranges);
        sorted.sort((a, b) -> Long.compare(a.start, b.start));
        QuicRange last = sorted.get(sorted.size() - 1);
        long largest = last.start + last.length - 1;
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        out.write(QUIC_FRAME_ACK);
        try {
            out.write(quicWriteVarint(largest));
            out.write(quicWriteVarint(0));
            out.write(quicWriteVarint(sorted.size() - 1));
            out.write(quicWriteVarint(largest - last.start));
            long smallest = last.start;
            for (int i = sorted.size() - 2; i >= 0; i--) {
                QuicRange r = sorted.get(i);
                long end = r.start + r.length - 1;
                out.write(quicWriteVarint(smallest - end - 2));
                out.write(quicWriteVarint(end - r.start));
                smallest = r.start;
            }
        } catch (java.io.IOException ignored) {
        }
        return out.toByteArray();
    }

    private static long[] quicDecodeTransportParametersFull(byte[] buffer) {
        long[] out = new long[64];
        int pos = 0;
        while (pos < buffer.length) {
            long[] idP = quicReadVarint(buffer, pos);
            if (idP == null) break;
            int id = (int) idP[0];
            pos += (int) idP[1];
            long[] lenP = quicReadVarint(buffer, pos);
            if (lenP == null) break;
            int length = (int) lenP[0];
            pos += (int) lenP[1];
            if (buffer.length - pos < length) break;
            if (length == 1 || length == 2 || length == 4 || length == 8) {
                long parsed = 0;
                for (int i = 0; i < length; i++) parsed = parsed * 256 + (buffer[pos + i] & 0xFF);
                if (id < out.length) out[id] = parsed;
            }
            pos += length;
        }
        return out;
    }

    private static byte[] quicEncodeTransportParameters(java.util.List<Object[]> entries) {
        // RFC 9000 §16: 整数传输参数按 varint 变长编码 (边缘 quic-go 校验声明长度与
        // varint 自带长度一致, 实机确认); byte[] 值按字节串原样
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        for (Object[] entry : entries) {
            int id = ((Integer) entry[0]).intValue();
            byte[] body;
            if (entry[1] instanceof byte[]) body = (byte[]) entry[1];
            else body = quicWriteVarint(((Long) entry[1]).longValue());
            byte[] idB = quicWriteVarint(id);
            byte[] lenB = quicWriteVarint(body.length);
            out.write(idB, 0, idB.length);
            out.write(lenB, 0, lenB.length);
            out.write(body, 0, body.length);
        }
        return out.toByteArray();
    }

    private static byte[] concatBytes(byte[] a, byte[] b) {
        byte[] out = new byte[a.length + b.length];
        System.arraycopy(a, 0, out, 0, a.length);
        System.arraycopy(b, 0, out, a.length, b.length);
        return out;
    }

    private static byte[] shortBytes(int v) {
        return new byte[]{(byte) ((v >> 8) & 0xFF), (byte) (v & 0xFF)};
    }

    private static int intFrom3Bytes(byte[] b, int off) {
        return ((b[off] & 0xFF) << 16) | ((b[off + 1] & 0xFF) << 8) | (b[off + 2] & 0xFF);
    }

    private static byte[] quicHmac(String hash, byte[] key, byte[] data) {
        org.bouncycastle.crypto.Digest digest;
        if (hash.equals("sha384")) digest = new org.bouncycastle.crypto.digests.SHA384Digest();
        else digest = new org.bouncycastle.crypto.digests.SHA256Digest();
        org.bouncycastle.crypto.macs.HMac hmac = new org.bouncycastle.crypto.macs.HMac(digest);
        hmac.init(new org.bouncycastle.crypto.params.KeyParameter(key));
        byte[] out = new byte[hmac.getMacSize()];
        hmac.update(data, 0, data.length);
        hmac.doFinal(out, 0);
        return out;
    }

    private static byte[] quicEmptyHash(String hash) {
        org.bouncycastle.crypto.Digest digest;
        if (hash.equals("sha384")) digest = new org.bouncycastle.crypto.digests.SHA384Digest();
        else digest = new org.bouncycastle.crypto.digests.SHA256Digest();
        byte[] out = new byte[digest.getDigestSize()];
        digest.doFinal(out, 0);
        return out;
    }

    private static final class QuicTlsClient {
        final String serverName;
        final String alpn;
        final byte[] parameters;
        final byte[] privateKey = new byte[32];
        final byte[] publicKey = new byte[32];
        // 🚦 P-256 (secp256r1) 第二路密钥交换: 边缘现在按服务端偏好选中 P-256 —— 实机取证 (2026-12-05)
        // ClientHello 只带 x25519 key share 时边缘回 HelloRetryRequest(selectedGroup=0x0017), supported_groups
        // 仅宣告 x25519 时直接 handshake_failure (CRYPTO_ERROR 296)。故 ClientHello 同时携带两路 key share,
        // 服务端在 ServerHello 里选哪一组就用哪一组算 ECDH (同组共享密钥恒为 32 字节)
        final org.bouncycastle.crypto.params.ECDomainParameters p256Domain;
        final org.bouncycastle.crypto.params.ECPrivateKeyParameters p256PrivateKey;
        final byte[] p256PublicKey = new byte[65];
        String hash = "sha256";
        int hashLength = 32;
        String cipher = "aes-128-gcm";
        final java.util.List<byte[]> messages = new ArrayList<>();
        String state = "start";
        long[] remoteParameters = null;
        String negotiatedAlpn = null;
        byte[] leafCert = null;
        byte[] handshakeSecret = null;
        byte[] clientHandshakeSecret = null;
        byte[] serverHandshakeSecret = null;

        QuicTlsClient(String serverName, String alpn, byte[] parameters) {
            this.serverName = serverName;
            this.alpn = alpn;
            this.parameters = parameters;
            java.security.SecureRandom rand = new java.security.SecureRandom();
            org.bouncycastle.math.ec.rfc7748.X25519.generatePrivateKey(rand, privateKey);
            org.bouncycastle.math.ec.rfc7748.X25519.generatePublicKey(privateKey, 0, publicKey, 0);
            org.bouncycastle.asn1.x9.X9ECParameters p256Curve =
                    org.bouncycastle.crypto.ec.CustomNamedCurves.getByName("secp256r1");
            this.p256Domain = new org.bouncycastle.crypto.params.ECDomainParameters(
                    p256Curve.getCurve(), p256Curve.getG(), p256Curve.getN(), p256Curve.getH());
            org.bouncycastle.crypto.generators.ECKeyPairGenerator p256Generator = new org.bouncycastle.crypto.generators.ECKeyPairGenerator();
            p256Generator.init(new org.bouncycastle.crypto.params.ECKeyGenerationParameters(p256Domain, rand));
            org.bouncycastle.crypto.AsymmetricCipherKeyPair p256Pair = p256Generator.generateKeyPair();
            this.p256PrivateKey = (org.bouncycastle.crypto.params.ECPrivateKeyParameters) p256Pair.getPrivate();
            // 非压缩点 04||X||Y (65 字节), 即 TLS key_share 的 secp256r1 线上编码
            byte[] p256Point = ((org.bouncycastle.crypto.params.ECPublicKeyParameters) p256Pair.getPublic()).getQ().getEncoded(false);
            System.arraycopy(p256Point, 0, p256PublicKey, 0, p256PublicKey.length);
        }

        /**
         * 按服务端在 ServerHello 选中的 key share 组计算 ECDH 共享密钥: 0x001D = x25519 (32 字节),
         * 0x0017 = secp256r1 (65 字节非压缩点 04||X||Y); 其余组或长度不符一律拒绝 (decodePoint 同时校验点在曲线上),
         * x25519 全零结果 (低阶点) 同样拒绝。两组都输出 32 字节 (P-256 的 x 坐标按域长左补齐)
         */
        byte[] computeSharedSecret(int group, byte[] serverKey) {
            if (group == 0x001D && serverKey.length == 32) {
                byte[] shared = new byte[32];
                org.bouncycastle.math.ec.rfc7748.X25519.scalarMult(privateKey, 0, serverKey, 0, shared, 0);
                // RFC 7748 §6.1: 对端给低阶点时结果恒为全零, 必须中止 —— py/js 由各自库拒绝,
                // BC scalarMult 不查, 此处显式拒绝以对齐
                boolean allZero = true;
                for (byte b : shared) if (b != 0) { allZero = false; break; }
                if (allZero) throw new IllegalStateException("edge sent a low-order x25519 key share");
                return shared;
            }
            if (group == 0x0017 && serverKey.length == 65 && (serverKey[0] & 0xFF) == 0x04) {
                org.bouncycastle.crypto.agreement.ECDHBasicAgreement agreement = new org.bouncycastle.crypto.agreement.ECDHBasicAgreement();
                agreement.init(p256PrivateKey);
                java.math.BigInteger x = agreement.calculateAgreement(new org.bouncycastle.crypto.params.ECPublicKeyParameters(
                        p256Domain.getCurve().decodePoint(serverKey), p256Domain));
                return org.bouncycastle.util.BigIntegers.asUnsignedByteArray(32, x);
            }
            throw new IllegalStateException("edge selected unsupported key share group " + group + " (" + serverKey.length + " bytes)");
        }

        byte[] transcript(int limit) {
            org.bouncycastle.crypto.Digest digest;
            if (hash.equals("sha384")) digest = new org.bouncycastle.crypto.digests.SHA384Digest();
            else digest = new org.bouncycastle.crypto.digests.SHA256Digest();
            int count = limit >= 0 ? limit : messages.size();
            for (int i = 0; i < count; i++) {
                byte[] m = messages.get(i);
                digest.update(m, 0, m.length);
            }
            byte[] out = new byte[digest.getDigestSize()];
            digest.doFinal(out, 0);
            return out;
        }

        byte[] buildClientHello() {
            byte[] name = serverName.getBytes(StandardCharsets.UTF_8);
            byte[] sniBody = concatBytes(shortBytes(name.length + 3), concatBytes(new byte[]{0}, concatBytes(shortBytes(name.length), name)));
            byte[] sni = concatBytes(shortBytes(0x0000), concatBytes(shortBytes(sniBody.length), sniBody));
            byte[] groups = {(byte) 0x00, 0x0A, 0x00, 0x06, 0x00, 0x04, 0x00, 0x1D, 0x00, 0x17};
            // signature_algorithms: 0403 ecdsa_secp256r1+sha256, 0804 rsa_pss_rsae+sha256,
            // 0401 rsa_pkcs1+sha256, 0807 ecdsa_secp384r1+sha384 — 与 js/py 逐字对齐;
            // 曾误写 0x80 0x04 / 0x80 0x07 (非法保留值), 边缘 Go TLS 解析到即 internal_error
            // (CONNECTION_CLOSE code=0x132=alert 50), QUIC 握手必败
            byte[] sigs = {0x00, 0x0D, 0x00, 0x0A, 0x00, 0x08, 0x04, 0x03, 0x08, 0x04, 0x04, 0x01, 0x08, 0x07};
            byte[] versions = {0x00, 0x2B, 0x00, 0x03, 0x02, 0x03, 0x04};
            byte[] ksBody = concatBytes(shortBytes((4 + publicKey.length) + (4 + p256PublicKey.length)),
                    concatBytes(shortBytes(0x001D), concatBytes(shortBytes(publicKey.length),
                            concatBytes(publicKey, concatBytes(shortBytes(0x0017),
                                    concatBytes(shortBytes(p256PublicKey.length), p256PublicKey))))));
            byte[] keyShare = concatBytes(shortBytes(0x0033), concatBytes(shortBytes(ksBody.length), ksBody));
            byte[] alpnList = concatBytes(new byte[]{(byte) alpn.length()}, alpn.getBytes(StandardCharsets.UTF_8));
            // ALPN (RFC 7301): extension_data = u16 列表长度 + [u8 名字长度 + 名字] — 列表长度 2 字节、
            // 名字长度 1 字节, 与 js/py 逐字对齐; 曾漏掉 u16 列表长度前缀, Go TLS 把名字首两字节当
            // 列表长度读越界 → decode_error (TLS alert 50 = CONNECTION_CLOSE 0x132 = code=306), 握手必败
            byte[] alpn = concatBytes(shortBytes(0x0010), concatBytes(shortBytes(alpnList.length + 2),
                    concatBytes(shortBytes(alpnList.length), alpnList)));
            byte[] pskModes = {0x00, 0x2D, 0x00, 0x02, 0x01, 0x01};
            byte[] emptyExtensions = {(byte) 0xFF, 0x01, 0x00, 0x01, 0x00};
            byte[] tp = concatBytes(shortBytes(0x0039), concatBytes(shortBytes(parameters.length), parameters));
            byte[] extensions = concatBytes(sni, concatBytes(groups, concatBytes(sigs, concatBytes(versions,
                    concatBytes(keyShare, concatBytes(alpn, concatBytes(pskModes, concatBytes(emptyExtensions, tp))))))));
            byte[] suites = {0x00, 0x04, 0x13, 0x01, 0x13, 0x02};
            byte[] random32 = new byte[32];
            new java.security.SecureRandom().nextBytes(random32);
            byte[] body = concatBytes(new byte[]{0x03, 0x03}, concatBytes(random32, concatBytes(new byte[]{0},
                    concatBytes(suites, concatBytes(new byte[]{0x01, 0x00}, concatBytes(shortBytes(extensions.length), extensions))))));
            byte[] message = concatBytes(new byte[]{1, (byte) ((body.length >> 16) & 0xFF), (byte) ((body.length >> 8) & 0xFF), (byte) (body.length & 0xFF)}, body);
            messages.add(message);
            state = "awaiting-server-hello";
            return message;
        }

        byte[] serverHelloComplete(byte[] buffer) {
            if (buffer.length < 4) return null;
            if ((buffer[0] & 0xFF) != 2) throw new IllegalStateException("expected TLS ServerHello");
            int length = intFrom3Bytes(buffer, 1);
            if (buffer.length < 4 + length) return null;
            return java.util.Arrays.copyOfRange(buffer, 0, 4 + length);
        }

        Object[] handleServerHello(byte[] message) throws Exception {
            byte[] body = java.util.Arrays.copyOfRange(message, 4, message.length);
            int pos = 2;
            byte[] random = java.util.Arrays.copyOfRange(body, pos, pos + 32);
            pos += 32;
            int sessionLen = body[pos] & 0xFF;
            pos += 1 + sessionLen;
            int cipherSuite = ((body[pos] & 0xFF) << 8) | (body[pos + 1] & 0xFF);
            pos += 2;
            pos += 1;
            int extCount = ((body[pos] & 0xFF) << 8) | (body[pos + 1] & 0xFF);
            pos += 2;
            byte[] serverKey = null;
            int serverGroup = 0;
            int seen = 0;
            while (seen < extCount && body.length - pos >= 4) {
                int type = ((body[pos] & 0xFF) << 8) | (body[pos + 1] & 0xFF);
                int len = ((body[pos + 2] & 0xFF) << 8) | (body[pos + 3] & 0xFF);
                byte[] value = java.util.Arrays.copyOfRange(body, pos + 4, pos + 4 + len);
                pos += 4 + len;
                seen++;
                if (type == 0x0033 && value.length >= 2) {
                    serverGroup = ((value[0] & 0xFF) << 8) | (value[1] & 0xFF);
                    // 完整 ServerHello: 组 + 长度 + 密钥; HelloRetryRequest 的 key_share 只有选中的组 (2 字节, 无密钥)
                    int keyLen = value.length >= 4 ? (((value[2] & 0xFF) << 8) | (value[3] & 0xFF)) : 0;
                    serverKey = keyLen > 0
                            ? java.util.Arrays.copyOfRange(value, 4, Math.min(value.length, 4 + keyLen))
                            : new byte[0];
                } else if (type == 0x002B && value.length >= 2) {
                    if (((value[0] & 0xFF) << 8 | (value[1] & 0xFF)) != 0x0304) {
                        throw new IllegalStateException("edge selected an unsupported TLS version");
                    }
                }
            }
            if (java.util.Arrays.equals(random, QUIC_HRR_RANDOM)) {
                // HRR 不做二次握手; 报错带上边缘选中的组, 便于定位服务端偏好变化 (两路 key share 已覆盖时不应再触发)
                String selected = serverKey == null ? "unknown" : "0x" + Integer.toHexString(serverGroup);
                throw new IllegalStateException("edge requested a HelloRetryRequest (selected group " + selected + "), which is not supported");
            }
            if (serverKey == null) throw new IllegalStateException("ServerHello has no key_share");
            if (cipherSuite == 0x1301) {
                hash = "sha256"; hashLength = 32; cipher = "aes-128-gcm";
            } else if (cipherSuite == 0x1302) {
                hash = "sha384"; hashLength = 48; cipher = "aes-256-gcm";
            } else {
                throw new IllegalStateException("edge selected unsupported cipher suite " + Integer.toHexString(cipherSuite));
            }
            messages.add(message);
            byte[] shared = computeSharedSecret(serverGroup, serverKey);
            byte[] zeros = new byte[hashLength];
            byte[] early = quicHkdfExtract(hash, zeros, zeros);
            byte[] derived = quicHkdfExpandLabel(hash, early, "derived", quicEmptyHash(hash), hashLength);
            handshakeSecret = quicHkdfExtract(hash, derived, shared);
            byte[] shHash = transcript(-1);
            clientHandshakeSecret = quicHkdfExpandLabel(hash, handshakeSecret, "c hs traffic", shHash, hashLength);
            serverHandshakeSecret = quicHkdfExpandLabel(hash, handshakeSecret, "s hs traffic", shHash, hashLength);
            state = "awaiting-handshake";
            return new Object[]{new QuicKeys(hash, cipher, clientHandshakeSecret), new QuicKeys(hash, cipher, serverHandshakeSecret)};
        }

        Object[] handleHandshakeMessage(byte[] message) throws Exception {
            messages.add(message);
            int type = message[0] & 0xFF;
            if (type == 8) {
                byte[] body = java.util.Arrays.copyOfRange(message, 4, message.length);
                int pos = 2;
                int count = ((body[pos] & 0xFF) << 8) | (body[pos + 1] & 0xFF);
                pos += 2;
                int seen = 0;
                while (seen < count && body.length - pos >= 4) {
                    int ext = ((body[pos] & 0xFF) << 8) | (body[pos + 1] & 0xFF);
                    int len = ((body[pos + 2] & 0xFF) << 8) | (body[pos + 3] & 0xFF);
                    byte[] value = java.util.Arrays.copyOfRange(body, pos + 4, pos + 4 + len);
                    pos += 4 + len;
                    seen++;
                    if (ext == 0x0039) {
                        remoteParameters = quicDecodeTransportParametersFull(value);
                    } else if (ext == 0x0010 && value.length >= 3) {
                        negotiatedAlpn = new String(value, 3, value.length - 3, StandardCharsets.UTF_8);
                    }
                }
                return null;
            }
            if (type == 11) {
                byte[] body = java.util.Arrays.copyOfRange(message, 4, message.length);
                if (body.length >= 4) {
                    int pos = 1 + (body[0] & 0xFF);
                    if (pos + 3 <= body.length) {
                        int listLen = intFrom3Bytes(body, pos);
                        if (pos + 3 + listLen <= body.length && listLen >= 3) {
                            int certLen = intFrom3Bytes(body, pos + 3);
                            if (certLen > 0 && pos + 6 + certLen <= body.length) {
                                leafCert = java.util.Arrays.copyOfRange(body, pos + 6, pos + 6 + certLen);
                            }
                        }
                    }
                }
                return null;
            }
            if (type == 15 || type == 4) return null;
            if (type != 20) return null;
            byte[] serverFinished = messages.get(messages.size() - 1);
            byte[] verifyData = java.util.Arrays.copyOfRange(serverFinished, 4, serverFinished.length);
            byte[] hashBefore = transcript(messages.size() - 1);
            byte[] serverFinishedKey = quicHkdfExpandLabel(hash, serverHandshakeSecret, "finished", new byte[0], hashLength);
            byte[] expected = quicHmac(hash, serverFinishedKey, hashBefore);
            boolean verified = expected.length == verifyData.length && java.security.MessageDigest.isEqual(expected, verifyData);
            byte[] clientFinishedKey = quicHkdfExpandLabel(hash, clientHandshakeSecret, "finished", new byte[0], hashLength);
            byte[] clientVerify = quicHmac(hash, clientFinishedKey, transcript(-1));
            byte[] finished = concatBytes(new byte[]{20, (byte) ((clientVerify.length >> 16) & 0xFF), (byte) ((clientVerify.length >> 8) & 0xFF), (byte) (clientVerify.length & 0xFF)}, clientVerify);
            byte[] zeros = new byte[hashLength];
            byte[] derived = quicHkdfExpandLabel(hash, handshakeSecret, "derived", quicEmptyHash(hash), hashLength);
            byte[] master = quicHkdfExtract(hash, derived, zeros);
            byte[] appHash = transcript(-1);
            messages.add(finished);
            byte[] clientApp = quicHkdfExpandLabel(hash, master, "c ap traffic", appHash, hashLength);
            byte[] serverApp = quicHkdfExpandLabel(hash, master, "s ap traffic", appHash, hashLength);
            state = "complete";
            return new Object[]{Boolean.valueOf(verified), finished,
                    new QuicKeys(hash, cipher, clientApp), new QuicKeys(hash, cipher, serverApp)};
        }
    }

    private static String verifyEdgeQuicCertificate(byte[] der) {
        if (der == null || der.length == 0) return "no edge certificate in TLS handshake";
        try {
            java.security.cert.CertificateFactory cf = java.security.cert.CertificateFactory.getInstance("X.509");
            java.security.cert.X509Certificate cert = (java.security.cert.X509Certificate) cf.generateCertificate(new java.io.ByteArrayInputStream(der));
            String issuerRfc = cert.getIssuerX500Principal().getName(javax.security.auth.x500.X500Principal.RFC2253);
            String issuerLegacy = cert.getIssuerX500Principal().getName();
            if (!issuerRfc.contains("CloudFlare") && !issuerLegacy.contains("CloudFlare")) {
                return "issuer mismatch: " + issuerRfc;
            }
            if (!issuerRfc.contains("CloudFlare Origin SSL") && !issuerLegacy.contains("CloudFlare Origin SSL")) {
                return "issuer OU mismatch: " + issuerRfc;
            }
            String subject = cert.getSubjectX500Principal().getName();
            if (!subject.contains("CloudFlare Origin Certificate")) return "subject CN mismatch: " + subject;
            boolean covered = false;
            java.util.Collection<java.util.List<?>> sans = cert.getSubjectAlternativeNames();
            if (sans != null) {
                for (java.util.List<?> san : sans) {
                    if (san.size() >= 2 && Integer.valueOf(2).equals(san.get(0))) {
                        String dns = String.valueOf(san.get(1)).toLowerCase();
                        if (dns.equals("quic.cftunnel.com") || dns.equals("cftunnel.com")
                                || (dns.startsWith("*.") && "quic.cftunnel.com".endsWith(dns.substring(1)))) {
                            covered = true;
                            break;
                        }
                    }
                }
            }
            if (!covered) return "SAN does not cover quic.cftunnel.com";
            return null;
        } catch (Exception e) {
            return "unreadable edge certificate: " + e.getMessage();
        }
    }

    private static final class QuicStream {
        final long id;
        final String initiator;
        final QuicConnection connection;
        final QuicByteSender send;
        long sentEnd = 0;
        byte[] recv = new byte[0];
        final QuicOffsetBuffer receiver = new QuicOffsetBuffer();
        boolean ended = false;
        boolean reset = false;
        long peerLimit = 0;
        long localLimit;
        Object userData = null;

        QuicStream(QuicConnection connection, long id, String initiator) {
            this.id = id;
            this.initiator = initiator;
            this.connection = connection;
            this.send = new QuicByteSender(connection);
            this.localLimit = connection.localStreamData;
        }

        void write(byte[] payload, boolean end) {
            send.append(payload, end);
            connection.markSendReady(this);
        }
    }

    private static final class QuicConnection {
        final String host;
        final int port;
        final Object log;
        final String serverName;
        final String alpn;
        java.util.function.Consumer<QuicStream> onStream = c -> {};
        java.util.function.BiConsumer<QuicStream, byte[]> onStreamData = (c, d) -> {};
        java.util.function.Consumer<QuicStream> onStreamEnd = c -> {};
        java.util.function.Consumer<String> onClose = c -> {};
        final int maxPacket = QUIC_MAX_PACKET;
        final long idleTimeout;
        final long keepAlive = 1000;
        final int maxInflight = 256;
        long localMaxData = 1L << 22;
        final long localStreamData = 1L << 20;
        final boolean verifyCertificate;
        final byte[] ourCid;
        byte[] peerCid;
        final int receiveWindow = 1 << 20;
        volatile boolean stoppedFlag = false;
        final byte[] localParameters;
        final QuicTlsClient tls;
        java.net.DatagramSocket sock = null;
        volatile String closed = null;
        volatile boolean closing = false;
        String closeReason = null;
        final java.util.concurrent.CountDownLatch handshakeEvent = new java.util.concurrent.CountDownLatch(1);
        final QuicKeys[][] keys = new QuicKeys[3][];
        final java.util.List<Object[]> appRecvGens = new ArrayList<>();
        final QuicKeys[] appSendKeys = new QuicKeys[2];
        volatile int appKeyPhase = 0;
        final long[] pnSend = new long[3];
        final long[] largestRecv = {-1, -1, -1};
        final java.util.List<QuicRange>[] recvRanges = new java.util.List[3];
        final boolean[] ackPending = new boolean[3];
        final java.util.List<Object[]>[] inFlight = new java.util.List[3];
        final QuicByteSender[] cryptoSend = new QuicByteSender[3];
        final QuicOffsetBuffer[] tlsOffsets = new QuicOffsetBuffer[3];
        byte[] serverHello = new byte[0];
        byte[] handshakeBytes = new byte[0];
        final java.util.Map<Long, QuicStream> streams = new java.util.concurrent.ConcurrentHashMap<>();
        // 会话回调从代理线程触发 markSendReady/creditReady, 读循环线程并发迭代 → 写时复制保证安全
        final java.util.List<QuicStream> sendReady = new java.util.concurrent.CopyOnWriteArrayList<>();
        long nextLocalStream = 0;
        long peerMaxData = 0;
        long peerStreamRemote = 0;
        long peerStreamLocal = 0;
        long connectionSent = 0;
        long consumedTotal = 0;
        boolean creditMaxData = false;
        final java.util.List<QuicStream> creditReady = new java.util.concurrent.CopyOnWriteArrayList<>();
        final java.util.List<Object[]> pendingOneOff = new java.util.concurrent.CopyOnWriteArrayList<>();
        volatile boolean handshakeComplete = false;
        volatile boolean finishedSent = false;
        volatile boolean confirmed = false;
        volatile boolean registered = false;
        volatile boolean registrationFailed = false;
        int txDebugCount = 0;
        int rxDebugCount = 0;
        int pto = 250;
        int retransmits = 0;
        final long initialWindow;
        final long minWindow;
        long congestionWindow;
        long slowStartThreshold = Long.MAX_VALUE;
        final long maxWindow;
        Long srtt = null;
        Long rttvar = null;
        long peerMaxAckDelay = 25;
        int ptoCount = 0;
        final int kPacketThreshold = 3;
        volatile long lastReceived = 0;
        volatile long lastEliciting = 0;
        volatile boolean pingPending = false;
        int initialSent = 0;
        byte[] peerToken = new byte[0];
        long[] remoteParameters = null;
        final java.util.Map<String, Long> stats = new java.util.concurrent.ConcurrentHashMap<>();
        java.net.InetSocketAddress sendAddr = null;
        Thread loopThread = null;

        QuicConnection(String host, int port, Object log, String serverName, String alpn, long idleTimeout, boolean verifyCertificate) {
            this.host = host;
            this.port = port;
            this.log = log;
            this.serverName = serverName;
            this.alpn = alpn;
            this.idleTimeout = idleTimeout;
            this.verifyCertificate = verifyCertificate;
            this.ourCid = new byte[8];
            new java.security.SecureRandom().nextBytes(ourCid);
            this.peerCid = new byte[8];
            new java.security.SecureRandom().nextBytes(peerCid);
            java.util.List<Object[]> params = new ArrayList<>();
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_MAX_IDLE_TIMEOUT), Long.valueOf(idleTimeout)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_DATA), Long.valueOf(localMaxData)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_LOCAL), Long.valueOf(localStreamData)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_REMOTE), Long.valueOf(localStreamData)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_STREAM_DATA_UNI), Long.valueOf(localStreamData)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_STREAMS_BIDI), Long.valueOf(1 << 24)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_MAX_STREAMS_UNI), Long.valueOf(1 << 24)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_MAX_UDP_PAYLOAD_SIZE), Long.valueOf(maxPacket)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_ACTIVE_CONNECTION_ID_LIMIT), Long.valueOf(8)});
            params.add(new Object[]{Integer.valueOf(QUIC_PARAM_INITIAL_SOURCE_CONNECTION_ID), ourCid});
            this.localParameters = quicEncodeTransportParameters(params);
            this.tls = new QuicTlsClient(serverName, alpn, localParameters);
            this.initialWindow = 10L * maxPacket;
            this.minWindow = 2L * maxPacket;
            this.congestionWindow = initialWindow;
            this.maxWindow = (long) maxInflight * maxPacket;
            for (int i = 0; i < 3; i++) {
                recvRanges[i] = new ArrayList<>();
                inFlight[i] = new ArrayList<>();
                cryptoSend[i] = new QuicByteSender(this);
                tlsOffsets[i] = new QuicOffsetBuffer();
            }
        }

        // 日志适配: logger 恒为 kisama 实例 (connectEdgeQuic 传入), 直调外层 logAt 系列;
        // 曾按反射找 debug/info/warning 方法 — kisama 上不存在这些名字, 全部静默 no-op
        // (QUICDBG 调试钩子因此从未输出过)
        void logDebug(String msg) {
            if (log instanceof kisama) ((kisama) log).logDebug(msg);
        }

        void logInfo(String msg) {
            if (log instanceof kisama) ((kisama) log).log(msg);
        }

        void logWarning(String msg) {
            if (log instanceof kisama) ((kisama) log).logWarn(msg);
        }

        synchronized void setStopped(boolean value) {
            stoppedFlag = value;
            if (value && closed == null && !closing) close("registration failed");
        }

        java.net.DatagramSocket connect(long timeoutMs) throws Exception {
            sock = new java.net.DatagramSocket();
            sock.setSoTimeout(20);
            java.net.InetAddress addr = java.net.InetAddress.getByName(host);
            sendAddr = new java.net.InetSocketAddress(addr, port);
            keys[QUIC_EPOCH_INITIAL] = quicInitialKeys(peerCid, true);
            cryptoSend[QUIC_EPOCH_INITIAL].append(tls.buildClientHello(), false);
            long now = System.currentTimeMillis();
            lastReceived = now;
            lastEliciting = now;
            loopThread = new Thread(this::runLoop, "quic-conn");
            loopThread.setDaemon(true);
            loopThread.start();
            if (!handshakeEvent.await(timeoutMs, java.util.concurrent.TimeUnit.MILLISECONDS)) {
                if (closed == null) _fail("handshake timeout");
                throw new java.io.IOException("quic handshake failed: " + closed);
            }
            if (closed != null) throw new java.io.IOException("quic handshake failed: " + closed);
            return sock;
        }

        private void runLoop() {
            try {
                byte[] buf = new byte[65536];
                java.net.DatagramPacket dp = new java.net.DatagramPacket(buf, buf.length);
                while (closed == null) {
                    try {
                        sock.receive(dp);
                        byte[] data = java.util.Arrays.copyOfRange(dp.getData(), 0, dp.getLength());
                        _onDatagram(data);
                    } catch (java.net.SocketTimeoutException ignored) {
                    } catch (java.io.IOException e) {
                        break;
                    }
                    if (closed == null) _tick();
                }
            } catch (Exception e) {
                _fail("receive failed: " + e.getMessage());
            } finally {
                if (sock != null) sock.close();
            }
        }

        void onSendProgress() {
            retransmits = 0;
            ptoCount = 0;
        }

        QuicStream openStream() {
            QuicStream stream = new QuicStream(this, nextLocalStream, "local");
            nextLocalStream += 4;
            streams.put(Long.valueOf(stream.id), stream);
            return stream;
        }

        void sendData(long streamId, byte[] payload, boolean endStream) {
            QuicStream stream = streams.get(Long.valueOf(streamId));
            if (stream == null) throw new IllegalStateException("unknown stream " + streamId);
            stream.write(payload, endStream);
        }

        void markSendReady(QuicStream stream) {
            if (!sendReady.contains(stream)) sendReady.add(stream);
        }

        void close(String reason) {
            if (closed != null) return;
            closing = true;
            closeReason = reason == null ? "close" : reason;
            _tick();
            Thread t = new Thread(() -> {
                try { Thread.sleep(200); } catch (InterruptedException ignored) {}
                _finish(null);
            });
            t.setDaemon(true);
            t.start();
        }

        private void _tick() {
            if (closed != null) return;
            long now = System.currentTimeMillis();
            _checkLoss(now);
            if (keepAlive > 0 && handshakeComplete && now - lastEliciting >= keepAlive) {
                pingPending = true;
            }
            int sent = 0;
            while (sent < 16 && totalInFlight() < maxInflight
                    && (inFlightBytes() < sendWindow() || ackDue() || closing)) {
                Object[] built = _buildPacket();
                if (built == null) break;
                _transmit(built);
                sent++;
            }
            if (now - lastReceived > Math.max(idleTimeout, 15000)) {
                _fail("peer idle for " + (now - lastReceived) + "ms");
            }
        }

        private int totalInFlight() {
            int n = 0;
            for (int e = 0; e < 3; e++) n += inFlight[e].size();
            return n;
        }

        private long inFlightBytes() {
            long n = 0;
            for (int e = 0; e < 3; e++) {
                for (Object[] entry : inFlight[e]) n += ((Long) entry[2]).longValue();
            }
            return n;
        }

        private boolean ackDue() {
            for (int e = 0; e < 3; e++) {
                if (keys[e] != null && ackPending[e] && !recvRanges[e].isEmpty()) return true;
            }
            return false;
        }

        private long sendWindow() {
            return handshakeComplete ? congestionWindow : Long.MAX_VALUE;
        }

        private long ptoDuration() {
            return Math.max(pto * (1L << Math.min(ptoCount, 20)), 20);
        }

        private void _checkLoss(long now) {
            for (int epoch = 0; epoch < 3; epoch++) {
                java.util.List<Object[]> list = inFlight[epoch];
                if (list.isEmpty()) continue;
                if (now - ((Long) list.get(0)[1]).longValue() < ptoDuration()) continue;
                Object[] entry = list.remove(0);
                returnLost(epoch, entry);
                retransmits++;
                ptoCount++;
                if (retransmits > 24) {
                    _fail("no response after " + retransmits + " retransmits");
                    return;
                }
            }
        }

        private void returnLost(int epoch, Object[] entry) {
            Object[] crypto = (Object[]) entry[3];
            if (crypto != null) {
                cryptoSend[epoch].lossRanges(java.util.Collections.singletonList(
                        new QuicRange(((Long) crypto[0]).longValue(), ((Long) crypto[1]).longValue())));
            }
            @SuppressWarnings("unchecked")
            java.util.List<Object[]> streams = (java.util.List<Object[]>) entry[4];
            for (Object[] item : streams) {
                QuicStream stream = (QuicStream) item[0];
                long start = ((Long) item[1]).longValue();
                long length = ((Long) item[2]).longValue();
                boolean fin = ((Boolean) item[3]).booleanValue();
                stream.send.lossRanges(java.util.Collections.singletonList(new QuicRange(start, length)));
                if (fin) stream.send.lossRanges(java.util.Collections.singletonList(new QuicRange(start + length, 0)));
                markSendReady(stream);
            }
        }

        private void _discardEpoch(int epoch, String reason) {
            if (keys[epoch] == null) return;
            keys[epoch] = null;
            inFlight[epoch].clear();
        }

        private void _flushHandshakeAck() {
            // 丢弃握手密钥前冲刷未确认的 handshake-epoch ACK: 边缘的 ack-eliciting 握手包
            // (如 Finished 的 CRYPTO 包) 若不获 ACK 会按 RFC 9002 无限重传, 而密钥丢弃后
            // pickEpoch 因 keys=null 永远跳过 HANDSHAKE, ACK 再也发不出去
            int epoch = QUIC_EPOCH_HANDSHAKE;
            QuicKeys[] ks = keys[epoch];
            if (ks == null || !ackPending[epoch] || recvRanges[epoch].isEmpty()) return;
            int from = Math.max(0, recvRanges[epoch].size() - 16);
            byte[] frame = quicEncodeAck(recvRanges[epoch].subList(from, recvRanges[epoch].size()));
            ackPending[epoch] = false;
            long packetNumber = pnSend[epoch];
            pnSend[epoch]++;
            Object[] h = header(epoch, QUIC_PN_LEN + frame.length + 16, packetNumber);
            byte[] aad = concatBytes((byte[]) h[0], (byte[]) h[1]);
            int pnOffset = ((Integer) h[2]).intValue();
            boolean isLong = ((Boolean) h[3]).booleanValue();
            try {
                byte[] sealed = concatBytes(aad, ks[0].seal(packetNumber, aad, frame));
                byte[] protectedPacket = quicApplyProtection(ks[0], sealed, pnOffset, isLong);
                if (protectedPacket == null) {
                    ackPending[epoch] = true;
                    return;
                }
                _transmit(new Object[]{Integer.valueOf(epoch), protectedPacket, Long.valueOf(packetNumber),
                        null, new ArrayList<Object[]>(), Boolean.valueOf(false)});
            } catch (Exception e) {
                ackPending[epoch] = true;
            }
        }

        private void _confirmHandshake() {
            if (confirmed || !handshakeComplete || !finishedSent) return;
            _flushHandshakeAck();
            confirmed = true;
            _discardEpoch(QUIC_EPOCH_HANDSHAKE, "handshake confirmed");
            _discardEpoch(QUIC_EPOCH_INITIAL, "handshake confirmed");
        }

        private int headerOverhead(int epoch) {
            int tag = 16;
            if (epoch == QUIC_EPOCH_APPLICATION) {
                return 1 + peerCid.length + QUIC_PN_LEN + tag;
            }
            if (epoch == QUIC_EPOCH_HANDSHAKE) {
                return 1 + 4 + 1 + peerCid.length + 1 + ourCid.length + 2 + QUIC_PN_LEN + tag;
            }
            return 1 + 4 + 1 + peerCid.length + 1 + ourCid.length
                    + quicVarintSize(peerToken.length) + peerToken.length
                    + 2 + QUIC_PN_LEN + tag;
        }

        private Object[] header(int epoch, int protectedLength, long packetNumber) {
            byte[] pnBytes = new byte[QUIC_PN_LEN];
            for (int i = 0; i < QUIC_PN_LEN; i++) {
                pnBytes[i] = (byte) ((packetNumber >>> ((QUIC_PN_LEN - 1 - i) * 8)) & 0xFF);
            }
            if (epoch == QUIC_EPOCH_APPLICATION) {
                byte firstByte = (byte) (0x40 | (appKeyPhase << 2) | (QUIC_PN_LEN - 1));
                byte[] hdr = concatBytes(new byte[]{firstByte}, peerCid);
                return new Object[]{hdr, pnBytes, Integer.valueOf(1 + peerCid.length), Boolean.FALSE};
            }
            int extType = epoch == QUIC_EPOCH_INITIAL ? 0 : 2;
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            out.write(0xC0 | (extType << 4) | (QUIC_PN_LEN - 1));
            out.write((QUIC_VERSION >>> 24) & 0xFF);
            out.write((QUIC_VERSION >>> 16) & 0xFF);
            out.write((QUIC_VERSION >>> 8) & 0xFF);
            out.write(QUIC_VERSION & 0xFF);
            out.write(peerCid.length);
            out.write(peerCid, 0, peerCid.length);
            if (epoch == QUIC_EPOCH_INITIAL) {
                out.write(ourCid.length);
                out.write(ourCid, 0, ourCid.length);
                byte[] tv = quicWriteVarint(peerToken.length);
                out.write(tv, 0, tv.length);
                if (peerToken.length > 0) out.write(peerToken, 0, peerToken.length);
            } else {
                out.write(0);
            }
            int pl = 0x4000 | protectedLength;
            out.write((pl >> 8) & 0xFF);
            out.write(pl & 0xFF);
            byte[] hdr = out.toByteArray();
            return new Object[]{hdr, pnBytes, Integer.valueOf(hdr.length), Boolean.TRUE};
        }

        private int pickEpoch() {
            int[] order = {QUIC_EPOCH_INITIAL, QUIC_EPOCH_HANDSHAKE, QUIC_EPOCH_APPLICATION};
            for (int epoch : order) {
                if (keys[epoch] == null) continue;
                if (ackPending[epoch] && !recvRanges[epoch].isEmpty()) return epoch;
                for (Object[] item : pendingOneOff) {
                    if (((Integer) item[0]).intValue() == epoch) return epoch;
                }
                if (!cryptoSend[epoch].pending.isEmpty()) return epoch;
                if (epoch == QUIC_EPOCH_APPLICATION && (!sendReady.isEmpty() || !creditReady.isEmpty() || pingPending || closing)) return epoch;
            }
            return -1;
        }

        private Object[] _buildPacket() {
            int epoch = pickEpoch();
            if (epoch < 0) return null;
            int budget = maxPacket - headerOverhead(epoch);
            if (budget < 16) return null;
            java.util.List<byte[]> frames = new ArrayList<>();
            Object[] metaCrypto = null;
            java.util.List<Object[]> metaStreams = new ArrayList<>();
            boolean metaPing = false;
            boolean metaClosing = false;
            boolean metaOneOff = false;
            if (ackPending[epoch] && !recvRanges[epoch].isEmpty()) {
                int from = Math.max(0, recvRanges[epoch].size() - 16);
                byte[] frame = quicEncodeAck(recvRanges[epoch].subList(from, recvRanges[epoch].size()));
                frames.add(frame);
                budget -= frame.length;
                ackPending[epoch] = false;
            }
            for (Object[] item : new ArrayList<>(pendingOneOff)) {
                if (((Integer) item[0]).intValue() != epoch) continue;
                byte[] f = (byte[]) item[1];
                if (f.length > budget - 16) break;
                frames.add(f);
                budget -= f.length;
                pendingOneOff.remove(item);
                metaOneOff = true;
            }
            QuicByteSender sender = cryptoSend[epoch];
            if (!sender.pending.isEmpty() && budget > 16) {
                QuicRange chunk = sender.take(budget - 12);
                if (chunk != null) {
                    byte[] frame = concatBytes(new byte[]{QUIC_FRAME_CRYPTO},
                            concatBytes(quicWriteVarint(chunk.start), concatBytes(quicWriteVarint(chunk.length), chunk.bytes)));
                    frames.add(frame);
                    budget -= frame.length;
                    metaCrypto = new Object[]{Long.valueOf(chunk.start), Long.valueOf(chunk.length), Boolean.valueOf(chunk.retransmitted)};
                }
            }
            if (epoch == QUIC_EPOCH_APPLICATION) {
                creditFrames(frames);
                streamFrames(frames, metaStreams, (int) Math.min((long) budget, Math.max(0, sendWindow() - inFlightBytes())));
            }
            if (epoch == QUIC_EPOCH_APPLICATION && closing) {
                byte[] reason = (closeReason == null ? "close" : closeReason).getBytes(StandardCharsets.UTF_8);
                if (reason.length > 64) reason = java.util.Arrays.copyOfRange(reason, 0, 64);
                frames.add(concatBytes(new byte[]{QUIC_FRAME_APPLICATION_CLOSE},
                        concatBytes(quicWriteVarint(0), concatBytes(quicWriteVarint(0), reason))));
                metaClosing = true;
            } else if (epoch == QUIC_EPOCH_APPLICATION && pingPending) {
                frames.add(new byte[]{QUIC_FRAME_PING});
                pingPending = false;
                metaPing = true;
            }
            if (frames.isEmpty()) return null;
            int payloadLen = 0;
            for (byte[] f : frames) payloadLen += f.length;
            byte[] payload = new byte[payloadLen];
            int p = 0;
            for (byte[] f : frames) {
                System.arraycopy(f, 0, payload, p, f.length);
                p += f.length;
            }
            if (epoch == QUIC_EPOCH_INITIAL && !handshakeComplete) {
                // RFC 9000 §14.1: 客户端 Initial 数据报必须填充至 1200 字节
                int pad = QUIC_MIN_INITIAL - headerOverhead(epoch) - payload.length;
                if (pad > 0) {
                    byte[] np = new byte[payload.length + pad];
                    System.arraycopy(payload, 0, np, 0, payload.length);
                    payload = np;
                }
            }
            long packetNumber = pnSend[epoch];
            pnSend[epoch]++;
            QuicKeys sendKeys = epoch == QUIC_EPOCH_APPLICATION ? appSendKeys[appKeyPhase] : keys[epoch][0];
            Object[] h = header(epoch, QUIC_PN_LEN + payload.length + 16, packetNumber);
            byte[] headerBytes = (byte[]) h[0];
            byte[] pnBytes = (byte[]) h[1];
            int pnOffset = ((Integer) h[2]).intValue();
            boolean isLong = ((Boolean) h[3]).booleanValue();
            byte[] aad = concatBytes(headerBytes, pnBytes);
            byte[] sealed;
            try {
                sealed = concatBytes(aad, sendKeys.seal(packetNumber, aad, payload));
            } catch (Exception e) {
                _fail("seal failed: " + e.getMessage());
                return null;
            }
            byte[] protectedPacket = quicApplyProtection(sendKeys, sealed, pnOffset, isLong);
            if (protectedPacket == null) {
                _fail("packet too small for header protection sample");
                return null;
            }
            boolean ackEliciting = metaCrypto != null || !metaStreams.isEmpty() || metaPing || metaClosing || metaOneOff;
            return new Object[]{Integer.valueOf(epoch), protectedPacket, Long.valueOf(packetNumber), metaCrypto, metaStreams,
                    Boolean.valueOf(ackEliciting)};
        }

        private void creditFrames(java.util.List<byte[]> frames) {
            if (creditMaxData) {
                frames.add(concatBytes(new byte[]{QUIC_FRAME_MAX_DATA}, quicWriteVarint(localMaxData)));
                creditMaxData = false;
            }
            for (QuicStream stream : new ArrayList<>(creditReady)) {
                frames.add(concatBytes(new byte[]{QUIC_FRAME_MAX_STREAM_DATA},
                        concatBytes(quicWriteVarint(stream.id), quicWriteVarint(stream.localLimit))));
                creditReady.remove(stream);
            }
        }

        private long peerStreamLimit(QuicStream stream) {
            if (stream.peerLimit > 0) return stream.peerLimit;
            return stream.initiator.equals("local") ? peerStreamRemote : peerStreamLocal;
        }

        private void streamFrames(java.util.List<byte[]> frames, java.util.List<Object[]> metaStreams, int budget) {
            for (QuicStream stream : new ArrayList<>(sendReady)) {
                if (budget < 24) break;
                long credit = Math.min(peerMaxData - connectionSent, peerStreamLimit(stream) - stream.sentEnd);
                if (credit <= 0) break;
                QuicRange chunk = stream.send.take(Math.min((long) (budget - 20), credit));
                if (chunk == null) {
                    if (stream.send.takeFin()) {
                        frames.add(concatBytes(new byte[]{QUIC_FRAME_STREAM | 0x04 | 0x02 | 0x01},
                                concatBytes(quicWriteVarint(stream.id), concatBytes(quicWriteVarint(stream.send.data.length), quicWriteVarint(0)))));
                        metaStreams.add(new Object[]{stream, Long.valueOf(stream.send.data.length), Long.valueOf(0), Boolean.TRUE, Boolean.FALSE});
                    } else {
                        sendReady.remove(stream);
                    }
                    continue;
                }
                boolean atEnd = chunk.start + chunk.length >= stream.send.data.length;
                int flags = 0x04 | 0x02 | (atEnd && stream.send.fin ? 0x01 : 0);
                frames.add(concatBytes(new byte[]{(byte) (QUIC_FRAME_STREAM | flags)},
                        concatBytes(quicWriteVarint(stream.id), concatBytes(quicWriteVarint(chunk.start),
                                concatBytes(quicWriteVarint(chunk.length), chunk.bytes)))));
                metaStreams.add(new Object[]{stream, Long.valueOf(chunk.start), Long.valueOf(chunk.length),
                        Boolean.valueOf(atEnd && stream.send.fin), Boolean.valueOf(chunk.retransmitted)});
                long novel = Math.max(0, chunk.start + chunk.length - stream.sentEnd);
                stream.sentEnd = Math.max(stream.sentEnd, chunk.start + chunk.length);
                connectionSent += novel;
                if (stream.send.idle()) sendReady.remove(stream);
            }
        }

        private void _transmit(Object[] built) {
            int epoch = ((Integer) built[0]).intValue();
            byte[] packet = (byte[]) built[1];
            long pn = ((Long) built[2]).longValue();
            Object[] metaCrypto = (Object[]) built[3];
            @SuppressWarnings("unchecked")
            java.util.List<Object[]> metaStreams = (java.util.List<Object[]>) built[4];
            boolean ackEliciting = ((Boolean) built[5]).booleanValue();
            if (sock == null || closed != null) return;
            // 调试钩子 (与 js KISAMA_QUIC_DEBUG 同款): dump 前 4 个包的完整字节供协议对表
            if (System.getenv("KISAMA_QUIC_DEBUG") != null && txDebugCount < 4) {
                txDebugCount++;
                logWarning("QUICDBG ep=" + epoch + " pn=" + pn + " hex=" + java.util.HexFormat.of().formatHex(packet));
            }
            try {
                sock.send(new java.net.DatagramPacket(packet, packet.length, sendAddr));
            } catch (java.io.IOException e) {
                logDebug("quic send failed: " + e.getMessage());
            }
            if (epoch == QUIC_EPOCH_INITIAL) initialSent++;
            if (epoch == QUIC_EPOCH_HANDSHAKE && cryptoSend[QUIC_EPOCH_HANDSHAKE].pending.isEmpty()) {
                finishedSent = true;
            }
            if (ackEliciting) {
                boolean retransmitted = false;
                if (metaCrypto != null && ((Boolean) metaCrypto[2]).booleanValue()) retransmitted = true;
                for (Object[] item : metaStreams) {
                    if (((Boolean) item[4]).booleanValue()) retransmitted = true;
                }
                java.util.List<Object[]> streams = new ArrayList<>();
                for (Object[] item : metaStreams) {
                    streams.add(new Object[]{item[0], item[1], item[2], item[3]});
                }
                inFlight[epoch].add(new Object[]{Long.valueOf(pn), Long.valueOf(System.currentTimeMillis()),
                        Long.valueOf(packet.length), metaCrypto, streams, Boolean.valueOf(retransmitted)});
                lastEliciting = System.currentTimeMillis();
            }
        }

        private void _onDatagram(byte[] message) {
            // 调试钩子: dump 前 8 个收包 (与 TX 侧 QUICDBG 配对, 供协议对表)
            if (System.getenv("KISAMA_QUIC_DEBUG") != null && rxDebugCount < 8) {
                rxDebugCount++;
                logWarning("QUICRX len=" + message.length + " hex=" + java.util.HexFormat.of().formatHex(message));
            }
            lastReceived = System.currentTimeMillis();
            int offset = 0;
            while (offset < message.length) {
                int first = message[offset] & 0xFF;
                if ((first & 0x80) == 0) {
                    _handleShort(java.util.Arrays.copyOfRange(message, offset, message.length));
                    return;
                }
                byte[] view = java.util.Arrays.copyOfRange(message, offset, message.length);
                Object[] parsed = _parseLong(view);
                if (parsed == null) return;
                long version = ((Long) parsed[0]).longValue();
                int type = ((Integer) parsed[1]).intValue();
                byte[] dcid = (byte[]) parsed[2];
                byte[] scid = (byte[]) parsed[3];
                byte[] token = (byte[]) parsed[4];
                int pnOffset = ((Integer) parsed[5]).intValue();
                int length = ((Integer) parsed[6]).intValue();
                boolean retry = ((Boolean) parsed[7]).booleanValue();
                if (version != QUIC_VERSION) {
                    logDebug("rx version negotiation or unknown version");
                    return;
                }
                if (type == 3) {
                    _handleRetry(scid, token);
                    return;
                }
                int end = (int) Math.min((long) view.length, (long) pnOffset + length);
                _handleLong(java.util.Arrays.copyOfRange(view, 0, end), type, dcid, scid, pnOffset);
                offset += end;
            }
        }

        private Object[] _parseLong(byte[] packet) {
            if (packet.length < 7) return null;
            int first = packet[0] & 0xFF;
            long version = ((long) (packet[1] & 0xFF) << 24) | ((packet[2] & 0xFF) << 16) | ((packet[3] & 0xFF) << 8) | (packet[4] & 0xFF);
            int type = (first & 0x30) >> 4;
            int pos = 5;
            int dcidLen = packet[pos] & 0xFF;
            pos += 1;
            if (packet.length - pos < dcidLen + 1) return null;
            byte[] dcid = java.util.Arrays.copyOfRange(packet, pos, pos + dcidLen);
            pos += dcidLen;
            int scidLen = packet[pos] & 0xFF;
            pos += 1;
            if (packet.length - pos < scidLen) return null;
            byte[] scid = java.util.Arrays.copyOfRange(packet, pos, pos + scidLen);
            pos += scidLen;
            byte[] token = new byte[0];
            if (type == 0) {
                long[] tp = quicReadVarint(packet, pos);
                if (tp == null) return null;
                int tokenLen = (int) tp[0];
                pos += (int) tp[1];
                if (packet.length - pos < tokenLen) return null;
                token = java.util.Arrays.copyOfRange(packet, pos, pos + tokenLen);
                pos += tokenLen;
            }
            if (type == 3) {
                // RFC 9000 17.2.5: Retry 的 token 在 SCID 之后、末尾 16 字节 integrity tag 之前
                byte[] retryToken = java.util.Arrays.copyOfRange(packet, pos, packet.length - 16);
                return new Object[]{Long.valueOf(version), Integer.valueOf(type), dcid, scid, retryToken,
                        Integer.valueOf(0), Integer.valueOf(0), Boolean.TRUE};
            }
            long[] lf = quicReadVarint(packet, pos);
            if (lf == null) return null;
            int length = (int) lf[0];
            pos += (int) lf[1];
            return new Object[]{Long.valueOf(version), Integer.valueOf(type), dcid, scid, token,
                    Integer.valueOf(pos), Integer.valueOf(length), Boolean.FALSE};
        }

        private void _handleRetry(byte[] scid, byte[] token) {
            peerToken = token.clone();
            peerCid = scid.clone();
            // RFC 9001 5.2: Retry 后 Initial 密钥必须用服务端选的 CID (Retry 的 SCID = 新 DCID) 重新派生
            keys[QUIC_EPOCH_INITIAL] = quicInitialKeys(peerCid, true);
            // RFC 9000 17.2.5.3: 收到 Retry 后包号不得归零 (服务端可据此中止连接)
            inFlight[QUIC_EPOCH_INITIAL].clear();
            cryptoSend[QUIC_EPOCH_INITIAL].lossAll();
            initialSent = 0;
        }

        private int epochForType(int type) {
            if (type == 0 || type == 1) return QUIC_EPOCH_INITIAL;
            return QUIC_EPOCH_HANDSHAKE;
        }

        private void _handleLong(byte[] packet, int type, byte[] dcid, byte[] scid, int pnOffset) {
            int epoch = epochForType(type);
            QuicKeys[] ks = keys[epoch];
            if (ks == null || packet.length - pnOffset < QUIC_PN_LEN) {
                stats.put("dropped", Long.valueOf((stats.get("dropped") == null ? 0 : stats.get("dropped").longValue()) + 1));
                return;
            }
            Object[] removed = quicRemoveProtection(ks[1], packet, pnOffset, true);
            if (removed == null) {
                stats.put("dropped", Long.valueOf((stats.get("dropped") == null ? 0 : stats.get("dropped").longValue()) + 1));
                return;
            }
            byte[] plainHeader = (byte[]) removed[0];
            long truncated = ((Long) removed[1]).longValue();
            int pnLength = (plainHeader[0] & 0x03) + 1;
            long packetNumber = quicDecodePacketNumber(Math.max(largestRecv[epoch], 0), pnLength * 8, truncated);
            byte[] payload;
            try {
                payload = ks[1].open(packetNumber, plainHeader, java.util.Arrays.copyOfRange(packet, pnOffset + pnLength, packet.length));
            } catch (Exception e) {
                stats.put("dropped", Long.valueOf((stats.get("dropped") == null ? 0 : stats.get("dropped").longValue()) + 1));
                return;
            }
            if (epoch == QUIC_EPOCH_INITIAL && java.util.Arrays.equals(dcid, ourCid)) {
                if (!handshakeComplete && scid.length > 0 && !java.util.Arrays.equals(peerCid, scid)) {
                    peerCid = scid.clone();
                }
            }
            recordReceived(epoch, packetNumber);
            if (epoch == QUIC_EPOCH_HANDSHAKE) {
                _discardEpoch(QUIC_EPOCH_INITIAL, "handshake packet received");
            }
            _handleFrames(payload, epoch);
        }

        private void _handleShort(byte[] packet) {
            QuicKeys[] ks = keys[QUIC_EPOCH_APPLICATION];
            if (ks == null) {
                stats.put("dropped", Long.valueOf((stats.get("dropped") == null ? 0 : stats.get("dropped").longValue()) + 1));
                return;
            }
            if (appRecvGens.isEmpty()) {
                appRecvGens.add(new Object[]{ks[1], Integer.valueOf(0)});
            }
            int pnOffset = 1 + ourCid.length;
            java.util.List<QuicKeys> headerKeys = new ArrayList<>();
            headerKeys.add(ks[1]);
            for (Object[] gen : appRecvGens) {
                if (!headerKeys.contains(gen[0])) headerKeys.add((QuicKeys) gen[0]);
            }
            Object[] newest = appRecvGens.get(0);
            java.util.List<Object[]> gens = new ArrayList<>(appRecvGens);
            gens.add(new Object[]{quicNextKeys((QuicKeys) newest[0], false), Integer.valueOf(1 - ((Integer) newest[1]).intValue()), Boolean.TRUE});
            for (Object[] gen : gens) {
                QuicKeys gk = (QuicKeys) gen[0];
                int phase = ((Integer) gen[1]).intValue();
                boolean isNext = gen.length > 2 && ((Boolean) gen[2]).booleanValue();
                java.util.List<QuicKeys> candidates = new ArrayList<>(headerKeys);
                if (isNext) candidates.add(gk);
                for (QuicKeys hk : candidates) {
                    Object[] removed = quicRemoveProtection(hk, packet, pnOffset, false);
                    if (removed == null) continue;
                    byte[] plainHeader = (byte[]) removed[0];
                    long truncated = ((Long) removed[1]).longValue();
                    int pnLength = (plainHeader[0] & 0x03) + 1;
                    long packetNumber = quicDecodePacketNumber(Math.max(largestRecv[QUIC_EPOCH_APPLICATION], 0), pnLength * 8, truncated);
                    byte[] payload;
                    try {
                        payload = gk.open(packetNumber, plainHeader, java.util.Arrays.copyOfRange(packet, pnOffset + pnLength, packet.length));
                    } catch (Exception e) {
                        continue;
                    }
                    if (isNext) {
                        appRecvGens.add(0, new Object[]{gk, Integer.valueOf(phase)});
                        if (appRecvGens.size() > 2) appRecvGens.remove(appRecvGens.size() - 1);
                        appKeyPhase = phase;
                        appSendKeys[phase] = quicNextKeys(appSendKeys[1 - phase], true);
                    }
                    recordReceived(QUIC_EPOCH_APPLICATION, packetNumber);
                    // RFC 9000 §4.1.2: 客户端确认握手只基于 HANDSHAKE_DONE 或 1-RTT 包被 ACK;
                    // 解密 1-RTT 包本身不确认 — 过急确认会在边缘 coalesce 的 hs+1RTT 数据报里
                    // 先于待发 handshake-epoch ACK 丢弃握手密钥, 令边缘 ack-eliciting 握手包
                    // (Finished CRYPTO 包) 永远等不到 ACK 而无限重传 (py 端实机取证)
                    _handleFrames(payload, QUIC_EPOCH_APPLICATION);
                    return;
                }
            }
            stats.put("dropped", Long.valueOf((stats.get("dropped") == null ? 0 : stats.get("dropped").longValue()) + 1));
        }

        private void recordReceived(int epoch, long packetNumber) {
            recvRanges[epoch] = quicRangesUnion(recvRanges[epoch], java.util.Collections.singletonList(new QuicRange(packetNumber, 1)));
            if (packetNumber > largestRecv[epoch]) largestRecv[epoch] = packetNumber;
            ackPending[epoch] = true;
        }

        private void applyAck(int epoch, List<QuicRange> ranges, long ackDelay) {
            long now = System.currentTimeMillis();
            java.util.List<Object[]> sent = new ArrayList<>(inFlight[epoch]);
            long largestAcked = -1;
            for (QuicRange r : ranges) largestAcked = Math.max(largestAcked, r.start + r.length - 1);
            java.util.List<Object[]> keep = new ArrayList<>();
            long ackedBytes = 0;
            Long sample = null;
            for (Object[] entry : sent) {
                long epn = ((Long) entry[0]).longValue();
                boolean acked = false;
                for (QuicRange r : ranges) {
                    if (epn >= r.start && epn < r.start + r.length) {
                        acked = true;
                        break;
                    }
                }
                if (!acked) {
                    keep.add(entry);
                    continue;
                }
                ackedBytes += ((Long) entry[2]).longValue();
                if (epn == largestAcked && !((Boolean) entry[5]).booleanValue()) {
                    sample = Long.valueOf(now - ((Long) entry[1]).longValue() - Math.min(ackDelay, peerMaxAckDelay));
                }
                if (entry[3] != null) {
                    Object[] c = (Object[]) entry[3];
                    cryptoSend[epoch].ack(((Long) c[0]).longValue(), ((Long) c[1]).longValue(), false);
                }
                @SuppressWarnings("unchecked")
                java.util.List<Object[]> items = (java.util.List<Object[]>) entry[4];
                for (Object[] item : items) {
                    ((QuicStream) item[0]).send.ack(((Long) item[1]).longValue(), ((Long) item[2]).longValue(), ((Boolean) item[3]).booleanValue());
                }
            }
            java.util.List<Object[]> survivors = new ArrayList<>();
            java.util.List<Object[]> lost = new ArrayList<>();
            for (Object[] entry : keep) {
                if (largestAcked - ((Long) entry[0]).longValue() >= kPacketThreshold) lost.add(entry);
                else survivors.add(entry);
            }
            inFlight[epoch] = survivors;
            if (ackedBytes > 0) {
                if (sample != null && sample.longValue() > 0) recordRttSample(sample.longValue());
                onSendProgress();
                growWindow(ackedBytes);
            }
            for (Object[] entry : lost) returnLost(epoch, entry);
            if (!lost.isEmpty()) onLoss(epoch);
            if (epoch == QUIC_EPOCH_APPLICATION && survivors.size() < sent.size()) _confirmHandshake();
        }

        private void recordRttSample(long sample) {
            if (srtt == null) {
                srtt = Long.valueOf(sample);
                rttvar = Long.valueOf(sample / 2);
            } else {
                rttvar = Long.valueOf((rttvar.longValue() * 3 + Math.abs(srtt.longValue() - sample)) / 4);
                srtt = Long.valueOf((srtt.longValue() * 7 + sample) / 8);
            }
            pto = (int) Math.max(20, Math.round(srtt.longValue() + 4 * rttvar.longValue() + peerMaxAckDelay));
        }

        private void growWindow(long ackedBytes) {
            if (congestionWindow < slowStartThreshold) {
                congestionWindow += ackedBytes;
            } else {
                congestionWindow += Math.max(1, maxPacket * ackedBytes / congestionWindow);
            }
            congestionWindow = Math.min(congestionWindow, maxWindow);
        }

        private void onLoss(int epoch) {
            slowStartThreshold = Math.max(congestionWindow / 2, 2 * minWindow);
            congestionWindow = minWindow;
        }

        private void _handleFrames(byte[] payload, int epoch) {
            int pos = 0;
            while (pos < payload.length) {
                int type = payload[pos] & 0xFF;
                pos++;
                // PADDING(0x00)/PING(0x01) 无内容, 接收方忽略即可 (RFC 9000 §19.1/§19.2; PING 的确认由
                // 包级 recordReceived → ACK 完成), 与 py/js 同源。曾落到末尾 "unhandled QUIC frame type"
                // 直接断连: 边缘的保活 PING 会让隧道每次都掉线重连 (实机 2026-12-05: 注册约 40 秒后即被 0x1 打断)
                if (type == 0x00 || type == QUIC_FRAME_PING) continue;
                if (type == QUIC_FRAME_ACK || type == QUIC_FRAME_ACK_ECN) {
                    Object[] rd = readAckRanges(payload, pos);
                    @SuppressWarnings("unchecked")
                    java.util.List<QuicRange> ranges = (java.util.List<QuicRange>) rd[0];
                    long ackDelay = ((Long) rd[1]).longValue();
                    pos = ((Integer) rd[2]).intValue();
                    if (type == QUIC_FRAME_ACK_ECN) {
                        for (int i = 0; i < 3; i++) {
                            long[] vp = quicReadVarint(payload, pos);
                            if (vp == null) return;
                            pos += (int) vp[1];
                        }
                    }
                    applyAck(epoch, ranges, ackDelay / 1000);
                    continue;
                }
                if (type == QUIC_FRAME_CRYPTO) {
                    long[] sp = quicReadVarint(payload, pos);
                    if (sp == null) return;
                    long start = sp[0];
                    pos += (int) sp[1];
                    long[] lp = quicReadVarint(payload, pos);
                    if (lp == null) return;
                    int length = (int) lp[0];
                    pos += (int) lp[1];
                    if (payload.length - pos < length) return;
                    byte[] fresh = tlsOffsets[epoch].accept(start, java.util.Arrays.copyOfRange(payload, pos, pos + length));
                    pos += length;
                    if (fresh.length > 0) consumeTls(epoch, fresh);
                    continue;
                }
                if ((type & 0xF8) == QUIC_FRAME_STREAM) {
                    int flags = type & 0x07;
                    long[] ip = quicReadVarint(payload, pos);
                    if (ip == null) return;
                    long streamId = ip[0];
                    pos += (int) ip[1];
                    boolean hasLength = (flags & 0x02) != 0;
                    boolean hasOffset = (flags & 0x04) != 0;
                    boolean fin = (flags & 0x01) != 0;
                    long offset = 0;
                    if (hasOffset) {
                        long[] op = quicReadVarint(payload, pos);
                        if (op == null) return;
                        offset = op[0];
                        pos += (int) op[1];
                    }
                    int length = payload.length - pos;
                    if (hasLength) {
                        long[] lp = quicReadVarint(payload, pos);
                        if (lp == null) return;
                        length = (int) lp[0];
                        pos += (int) lp[1];
                    }
                    if (payload.length - pos < length) return;
                    deliverStream(streamId, offset, java.util.Arrays.copyOfRange(payload, pos, pos + length), fin);
                    pos += length;
                    continue;
                }
                if (type == QUIC_FRAME_MAX_DATA) {
                    long[] vp = quicReadVarint(payload, pos);
                    if (vp == null) return;
                    peerMaxData = Math.max(peerMaxData, vp[0]);
                    pos += (int) vp[1];
                    continue;
                }
                if (type == QUIC_FRAME_MAX_STREAM_DATA) {
                    long[] ip = quicReadVarint(payload, pos);
                    if (ip == null) return;
                    long id = ip[0];
                    pos += (int) ip[1];
                    QuicStream stream = streams.get(Long.valueOf(id));
                    if (stream != null) {
                        long[] vp = quicReadVarint(payload, pos);
                        if (vp == null) return;
                        stream.peerLimit = Math.max(stream.peerLimit, vp[0]);
                        pos += (int) vp[1];
                    } else {
                        long[] vp = quicReadVarint(payload, pos);
                        if (vp == null) return;
                        pos += (int) vp[1];
                    }
                    continue;
                }
                if (type == QUIC_FRAME_MAX_STREAMS_BIDI || type == QUIC_FRAME_MAX_STREAMS_UNI) {
                    long[] vp = quicReadVarint(payload, pos);
                    if (vp == null) return;
                    pos += (int) vp[1];
                    continue;
                }
                if (type == QUIC_FRAME_NEW_CONNECTION_ID) {
                    long[] p1 = quicReadVarint(payload, pos);
                    if (p1 == null) return;
                    pos += (int) p1[1];
                    long[] p2 = quicReadVarint(payload, pos);
                    if (p2 == null) return;
                    pos += (int) p2[1];
                    if (pos >= payload.length) return;
                    int cidLen = payload[pos] & 0xFF;
                    pos += 1;
                    if (payload.length - pos < cidLen + 16) return;
                    pos += cidLen + 16;
                    continue;
                }
                if (type == QUIC_FRAME_RETIRE_CONNECTION_ID) {
                    long[] vp = quicReadVarint(payload, pos);
                    if (vp == null) return;
                    pos += (int) vp[1];
                    continue;
                }
                if (type == QUIC_FRAME_PATH_CHALLENGE) {
                    if (payload.length - pos < 8) return;
                    byte[] data = java.util.Arrays.copyOfRange(payload, pos, pos + 8);
                    pos += 8;
                    pendingOneOff.add(new Object[]{Integer.valueOf(epoch), concatBytes(new byte[]{QUIC_FRAME_PATH_RESPONSE}, data)});
                    continue;
                }
                if (type == QUIC_FRAME_PATH_RESPONSE) continue;
                if (type == QUIC_FRAME_HANDSHAKE_DONE) {
                    _confirmHandshake();
                    continue;
                }
                if (type == QUIC_FRAME_RESET_STREAM) {
                    long[] ip = quicReadVarint(payload, pos);
                    if (ip == null) return;
                    pos += (int) ip[1];
                    for (int i = 0; i < 2; i++) {
                        long[] vp = quicReadVarint(payload, pos);
                        if (vp == null) return;
                        pos += (int) vp[1];
                    }
                    QuicStream stream = streams.get(Long.valueOf(ip[0]));
                    if (stream != null) {
                        stream.reset = true;
                        onStreamEnd.accept(stream);
                    }
                    continue;
                }
                if (type == QUIC_FRAME_STOP_SENDING) {
                    for (int i = 0; i < 2; i++) {
                        long[] vp = quicReadVarint(payload, pos);
                        if (vp == null) return;
                        pos += (int) vp[1];
                    }
                    continue;
                }
                if (type == QUIC_FRAME_NEW_TOKEN) {
                    long[] lp = quicReadVarint(payload, pos);
                    if (lp == null) return;
                    int length = (int) lp[0];
                    pos += (int) lp[1];
                    if (payload.length - pos < length) return;
                    peerToken = java.util.Arrays.copyOfRange(payload, pos, pos + length);
                    pos += length;
                    continue;
                }
                if (type == QUIC_FRAME_TRANSPORT_CLOSE || type == QUIC_FRAME_APPLICATION_CLOSE) {
                    long[] cp = quicReadVarint(payload, pos);
                    if (cp == null) return;
                    long code = cp[0];
                    pos += (int) cp[1];
                    if (type == QUIC_FRAME_TRANSPORT_CLOSE) {
                        long[] fp = quicReadVarint(payload, pos);
                        if (fp == null) return;
                        pos += (int) fp[1];
                    }
                    String reason = pos < payload.length ? new String(payload, pos, payload.length - pos, StandardCharsets.UTF_8) : "";
                    _fail("peer closed code=" + code + " reason=" + reason);
                    return;
                }
                if (type == QUIC_FRAME_DATAGRAM || type == QUIC_FRAME_DATAGRAM_LEN) {
                    int length = payload.length - pos;
                    if (type == QUIC_FRAME_DATAGRAM_LEN) {
                        long[] lp = quicReadVarint(payload, pos);
                        if (lp == null) return;
                        length = (int) lp[0];
                        pos += (int) lp[1];
                    }
                    if (payload.length - pos < length) return;
                    pos += length;
                    continue;
                }
                _fail("unhandled QUIC frame type 0x" + Integer.toHexString(type));
                return;
            }
        }

        private Object[] readAckRanges(byte[] payload, int pos) {
            java.util.List<QuicRange> out = new ArrayList<>();
            long[] p1 = quicReadVarint(payload, pos);
            if (p1 == null) return new Object[]{out, Long.valueOf(0), Integer.valueOf(pos)};
            long largest = p1[0];
            pos += (int) p1[1];
            long[] p2 = quicReadVarint(payload, pos);
            if (p2 == null) return new Object[]{out, Long.valueOf(0), Integer.valueOf(pos)};
            long ackDelay = p2[0];
            pos += (int) p2[1];
            long[] p3 = quicReadVarint(payload, pos);
            if (p3 == null) return new Object[]{out, Long.valueOf(0), Integer.valueOf(pos)};
            long rangeCount = p3[0];
            pos += (int) p3[1];
            long[] p4 = quicReadVarint(payload, pos);
            if (p4 == null) return new Object[]{out, Long.valueOf(0), Integer.valueOf(pos)};
            long first = p4[0];
            pos += (int) p4[1];
            out.add(new QuicRange(largest - first, first + 1));
            long smallest = largest - first;
            for (int i = 0; i < rangeCount; i++) {
                long[] g = quicReadVarint(payload, pos);
                if (g == null) break;
                long gap = g[0];
                pos += (int) g[1];
                long[] l = quicReadVarint(payload, pos);
                if (l == null) break;
                long length = l[0];
                pos += (int) l[1];
                long end = smallest - gap - 2;
                out.add(new QuicRange(end - length, length + 1));
                smallest = end - length;
            }
            return new Object[]{out, Long.valueOf(ackDelay), Integer.valueOf(pos)};
        }

        private void deliverStream(long streamId, long offset, byte[] bytes, boolean fin) {
            QuicStream stream = streams.get(Long.valueOf(streamId));
            if (stream == null) {
                stream = new QuicStream(this, streamId, (streamId & 1) == 1 ? "remote" : "local");
                streams.put(Long.valueOf(streamId), stream);
                onStream.accept(stream);
            }
            byte[] fresh = stream.receiver.accept(offset, bytes);
            if (fresh.length > 0) {
                byte[] old = stream.recv;
                stream.recv = new byte[old.length + fresh.length];
                System.arraycopy(old, 0, stream.recv, 0, old.length);
                System.arraycopy(fresh, 0, stream.recv, old.length, fresh.length);
                consumedTotal += fresh.length;
                if (localMaxData - consumedTotal < receiveWindow / 2) {
                    localMaxData = consumedTotal + receiveWindow;
                    creditMaxData = true;
                }
                if (stream.localLimit - stream.recv.length < receiveWindow / 2) {
                    stream.localLimit = stream.recv.length + receiveWindow;
                    if (!creditReady.contains(stream)) creditReady.add(stream);
                }
                onStreamData.accept(stream, fresh);
                _tick();
            }
            if (fin && !stream.ended && stream.receiver.contiguous == stream.recv.length) {
                stream.ended = true;
                onStreamEnd.accept(stream);
            }
        }

        private void consumeTls(int epoch, byte[] payload) {
            if (epoch == QUIC_EPOCH_APPLICATION) return;
            if (epoch == QUIC_EPOCH_INITIAL && tls.state.equals("awaiting-server-hello")) {
                serverHello = concatBytes(serverHello, payload);
                byte[] message;
                try {
                    message = tls.serverHelloComplete(serverHello);
                    if (message == null) return;
                    serverHello = new byte[0];
                    Object[] ks = tls.handleServerHello(message);
                    keys[QUIC_EPOCH_HANDSHAKE] = new QuicKeys[]{(QuicKeys) ks[0], (QuicKeys) ks[1]};
                } catch (Exception e) {
                    _fail("server hello: " + e.getMessage());
                    return;
                }
                logDebug("quic server hello received, handshake keys installed");
                return;
            }
            // RFC 9001: ServerHello 之后的 flight 应为 Handshake epoch; 但边缘实机行为
            // 是把整个 flight 继续用 Initial epoch 发送 — 两处来源统一汇入同一条 TLS 流
            handshakeBytes = concatBytes(handshakeBytes, payload);
            pumpHandshakeMessages();
        }

        private void pumpHandshakeMessages() {
            while (handshakeBytes.length >= 4) {
                int total = 4 + intFrom3Bytes(handshakeBytes, 1);
                if (handshakeBytes.length < total) return;
                byte[] message = java.util.Arrays.copyOfRange(handshakeBytes, 0, total);
                handshakeBytes = java.util.Arrays.copyOfRange(handshakeBytes, total, handshakeBytes.length);
                Object[] result;
                try {
                    result = tls.handleHandshakeMessage(message);
                } catch (Exception e) {
                    _fail("handshake message: " + e.getMessage());
                    return;
                }
                if (tls.remoteParameters != null && remoteParameters == null) {
                    remoteParameters = tls.remoteParameters;
                    peerMaxData = remoteParameters[QUIC_PARAM_INITIAL_MAX_DATA];
                    peerStreamRemote = remoteParameters[QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_REMOTE];
                    peerStreamLocal = remoteParameters[QUIC_PARAM_INITIAL_MAX_STREAM_DATA_BIDI_LOCAL];
                    long mad = remoteParameters[QUIC_PARAM_MAX_ACK_DELAY];
                    peerMaxAckDelay = Math.min(mad == 0 ? 25 : mad, 100);
                }
                if (result != null) {
                    if (verifyCertificate) {
                        String verifyError = verifyEdgeQuicCertificate(tls.leafCert);
                        if (verifyError != null) {
                            _fail("edge certificate verification failed: " + verifyError);
                            return;
                        }
                    }
                    keys[QUIC_EPOCH_APPLICATION] = new QuicKeys[]{(QuicKeys) result[2], (QuicKeys) result[3]};
                    appRecvGens.clear();
                    appRecvGens.add(new Object[]{result[3], Integer.valueOf(0)});
                    appSendKeys[0] = (QuicKeys) result[2];
                    cryptoSend[QUIC_EPOCH_HANDSHAKE].append((byte[]) result[1], false);
                    handshakeComplete = true;
                    if (!((Boolean) result[0]).booleanValue()) logWarning("server Finished verify_data mismatch");
                    logDebug("quic handshake complete alpn=" + (tls.negotiatedAlpn == null ? "?" : tls.negotiatedAlpn));
                    handshakeEvent.countDown();
                    return;
                }
            }
        }

        private void _fail(String message) {
            if (closed != null) return;
            logDebug("quic closed: " + message);
            _finish(message);
        }

        private void _finish(String err) {
            if (closed != null) return;
            closed = err == null ? "closed" : err;
            if (sock != null) {
                try { sock.close(); } catch (Exception ignored) {}
                sock = null;
            }
            if (!handshakeComplete) {
                handshakeEvent.countDown();
            } else {
                onClose.accept(err);
            }
        }
    }

    private static Object connectEdgeQuic(Object logger, long idleTimeoutMs, boolean verifyCertificate) throws Exception {
        java.util.List<String> candidates = new ArrayList<>();
        for (String h : EDGE_HOSTS) candidates.add(h);
        java.util.Collections.shuffle(candidates);
        String lastError = null;
        for (String host : candidates) {
            QuicConnection connection = new QuicConnection(host, EDGE_PORT, logger,
                    QUIC_SERVER_NAME, QUIC_ALPN, idleTimeoutMs > 0 ? idleTimeoutMs : 30000, verifyCertificate);
            try {
                connection.connect(20000);
                try { logger.getClass().getMethod("info", String.class).invoke(logger, "connected to " + host + ":" + EDGE_PORT + " over QUIC"); } catch (Exception ignored) {}
                return connection;
            } catch (Exception e) {
                lastError = e.getMessage();
                try { logger.getClass().getMethod("warning", String.class).invoke(logger, "edge " + host + " failed: " + e.getMessage()); } catch (Exception ignored) {}
                try { connection.close("edge connect failed"); } catch (Exception ignored) {}
            }
        }
        throw new java.io.IOException("all Cloudflare edges failed: " + lastError);
    }

    private static final class ControlStream {
        final H2Connection connection;
        final int streamId;
        final ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        boolean finished = false;

        ControlStream(H2Connection connection, int streamId) {
            this.connection = connection;
            this.streamId = streamId;
        }

        void start(String accountTag, byte[] secret, byte[] tunnelId, int connIndex) throws IOException {
            connection.sendData(streamId, capnpBootstrap(0), false);
            connection.sendData(streamId, capnpRegister(1, 0, accountTag, secret, tunnelId, connIndex), false);
        }

        void feed(byte[] payload) {
            buffer.write(payload, 0, payload.length);
            CapnpMessagesResult parsed = capnpMessages(buffer.toByteArray());
            byte[] rest = parsed.rest;
            buffer.reset();
            buffer.write(rest, 0, rest.length);
            for (byte[] message : parsed.messages) {
                try {
                    CapnpReturnResult result = capnpReturnResult(message);
                    if (!result.ok && "bootstrap".equals(result.error)) {
                        // bootstrap 应答 (Payload.content = capability): 非注册结果, 静默跳过
                        // (py/js 同语义) — 误判为注册失败会停掉连接, 永远等不到 register 应答
                        continue;
                    }
                    if (result.ok) {
                        connection.agent.log("[TRACE-ARGO] ✅ 隧道连接已在边缘注册: "
                                + (result.location != null ? result.location : "unknown"));
                        connection.registered = true;
                    } else {
                        connection.agent.logWarn("[TRACE-ARGO] ⚠️ 隧道注册失败: "
                                + (result.error != null ? result.error : "unknown error"));
                        // 🛡️ 注册失败: 结束本轮连接, 由守护线程计数, 连续失败达阈值后自动重新注册换新域名
                        connection.registrationFailed = true;
                        connection.stopped = true;
                    }
                } catch (Exception e) {
                    connection.agent.log("[TRACE-ARGO] 忽略控制 RPC 消息: " + e.getMessage());
                }
            }
        }
    }

    // ==================== WebSocket 双向代理 (对齐 cftunnel-product.js) ====================
    private static final class WebSocketProxy {
        private static final byte[] EOF = new byte[0];

        final H2Connection connection;
        final int streamId;
        final StreamState request;
        final LinkedBlockingQueue<byte[]> queue = new LinkedBlockingQueue<>();
        volatile boolean stopped = false;
        java.net.Socket sock = null;

        WebSocketProxy(H2Connection connection, int streamId, StreamState request) {
            this.connection = connection;
            this.streamId = streamId;
            this.request = request;
        }

        void start() {
            Thread t = new Thread(() -> {
                try {
                    run();
                } catch (Exception ignored) {
                }
            }, "argo-ws-" + streamId);
            t.setDaemon(true);
            t.start();
        }

        void feed(byte[] payload, boolean endStream) {
            if (payload.length > 0) {
                queue.offer(payload);
            }
            if (endStream) {
                queue.offer(EOF);
            }
        }

        void stop() {
            if (stopped) {
                return;
            }
            stopped = true;
            queue.offer(EOF);
            if (sock != null) {
                try {
                    sock.close();
                } catch (Exception ignored) {
                }
            }
        }

        private void run() {
            try {
                sock = openOriginSocket(connection.origin);
                sendHandshake();
                Http1Response response = readHttp1Response(sock);
                List<String[]> userHeaders = new ArrayList<>();
                List<String[]> directHeaders = new ArrayList<>();
                for (String[] pair : response.headers) {
                    String lower = pair[0].toLowerCase(Locale.ROOT);
                    if ("content-length".equals(lower)) {
                        directHeaders.add(new String[]{lower, pair[1]});
                    }
                    boolean internal = lower.startsWith("cf-int-") || lower.startsWith("cf-cloudflared-")
                            || lower.startsWith("cf-proxy-") || lower.startsWith(":");
                    if (!internal || "connection".equals(lower) || "upgrade".equals(lower) || "sec-websocket-accept".equals(lower)) {
                        userHeaders.add(new String[]{lower, pair[1]});
                    }
                }
                String serialized = serializeHeaders(userHeaders);
                int status = response.status == 101 ? 200 : response.status;
                List<String[]> outHeaders = new ArrayList<>();
                outHeaders.add(new String[]{":status", String.valueOf(status)});
                outHeaders.addAll(directHeaders);
                outHeaders.add(new String[]{"cf-cloudflared-response-headers", serialized});
                outHeaders.add(new String[]{"cf-cloudflared-response-meta", "{\"src\":\"origin\",\"flow_rate_limited\":false}"});
                connection.sendHeaders(streamId, outHeaders, false);
                Thread writer = new Thread(this::writeToOrigin, "argo-ws-w-" + streamId);
                writer.setDaemon(true);
                writer.start();
                pumpOrigin();
            } catch (Exception e) {
                connection.agent.logWarn("[TRACE-ARGO] ⚠️ WebSocket 流 " + streamId + " 失败: " + e.getMessage());
                try {
                    connection.sendHeaders(streamId, List.<String[]>of(new String[]{":status", "502"}), true);
                } catch (Exception ignored) {
                }
            } finally {
                stop();
            }
        }

        private void pumpOrigin() throws IOException {
            InputStream in = sock.getInputStream();
            byte[] buffer = new byte[16384];
            int n;
            while (!stopped && (n = in.read(buffer)) != -1) {
                connection.sendData(streamId, Arrays.copyOf(buffer, n), false);
            }
            if (!stopped) {
                connection.sendData(streamId, new byte[0], true);
            }
        }

        private void writeToOrigin() {
            while (!stopped) {
                byte[] payload;
                try {
                    payload = queue.take();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
                if (payload == EOF) {
                    return;
                }
                try {
                    OutputStream os = sock.getOutputStream();
                    os.write(payload);
                    os.flush();
                } catch (Exception e) {
                    stopped = true;
                    return;
                }
            }
        }

        private void sendHandshake() throws IOException {
            java.net.URI parsed = java.net.URI.create(connection.origin);
            String target = request.path.startsWith("/") ? request.path : "/" + request.path;
            StringBuilder sb = new StringBuilder("GET ").append(target).append(" HTTP/1.1\r\n");
            boolean hasKey = false;
            boolean hasVersion = false;
            boolean hasOrigin = false;
            for (String[] pair : request.headers) {
                String lower = pair[0].toLowerCase(Locale.ROOT);
                if ("host".equals(lower) || "connection".equals(lower) || "upgrade".equals(lower)
                        || "content-length".equals(lower) || "transfer-encoding".equals(lower)) {
                    continue;
                }
                if ("sec-websocket-key".equals(lower)) {
                    hasKey = true;
                } else if ("sec-websocket-version".equals(lower)) {
                    hasVersion = true;
                } else if ("origin".equals(lower)) {
                    hasOrigin = true;
                }
                sb.append(pair[0]).append(": ").append(pair[1]).append("\r\n");
            }
            sb.append("Host: ").append(parsed.getHost());
            if (parsed.getPort() > 0) {
                sb.append(":").append(parsed.getPort());
            }
            sb.append("\r\n");
            if (!hasOrigin && !request.authority.isEmpty()) {
                sb.append("Origin: https://").append(request.authority).append("\r\n");
            }
            if (!hasKey) {
                byte[] key = new byte[16];
                new SecureRandom().nextBytes(key);
                sb.append("Sec-WebSocket-Key: ").append(Base64.getEncoder().encodeToString(key)).append("\r\n");
            }
            if (!hasVersion) {
                sb.append("Sec-WebSocket-Version: 13\r\n");
            }
            sb.append("Connection: Upgrade\r\n");
            sb.append("Upgrade: websocket\r\n\r\n");
            sock.getOutputStream().write(sb.toString().getBytes(StandardCharsets.ISO_8859_1));
            sock.getOutputStream().flush();
        }
    }

    // ==================== 🌟 Argo 临时隧道管理器 (与 js/agent.js 语义一致) ====================
    // ==================== QUIC 隧道数据面 (对齐 py/js QuicSession) ====================
    // 控制流注册语义与 h2 ControlStream 一致 (bootstrap → register → Return 应答);
    // 边缘发起双向流 (id&3==1) 携带 7B 前导 + ConnectRequest, HTTP 经 proxyToOrigin 代理,
    // websocket 类型 101 状态经 ConnectResponse metadata 字面转发 (实机取证), 裸字节双向转发。
    private static final int QUIC_CONNECTION_TYPE_HTTP = 0;
    private static final int QUIC_CONNECTION_TYPE_WEBSOCKET = 1;
    private static final int QUIC_CONNECTION_TYPE_TCP = 2;

    private static long[] capnpWords(byte[] data) {
        long[] words = new long[data.length / 8];
        for (int i = 0; i < words.length; i++) {
            long w = 0;
            for (int j = 0; j < 8; j++) {
                w |= (data[i * 8 + j] & 0xFFL) << (j * 8);
            }
            words[i] = w;
        }
        return words;
    }

    // composite struct list (list type 7) of two Text fields — ConnectRequest.metadata (key, value)
    private static List<String[]> capnpStructList(long[] words, int pointerWord) {
        if (pointerWord >= words.length) return null;
        long pointer = words[pointerWord];
        if ((pointer & 3L) != 1L || ((pointer >>> 32) & 7L) != 7L) return null;
        long offset = (pointer >>> 2) & 0x3FFFFFFFL;
        if ((offset & 0x20000000L) != 0) offset -= 0x40000000L;
        int target = (int) (pointerWord + 1 + offset);
        long elementWords = pointer >>> 35;
        if (target < 0 || target >= words.length) return null;
        long tag = words[target];
        if ((tag & 3L) != 0L) return null;
        int dataWords = (int) ((tag >>> 32) & 0xFFFFL);
        int pointerWords = (int) ((tag >>> 48) & 0xFFFFL);
        int count = (int) ((tag >>> 2) & 0x3FFFFFFFL);
        int stride = dataWords + pointerWords;
        if (pointerWords < 2 || stride == 0 || (long) stride * count != elementWords) return null;
        if (target + 1 + stride * count > words.length) return null;
        List<String[]> elements = new ArrayList<>();
        for (int index = 0; index < count; index++) {
            int base = target + 1 + index * stride;
            elements.add(new String[]{capnpText(words, base + dataWords), capnpText(words, base + dataWords + 1)});
        }
        return elements;
    }

    private static QuicConnectRequest capnpConnectRequest(byte[] data) {
        long[] words = capnpWords(data);
        if (words.length == 0) throw new IllegalStateException("empty Cap'n Proto ConnectRequest");
        int[] struct = capnpStruct(words, 0);
        int target = struct[0], dataWords = struct[1], pointerWords = struct[2];
        if (dataWords < 1 || pointerWords < 2) throw new IllegalStateException("unexpected ConnectRequest layout");
        QuicConnectRequest out = new QuicConnectRequest();
        out.dest = capnpText(words, target + dataWords);
        out.type = (int) (words[target] & 0xFFFFL);
        List<String[]> metadata = capnpStructList(words, target + dataWords + 1);
        out.metadata = metadata != null ? metadata : new ArrayList<>();
        return out;
    }

    // ConnectResponse: errorText 非空表示该流被拒绝; metadata 携带 (HttpStatus, HttpHeader:name)
    // 响应头, 之后同流继续写原始响应体 (websocket 类型随后进入裸字节双向转发)。
    private static byte[] capnpConnectResponse(String errorText, List<String[]> metadata) {
        CapnpBuilder msg = new CapnpBuilder();
        int root = msg.alloc(1), body = msg.alloc(2);
        msg.structPtr(root, body, 0, 2);
        msg.writeBytes(body, (errorText == null ? "" : errorText).getBytes(StandardCharsets.UTF_8), true);
        msg.writeStructList(body + 1, metadata);
        return msg.finish();
    }

    private static final class QuicConnectRequest {
        String dest;
        int type;
        List<String[]> metadata = new ArrayList<>();
    }

    private static final class QuicRequest {
        int type;
        String method = "GET";
        String host = "";
        String path = "/";
        List<String[]> headers = new ArrayList<>();
        Long contentLength = null;
        boolean bodyless;
    }

    private static QuicRequest buildQuicRequest(QuicConnectRequest connect) {
        QuicRequest out = new QuicRequest();
        out.type = connect.type;
        List<String[]> headers = new ArrayList<>();
        Map<String, String> metadata = new LinkedHashMap<>();
        for (String[] pair : connect.metadata) {
            if (pair[0] != null && pair[0].contains(":")) {
                String[] parts = pair[0].split(":");
                if (parts.length != 2) throw new IllegalStateException("header Key: " + pair[0] + " malformed");
                headers.add(new String[]{parts[1], pair[1]});
            } else {
                metadata.put(pair[0], pair[1]);
            }
        }
        String requestPath = connect.dest;
        try {
            java.net.URI parsed = java.net.URI.create(connect.dest);
            requestPath = parsed.getRawPath() == null || parsed.getRawPath().isEmpty() ? "/" : parsed.getRawPath();
            if (parsed.getRawQuery() != null && !parsed.getRawQuery().isEmpty()) {
                requestPath += "?" + parsed.getRawQuery();
            }
        } catch (Exception ignored) {
        }
        String method = metadata.get(QUIC_META_METHOD);
        out.method = method != null && !method.isEmpty() ? method : "GET";
        String host = metadata.get(QUIC_META_HOST);
        out.host = host != null ? host : "";
        out.path = requestPath.startsWith("/") ? requestPath : "/" + requestPath;
        out.headers = headers;
        boolean chunked = false;
        for (String[] pair : headers) {
            String lower = pair[0].toLowerCase(Locale.ROOT);
            if ("content-length".equals(lower) && out.contentLength == null && pair[1].matches("\\d+")) {
                out.contentLength = Long.parseLong(pair[1]);
            } else if ("transfer-encoding".equals(lower) && pair[1].toLowerCase(Locale.ROOT).contains("chunked")) {
                chunked = true;
            }
        }
        out.bodyless = !chunked && out.contentLength == null;
        return out;
    }

    private static final class QuicRequestState {
        final QuicStream stream;
        final ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        final ByteArrayOutputStream body = new ByteArrayOutputStream();
        QuicRequest request = null;
        QuicWebsocketRelay relay = null;
        boolean websocket = false;
        boolean ended = false;
        boolean served = false;
        boolean failed = false;

        QuicRequestState(QuicStream stream) {
            this.stream = stream;
        }
    }

    private final class QuicArgoSession {
        final QuicConnection conn;
        final String origin;
        final String accountTag;
        final byte[] tunnelSecret;
        final byte[] tunnelId;
        final int connIndex;
        QuicControlStream control = null;
        final Map<Long, QuicRequestState> requests = new ConcurrentHashMap<>();
        final java.util.Set<QuicWebsocketRelay> relays = ConcurrentHashMap.newKeySet();
        volatile boolean stopped = false;
        final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
        volatile String error = null;

        QuicArgoSession(QuicConnection conn, String origin, String accountTag, byte[] tunnelSecret, byte[] tunnelId,
                        int connIndex) {
            this.conn = conn;
            this.origin = origin;
            this.accountTag = accountTag;
            this.tunnelSecret = tunnelSecret;
            this.tunnelId = tunnelId;
            this.connIndex = connIndex;
            conn.onStream = this::acceptStream;
            conn.onStreamData = this::receiveStream;
            conn.onStreamEnd = this::endStream;
            conn.onClose = this::stop;
        }

        // 边缘约定首个客户端发起流为控制面; 阻塞直至连接关闭 (关闭异常向上抛)
        void run() throws Exception {
            QuicStream stream = conn.openStream();
            control = new QuicControlStream(conn, stream.id);
            control.start(accountTag, tunnelSecret, tunnelId, connIndex);
            done.await();
            if (error != null) throw new java.io.IOException(error);
        }

        void stop(String err) {
            if (stopped) return;
            stopped = true;
            requests.clear();
            for (QuicWebsocketRelay relay : relays.toArray(new QuicWebsocketRelay[0])) {
                relay.stop();
            }
            relays.clear();
            error = err;
            done.countDown();
        }

        void acceptStream(QuicStream stream) {
            // 边缘发起的双向流承载请求 (id&3==1); 偶数 id 是我方发起
            if ((stream.id & 3L) != 1L) return;
            requests.put(Long.valueOf(stream.id), new QuicRequestState(stream));
        }

        void receiveStream(QuicStream stream, byte[] data) {
            if (control != null && stream.id == control.streamId) {
                control.feed(data);
                return;
            }
            QuicRequestState state = requests.get(Long.valueOf(stream.id));
            if (state == null || state.failed) return;
            if (state.request == null) {
                state.buffer.write(data, 0, data.length);
                parseRequest(state);
            } else if (data.length > 0) {
                if (state.websocket && state.relay != null) {
                    state.relay.feed(data);
                } else {
                    state.body.write(data, 0, data.length);
                }
            }
            maybeServe(state);
        }

        void endStream(QuicStream stream) {
            if (control != null && stream.id == control.streamId) {
                control.finished = true;
                return;
            }
            QuicRequestState state = requests.get(Long.valueOf(stream.id));
            if (state == null) return;
            state.ended = true;
            if (state.websocket && state.relay != null) {
                state.relay.feedEnd();
                return;
            }
            if (state.request != null) maybeServe(state);
            else requests.remove(Long.valueOf(stream.id));
        }

        void parseRequest(QuicRequestState state) {
            byte[] buffer = state.buffer.toByteArray();
            if (buffer.length < QUIC_DATA_STREAM_PREAMBLE.length) return;
            for (int i = 0; i < QUIC_DATA_STREAM_PREAMBLE.length; i++) {
                if (buffer[i] != QUIC_DATA_STREAM_PREAMBLE[i]) {
                    logWarn("[TRACE-ARGO] ⚠️ QUIC 流 " + state.stream.id + " 不是 v1 tunnel data stream");
                    state.failed = true;
                    return;
                }
            }
            if (buffer[6] != '0' || buffer[7] != '1') {
                logWarn("[TRACE-ARGO] ⚠️ QUIC 流 " + state.stream.id + " 使用隧道协议版本 "
                        + new String(buffer, 6, 2, StandardCharsets.US_ASCII));
                state.failed = true;
                return;
            }
            CapnpMessagesResult parsed = capnpMessages(
                    Arrays.copyOfRange(buffer, QUIC_DATA_STREAM_PREAMBLE.length, buffer.length));
            if (parsed.messages.isEmpty()) return;
            QuicConnectRequest connect;
            try {
                connect = capnpConnectRequest(parsed.messages.get(0));
            } catch (Exception exc) {
                logWarn("[TRACE-ARGO] ⚠️ QUIC 流 " + state.stream.id + " ConnectRequest 不可解析: " + exc.getMessage());
                state.failed = true;
                return;
            }
            state.buffer.reset();
            state.body.write(parsed.rest, 0, parsed.rest.length);
            try {
                state.request = buildQuicRequest(connect);
                state.websocket = state.request.type == QUIC_CONNECTION_TYPE_WEBSOCKET;
            } catch (Exception exc) {
                logWarn("[TRACE-ARGO] ⚠️ QUIC 流 " + state.stream.id + ": " + exc.getMessage());
                state.failed = true;
                respond(state, String.valueOf(exc.getMessage()), 502);
            }
        }

        void maybeServe(QuicRequestState state) {
            if (state.served || state.request == null || state.failed || !quicRequestComplete(state)) return;
            state.served = true;
            serveRequest(state);
        }

        boolean quicRequestComplete(QuicRequestState state) {
            QuicRequest request = state.request;
            if (request.bodyless) return true;
            if (state.ended) return true;
            return request.contentLength != null && state.body.size() >= request.contentLength;
        }

        void serveRequest(QuicRequestState state) {
            QuicRequest request = state.request;
            if (request.type == QUIC_CONNECTION_TYPE_WEBSOCKET) {
                serveWebsocket(state);
                return;
            }
            if (request.type != QUIC_CONNECTION_TYPE_HTTP) {
                Thread t = new Thread(() -> respond(state,
                        "tunnel connection type " + request.type + " is not proxied over QUIC yet", 502));
                t.setDaemon(true);
                t.start();
                return;
            }
            // 与 h2 路径一致: 代理在独立线程执行, 不阻塞读循环 (ACK/重传照常推进)
            Thread t = new Thread(() -> proxyHttp(state), "argo-quic-" + state.stream.id);
            t.setDaemon(true);
            t.start();
        }

        void proxyHttp(QuicRequestState state) {
            QuicStream stream = state.stream;
            QuicRequest request = state.request;
            try {
                HttpProxyResponse response = proxyToOrigin(origin, request.method, request.path, request.headers,
                        state.body.toByteArray());
                List<String[]> metadata = new ArrayList<>();
                metadata.add(new String[]{QUIC_META_STATUS,
                        String.valueOf(response.status == 101 ? 200 : response.status)});
                boolean hasContentType = false;
                for (String[] pair : response.headers) {
                    String lower = pair[0].toLowerCase(Locale.ROOT);
                    if ("transfer-encoding".equals(lower)) continue;
                    if ("content-type".equals(lower)) hasContentType = true;
                    metadata.add(new String[]{QUIC_META_HEADER + ":" + pair[0], pair[1]});
                }
                if (!hasContentType) {
                    String inferred = inferContentType(request.path);
                    if (!inferred.isEmpty()) {
                        metadata.add(new String[]{QUIC_META_HEADER + ":Content-Type", inferred});
                    }
                }
                writeResponse(stream, "", metadata, false);
                InputStream in = response.body;
                byte[] chunk = new byte[65536];
                int n;
                while ((n = in.read(chunk)) != -1) {
                    stream.write(Arrays.copyOf(chunk, n), false);
                }
                stream.write(new byte[0], true);
            } catch (Exception exc) {
                logWarn("[TRACE-ARGO] ⚠️ QUIC 流 " + stream.id + " 代理失败: " + exc.getMessage());
                respond(state, String.valueOf(exc.getMessage()), 502);
            } finally {
                if (!state.websocket) requests.remove(Long.valueOf(stream.id));
            }
        }

        void serveWebsocket(QuicRequestState state) {
            QuicWebsocketRelay relay = new QuicWebsocketRelay(this, state);
            state.relay = relay;
            relays.add(relay);
            Thread t = new Thread(relay::run, "argo-quic-ws-" + state.stream.id);
            t.setDaemon(true);
            t.start();
        }

        void respond(QuicRequestState state, String errorText, int status) {
            List<String[]> metadata = new ArrayList<>();
            metadata.add(new String[]{QUIC_META_STATUS, String.valueOf(status)});
            writeResponse(state.stream, errorText, metadata, true);
        }

        void writeResponse(QuicStream stream, String errorText, List<String[]> metadata, boolean endStream) {
            if (stopped || stream.send.fin) return;
            stream.write(concatBytes(QUIC_DATA_STREAM_PREAMBLE, capnpConnectResponse(errorText, metadata)), endStream);
        }

        // QUIC 控制流: 注册语义与 h2 ControlStream.feed 逐字对齐 (bootstrap 应答由
        // capnpReturnResult 抛出、按忽略计数), registered/registrationFailed 供守护线程判定
        private final class QuicControlStream {
            final QuicConnection connection;
            final long streamId;
            final ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            volatile boolean finished = false;

            QuicControlStream(QuicConnection connection, long streamId) {
                this.connection = connection;
                this.streamId = streamId;
            }

            void start(String accountTag, byte[] secret, byte[] tunnelId, int connIndex) {
                connection.sendData(streamId, capnpBootstrap(0), false);
                connection.sendData(streamId, capnpRegister(1, 0, accountTag, secret, tunnelId, connIndex), false);
            }

            void feed(byte[] payload) {
                buffer.write(payload, 0, payload.length);
                CapnpMessagesResult parsed = capnpMessages(buffer.toByteArray());
                byte[] rest = parsed.rest;
                buffer.reset();
                buffer.write(rest, 0, rest.length);
                for (byte[] message : parsed.messages) {
                try {
                    CapnpReturnResult result = capnpReturnResult(message);
                    if (!result.ok && "bootstrap".equals(result.error)) {
                        // bootstrap 应答 (Payload.content = capability): 非注册结果, 静默跳过
                        // (py/js 同语义) — 误判为注册失败会停掉连接, 永远等不到 register 应答
                        continue;
                    }
                    if (result.ok) {
                        log("[TRACE-ARGO] ✅ 隧道连接已在边缘注册: "
                                + (result.location != null ? result.location : "unknown"));
                        connection.registered = true;
                        } else {
                            logWarn("[TRACE-ARGO] ⚠️ 隧道注册失败: "
                                    + (result.error != null ? result.error : "unknown error"));
                            // 🛡️ 注册失败: 结束本轮连接, 由守护线程计数, 连续失败达阈值后自动重新注册换新域名
                            connection.registrationFailed = true;
                            connection.setStopped(true);
                        }
                    } catch (Exception e) {
                        log("[TRACE-ARGO] 忽略控制 RPC 消息: " + e.getMessage());
                    }
                }
            }
        }
    }

    // QUIC websocket 中继: ConnectRequest(type=1) 的响应头经 ConnectResponse metadata 交付
    // (状态字面转发 101, 实机确认; 响应体/WS 帧走裸字节双向转发)
    private final class QuicWebsocketRelay {
        final QuicArgoSession session;
        final QuicRequestState state;
        final java.util.concurrent.LinkedBlockingQueue<byte[]> queue = new java.util.concurrent.LinkedBlockingQueue<>();
        volatile boolean stopped = false;
        java.net.Socket sock = null;

        QuicWebsocketRelay(QuicArgoSession session, QuicRequestState state) {
            this.session = session;
            this.state = state;
        }

        void feed(byte[] payload) {
            if (payload.length > 0) queue.offer(payload);
        }

        void feedEnd() {
            queue.offer(new byte[0]);   // 边缘侧 FIN
        }

        void stop() {
            if (stopped) return;
            stopped = true;
            queue.offer(new byte[0]);
            if (sock != null) {
                try {
                    sock.close();
                } catch (Exception ignored) {
                }
            }
        }

        void run() {
            Thread writer = null;
            try {
                sock = openOriginSocket(session.origin);
                sendHandshake();
                Http1Response response = readHttp1Response(sock);
                if (response.status != 101) {
                    List<String[]> meta = new ArrayList<>();
                    meta.add(new String[]{QUIC_META_STATUS, String.valueOf(response.status)});
                    session.writeResponse(state.stream, "origin websocket upgrade rejected: " + response.status,
                            meta, true);
                    return;
                }
                // websocket 类型: 上报真实 101 (边缘把 metadata 状态字面转发给 WS 客户端)
                List<String[]> metadata = new ArrayList<>();
                metadata.add(new String[]{QUIC_META_STATUS, String.valueOf(response.status)});
                for (String[] pair : response.headers) {
                    String lower = pair[0].toLowerCase(Locale.ROOT);
                    if ("transfer-encoding".equals(lower) || "content-length".equals(lower)) continue;
                    if (lower.startsWith("cf-int-") || lower.startsWith("cf-cloudflared-")
                            || lower.startsWith("cf-proxy-")) continue;
                    metadata.add(new String[]{QUIC_META_HEADER + ":" + pair[0], pair[1]});
                }
                session.writeResponse(state.stream, "", metadata, false);
                writer = new Thread(this::writeToOrigin, "argo-quic-ws-w-" + state.stream.id);
                writer.setDaemon(true);
                writer.start();
                pumpOrigin();
            } catch (Exception exc) {
                logWarn("[TRACE-ARGO] ⚠️ QUIC websocket 流 " + state.stream.id + " 失败: " + exc.getMessage());
                session.respond(state, String.valueOf(exc.getMessage()), 502);
            } finally {
                stop();
                if (writer != null) {
                    try {
                        writer.join(1000);
                    } catch (InterruptedException ignored) {
                    }
                }
            }
        }

        // origin → 边缘流 (裸字节)
        private void pumpOrigin() throws java.io.IOException {
            InputStream in = sock.getInputStream();
            byte[] chunk = new byte[65536];
            int n;
            while (!stopped && (n = in.read(chunk)) != -1) {
                state.stream.write(Arrays.copyOf(chunk, n), false);
            }
            if (!stopped) state.stream.write(new byte[0], true);
        }

        // 边缘流 → origin (队列消费; EOF = 边缘 FIN → 关 origin 写端)
        private void writeToOrigin() {
            try {
                OutputStream out = sock.getOutputStream();
                while (!stopped) {
                    byte[] payload = queue.poll(500, java.util.concurrent.TimeUnit.MILLISECONDS);
                    if (payload == null) continue;
                    if (payload.length == 0) {
                        try {
                            sock.shutdownOutput();
                        } catch (Exception ignored) {
                        }
                        return;
                    }
                    out.write(payload);
                    out.flush();
                }
            } catch (Exception ignored) {
                stopped = true;
            }
        }

        private void sendHandshake() throws java.io.IOException {
            java.net.URI parsed = java.net.URI.create(session.origin);
            String target = state.request.path.startsWith("/") ? state.request.path : "/" + state.request.path;
            StringBuilder sb = new StringBuilder("GET ").append(target).append(" HTTP/1.1\r\n");
            boolean hasKey = false;
            boolean hasVersion = false;
            boolean hasOrigin = false;
            for (String[] pair : state.request.headers) {
                String lower = pair[0].toLowerCase(Locale.ROOT);
                if ("host".equals(lower) || "connection".equals(lower) || "upgrade".equals(lower)
                        || "content-length".equals(lower) || "transfer-encoding".equals(lower)) {
                    continue;
                }
                if ("sec-websocket-key".equals(lower)) {
                    hasKey = true;
                } else if ("sec-websocket-version".equals(lower)) {
                    hasVersion = true;
                } else if ("origin".equals(lower)) {
                    hasOrigin = true;
                }
                sb.append(pair[0]).append(": ").append(pair[1]).append("\r\n");
            }
            sb.append("Host: ").append(parsed.getHost());
            if (parsed.getPort() > 0) {
                sb.append(":").append(parsed.getPort());
            }
            sb.append("\r\n");
            if (!hasOrigin && !state.request.host.isEmpty()) {
                sb.append("Origin: https://").append(state.request.host).append("\r\n");
            }
            if (!hasKey) {
                byte[] key = new byte[16];
                new SecureRandom().nextBytes(key);
                sb.append("Sec-WebSocket-Key: ").append(Base64.getEncoder().encodeToString(key)).append("\r\n");
            }
            if (!hasVersion) {
                sb.append("Sec-WebSocket-Version: 13\r\n");
            }
            sb.append("Connection: Upgrade\r\n");
            sb.append("Upgrade: websocket\r\n");
            sb.append("\r\n");
            sock.getOutputStream().write(sb.toString().getBytes(StandardCharsets.ISO_8859_1));
            sock.getOutputStream().flush();
        }
    }

    private final class ArgoTunnelManager {
        private final Map<Integer, List<TunnelEntry>> tunnels = new ConcurrentHashMap<>();
        // 🛡️ 守护重建换新域名时的回调 (oldDomain, newDomain); KMODE 接线后自动再上报/重写域名文件
        volatile java.util.function.BiConsumer<String, String> onDomainChange = null;
        // 🧪 测试注入缝 (生产恒为 null → requestQuickTunnel), 对齐 py/js 的 _requester: 供离线自检 mock 注册请求
        volatile java.util.function.Supplier<QuickTunnelInfo> requesterOverride = null;

        // 注册请求统一入口: create / reregister 共用 (两处调用方均已 catch Exception)
        private QuickTunnelInfo registerTunnel() throws Exception {
            java.util.function.Supplier<QuickTunnelInfo> override = requesterOverride;
            return override != null ? override.get() : requestQuickTunnel(QUICK_SERVICE);
        }

        TunnelEntry create(int port, boolean duplicate, boolean quic) throws TunnelException {
            return create(port, duplicate, quic, "api", false, null, null);
        }

        // 0.6.8: source 隧道来源 (kmode|api|restore); shz=true 或 shzName/shzKey 任一非空即创建后绑定
        // shz.al 上报 (docs/API.MD 十); 校验失败 400 / 端口已有绑定 409 均在注册前拦截, 不产生孤儿隧道
        TunnelEntry create(int port, boolean duplicate, boolean quic, String source,
                           boolean shz, String shzName, String shzKey) throws TunnelException {
            boolean wantBind = shz || shzName != null || shzKey != null;
            if (wantBind) {
                String bindErr = argoBindError(port, shzName, shzKey);
                if (bindErr != null) {
                    throw new TunnelException(400, port, bindErr);
                }
                synchronized (tunnels) {
                    for (List<TunnelEntry> list : tunnels.values()) {
                        for (TunnelEntry e : list) {
                            if (e.port == port && e.shzName != null) {
                                throw new TunnelException(409, port,
                                        "port " + port + " already has a bound tunnel (" + e.shzName + "), unbind it first");
                            }
                        }
                    }
                }
            }
            synchronized (tunnels) {
                List<TunnelEntry> existing = tunnels.get(port);
                if (existing != null && !existing.isEmpty() && !duplicate) {
                    throw new TunnelException(409, port,
                            "tunnel already exists on port " + port + ", set duplicate=true to force creation");
                }
            }
            QuickTunnelInfo info = null;
            Exception registerError = null;
            try {
                info = registerTunnel();
            } catch (Exception e) {
                if (!"kmode".equals(source)) {
                    throw new TunnelException(500, port, "failed to create tunnel: " + e.getMessage());
                }
                // 🛡️ KMODE 启动注册失败也纳入守护 (2026-12-05): 不抛出, 以"尚无凭据"条目进入同一条守护循环,
                // 由既有的重新注册路径按同一指数退避重试 (不设终态); 注册成功后经 onDomainChange(oldDomain=null,
                // newDomain) 交付域名 (KMODE=1 重写域名文件 / KMODE=2 重报)。仅 kmode 来源: /api/argo 创建保持
                // 同步失败语义 (不产生"无域名的已创建条目")。注册成功前 tunnelDomain 为 null (不出现在 GET /api/argo),
                // 重试过程只在日志可见。
                registerError = e;
            }
            final boolean registered = info != null;
            final QuickTunnelInfo credentials = info;
            String tunnelDomain = registered
                    ? (info.hostname.startsWith("https://") ? info.hostname : "https://" + info.hostname) : null;
            TunnelEntry entry = new TunnelEntry(tunnelDomain, port, registered
                    ? java.time.Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS).toString() : null);
            entry.transport = quic ? "quic" : "h2";
            entry.source = source;
            if (!registered) {
                // 待注册: 已失败一轮, 守护循环先按退避等待再试
                entry.status = "failed";
                entry.consecutiveFailures = 1;
                entry.lastError = argoTruncateError(registerError.getMessage() != null
                        ? registerError.getMessage() : registerError.getClass().getSimpleName());
                entry.lastErrorAt = argoNowIso();
            }
            entry.runThread = new Thread(() -> runLoop(entry,
                            registered ? credentials.accountTag : null,
                            registered ? credentials.secret : null,
                            registered ? credentials.tunnelId : null),
                    "argo-tunnel-" + port);
            entry.runThread.setDaemon(true);
            entry.runThread.start();
            synchronized (tunnels) {
                tunnels.computeIfAbsent(port, k -> new ArrayList<>()).add(entry);
            }
            // 待注册条目 (尚无域名) 不绑定: 防御性拦截 —— 现有调用方里 kmode 来源不申请绑定, 此处仅防后续误用
            if (wantBind && registered) {
                String finalName = shzName != null ? shzName : argoBindName(port);
                String finalKey = shzKey != null ? shzKey : argoBindKey(finalName);
                applyBind(entry, finalName, finalKey, shzKey != null);
                persistArgobinds();
                reportBoundAsync(entry);
            }
            if (registered) {
                log("[TRACE-ARGO] 🚀 临时隧道创建成功: " + tunnelDomain + " -> 127.0.0.1:" + port);
            } else {
                logWarn("[TRACE-ARGO] ⚠️ 端口 " + port + " 临时隧道注册失败, 已转入守护按退避重试: "
                        + (registerError.getMessage() != null ? registerError.getMessage() : registerError.getClass().getSimpleName()));
            }
            return entry;
        }

        // ------------------------------------------------------------------
        // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): 绑定 / 解绑 / 持久化
        // ------------------------------------------------------------------
        private void applyBind(TunnelEntry entry, String name, String key, boolean explicitKey) {
            // 写绑定字段 + 设置逐条目回调 (守护重建换域名时按绑定名重报, 409->PUT 覆盖);
            // KMODE 的 manager 级回调不动 (kmode 来源隧道不可绑定)
            entry.shzName = name;
            entry.shzKey = key;
            entry.shzKeyExplicit = explicitKey;
            entry.onDomainChange = (oldDomain, newDomain) -> reportDomainChange(newDomain, name, key);
        }

        private void reportBoundAsync(TunnelEntry entry) {
            // 绑定后首次上报在独立线程执行 (30s 超时网络调用不阻塞请求/启动流程), 复用 KMODE=2 重试节奏
            Thread t = new Thread(() -> {
                try {
                    reportDomainChange(entry.tunnelDomain, entry.shzName, entry.shzKey);
                } catch (Exception ignored) {
                }
            }, "argo-shzal-report-" + entry.port);
            t.setDaemon(true);
            t.start();
        }

        private void persistArgobinds() {
            // 当前绑定集合落盘 kstore data.argobinds (additive 键); 未启用/只读时 saveArgobinds 内部静默跳过。
            // key 仅显式指定时持久化 (派生密钥 name+"123" 确定性可重算, 缺省场景 KSTORE 无密钥材料)
            List<Map<String, Object>> items = new ArrayList<>();
            synchronized (tunnels) {
                for (List<TunnelEntry> list : tunnels.values()) {
                    for (TunnelEntry e : list) {
                        if (e.shzName != null) {
                            Map<String, Object> item = new LinkedHashMap<>();
                            item.put("port", e.port);
                            item.put("name", e.shzName);
                            if (e.shzKey != null && e.shzKeyExplicit) {
                                item.put("key", e.shzKey);
                            }
                            items.add(item);
                        }
                    }
                }
            }
            saveArgobinds(items);
        }

        private TunnelEntry locateEntry(int port, String tunnelDomain) throws TunnelException {
            // 绑定/解绑共用的定位语义 (复用 remove 规则): 端口无隧道 404 / 同端口多隧道
            // 未指定域名 409 / 指定域名无匹配 404
            List<TunnelEntry> existing = tunnels.get(port);
            if (existing == null || existing.isEmpty()) {
                throw new TunnelException(404, port, "no tunnel found on port " + port);
            }
            TunnelEntry target;
            if (tunnelDomain != null && !tunnelDomain.isEmpty()) {
                target = null;
                for (TunnelEntry e : existing) {
                    if (tunnelDomain.equals(e.tunnelDomain)) {
                        target = e;
                        break;
                    }
                }
                if (target == null) {
                    throw new TunnelException(404, port,
                            "no tunnel found on port " + port + " with domain " + tunnelDomain);
                }
            } else if (existing.size() > 1) {
                throw new TunnelException(409, port,
                        "multiple tunnels exist on port " + port + ", specify tunnel_domain to disambiguate");
            } else {
                target = existing.get(0);
            }
            return target;
        }

        // 0.6.8: 给已启动隧道绑定 shz.al 上报 — 参数校验 400 (KNAME 派生失败 / 显式名非法 /
        // 显式密钥 <8 字符); KMODE 自建隧道不可绑定 409 (语义冲突防护); 端口已被其他隧道绑定 409;
        // 重复绑定同一隧道 = 幂等重报; 绑定成功即落盘 + 异步首次上报, 响应携带预测发布页地址 (密钥不下发)
        Map<String, Object> bind(int port, String tunnelDomain, String shzName, String shzKey) throws TunnelException {
            String bindErr = argoBindError(port, shzName, shzKey);
            if (bindErr != null) {
                throw new TunnelException(400, port, bindErr);
            }
            TunnelEntry entry = locateEntry(port, tunnelDomain);
            if ("kmode".equals(entry.source)) {
                throw new TunnelException(409, port,
                        "tunnel on port " + port + " is managed by KMODE, cannot bind via /api/argo/bind");
            }
            synchronized (tunnels) {
                for (List<TunnelEntry> list : tunnels.values()) {
                    for (TunnelEntry e : list) {
                        if (e != entry && e.port == port && e.shzName != null) {
                            throw new TunnelException(409, port,
                                    "port " + port + " already has a bound tunnel (" + e.shzName + "), unbind it first");
                        }
                    }
                }
            }
            String name = shzName != null ? shzName : argoBindName(port);
            String key = shzKey != null ? shzKey : argoBindKey(name);
            applyBind(entry, name, key, shzKey != null);
            persistArgobinds();
            reportBoundAsync(entry);
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("bound", true);
            out.put("port", port);
            out.put("tunnel_domain", entry.tunnelDomain);
            out.put("shz_name", name);
            out.put("shz_url", "https://shz.al/~" + name);
            return out;
        }

        // 0.6.8: 解绑 — 保留隧道, 清绑定字段与持久化条目, 远端 shz.al 记录在独立线程删除
        // (30s 超时网络调用不阻塞响应); 目标隧道无绑定 404
        Map<String, Object> unbind(int port, String tunnelDomain) throws TunnelException {
            TunnelEntry entry = locateEntry(port, tunnelDomain);
            if (entry.shzName == null) {
                throw new TunnelException(404, port, "tunnel on port " + port + " has no shz.al binding");
            }
            String boundName = entry.shzName;
            String boundKey = entry.shzKey;
            entry.shzName = null;
            entry.shzKey = null;
            entry.shzKeyExplicit = false;
            entry.onDomainChange = null;   // 回落 manager 级回调 (可能为 null / KMODE 回调)
            persistArgobinds();
            Thread t = new Thread(() -> {
                try {
                    deleteShzal(boundName, boundKey);
                } catch (Exception ignored) {
                }
            }, "argo-shzal-delete-" + port);
            t.setDaemon(true);
            t.start();
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("status", "ok");
            out.put("bound", false);
            out.put("port", port);
            out.put("tunnel_domain", entry.tunnelDomain);
            out.put("shz_name", null);
            out.put("shz_url", null);
            return out;
        }

        List<Map<String, Object>> list() {
            List<Map<String, Object>> out = new ArrayList<>();
            List<Integer> ports = new ArrayList<>(tunnels.keySet());
            Collections.sort(ports);
            for (int port : ports) {
                for (TunnelEntry entry : tunnels.get(port)) {
                    // 待注册条目 (KMODE 启动注册失败转入守护): 尚无域名可展示, 注册成功后才出现 (对齐 py/js)
                    if (entry.tunnelDomain == null) continue;
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("tunnel_domain", entry.tunnelDomain);
                    m.put("port", entry.port);
                    m.put("created_at", entry.createdAt);
                    // 🚦 边缘传输 ('h2'|'quic'), 与 POST 响应体一致 (0.7.1 补: list 此前缺该字段)
                    m.put("transport", entry.transport);
                    // 🛡️ 状态透明: 三态 + 失败原因 + 连续失败计数, 供 Panel 灰显区分 (last_* 为 null 时 Gson 省略)
                    m.put("status", entry.status);
                    m.put("last_error", entry.lastError);
                    m.put("last_error_at", entry.lastErrorAt);
                    m.put("consecutive_failures", entry.consecutiveFailures);
                    m.put("last_registered_at", entry.lastRegisteredAt);
                    // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): 未绑定 null, 绑定后恒可见; 管理密钥不下发
                    m.put("shz_name", entry.shzName);
                    m.put("shz_url", entry.shzName != null ? "https://shz.al/~" + entry.shzName : null);
                    out.add(m);
                }
            }
            return out;
        }

        RemoveResult remove(int port, String tunnelDomain) {
            List<TunnelEntry> existing = tunnels.get(port);
            if (existing == null || existing.isEmpty()) {
                return new RemoveResult(404, 0, "no tunnel found on port " + port, null);
            }
            List<TunnelEntry> targets;
            if (tunnelDomain == null || tunnelDomain.isEmpty()) {
                if (existing.size() > 1) {
                    return new RemoveResult(409, 0,
                            "multiple tunnels exist on port " + port + ", specify tunnel_domain to disambiguate", null);
                }
                targets = new ArrayList<>(existing);
            } else {
                targets = new ArrayList<>();
                for (TunnelEntry entry : existing) {
                    if (tunnelDomain.equals(entry.tunnelDomain)) {
                        targets.add(entry);
                    }
                }
                if (targets.isEmpty()) {
                    return new RemoveResult(404, 0,
                            "no tunnel found on port " + port + " with domain " + tunnelDomain, null);
                }
            }
            for (TunnelEntry entry : targets) {
                entry.stopped = true;
                if (entry.sock != null) {
                    try {
                        entry.sock.close();
                    } catch (Exception ignored) {
                    }
                }
                if (entry.runThread != null) {
                    entry.runThread.interrupt();
                    try {
                        entry.runThread.join(3000);
                    } catch (InterruptedException ignored) {
                        Thread.currentThread().interrupt();
                    }
                }
            }
            List<Map<String, Object>> deleted = new ArrayList<>();
            List<String[]> boundRemoved = new ArrayList<>();
            for (TunnelEntry entry : targets) {
                // 0.6.8: 被删除隧道若带 shz.al 绑定 → 清绑定与持久化条目, 远端记录随后在独立线程删除
                String shzNameBefore = entry.shzName;
                if (entry.shzName != null) {
                    boundRemoved.add(new String[]{entry.shzName, entry.shzKey});
                    entry.shzName = null;
                    entry.shzKey = null;
                    entry.shzKeyExplicit = false;
                }
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("tunnel_domain", entry.tunnelDomain);
                m.put("port", entry.port);
                m.put("created_at", entry.createdAt);
                // 🚦 边缘传输 ('h2'|'quic'), 与 GET /api/argo 同构 (0.7.1 补)
                m.put("transport", entry.transport);
                // 🛡️ 状态透明: 与 GET /api/argo 同构 (last_* 为 null 时 Gson 省略)
                m.put("status", entry.status);
                m.put("last_error", entry.lastError);
                m.put("last_error_at", entry.lastErrorAt);
                m.put("consecutive_failures", entry.consecutiveFailures);
                m.put("last_registered_at", entry.lastRegisteredAt);
                m.put("shz_name", shzNameBefore);
                m.put("shz_url", shzNameBefore != null ? "https://shz.al/~" + shzNameBefore : null);
                deleted.add(m);
            }
            List<TunnelEntry> remaining = new ArrayList<>();
            for (TunnelEntry entry : existing) {
                if (!entry.stopped) {
                    remaining.add(entry);
                }
            }
            if (remaining.isEmpty()) {
                tunnels.remove(port);
            } else {
                tunnels.put(port, remaining);
            }
            if (!boundRemoved.isEmpty()) {
                persistArgobinds();
                for (String[] nk : boundRemoved) {
                    Thread t = new Thread(() -> {
                        try {
                            deleteShzal(nk[0], nk[1]);
                        } catch (Exception ignored) {
                        }
                    }, "argo-shzal-delete");
                    t.setDaemon(true);
                    t.start();
                }
            }
            for (TunnelEntry entry : targets) {
                log("[TRACE-ARGO] 🗑️ 临时隧道已删除: " + entry.tunnelDomain);
            }
            return new RemoveResult(200, deleted.size(), null, deleted);
        }

        void shutdownAll() {
            for (List<TunnelEntry> list : new ArrayList<>(tunnels.values())) {
                for (TunnelEntry entry : list) {
                    entry.stopped = true;
                    if (entry.sock != null) {
                        try {
                            entry.sock.close();
                        } catch (Exception ignored) {
                        }
                    }
                    if (entry.quicConn != null) {
                        try {
                            entry.quicConn.close("tunnel removed");
                        } catch (Exception ignored) {
                        }
                    }
                    if (entry.runThread != null) {
                        entry.runThread.interrupt();
                    }
                }
            }
            tunnels.clear();
        }

        private void runLoop(TunnelEntry entry, String accountTag, byte[] tunnelSecret, byte[] tunnelId) {
            String origin = "http://127.0.0.1:" + entry.port;
            boolean pendingRegister = accountTag == null;   // 尚无凭据: KMODE 启动注册失败后转入守护
            // 🛡️ 连续失败计数提升为条目字段 entry.consecutiveFailures: 供 GET /api/argo 暴露给 Panel
            // (待注册条目保留启动失败那一轮的计数, 守护循环先退避再试)
            if (!pendingRegister) entry.consecutiveFailures = 0;
            int connIndex = 0;  // 注册索引轮换, 降低 edge 侧旧连接残留导致的注册拒绝
            while (!entry.stopped) {
                if (pendingRegister) {
                    // 🛡️ 尚无凭据: 复用重新注册路径, 注册成功才建连; 上一轮注册失败过则先按同一指数退避等待,
                    // 失败标 failed 但不设终态
                    if (entry.consecutiveFailures > 0) {
                        try {
                            Thread.sleep(argoBackoffSeconds(entry.consecutiveFailures) * 1000L);
                        } catch (InterruptedException e) {
                            break;
                        }
                    }
                    if (entry.stopped) break;
                    QuickTunnelInfo re = reregister(entry);
                    if (re != null) {
                        accountTag = re.accountTag;
                        tunnelSecret = re.secret;
                        tunnelId = re.tunnelId;
                        pendingRegister = false;
                        entry.consecutiveFailures = 0;
                        entry.quicFailures = 0;   // 注册失败不计入传输回退, 避免误降级
                        entry.status = "alive";
                        entry.lastError = null;
                        entry.lastErrorAt = null;
                        entry.lastRegisteredAt = argoNowIso();
                    } else {
                        entry.consecutiveFailures += 1;
                        if (!"failed".equals(entry.status)) {
                            entry.status = "failed";
                            if (entry.lastError == null) {
                                entry.lastError = "tunnel register failed";
                                entry.lastErrorAt = argoNowIso();
                            }
                        }
                        continue;
                    }
                }
                javax.net.ssl.SSLSocket sock = null;
                H2Connection conn = null;
                QuicConnection quicConn = null;
                try {
                    // 🔐 A-2: 默认校验 Cloudflare edge 证书; 自定义链路确需豁免时 KISAMA_EDGE_INSECURE=true
                    String edgeInsecure = DOTENV.get("KISAMA_EDGE_INSECURE");
                    boolean edgeVerifyCert = edgeInsecure == null || !edgeInsecure.equalsIgnoreCase("true");
                    if ("quic".equals(entry.transport)) {
                        // 🚦 QUIC 传输: UDP/7844, SNI quic.cftunnel.com, ALPN argotunnel;
                        // 空闲超时与 h2 共用 KISAMA_ARGO_IDLE_TIMEOUT (0=禁用时回落 QUIC 默认 30s)
                        long idleMs = ARGO_IDLE_TIMEOUT > 0 ? ARGO_IDLE_TIMEOUT * 1000L : 30000L;
                        quicConn = (QuicConnection) connectEdgeQuic(kisama.this, idleMs, edgeVerifyCert);
                        if (entry.stopped) {
                            try {
                                quicConn.close("tunnel removed");
                            } catch (Exception ignored) {
                            }
                            break;
                        }
                        entry.quicConn = quicConn;
                        connIndex = (connIndex + 1) % 4;
                        new QuicArgoSession(quicConn, origin, accountTag, tunnelSecret, tunnelId, connIndex).run();
                    } else {
                        sock = connectEdge(kisama.this);
                        if (entry.stopped) {
                            try {
                                sock.close();
                            } catch (Exception ignored) {
                            }
                            break;
                        }
                        entry.sock = sock;
                        connIndex = (connIndex + 1) % 4;
                        conn = new H2Connection(kisama.this, sock, origin, accountTag, tunnelSecret, tunnelId, connIndex);
                        conn.run();
                    }
                } catch (Exception e) {
                    if (!entry.stopped) {
                        logWarn("[TRACE-ARGO] ⚠️ 临时隧道连接中断: " + entry.tunnelDomain + " -> " + e.getMessage());
                        // 🛡️ 状态透明: 失败原因即时暴露 (failed 态不被降级覆盖)
                        if (!"failed".equals(entry.status)) {
                            entry.status = "reconnecting";
                        }
                        entry.lastError = argoTruncateError(e.getMessage() != null
                                ? e.getMessage() : e.getClass().getSimpleName());
                        entry.lastErrorAt = argoNowIso();
                    }
                } finally {
                    if (sock != null) {
                        try {
                            sock.close();
                        } catch (Exception ignored) {
                        }
                    }
                    if (quicConn != null) {
                        try {
                            quicConn.close("tunnel closed");
                        } catch (Exception ignored) {
                        }
                    }
                    entry.sock = null;
                    entry.quicConn = null;
                }
                if (entry.stopped) {
                    break;
                }
                // 🛡️ 守护计数: 本轮注册过=旧凭据仍有效; 未注册=凭据可能已被 Cloudflare 回收
                boolean registered = (conn != null && conn.registered) || (quicConn != null && quicConn.registered);
                if (registered) {
                    entry.consecutiveFailures = 0;
                    entry.quicFailures = 0;
                    entry.status = "alive";
                    entry.lastError = null;
                    entry.lastErrorAt = null;
                    entry.lastRegisteredAt = argoNowIso();
                } else {
                    entry.consecutiveFailures += 1;
                    if (!"failed".equals(entry.status)) {
                        entry.status = "reconnecting";
                    }
                    // 🚦 QUIC 连续失败达阈值: 自动回退 h2 (同一注册凭据无需重注册, UDP 被墙环境兜底;
                    // 回退只影响本条隧道, 重启进程恢复 QUIC)
                    if ("quic".equals(entry.transport)) {
                        entry.quicFailures += 1;
                        if (entry.quicFailures >= ARGO_REREGISTER_AFTER) {
                            entry.transport = "h2";
                            logWarn("[TRACE-ARGO] 🚦 " + entry.tunnelDomain + ": QUIC 连续 " + entry.quicFailures
                                    + " 轮建连失败, 已自动回退 h2 传输 (重启进程恢复 QUIC)");
                            entry.quicFailures = 0;
                        }
                    }
                    if (entry.consecutiveFailures >= ARGO_REREGISTER_AFTER) {
                        // 🛡️ 旧凭据已被 Cloudflare 回收: 重新注册换取新域名, 回调通知后继续新域名下的重连
                        QuickTunnelInfo re = reregister(entry);
                        if (re != null) {
                            accountTag = re.accountTag;
                            tunnelSecret = re.secret;
                            tunnelId = re.tunnelId;
                            entry.consecutiveFailures = 0;
                            entry.quicFailures = 0;   // 凭据类失败不计入传输回退, 避免误降级
                            entry.status = "alive";
                            entry.lastError = null;
                            entry.lastErrorAt = null;
                            entry.lastRegisteredAt = argoNowIso();
                        } else {
                            // 重新注册亦失败: 标 failed, 退避封顶低频巡检再试, 不永久停掉
                            if (!"failed".equals(entry.status)) {
                                entry.status = "failed";
                                if (entry.lastError == null) {
                                    entry.lastError = "tunnel re-register failed";
                                    entry.lastErrorAt = argoNowIso();
                                }
                            }
                            try {
                                Thread.sleep(argoBackoffSeconds(entry.consecutiveFailures) * 1000L);
                            } catch (InterruptedException e) {
                                break;
                            }
                        }
                    }
                }
                if (!entry.stopped) {
                    // 🛡️ 指数退避封顶: 连续失败越久等越久 (2s→300s), 无失败保持固定 2s 快速重连
                    long backoffMs = entry.consecutiveFailures > 0
                            ? argoBackoffSeconds(entry.consecutiveFailures) * 1000L : 2000L;
                    try {
                        Thread.sleep(backoffMs);
                    } catch (InterruptedException e) {
                        break;
                    }
                }
            }
        }

        // 🛡️ 重新注册快速隧道: 成功则更新 entry.tunnelDomain 并触发 onDomainChange 回调
        // (KMODE=2 自动再上报 shz.al / KMODE=1 自动重写域名文件)。成功返回新凭据。
        private QuickTunnelInfo reregister(TunnelEntry entry) {
            QuickTunnelInfo info;
            try {
                info = registerTunnel();
            } catch (Exception e) {
                // 尚无域名 = 启动注册失败后的守护重试 (而非凭据失效后的重新注册), 日志措辞区分
                logWarn(entry.tunnelDomain == null
                        ? "[TRACE-ARGO] ⚠️ 注册失败 (守护将按退避重试): " + e.getMessage()
                        : "[TRACE-ARGO] ⚠️ 重新注册失败: " + e.getMessage());
                return null;
            }
            String oldDomain = entry.tunnelDomain;
            String newDomain = info.hostname.startsWith("https://") ? info.hostname : "https://" + info.hostname;
            entry.tunnelDomain = newDomain;
            if (oldDomain == null) {
                // 首次注册补上 (启动时失败): 尚无 created_at, 取注册成功时间 (对齐 py 的 created_at 语义)
                if (entry.createdAt == null) {
                    entry.createdAt = java.time.Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS).toString();
                }
                log("[TRACE-ARGO] 🚀 临时隧道注册成功 (守护重试): " + newDomain);
            } else {
                log("[TRACE-ARGO] 🔁 临时隧道域名已更换: " + oldDomain + " -> " + newDomain);
            }
            // 0.6.8: 绑定隧道用逐条目回调 (按绑定名重报), 未绑定回落 manager 级回调 (KMODE 接线)
            java.util.function.BiConsumer<String, String> callback = entry.onDomainChange != null
                    ? entry.onDomainChange : onDomainChange;
            if (callback != null) {
                // 回调在独立线程执行: 上报网络耗时不阻塞重连循环, 异常不影响守护
                Thread t = new Thread(() -> {
                    try {
                        callback.accept(oldDomain, newDomain);
                    } catch (Exception ignored) {
                    }
                }, "argo-domain-change");
                t.setDaemon(true);
                t.start();
            }
            return info;
        }

        static final class TunnelEntry {
            // 🚦 本条隧道的边缘传输 ('h2'|'quic'); java11 端 0.7.1 移植后同构激活
            volatile String transport = "h2";
            volatile int quicFailures = 0;
            // 🛡️ 状态透明: status 三态 + 失败原因, 供 GET /api/argo 暴露给 Panel 灰显区分
            volatile String status = "alive";   // alive | reconnecting | failed
            volatile String lastError = null;
            volatile String lastErrorAt = null;
            volatile int consecutiveFailures = 0;
            volatile String lastRegisteredAt = null;
            // 🛡️ 非 final: 守护重新注册后域名会变化, list/remove 接口始终呈现最新域名;
            // KMODE 启动注册失败转入守护的条目创建时为 null, 注册成功后补写 (created_at = 注册成功时间, 对齐 py)
            volatile String tunnelDomain;
            final int port;
            volatile String createdAt;
            // 0.6.8 隧道来源: kmode=KMODE=1/2 启动自建 | api=/api/argo 动态创建 | restore=KSTORE 绑定恢复;
            // kmode 来源不进动态绑定体系 (不可 bind、不持久化, 防止两个位置管理同一隧道)
            volatile String source = "api";
            // 0.6.8 动态绑定 shz.al 上报 (docs/API.MD 十): null=未绑定; 绑定后换域名自动重报 (409->PUT 覆盖)
            volatile String shzName = null;
            volatile String shzKey = null;
            volatile boolean shzKeyExplicit = false;
            // 逐条目回调 (绑定隧道); null 时回落 manager 级 onDomainChange
            volatile java.util.function.BiConsumer<String, String> onDomainChange = null;
            volatile boolean stopped = false;
            volatile javax.net.ssl.SSLSocket sock = null;
            volatile QuicConnection quicConn = null;
            volatile Thread runThread = null;

            TunnelEntry(String tunnelDomain, int port, String createdAt) {
                this.tunnelDomain = tunnelDomain;
                this.port = port;
                this.createdAt = createdAt;
            }
        }

        static final class TunnelException extends Exception {
            final int status;
            final int port;

            TunnelException(int status, int port, String message) {
                super(message);
                this.status = status;
                this.port = port;
            }
        }

        static final class RemoveResult {
            final int status;
            final int deleted;
            final String message;
            final List<Map<String, Object>> tunnels;

            RemoveResult(int status, int deleted, String message, List<Map<String, Object>> tunnels) {
                this.status = status;
                this.deleted = deleted;
                this.message = message;
                this.tunnels = tunnels;
            }
        }
    }}
