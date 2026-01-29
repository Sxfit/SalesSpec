package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * AI爬虫执行日志实体
 *
 * 记录每次爬虫执行的详细信息
 *
 * @author Enterprise Team
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_ai_crawler_log")
@Schema(description = "AI爬虫执行日志")
public class AiCrawlerLog extends BaseEntity {

    /**
     * 来源ID
     */
    @TableField("source_id")
    @Schema(description = "来源配置ID")
    private Long sourceId;

    /**
     * 来源编码
     */
    @TableField("source_code")
    @Schema(description = "来源编码")
    private String sourceCode;

    /**
     * 来源名称
     */
    @TableField("source_name")
    @Schema(description = "来源名称")
    private String sourceName;

    /**
     * 执行批次号
     */
    @TableField("batch_no")
    @Schema(description = "执行批次号")
    private String batchNo;

    /**
     * 执行状态
     */
    @TableField("status")
    @Schema(description = "执行状态(RUNNING/SUCCESS/FAILED/PARTIAL)")
    private String status;

    /**
     * 开始时间
     */
    @TableField("start_time")
    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @TableField("end_time")
    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    /**
     * 耗时(毫秒)
     */
    @TableField("duration_ms")
    @Schema(description = "执行耗时(毫秒)")
    private Long durationMs;

    /**
     * 请求总数
     */
    @TableField("total_requests")
    @Schema(description = "请求总数")
    private Integer totalRequests;

    /**
     * 成功数量
     */
    @TableField("success_count")
    @Schema(description = "成功爬取数量")
    private Integer successCount;

    /**
     * 失败数量
     */
    @TableField("failed_count")
    @Schema(description = "失败数量")
    private Integer failedCount;

    /**
     * 跳过数量(已存在)
     */
    @TableField("skipped_count")
    @Schema(description = "跳过数量(已存在)")
    private Integer skippedCount;

    /**
     * AI处理数量
     */
    @TableField("ai_processed_count")
    @Schema(description = "AI结构化处理数量")
    private Integer aiProcessedCount;

    /**
     * 错误信息
     */
    @TableField("error_message")
    @Schema(description = "错误信息")
    private String errorMessage;

    /**
     * 执行结果摘要
     */
    @TableField("result_summary")
    @Schema(description = "执行结果摘要")
    private String resultSummary;

    /**
     * 触发类型
     */
    @TableField("trigger_type")
    @Schema(description = "触发类型(MANUAL-手动/SCHEDULED-定时)")
    private String triggerType;

    /**
     * 执行人ID
     */
    @TableField("operator_id")
    @Schema(description = "执行人ID")
    private Long operatorId;

    /**
     * 执行人姓名
     */
    @TableField("operator_name")
    @Schema(description = "执行人姓名")
    private String operatorName;

    /**
     * 执行类型枚举
     */
    public interface Status {
        String RUNNING = "RUNNING";    // 执行中
        String SUCCESS = "SUCCESS";    // 全部成功
        String FAILED = "FAILED";      // 全部失败
        String PARTIAL = "PARTIAL";    // 部分成功
    }

    /**
     * 触发类型枚举
     */
    public interface TriggerType {
        String MANUAL = "MANUAL";      // 手动触发
        String SCHEDULED = "SCHEDULED"; // 定时触发
    }
}
