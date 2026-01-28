package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.Lead;
import org.apache.ibatis.annotations.Mapper;

/**
 * 公海池线索 Mapper
 *
 * @author Enterprise
 */
@Mapper
public interface LeadMapper extends BaseMapper<Lead> {
}

