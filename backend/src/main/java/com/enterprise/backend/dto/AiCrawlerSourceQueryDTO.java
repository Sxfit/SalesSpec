package com.enterprise.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

/**
 * AI爬虫来源配置查询请求DTO
 *
 * @author Enterprise Team
 */
@Data
@Schema(description = "AI爬虫来源配置查询请求")
public class AiCrawlerSourceQueryDTO {

    @Schema(description = "来源名称(模糊查询)")
    private String sourceName;

    @Schema(description = "来源编码(精确匹配)")
    private String sourceCode;

    @Schema(description = "来源类型(DOMESTIC/OVERSEAS)")
    private String sourceType;

    @Schema(description = "区域/国家代码")
    private String regionCode;

    @Schema(description = "状态(ENABLED/DISABLED)")
    private String status;

    @Schema(description = "是否启用AI结构化")
    private Boolean aiEnabled;

    @Schema(description = "当前页码", example = "1")
    private Integer page = 1;

    @Schema(description = "每页大小", example = "10")
    private Integer size = 10;

    @Schema(description = "排序字段", example = "createTime")
    private String orderBy = "createTime";

    @Schema(description = "排序方向(asc/desc)", example = "desc")
    private String orderDirection = "desc";
}
