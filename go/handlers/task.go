package handlers

import (
	"bytes"
	"context"
	"fmt"
	"net/http"
	"os/exec"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/liveqte/kisama_agent/go/config"
	"github.com/liveqte/kisama_agent/go/models"
	"github.com/robfig/cron/v3"
)

// TaskManager manages one-time and cron tasks
type TaskManager struct {
	mu                sync.RWMutex
	launchMu          sync.Mutex // 启动任务执行串行锁 (boot/POST/manual 互斥)
	onetimeLaunching  atomic.Bool
	oneTimeTasks      []string
	cronTasks         map[string]string
	cronEntries       map[string]cron.EntryID
	cronRunner        *cron.Cron
	oneTimeTaskLogs   []models.TaskLogEntry
	cronTaskLogs      []models.TaskLogEntry
	maxLogSize        int
	cronActive        bool
	lastExecutionTime time.Time
	store             *taskStore
}

var taskManager *TaskManager

// InitTaskManager initializes the task manager
func InitTaskManager(maxLogSize int) {
	taskManager = &TaskManager{
		oneTimeTasks:    []string{},
		cronTasks:       make(map[string]string),
		cronEntries:     make(map[string]cron.EntryID),
		cronRunner:      cron.New(),
		oneTimeTaskLogs: []models.TaskLogEntry{},
		cronTaskLogs:    []models.TaskLogEntry{},
		maxLogSize:      maxLogSize,
		cronActive:      false,
	}

	// 💾 持久化恢复 (0.5.7, docs/API.MD 7.1): 文件缺失/损坏一律安全降级为空表, 绝不影响启动
	taskManager.store = initTaskStore()
	restoredOnetime, restoredCron := taskManager.store.load()
	if len(restoredOnetime) > 0 {
		taskManager.oneTimeTasks = restoredOnetime
	}
	if len(restoredCron) > 0 {
		taskManager.cronTasks = restoredCron
		taskManager.registerCronEntries()
	}

	// 恢复出的启动任务后台执行一次 (不阻塞 HTTP 就绪); 后续 POST 按
	// "新表出现新身份才执行整表" 语义决定是否触发 (docs/API.MD 7.1.5)
	if len(taskManager.oneTimeTasks) > 0 {
		go func() {
			taskManager.runOnetimeTasksOnce()
		}()
	}
}

// GetOneTimeTasks retrieves one-time tasks
func GetOneTimeTasks(c *gin.Context) {
	taskManager.mu.RLock()
	defer taskManager.mu.RUnlock()

	response := models.OneTimeTaskResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(taskManager.oneTimeTasks),
		Tasks:        taskManager.oneTimeTasks,
	}

	c.JSON(http.StatusOK, response)
}

// SetOneTimeTasks sets and executes one-time tasks
func SetOneTimeTasks(c *gin.Context) {
	var req models.OneTimeTaskSetRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	// 串行锁覆盖: 旧表副本→规范化→身份差集→替换当前表→落盘→条件执行整表
	taskManager.launchMu.Lock()
	defer taskManager.launchMu.Unlock()

	taskManager.mu.Lock()
	oldTasks := append([]string{}, taskManager.oneTimeTasks...)
	// 🪪 0.6.2: 身份感知规范化盖章 (响应回显规范化后的表, 面板以回显为准)
	normalizedOne := []string{}
	if len(req) > 0 {
		normalizedOne = normalizeOnetimeTasks(req, oldTasks, time.Now().UnixMilli())
	}
	needsLaunch := len(normalizedOne) > 0 && onetimeNeedsLaunch(oldTasks, normalizedOne)
	taskManager.oneTimeTasks = models.OneTimeTaskSetRequest(normalizedOne)
	curOne := append([]string{}, taskManager.oneTimeTasks...)
	curCron := make(map[string]string, len(taskManager.cronTasks))
	for k, v := range taskManager.cronTasks {
		curCron[k] = v
	}
	taskManager.mu.Unlock()

	// 💾 先落盘, 再按需执行整张新表 (docs/API.MD 7.1.5)
	persisted := taskManager.store.save(curOne, curCron)
	executed := make([]models.ExecutedTask, 0)
	if needsLaunch {
		executed = taskManager.runOnetimeTasksLocked()
	}

	response := models.OneTimeTaskSetResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(normalizedOne),
		Tasks:        normalizedOne,
		Executed:     executed,
		Persisted:    persisted,
	}

	c.JSON(http.StatusOK, response)
}

