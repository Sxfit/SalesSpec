package com.enterprise.backend.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.enterprise.backend.entity.AiCrawlerLog;
import org.apache.ibatis.annotations.Mapper;

/**
 * AI爬虫日志Mapper
 *
 * @author Enterprise Team
 */
@Mapper
public interface AiCrawlerLogMapper extends BaseMapper<AiCrawlerLog> {
}
