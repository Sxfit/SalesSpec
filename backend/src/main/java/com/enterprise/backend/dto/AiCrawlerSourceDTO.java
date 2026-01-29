package com.enterprise.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * AI爬虫来源配置请求DTO
 *
 * @author Enterprise Team
 */
@Data
@Schema(description = "AI爬虫来源配置请求")
public class AiCrawlerSourceDTO {

    @NotBlank(message = "来源名称不能为空")
    @Size(max = 100, message = "来源名称长度不能超过100个字符")
    @Schema(description = "来源名称", example = "窄门")
    private String sourceName;

    @NotBlank(message = "来源编码不能为空")
    @Size(max = 50, message = "来源编码长度不能超过50个字符")
    @Schema(description = "来源编码", example = "chuaimen")
    private String sourceCode;

    @NotBlank(message = "来源类型不能为空")
    @Schema(description = "来源类型(DOMESTIC-国内/OVERSEAS-海外)", example = "DOMESTIC")
    private String sourceType;

    @Schema(description = "区域/国家代码", example = "CN")
    private String regionCode;

    @Schema(description = "爬取目标URL", example = "https://example.com/crawl")
    private String targetUrl;

    @Schema(description = "API基础URL", example = "https://api.example.com")
    private String apiBaseUrl;

    @Schema(description = "认证类型(NONE/BASIC/API_KEY/OAUTH2)", example = "API_KEY")
    private String authType;

    @Schema(description = "认证配置(JSON格式)")
    private String authConfig;

    @Schema(description = "爬取间隔(分钟)", example = "1440")
    private Integer crawlInterval;

    @Schema(description = "每次爬取数量限制", example = "100")
    private Integer batchSize;

    @Schema(description = "请求头配置(JSON格式)")
    private String headersConfig;

    @Schema(description = "请求间隔(毫秒)", example = "1000")
    private Long requestDelay;

    @Schema(description = "超时时间(毫秒)", example = "30000")
    private Long timeout;

    @Schema(description = "失败重试次数", example = "3")
    private Integer retryCount;

    @Schema(description = "状态(ENABLED-启用/DISABLED-停用)", example = "ENABLED")
    private String status;

    @Schema(description = "是否启用AI结构化处理", example = "true")
    private Boolean aiEnabled;

    @Schema(description = "AI模型配置(JSON格式)")
    private String aiModelConfig;

    @Schema(description = "备注")
    private String remark;
}