// runOnetimeTasksOnce 执行当前全部启动任务并写日志 (获取串行锁)
func (tm *TaskManager) runOnetimeTasksOnce() []models.ExecutedTask {
	tm.launchMu.Lock()
	defer tm.launchMu.Unlock()
	return tm.runOnetimeTasksLocked()
}

// runOnetimeTasksLocked 在已持有 launchMu 的前提下执行当前整张启动任务表
func (tm *TaskManager) runOnetimeTasksLocked() []models.ExecutedTask {
	tm.mu.RLock()
	tasks := make([]string, len(tm.oneTimeTasks))
	copy(tasks, tm.oneTimeTasks)
	tm.mu.RUnlock()

	raw := tm.executeOnetimeSnapshot(tasks)
	results := make([]models.ExecutedTask, 0, len(raw))
	for i, r := range raw {
		results = append(results, models.ExecutedTask{
			Index:    i,
			Cmd:      r.cmd,
			ExitCode: r.exitCode,
			Output:   r.output,
			Status:   r.status,
		})
	}
	return results
}

// onetimeRunResult 内部共享执行结果 (含 timeout 字段供手动触发映射)
type onetimeRunResult struct {
	cmd      string
	exitCode int
	output   string
	timeout  bool
	status   string
}

// executeOnetimeSnapshot 逐条执行启动任务快照并写日志环; 调用方须持有 launchMu
func (tm *TaskManager) executeOnetimeSnapshot(tasks []string) []onetimeRunResult {
	tm.onetimeLaunching.Store(true)
	defer tm.onetimeLaunching.Store(false)

	results := make([]onetimeRunResult, 0, len(tasks))
	for _, cmd := range tasks {
		result := executeTask(cmd)
		status := "error"
		if result.Timeout {
			status = "timeout"
		} else if result.ExitCode == 0 {
			status = "ok"
		}
		results = append(results, onetimeRunResult{
			cmd:      cmd,
			exitCode: result.ExitCode,
			output:   result.Output,
			timeout:  result.Timeout,
			status:   status,
		})
		tm.logTask(models.TaskLogEntry{
			Timestamp: time.Now().Format(time.RFC3339),
			Cmd:       cmd,
			Output:    result.Output,
			ExitCode:  result.ExitCode,
			Type:      "onetime",
		})
	}
	return results
}

// GetCronTasks retrieves cron tasks
func GetCronTasks(c *gin.Context) {
	taskManager.mu.RLock()
	defer taskManager.mu.RUnlock()

	response := models.CronTaskResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(taskManager.cronTasks),
		Tasks:        taskManager.cronTasks,
	}

	c.JSON(http.StatusOK, response)
}

// SetCronTasks sets cron tasks
// SetCronTasks sets cron tasks
func SetCronTasks(c *gin.Context) {
	var req models.CronTaskRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	taskManager.mu.Lock()
	defer taskManager.mu.Unlock()

	// Clear tasks if empty
	if len(req) == 0 {
		taskManager.cronTasks = make(map[string]string)

		// 🔧 S2 修复 (0.6.2, kisama_app TC-34): 清空必须整表摘除调度项并停表。
		// 旧实现只清任务表+落盘、不触碰 cronEntries/cronRunner, 已删任务在内存
		// 调度器中继续按原表达式触发 (表净/调度器脏, 仅进程重启可清除, TC-34
		// 实测删除后 37h+ 仍每分钟执行)
		taskManager.registerCronEntries()

		// 🚀 核心修复：清空时必须明确告知测试脚本 status="ok" 且 count=0
		c.JSON(http.StatusOK, models.CronTaskResponse{
			BaseResponse: models.BaseResponse{Status: "ok"},
			Count:        0,
			Tasks:        make(map[string]string),
			Persisted:    taskManager.store.save(taskManager.oneTimeTasks, taskManager.cronTasks),
		})
		return
	}

	// Add new cron tasks
	// 🪪 0.6.2: 身份感知规范化盖章 (响应回显规范化后的表)
	normalizedCron := normalizeCronTasks(req, taskManager.cronTasks, time.Now().UnixMilli())
	taskManager.cronTasks = normalizedCron
	req = normalizedCron
	taskManager.registerCronEntries()

	response := models.CronTaskResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(req),
		Tasks:        req,
		Persisted:    taskManager.store.save(taskManager.oneTimeTasks, taskManager.cronTasks),
	}

	c.JSON(http.StatusOK, response)
}

