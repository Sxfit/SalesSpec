package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.Todo;
import org.apache.ibatis.annotations.Mapper;

/**
 * 待办Mapper
 *
 * @author Enterprise
 */
@Mapper
public interface TodoMapper extends BaseMapper<Todo> {
}
