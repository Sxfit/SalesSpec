package com.enterprise.backend.common.scheduler;

import com.enterprise.backend.common.messaging.MessageProducerService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 定时任务调度服务
 *
 * 提供系统定时任务的调度执行,
 * 支持多时区配置、任务监控、手动触发。
 * 当未启用 RabbitMQ（spring.rabbitmq.enabled!=true）时，消息发送不执行。
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
public class ScheduledTaskService {

    @Autowired(required = false)
    private MessageProducerService messageProducerService;

    private final AtomicBoolean aiCrawlerEnabled = new AtomicBoolean(true);
    private final AtomicBoolean autoAssignEnabled = new AtomicBoolean(true);
    private final AtomicBoolean recycleEnabled = new AtomicBoolean(true);
    private final AtomicBoolean todoReminderEnabled = new AtomicBoolean(true);

    // ==================== AI 爬虫定时任务 ====================

    /**
     * AI爬虫定时任务
     * 每天凌晨 2:00 (中国时区) 执行
     */
    @Scheduled(cron = "0 0 2 * * ?", zone = "Asia/Shanghai")
    public void aiCrawlerTask() {
        if (!aiCrawlerEnabled.get()) {
            log.info("AI爬虫任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过 AI 爬虫定时任务");
            return;
        }

        log.info("AI爬虫定时任务开始执行: {}", LocalDateTime.now());
        try {
            // 发送AI爬虫任务消息
            messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString(),
                    "source", "narrow-door" // 窄门
            ));
            messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString(),
                    "source", "hongcan" // 红餐
            ));
            log.info("AI爬虫定时任务执行成功");
        } catch (Exception e) {
            log.error("AI爬虫定时任务执行失败", e);
        }
    }

    /**
     * AI爬虫定时任务(海外源)
     * 每天凌晨 4:00 (中国时区) 执行
     */
    @Scheduled(cron = "0 0 4 * * ?", zone = "Asia/Shanghai")
    public void aiCrawlerOverseasTask() {
        if (!aiCrawlerEnabled.get()) {
            log.info("海外AI爬虫任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过海外 AI 爬虫定时任务");
            return;
        }

        log.info("海外AI爬虫定时任务开始执行: {}", LocalDateTime.now());
        try {
            // 海外数据源
            messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString(),
                    "source", "dianping-overseas" // 大众点评海外站
            ));
            messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString(),
                    "source", "foodpanda" // foodpanda
            ));
            messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString(),
                    "source", "uber-eats" // Uber Eats
            ));
            log.info("海外AI爬虫定时任务执行成功");
        } catch (Exception e) {
            log.error("海外AI爬虫定时任务执行失败", e);
        }
    }

    // ==================== 自动分配定时任务 ====================

    /**
     * 自动分配定时任务
     * 每5分钟执行一次
     */
    @Scheduled(fixedRate = 300000)
    public void autoAssignTask() {
        if (!autoAssignEnabled.get()) {
            log.info("自动分配任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过自动分配定时任务");
            return;
        }

        log.debug("自动分配定时任务执行: {}", LocalDateTime.now());
        try {
            // 发送自动分配任务消息
            messageProducerService.sendAssignmentTask("assignment.auto", java.util.Map.of(
                    "taskType", "SCHEDULED",
                    "triggerTime", LocalDateTime.now().toString()
            ));
        } catch (Exception e) {
            log.error("自动分配定时任务执行失败", e);
        }
    }

    // ==================== 线索回收定时任务 ====================

    /**
     * 线索回收定时任务
     * 每天凌晨 1:00 (中国时区) 执行
     */
    @Scheduled(cron = "0 0 1 * * ?", zone = "Asia/Shanghai")
    public void leadRecycleTask() {
        if (!recycleEnabled.get()) {
            log.info("线索回收任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过线索回收定时任务");
            return;
        }

        log.info("线索回收定时任务开始执行: {}", LocalDateTime.now());
        try {
            // 发送回收任务消息,检查24小时未跟进的线索
            messageProducerService.sendRecycleTask(24);
            log.info("线索回收定时任务执行成功");
        } catch (Exception e) {
            log.error("线索回收定时任务执行失败", e);
        }
    }

    /**
     * 线索回收定时任务(高频检查)
     * 每小时执行一次,检查超时未跟进的线索
     */
    @Scheduled(cron = "0 0 * * * ?", zone = "Asia/Shanghai")
    public void leadRecycleHourlyTask() {
        if (!recycleEnabled.get()) {
            log.info("高频线索回收任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过高频线索回收定时任务");
            return;
        }

        log.debug("高频线索回收定时任务执行: {}", LocalDateTime.now());
        try {
            // 每小时检查一次超时线索(2小时超时)
            messageProducerService.sendRecycleTask(2);
        } catch (Exception e) {
            log.error("高频线索回收定时任务执行失败", e);
        }
    }

    // ==================== 待办提醒定时任务 ====================

    /**
     * 待办提醒定时任务
     * 每小时执行一次
     */
    @Scheduled(cron = "0 0 * * * ?", zone = "Asia/Shanghai")
    public void todoReminderTask() {
        if (!todoReminderEnabled.get()) {
            log.info("待办提醒任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过待办提醒定时任务");
            return;
        }

        log.debug("待办提醒定时任务执行: {}", LocalDateTime.now());
        try {
            // 发送待办提醒消息
            LocalDateTime reminderTime = LocalDateTime.now().plusHours(1);
            messageProducerService.sendNotification("notification.todo.reminder", java.util.Map.of(
                    "taskType", "REMINDER",
                    "reminderTime", reminderTime.toString()
            ));
        } catch (Exception e) {
            log.error("待办提醒定时任务执行失败", e);
        }
    }

    /**
     * 待办提醒定时任务(每日检查)
     * 每天早上 9:00 (中国时区) 执行
     */
    @Scheduled(cron = "0 0 9 * * ?", zone = "Asia/Shanghai")
    public void todoDailyReminderTask() {
        if (!todoReminderEnabled.get()) {
            log.info("每日待办提醒任务已禁用");
            return;
        }
        if (messageProducerService == null) {
            log.debug("消息模块未启用，跳过每日待办提醒定时任务");
            return;
        }

        log.info("每日待办提醒定时任务开始执行: {}", LocalDateTime.now());
        try {
            // 发送今日待办提醒
            messageProducerService.sendNotification("notification.todo.reminder", java.util.Map.of(
                    "taskType", "DAILY",
                    "reminderDate", LocalDateTime.now().toLocalDate().toString()
            ));
            log.info("每日待办提醒定时任务执行成功");
        } catch (Exception e) {
            log.error("每日待办提醒定时任务执行失败", e);
        }
    }

    // ==================== 任务控制方法 ====================

    /**
     * 启用/禁用 AI 爬虫任务
     */
    public void setAiCrawlerEnabled(boolean enabled) {
        aiCrawlerEnabled.set(enabled);
        log.info("AI爬虫任务已{}", enabled ? "启用" : "禁用");
    }

    /**
     * 启用/禁用自动分配任务
     */
    public void setAutoAssignEnabled(boolean enabled) {
        autoAssignEnabled.set(enabled);
        log.info("自动分配任务已{}", enabled ? "启用" : "禁用");
    }

    /**
     * 启用/禁用线索回收任务
     */
    public void setRecycleEnabled(boolean enabled) {
        recycleEnabled.set(enabled);
        log.info("线索回收任务已{}", enabled ? "启用" : "禁用");
    }

    /**
     * 启用/禁用待办提醒任务
     */
    public void setTodoReminderEnabled(boolean enabled) {
        todoReminderEnabled.set(enabled);
        log.info("待办提醒任务已{}", enabled ? "启用" : "禁用");
    }

    /**
     * 获取所有任务状态
     */
    public java.util.Map<String, Boolean> getTaskStatus() {
        return java.util.Map.of(
                "aiCrawler", aiCrawlerEnabled.get(),
                "autoAssign", autoAssignEnabled.get(),
                "recycle", recycleEnabled.get(),
                "todoReminder", todoReminderEnabled.get()
        );
    }

    /**
     * 手动触发 AI 爬虫任务
     */
    public void triggerAiCrawler(String source) {
        if (messageProducerService == null) {
            log.warn("消息模块未启用，无法手动触发 AI 爬虫任务");
            return;
        }
        log.info("手动触发AI爬虫任务: source={}", source);
        messageProducerService.sendAITask("ai-task.crawler", java.util.Map.of(
                "taskType", "MANUAL",
                "source", source,
                "triggerTime", LocalDateTime.now().toString()
        ));
    }

    /**
     * 手动触发自动分配任务
     */
    public void triggerAutoAssign() {
        if (messageProducerService == null) {
            log.warn("消息模块未启用，无法手动触发自动分配任务");
            return;
        }
        log.info("手动触发自动分配任务");
        messageProducerService.sendAssignmentTask("assignment.auto", java.util.Map.of(
                "taskType", "MANUAL",
                "triggerTime", LocalDateTime.now().toString()
        ));
    }

    /**
     * 手动触发线索回收任务
     */
    public void triggerRecycle(int hours) {
        if (messageProducerService == null) {
            log.warn("消息模块未启用，无法手动触发线索回收任务");
            return;
        }
        log.info("手动触发线索回收任务: hours={}", hours);
        messageProducerService.sendRecycleTask(hours);
    }

    /**
     * 在指定时区执行定时任务
     *
     * @param task    任务Runnable
     * @param cron    Cron表达式
     * @param zoneId  时区
     */
    public void scheduleTask(Runnable task, String cron, String zoneId) {
        ZonedDateTime now = ZonedDateTime.now(ZoneId.of(zoneId));
        log.info("在时区 {} 执行定时任务: {}", zoneId, now);
        // TODO: 使用 TaskScheduler 在指定时区调度任务
    }
}