// registerCronEntries 依据 cronTasks 重建 robfig/cron 调度项 (调用方需持有 mu 或处于初始化阶段)
func (tm *TaskManager) registerCronEntries() {
	// Stop existing cron tasks
	for _, entryID := range tm.cronEntries {
		tm.cronRunner.Remove(entryID)
	}
	tm.cronEntries = make(map[string]cron.EntryID)

	for schedule, cmd := range tm.cronTasks {
		cronCmd := cmd
		entryID, err := tm.cronRunner.AddFunc(schedule, func() {
			result := executeTask(cronCmd)
			tm.logTask(models.TaskLogEntry{
				Timestamp: time.Now().Format(time.RFC3339),
				Cmd:       cronCmd,
				Output:    result.Output,
				ExitCode:  result.ExitCode,
				Type:      "cron",
				Cron:      schedule,
			})
		})

		if err == nil {
			tm.cronEntries[schedule] = entryID
		}
	}

	if len(tm.cronEntries) > 0 {
		tm.cronActive = true
		tm.cronRunner.Start()
	} else {
		// 🔧 S2 (0.6.2): 调度集为空时同步熄火——清 active 标志并停 runner。
		// 清空路径与恢复路径都经由本函数, 状态接口不再出现"表净调度器脏";
		// robfig/cron Stop 后可再次 Start (run 循环重启时重算全部 Next)
		tm.cronActive = false
		tm.cronRunner.Stop()
	}
}

// GetTaskStatus retrieves task status
func GetTaskStatus(c *gin.Context) {
	taskManager.mu.RLock()
	defer taskManager.mu.RUnlock()

	response := models.TaskStatusResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
	}

	response.OneTime.Pending = taskManager.onetimeLaunching.Load()
	response.OneTime.Count = len(taskManager.oneTimeTasks)
	response.Cron.Active = taskManager.cronActive
	response.Cron.Count = len(taskManager.cronTasks)
	response.Cron.CheckInterval = config.Get().CronCheckInterval

	enabled, storePath, lastSavedAt := taskManager.store.statusSnapshot()
	response.Persistence.Enabled = enabled
	response.Persistence.StorePath = storePath
	response.Persistence.LastSavedAt = lastSavedAt

	c.JSON(http.StatusOK, response)
}

// GetOneTimeTaskLogs retrieves one-time task logs
func GetOneTimeTaskLogs(c *gin.Context) {
	limit := 50
	if l := c.Query("limit"); l != "" {
		fmt.Sscanf(l, "%d", &limit)
	}

	taskManager.mu.RLock()
	logs := taskManager.oneTimeTaskLogs
	taskManager.mu.RUnlock()

	if len(logs) > limit {
		logs = logs[len(logs)-limit:]
	}

	response := models.TaskLogResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(logs),
		Logs:         logs,
	}

	c.JSON(http.StatusOK, response)
}

// GetCronTaskLogs retrieves cron task logs
func GetCronTaskLogs(c *gin.Context) {
	limit := 50
	if l := c.Query("limit"); l != "" {
		fmt.Sscanf(l, "%d", &limit)
	}

	taskManager.mu.RLock()
	logs := taskManager.cronTaskLogs
	taskManager.mu.RUnlock()

	if len(logs) > limit {
		logs = logs[len(logs)-limit:]
	}

	response := models.TaskLogResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Count:        len(logs),
		Logs:         logs,
	}

	c.JSON(http.StatusOK, response)
}

// ClearOneTimeTaskLogs clears one-time task logs
func ClearOneTimeTaskLogs(c *gin.Context) {
	taskManager.mu.Lock()
	taskManager.oneTimeTaskLogs = []models.TaskLogEntry{}
	taskManager.mu.Unlock()

	response := models.ClearedLogResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Cleared:      "onetime",
	}

	c.JSON(http.StatusOK, response)
}

// ClearCronTaskLogs clears cron task logs
func ClearCronTaskLogs(c *gin.Context) {
	taskManager.mu.Lock()
	taskManager.cronTaskLogs = []models.TaskLogEntry{}
	taskManager.mu.Unlock()

	response := models.ClearedLogResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
		Cleared:      "cron",
	}

	c.JSON(http.StatusOK, response)
}

