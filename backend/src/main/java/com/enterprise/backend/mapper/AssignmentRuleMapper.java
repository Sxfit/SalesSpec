package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.AssignmentRule;
import org.apache.ibatis.annotations.Mapper;

/**
 * 自动分配规则 Mapper
 */
@Mapper
public interface AssignmentRuleMapper extends BaseMapper<AssignmentRule> {
}

