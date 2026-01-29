package com.enterprise.backend.dto;

import com.enterprise.backend.entity.AiCrawlerSource;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * AI爬虫来源配置查询响应DTO
 *
 * @author Enterprise Team
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Schema(description = "AI爬虫来源配置响应")
public class AiCrawlerSourceVO extends AiCrawlerSource {

    @Schema(description = "创建人姓名")
    private String createByName;

    @Schema(description = "更新人姓名")
    private String updateByName;
}
