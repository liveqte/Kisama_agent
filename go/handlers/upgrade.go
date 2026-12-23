package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/liveqte/kisama_agent/go/manager"
)

// 🔄 动态升级与重启 (0.7.3 起, docs/API.MD 十五) —— 路由层只做三件事: 解析入参、静态密钥
// 门禁、按 manager 包的结果回 JSON。校验 / 下载 / 落盘 / 交棒全在 manager 包 (协议的唯一定义处),
// 与 py/js/java/java11 的同名实现逐项对齐。

// staticKeyRequired 拦截 tempkey / MCP 持有者: 升级即替换运行代码, 权限对齐 exec, 仅控制端
// 静态密钥可调。DEBUG 模式不标 key_source, 视同静态 (与 exec 同级开放)。
func staticKeyRequired(c *gin.Context) bool {
	if source, _ := c.Get("key_source"); source == "temp" {
		c.JSON(http.StatusForbidden, gin.H{"status": "error", "code": "static_key_required",
			"message": "升级/重启仅接受控制端静态密钥签名 (tempkey / MCP 无权调用)"})
		return true
	}
	return false
}

func respondUpgradeError(c *gin.Context, err error) {
	var rejected *manager.Error
	if e, ok := err.(*manager.Error); ok {
		rejected = e
	}
	if rejected == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"status": "error", "code": "stage_failed", "message": err.Error()})
		return
	}
	c.JSON(rejected.Status, gin.H{"status": "error", "code": rejected.Code, "message": rejected.Message})
}

// unsupportedMode 在 alone 模式下拒绝升级 / 重启。门禁次序五端一致: 静态密钥 (403) → 模式 (409) → 入参 (422)。
func unsupportedMode(c *gin.Context) bool {
	if manager.Managed() {
		return false
	}
	c.JSON(http.StatusConflict, gin.H{"status": "error", "code": "unsupported_mode",
		"message": "当前为 --alone 单进程模式, 不支持在线升级/重启; 去掉 --alone 以管理器模式启动"})
	return true
}

// GetUpgradeStatus 返回升级状态: mode / 当前版本 / 进行中的切换 / 最近一次结果 / 数据目录与暂存路径。
func GetUpgradeStatus(agentVersion string) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.JSON(http.StatusOK, manager.Status(agentVersion))
	}
}

// PostUpgrade 触发升级: 同步完成校验与暂存后响应, 随后退出交棒; 管理器负责落位、健康门控与
// 失败回滚 (异步, 结果查 GetUpgradeStatus)。
func PostUpgrade(agentVersion string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if staticKeyRequired(c) {
			return
		}
		var req manager.UpgradeRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			if unsupportedMode(c) {
				return
			}
			c.JSON(http.StatusUnprocessableEntity, gin.H{"status": "error", "code": "invalid_request",
				"message": "请求体必须是 JSON 对象: " + err.Error()})
			return
		}
		result, err := manager.Stage(req, agentVersion)
		if err != nil {
			respondUpgradeError(c, err)
			return
		}
		if result["result"] == "switching" {
			manager.RequestExit(manager.ExitSwitch)
		}
		c.JSON(http.StatusOK, result)
	}
}

// PostRestart 请求管理器重启本进程 (响应后退出交棒); 非管理器模式无法自重启。
func PostRestart() gin.HandlerFunc {
	return func(c *gin.Context) {
		if staticKeyRequired(c) {
			return
		}
		if unsupportedMode(c) {
			return
		}
		manager.RequestExit(manager.ExitRestart)
		c.JSON(http.StatusOK, gin.H{"status": "ok", "mode": "managed", "result": "restarting"})
	}
}
