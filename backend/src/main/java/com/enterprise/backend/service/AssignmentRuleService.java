package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.AssignmentRule;
import com.enterprise.backend.entity.Lead;

import java.util.List;

/**
 * 自动分配规则服务接口
 */
public interface AssignmentRuleService extends IService<AssignmentRule> {

    /**
     * 根据规则自动分配线索
     *
     * @param rule 分配规则
     * @param leads 待分配的线索列表
     */
    void assignLeadsByRule(AssignmentRule rule, List<Lead> leads);

    /**
     * 执行自动分配任务（扫描公海池线索并分配）
     */
    void executeAutoAssignment();

    /**
     * 执行回收任务（扫描超时线索并回收）
     */
    void executeRecycleTask();

    /**
     * 检查线索来源是否已在启用规则中使用
     *
     * @param sourceCode 线索来源编码
     * @param excludeRuleId 排除的规则ID（用于更新场景）
     * @return 是否已使用
     */
    boolean isSourceUsedInEnabledRules(String sourceCode, Long excludeRuleId);
}

