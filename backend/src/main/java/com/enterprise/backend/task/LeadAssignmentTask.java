package com.enterprise.backend.task;

import com.enterprise.backend.service.AssignmentRuleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 线索自动分配定时任务
 *
 * @author Enterprise
 */
@Slf4j
@Component
public class LeadAssignmentTask {

    private final AssignmentRuleService assignmentRuleService;

    public LeadAssignmentTask(AssignmentRuleService assignmentRuleService) {
        this.assignmentRuleService = assignmentRuleService;
    }

    /**
     * 自动分配任务：每5分钟执行一次
     * 扫描公海池中的未分配线索，根据启用规则自动分配
     */
    @Scheduled(cron = "0 */5 * * * ?")
    public void executeAutoAssignment() {
        try {
            log.info("开始执行线索自动分配任务");
            assignmentRuleService.executeAutoAssignment();
            log.info("线索自动分配任务执行完成");
        } catch (Exception e) {
            log.error("线索自动分配任务执行失败", e);
        }
    }

    /**
     * 回收任务：每小时执行一次
     * 扫描超时未跟进的线索，根据回收规则回收至公海池
     */
    @Scheduled(cron = "0 0 * * * ?")
    public void executeRecycleTask() {
        try {
            log.info("开始执行线索回收任务");
            assignmentRuleService.executeRecycleTask();
            log.info("线索回收任务执行完成");
        } catch (Exception e) {
            log.error("线索回收任务执行失败", e);
        }
    }
}
