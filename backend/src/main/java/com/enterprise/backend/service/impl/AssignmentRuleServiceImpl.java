package com.enterprise.backend.service.impl;

import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.util.AssignmentAlgorithmUtils;
import com.enterprise.backend.entity.AssignmentRule;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.AssignmentRuleMapper;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.service.AssignmentRuleService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 自动分配规则服务实现
 */
@Service
public class AssignmentRuleServiceImpl extends ServiceImpl<AssignmentRuleMapper, AssignmentRule>
        implements AssignmentRuleService {

    private final LeadMapper leadMapper;

    private static final String STRATEGY_RANDOM = "RANDOM";
    private static final String STRATEGY_SEQUENCE = "SEQUENCE";
    private static final String STRATEGY_WEIGHTED = "WEIGHTED";
    private static final String RECYCLE_MODE_NONE = "NONE";
    private static final String RECYCLE_MODE_SINGLE = "SINGLE";
    private static final String LEAD_STATUS_UNASSIGNED = "NEW";
    private static final String LEAD_STATUS_PENDING = "PENDING";

    public AssignmentRuleServiceImpl(LeadMapper leadMapper) {
        this.leadMapper = leadMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void assignLeadsByRule(AssignmentRule rule, List<Lead> leads) {
        if (CollUtil.isEmpty(leads) || rule == null) {
            return;
        }

        // 解析目标员工ID和姓名
        List<Long> ownerIds = parseIds(rule.getTargetOwnerIds());
        List<String> ownerNames = parseNames(rule.getTargetOwnerNames());

        if (CollUtil.isEmpty(ownerIds) || ownerIds.size() != ownerNames.size()) {
            return;
        }

        // 根据分配策略分配线索
        List<Long> assignedOwnerIds;
        String strategy = rule.getAssignStrategy();

        if (STRATEGY_RANDOM.equals(strategy)) {
            assignedOwnerIds = AssignmentAlgorithmUtils.randomAverage(ownerIds, leads.size());
        } else if (STRATEGY_SEQUENCE.equals(strategy)) {
            assignedOwnerIds = AssignmentAlgorithmUtils.sequenceRoundRobin(ownerIds, leads.size(), 0);
        } else if (STRATEGY_WEIGHTED.equals(strategy)) {
            List<Integer> weights = parseWeights(rule.getTargetWeights());
            assignedOwnerIds = AssignmentAlgorithmUtils.weightedRatio(ownerIds, weights, leads.size());
        } else {
            return;
        }

        // 批量更新线索归属人
        for (int i = 0; i < leads.size() && i < assignedOwnerIds.size(); i++) {
            Lead lead = leads.get(i);
            Long ownerId = assignedOwnerIds.get(i);
            int index = ownerIds.indexOf(ownerId);
            if (index >= 0 && index < ownerNames.size()) {
                lead.setOwnerId(ownerId);
                lead.setOwnerName(ownerNames.get(index));
                lead.setLeadStatus(LEAD_STATUS_PENDING);
                leadMapper.updateById(lead);
            }
        }
    }

    @Override
    public void executeAutoAssignment() {
        // 查询所有启用的分配规则
        LambdaQueryWrapper<AssignmentRule> ruleWrapper = new LambdaQueryWrapper<>();
        ruleWrapper.eq(AssignmentRule::getEnabled, 1);
        List<AssignmentRule> enabledRules = this.list(ruleWrapper);

        for (AssignmentRule rule : enabledRules) {
            if (StrUtil.isBlank(rule.getLeadSourceCodes())) {
                continue;
            }

            // 解析线索来源编码
            List<String> sourceCodes = Arrays.asList(rule.getLeadSourceCodes().split(","));

            // 查询公海池中匹配的未分配线索
            LambdaQueryWrapper<Lead> leadWrapper = new LambdaQueryWrapper<>();
            leadWrapper.eq(Lead::getLeadStatus, LEAD_STATUS_UNASSIGNED)
                    .in(Lead::getLeadSource, sourceCodes)
                    .isNull(Lead::getOwnerId);
            List<Lead> unassignedLeads = leadMapper.selectList(leadWrapper);

            if (CollUtil.isNotEmpty(unassignedLeads)) {
                assignLeadsByRule(rule, unassignedLeads);
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void executeRecycleTask() {
        // 查询所有启用回收的规则
        LambdaQueryWrapper<AssignmentRule> ruleWrapper = new LambdaQueryWrapper<>();
        ruleWrapper.eq(AssignmentRule::getRecycleEnabled, 1)
                .eq(AssignmentRule::getRecycleMode, RECYCLE_MODE_SINGLE)
                .isNotNull(AssignmentRule::getRecycleTimeoutHours);
        List<AssignmentRule> recycleRules = this.list(ruleWrapper);

        LocalDateTime now = LocalDateTime.now();

        for (AssignmentRule rule : recycleRules) {
            Integer timeoutHours = rule.getRecycleTimeoutHours();
            if (timeoutHours == null || timeoutHours <= 0) {
                continue;
            }

            // 计算超时时间点
            LocalDateTime timeoutTime = now.minusHours(timeoutHours);

            // 查询超时且状态为待处理的线索
            LambdaQueryWrapper<Lead> leadWrapper = new LambdaQueryWrapper<>();
            leadWrapper.eq(Lead::getLeadStatus, LEAD_STATUS_PENDING)
                    .isNotNull(Lead::getOwnerId)
                    .le(Lead::getLastFollowTime, timeoutTime)
                    .or()
                    .eq(Lead::getLeadStatus, LEAD_STATUS_PENDING)
                    .isNotNull(Lead::getOwnerId)
                    .isNull(Lead::getLastFollowTime)
                    .le(Lead::getCreateTime, timeoutTime);

            List<Lead> timeoutLeads = leadMapper.selectList(leadWrapper);

            // 回收线索（清空归属人，状态改为未分配）
            for (Lead lead : timeoutLeads) {
                lead.setOwnerId(null);
                lead.setOwnerName(null);
                lead.setDepartmentId(null);
                lead.setLeadStatus(LEAD_STATUS_UNASSIGNED);
                leadMapper.updateById(lead);
            }
        }
    }

    @Override
    public boolean isSourceUsedInEnabledRules(String sourceCode, Long excludeRuleId) {
        LambdaQueryWrapper<AssignmentRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AssignmentRule::getEnabled, 1)
                .like(AssignmentRule::getLeadSourceCodes, sourceCode);
        if (excludeRuleId != null) {
            wrapper.ne(AssignmentRule::getId, excludeRuleId);
        }
        return this.count(wrapper) > 0;
    }

    /**
     * 解析ID列表（逗号分隔）
     */
    private List<Long> parseIds(String idsStr) {
        if (StrUtil.isBlank(idsStr)) {
            return new ArrayList<>();
        }
        return Arrays.stream(idsStr.split(","))
                .filter(StrUtil::isNotBlank)
                .map(String::trim)
                .map(Long::valueOf)
                .collect(Collectors.toList());
    }

    /**
     * 解析姓名列表（逗号分隔）
     */
    private List<String> parseNames(String namesStr) {
        if (StrUtil.isBlank(namesStr)) {
            return new ArrayList<>();
        }
        return Arrays.stream(namesStr.split(","))
                .filter(StrUtil::isNotBlank)
                .map(String::trim)
                .collect(Collectors.toList());
    }

    /**
     * 解析权重列表（逗号分隔）
     */
    private List<Integer> parseWeights(String weightsStr) {
        if (StrUtil.isBlank(weightsStr)) {
            return new ArrayList<>();
        }
        return Arrays.stream(weightsStr.split(","))
                .filter(StrUtil::isNotBlank)
                .map(String::trim)
                .map(Integer::valueOf)
                .collect(Collectors.toList());
    }
}

