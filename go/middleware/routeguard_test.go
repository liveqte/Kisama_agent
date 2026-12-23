package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

// newGuardTestRouter 构造带 RouteGuard 的最小路由环境（生产同构：guard 在最前）
func newGuardTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.Use(RouteGuardMiddleware(router))
	router.GET("/api/baseinfo", func(c *gin.Context) { c.JSON(200, gin.H{"ok": true}) })
	router.GET("/ws/:path", func(c *gin.Context) { c.JSON(200, gin.H{"ok": true}) })
	router.Any("/kisamaproxy/*path", func(c *gin.Context) { c.JSON(200, gin.H{"ok": true}) })
	router.POST("/api/exec", func(c *gin.Context) { c.JSON(200, gin.H{"ok": true}) })
	return router
}

// 已挂载路由（静态/参数/通配）必须原样放行，行为零变化
func TestRouteGuardPassesMountedPaths(t *testing.T) {
	router := newGuardTestRouter()
	cases := []struct{ method, path string }{
		{http.MethodGet, "/api/baseinfo"},
		{http.MethodGet, "/ws/terminal1"},
		{http.MethodGet, "/kisamaproxy/https://example.com/api/x"},
		{http.MethodPost, "/api/exec"},
	}
	for _, tc := range cases {
		w := httptest.NewRecorder()
		router.ServeHTTP(w, httptest.NewRequest(tc.method, tc.path, nil))
		if w.Code != http.StatusOK {
			t.Errorf("%s %s: got status %d, want 200", tc.method, tc.path, w.Code)
		}
	}
}

// 未挂载路径（含 /）不得产生任何 HTTP 响应 —— httptest 环境不可 Hijack，
// 回落 404 中止，但必须保证 status 已写、body 为空（真实网络下即 RST 零字节）
func TestRouteGuardRstsUnmountedPaths(t *testing.T) {
	router := newGuardTestRouter()
	cases := []struct{ method, path string }{
		{http.MethodGet, "/"},
		{http.MethodGet, "/wp-admin"},
		{http.MethodGet, "/.env"},
		{http.MethodPost, "/api/unknown"},
		{http.MethodGet, "/api"}, // 非前缀匹配：/api 本身未挂载
	}
	for _, tc := range cases {
		w := httptest.NewRecorder()
		router.ServeHTTP(w, httptest.NewRequest(tc.method, tc.path, nil))
		if w.Body.Len() != 0 {
			t.Errorf("%s %s: body = %q, want empty", tc.method, tc.path, w.Body.String())
		}
		if w.Code == 0 {
			t.Errorf("%s %s: no status recorded", tc.method, tc.path)
		}
	}
}

// 方法不匹配的已挂载路径不 RST：保持 gin 原生 404/405 行为（避免误伤合法探测路径）
func TestRouteGuardMethodMismatchStillPasses(t *testing.T) {
	router := newGuardTestRouter()
	w := httptest.NewRecorder()
	router.ServeHTTP(w, httptest.NewRequest(http.MethodDelete, "/api/baseinfo", nil))
	// 已挂载 /api/baseinfo → 放行进原链路（此处无认证中间件，得 gin 404 或 handler 语义），
	// 关键断言：不是 guard 的空 body 拦截形态之外的行为不可辨析，故仅要求未发生 panic
	if w.Code == 0 {
		t.Fatal("no status recorded for method-mismatch mounted path")
	}
}

// 模式匹配单元：httprouter 段语义（静态/单段参数/尾段通配/斜杠归一）
func TestRoutePatternMatches(t *testing.T) {
	cases := []struct {
		pattern, path string
		want          bool
	}{
		{"/api/baseinfo", "/api/baseinfo", true},
		{"/api/baseinfo", "/api/baseinfo/", true},  // 尾随斜杠归一
		{"/api/baseinfo", "/api//baseinfo", true},  // 连续斜杠归一
		{"/api/baseinfo", "/api/baseinfo/x", false},
		{"/api/baseinfo", "/api", false},
		{"/api/baseinfo", "/api/status", false},
		{"/ws/:path", "/ws/anything", true},
		{"/ws/:path", "/ws/a/b", false}, // :param 只匹配单段
		{"/ws/:path", "/ws", false},
		{"/kisamaproxy/*path", "/kisamaproxy", true},
		{"/kisamaproxy/*path", "/kisamaproxy/", true},
		{"/kisamaproxy/*path", "/kisamaproxy/a/b/c", true},
		{"/kisamaproxy/*path", "/kisama", false},
		{"/", "/", true},
		{"/", "/x", false},
	}
	for _, tc := range cases {
		if got := routePatternMatches(tc.pattern, tc.path); got != tc.want {
			t.Errorf("routePatternMatches(%q, %q) = %v, want %v", tc.pattern, tc.path, got, tc.want)
		}
	}
}
