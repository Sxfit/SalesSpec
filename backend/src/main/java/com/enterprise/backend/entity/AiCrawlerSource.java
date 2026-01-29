package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * AI爬虫来源配置实体
 *
 * 配置各个平台的爬虫参数，如窄门、红餐、大众点评等
 *
 * @author Enterprise Team
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_ai_crawler_source")
@Schema(description = "AI爬虫来源配置")
public class AiCrawlerSource extends BaseEntity {

    /**
     * 来源名称
     */
    @NotBlank(message = "来源名称不能为空")
    @Size(max = 100, message = "来源名称长度不能超过100个字符")
    @TableField("source_name")
    @Schema(description = "来源名称(如：窄门、红餐、大众点评)")
    private String sourceName;

    /**
     * 来源编码(唯一标识)
     */
    @NotBlank(message = "来源编码不能为空")
    @Size(max = 50, message = "来源编码长度不能超过50个字符")
    @TableField("source_code")
    @Schema(description = "来源编码(如：chuaimen、hongcan、dianping)")
    private String sourceCode;

    /**
     * 来源类型
     */
    @NotBlank(message = "来源类型不能为空")
    @Size(max = 20, message = "来源类型长度不能超过20个字符")
    @TableField("source_type")
    @Schema(description = "来源类型(DOMESTIC-国内、OVERSEAS-海外)")
    private String sourceType;

    /**
     * 区域/国家代码
     */
    @Size(max = 10, message = "区域代码长度不能超过10个字符")
    @TableField("region_code")
    @Schema(description = "区域/国家代码(CN、US、SG等ISO代码)")
    private String regionCode;

    /**
     * 爬取目标URL
     */
    @Size(max = 500, message = "目标URL长度不能超过500个字符")
    @TableField("target_url")
    @Schema(description = "爬取目标URL")
    private String targetUrl;

    /**
     * API基础URL(如果是API方式)
     */
    @Size(max = 500, message = "API基础URL长度不能超过500个字符")
    @TableField("api_base_url")
    @Schema(description = "API基础URL(如果是API方式爬取)")
    private String apiBaseUrl;

    /**
     * 认证类型(NONE/BASIC/API_KEY/OAUTH2)
     */
    @Size(max = 20, message = "认证类型长度不能超过20个字符")
    @TableField("auth_type")
    @Schema(description = "认证类型(NONE/BASIC/API_KEY/OAUTH2)")
    private String authType;

    /**
     * 认证配置(加密存储)
     */
    @TableField("auth_config")
    @Schema(description = "认证配置(JSON格式，加密存储)")
    private String authConfig;

    /**
     * 爬取间隔(分钟)
     */
    @TableField("crawl_interval")
    @Schema(description = "爬取间隔(分钟)")
    private Integer crawlInterval;

    /**
     * 每次爬取数量限制
     */
    @TableField("batch_size")
    @Schema(description = "每次爬取数量限制")
    private Integer batchSize;

    /**
     * 请求头配置(JSON格式)
     */
    @TableField("headers_config")
    @Schema(description = "请求头配置(JSON格式)")
    private String headersConfig;

    /**
     * 请求间隔(毫秒)
     */
    @TableField("request_delay")
    @Schema(description = "请求间隔(毫秒)，防止被封禁")
    private Long requestDelay;

    /**
     * 超时时间(毫秒)
     */
    @TableField("timeout")
    @Schema(description = "请求超时时间(毫秒)")
    private Long timeout;

    /**
     * 重试次数
     */
    @TableField("retry_count")
    @Schema(description = "失败重试次数")
    private Integer retryCount;

    /**
     * 状态(ENABLED/DISABLED)
     */
    @Size(max = 20, message = "状态长度不能超过20个字符")
    @TableField("status")
    @Schema(description = "状态(ENABLED-启用、DISABLED-停用)")
    private String status;

    /**
     * 是否使用AI结构化
     */
    @TableField("ai_enabled")
    @Schema(description = "是否启用AI结构化处理")
    private Boolean aiEnabled;

    /**
     * AI模型配置
     */
    @TableField("ai_model_config")
    @Schema(description = "AI模型配置(JSON格式)")
    private String aiModelConfig;

    /**
     * 最后爬取时间
     */
    @TableField("last_crawl_time")
    @Schema(description = "最后爬取时间")
    private java.time.LocalDateTime lastCrawlTime;

    /**
     * 最后爬取结果
     */
    @TableField("last_crawl_result")
    @Schema(description = "最后爬取结果(SUCCESS/FAILED)")
    private String lastCrawlResult;

    /**
     * 最后爬取消息
     */
    @TableField("last_crawl_message")
    @Schema(description = "最后爬取结果消息")
    private String lastCrawlMessage;

    /**
     * 累计爬取数量
     */
    @TableField("total_crawled_count")
    @Schema(description = "累计爬取数量")
    private Long totalCrawledCount;

    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过500个字符")
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    /**
     * 来源类型枚举
     */
    public interface SourceType {
        String DOMESTIC = "DOMESTIC";  // 国内
        String OVERSEAS = "OVERSEAS"; // 海外
    }

    /**
     * 认证类型枚举
     */
    public interface AuthType {
        String NONE = "NONE";        // 无需认证
        String BASIC = "BASIC";      // Basic认证
        String API_KEY = "API_KEY";  // API Key认证
        String OAUTH2 = "OAUTH2";    // OAuth2认证
    }

    /**
     * 状态枚举
     */
    public interface Status {
        String ENABLED = "ENABLED";   // 启用
        String DISABLED = "DISABLED"; // 停用
    }

    /**
     * 爬取结果枚举
     */
    public interface CrawlResult {
        String SUCCESS = "SUCCESS";
        String FAILED = "FAILED";
    }
}
