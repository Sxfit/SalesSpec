package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.entity.AssignmentRule;
import com.enterprise.backend.mapper.AssignmentRuleMapper;
import com.enterprise.backend.service.AssignmentRuleService;
import org.springframework.stereotype.Service;

/**
 * 自动分配规则服务实现
 *
 * 当前实现仅提供基础 CRUD 能力,后续可在此处补充:
 * - 线索匹配与分配算法
 * - 回收规则执行逻辑
 * - 规则启用/停用联动校验等
 */
@Service
public class AssignmentRuleServiceImpl extends ServiceImpl<AssignmentRuleMapper, AssignmentRule>
        implements AssignmentRuleService {
}

