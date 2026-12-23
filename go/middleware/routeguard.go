package middleware

import (
	"net"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/logger"
)

// RouteGuardMiddleware 0.7.3 扫描面收敛：未挂载路由的路径不再返回任何 HTTP 字节
// （此前为认证中间件的 401 "Missing auth headers" 或 gin 默认 404），而是劫持底层
// TCP 连接、以 SO_LINGER(0) 直接 Close 触发 RST 复位 —— 纯 SYN 端口扫描叠加应用层
// 粗探的扫描器在该路径上拿不到可识别的 HTTP 协议指纹，抬高服务被发现为 HTTP 的成本。
//
// 判定口径（方法无关）：请求路径能命中任意一条已注册路由模式（含 :param 单段与
// *wildcard 尾段通配）即放行原链路 —— 401 / 404 / 405 / 301 尾斜杠重定向 / CORS 204
// 等既有行为零变化；仅 gin 路由树完全匹配不到的路径做 RST。/ 未挂载任何路由，
// 自然落入 RST 范围（Owner 指定目标）。
//
// kst-dev 等外部宿主以库形态集成时同理：宿主 mux 只把 /api/ 与 /health 转发进本
// 引擎（均已注册），宿主自身的 / 等路径由宿主处理，根本到不了本 guard。
// 每次请求实时遍历 engine.Routes() 而非启动时缓存：保持 Router() 契约 —— 宿主在
// Start 后追加的路由同样受保护，不会被误断。
func RouteGuardMiddleware(engine *gin.Engine) gin.HandlerFunc {
	return func(c *gin.Context) {
		if engineRouteMatched(engine, c.Request.URL.Path) {
			c.Next()
			return
		}
		rstDisconnect(c)
	}
}

// engineRouteMatched 与 HTTP 方法无关地判断 path 是否命中引擎内任意已注册路由模式。
// 方法不匹配的已挂载路径（如对 GET-only 路由发 DELETE）同样放行，保持 gin 原生
// NoRoute 404 / 认证 401 行为，避免误伤。
func engineRouteMatched(engine *gin.Engine, path string) bool {
	for _, route := range engine.Routes() {
		if routePatternMatches(route.Path, path) {
			return true
		}
	}
	return false
}

// routePatternMatches 按 httprouter 语义匹配：静态段全等、:param 段匹配任意非空
// 单段、*name 尾段匹配任意剩余部分。分段以 '/' 切分并忽略空段，因此尾随与连续
// 斜杠天然归一到与注册形态一致的段序列（"/api/x/" 与 "/api//x" 均命中 "/api/x"）。
func routePatternMatches(pattern, path string) bool {
	pSegs := splitPathSegs(pattern)
	sSegs := splitPathSegs(path)
	if len(pSegs) == 0 {
		return len(sSegs) == 0
	}
	wildcard := strings.HasPrefix(pSegs[len(pSegs)-1], "*")
	if wildcard {
		if len(sSegs) < len(pSegs)-1 {
			return false
		}
	} else if len(sSegs) != len(pSegs) {
		return false
	}
	for i, pSeg := range pSegs {
		if wildcard && i == len(pSegs)-1 {
			return true
		}
		if strings.HasPrefix(pSeg, ":") {
			continue
		}
		if pSeg != sSegs[i] {
			return false
		}
	}
	return true
}

func splitPathSegs(p string) []string {
	return strings.FieldsFunc(p, func(r rune) bool { return r == '/' })
}

// rstDisconnect 劫持连接并以 RST 断开，不产生任何 HTTP 响应字节。
// 不可 Hijack 的 writer（httptest.Recorder 等测试环境）回落为普通 404 中止，
// 保证测试与异常宿主下行为可预期。
func rstDisconnect(c *gin.Context) {
	defer func() {
		if recover() != nil {
			c.AbortWithStatus(http.StatusNotFound)
		}
	}()
	hj, ok := c.Writer.(http.Hijacker)
	if !ok {
		c.AbortWithStatus(http.StatusNotFound)
		return
	}
	conn, _, err := hj.Hijack()
	if err != nil {
		c.AbortWithStatus(http.StatusNotFound)
		return
	}
	// 先 Abort 停掉后续中间件与 noRoute 处理器，再断连
	c.Abort()
	if tcpConn, ok := conn.(*net.TCPConn); ok {
		// SO_LINGER{on,0}: Close 立即发送 RST 并丢弃收发缓冲，客户端读不到任何字节
		_ = tcpConn.SetLinger(0)
	}
	_ = conn.Close()
	logger.Debugf("Route guard: RST on unmounted path %s %s", c.Request.Method, c.Request.URL.Path)
}