// GetTaskLogSummary retrieves task log summary
func GetTaskLogSummary(c *gin.Context) {
	taskManager.mu.RLock()
	oneTimeLogs := taskManager.oneTimeTaskLogs
	cronLogs := taskManager.cronTaskLogs
	taskManager.mu.RUnlock()

	response := models.TaskLogSummaryResponse{
		BaseResponse: models.BaseResponse{Status: "ok"},
	}

	response.OneTime.TotalLogged = len(oneTimeLogs)
	response.OneTime.MaxCapacity = taskManager.maxLogSize
	for _, log := range oneTimeLogs {
		if log.ExitCode == 0 {
			response.OneTime.RecentSuccess++
		} else {
			response.OneTime.RecentFailed++
		}
	}

	response.Cron.TotalLogged = len(cronLogs)
	response.Cron.MaxCapacity = taskManager.maxLogSize
	for _, log := range cronLogs {
		if log.ExitCode == 0 {
			response.Cron.RecentSuccess++
		} else {
			response.Cron.RecentFailed++
		}
	}

	c.JSON(http.StatusOK, response)
}

// ExecuteOneTimeTasks forcefully executes all one-time tasks
func ExecuteOneTimeTasks(c *gin.Context) {
	taskManager.launchMu.Lock()
	defer taskManager.launchMu.Unlock()

	taskManager.mu.RLock()
	tasks := append([]string{}, taskManager.oneTimeTasks...)
	taskManager.mu.RUnlock()

	// 无条件执行整表; 执行结果落 /api/task/log/onetime 日志环 (S3 0.6.2)
	raw := taskManager.executeOnetimeSnapshot(tasks)
	results := make([]ExecutedTask, 0, len(raw))
	for _, r := range raw {
		results = append(results, ExecutedTask{
			Cmd:      r.cmd,
			ExitCode: r.exitCode,
			Output:   r.output,
			Timeout:  r.timeout,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"status":   "ok",
		"executed": len(results),
		"results":  results,
	})
}

// Helper structures and functions

// TaskResult represents the result of task execution
type TaskResult struct {
	Output   string
	ExitCode int
	Timeout  bool
}

// ExecutedTask represents an executed task
type ExecutedTask struct {
	Cmd      string `json:"cmd"`
	ExitCode int    `json:"exitcode"`
	Output   string `json:"output"`
	Timeout  bool   `json:"timeout"`
}

// executeTask executes a single task
func executeTask(cmd string) TaskResult {
	cfg := config.Get()
	ctx, cancel := context.WithTimeout(context.Background(), time.Duration(cfg.ExecTimeout)*time.Second)
	defer cancel()

	// Use shell to execute command (平台自适应：Unix /bin/sh，Windows cmd.exe)
	execCmd := shellCommand(ctx, cmd)

	var stdout, stderr bytes.Buffer
	execCmd.Stdout = &stdout
	execCmd.Stderr = &stderr

	err := execCmd.Run()
	exitCode := 0
	timeout := false

	if err != nil {
		if ctx.Err() == context.DeadlineExceeded {
			exitCode = 124
			timeout = true
		} else if exitErr, ok := err.(*exec.ExitError); ok {
			exitCode = exitErr.ExitCode()
		} else {
			exitCode = -1
		}
	}

	output := stdout.String()
	if stderr.String() != "" {
		output += stderr.String()
	}

	return TaskResult{
		Output:   output,
		ExitCode: exitCode,
		Timeout:  timeout,
	}
}

// logTask logs a task execution
func (tm *TaskManager) logTask(entry models.TaskLogEntry) {
	tm.mu.Lock()
	defer tm.mu.Unlock()

	if entry.Type == "onetime" {
		tm.oneTimeTaskLogs = append(tm.oneTimeTaskLogs, entry)
		if len(tm.oneTimeTaskLogs) > tm.maxLogSize {
			tm.oneTimeTaskLogs = tm.oneTimeTaskLogs[1:]
		}
	} else if entry.Type == "cron" {
		tm.cronTaskLogs = append(tm.cronTaskLogs, entry)
		if len(tm.cronTaskLogs) > tm.maxLogSize {
			tm.cronTaskLogs = tm.cronTaskLogs[1:]
		}
	}
}
