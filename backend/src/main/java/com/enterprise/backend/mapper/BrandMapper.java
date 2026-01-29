package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.Brand;
import org.apache.ibatis.annotations.Mapper;

/**
 * 品牌 Mapper
 *
 * @author Enterprise Team
 */
@Mapper
public interface BrandMapper extends BaseMapper<Brand> {
}
