package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.Customer;
import org.apache.ibatis.annotations.Mapper;

/**
 * 客户 Mapper
 *
 * @author Enterprise
 */
@Mapper
public interface CustomerMapper extends BaseMapper<Customer> {
}
