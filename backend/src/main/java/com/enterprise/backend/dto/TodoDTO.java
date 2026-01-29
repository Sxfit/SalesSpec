package com.enterprise.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * 待办 DTO (带时区支持)
 *
 * @author Enterprise Team
 */
@Data
@Schema(description = "待办数据传输对象")
public class TodoDTO {

    private Long id;

    @Schema(description = "待办编号")
    private String todoNo;

    @Schema(description = "待办内容")
    private String todoContent;

    @Schema(description = "品牌名称")
    private String brandName;

    @Schema(description = "品牌国家/地区")
    private String brandCountry;

    @Schema(description = "联系人姓名")
    private String contactName;

    @Schema(description = "公司名称")
    private String companyName;

    @Schema(description = "联系方式")
    private String contactPhone;

    /**
     * 待办开始时间(本地时区)
     */
    @Schema(description = "待办开始时间(本地时区)")
    private LocalDateTime startTime;

    /**
     * 待办结束时间(本地时区)
     */
    @Schema(description = "待办结束时间(本地时区)")
    private LocalDateTime endTime;

    @Schema(description = "待办状态(0=未完成, 1=已完成)")
    private Integer todoStatus;

    @Schema(description = "拜访形式")
    private String visitMethod;

    @Schema(description = "关联线索ID")
    private Long leadId;

    @Schema(description = "关联客户ID")
    private Long customerId;

    @Schema(description = "参与人ID列表")
    private String participants;

    @Schema(description = "参与人姓名列表")
    private String participantNames;

    @Schema(description = "合作意向")
    private String cooperationIntent;

    @Schema(description = "销售阶段")
    private String salesStage;

    /**
     * 访问时间(本地时区)
     */
    @Schema(description = "访问时间")
    private LocalDateTime visitTime;

    @Schema(description = "访问详情")
    private String visitDetails;

    @Schema(description = "待办跟进记录ID")
    private Long todoFollowRecordId;

    @Schema(description = "归属人员工ID")
    private Long belongEmployeeId;

    @Schema(description = "归属人员工姓名")
    private String belongEmployeeName;

    /**
     * 显示用时区ID (如: Asia/Shanghai, America/New_York)
     */
    @Schema(description = "显示时区ID")
    private String timezoneId;

    /**
     * UTC 开始时间(存储用)
     */
    @Schema(description = "UTC开始时间")
    private LocalDateTime utcStartTime;

    /**
     * UTC 结束时间(存储用)
     */
    @Schema(description = "UTC结束时间")
    private LocalDateTime utcEndTime;

    /**
     * UTC 访问时间(存储用)
     */
    @Schema(description = "UTC访问时间")
    private LocalDateTime utcVisitTime;

    /**
     * 进度状态: 即将开始(1小时内)
     */
    @Schema(description = "进度状态")
    private String progressStatus;

    /**
     * 是否已过期
     */
    @Schema(description = "是否已过期")
    private Boolean expired;

    /**
     * 获取显示时区
     */
    public ZoneId getTimezone() {
        if (timezoneId == null || timezoneId.isEmpty()) {
            return ZoneId.systemDefault();
        }
        try {
            return ZoneId.of(timezoneId);
        } catch (Exception e) {
            return ZoneId.systemDefault();
        }
    }

    /**
     * 设置显示时区并转换时间
     */
    public void setTimezoneAndConvert(ZoneId displayZone) {
        this.timezoneId = displayZone.getId();
        // 将 UTC 时间转换为显示时区时间
        if (utcStartTime != null) {
            this.startTime = convertToLocal(utcStartTime, displayZone);
        }
        if (utcEndTime != null) {
            this.endTime = convertToLocal(utcEndTime, displayZone);
        }
        if (utcVisitTime != null) {
            this.visitTime = convertToLocal(utcVisitTime, displayZone);
        }
    }

    /**
     * 将 UTC 时间转换为本地时间
     */
    private LocalDateTime convertToLocal(LocalDateTime utcTime, ZoneId displayZone) {
        return utcTime.atZone(ZoneId.of("UTC"))
                .withZoneSameInstant(displayZone)
                .toLocalDateTime();
    }

    /**
     * 计算进度状态
     */
    public void calculateProgressStatus() {
        if (todoStatus != null && todoStatus == 1) {
            this.progressStatus = "COMPLETED";
            this.expired = false;
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        ZoneId timezone = getTimezone();
        LocalDateTime localNow = now.atZone(ZoneId.of("UTC"))
                .withZoneSameInstant(timezone)
                .toLocalDateTime();

        if (localNow.isBefore(startTime)) {
            long hoursUntilStart = java.time.Duration.between(localNow, startTime).toHours();
            if (hoursUntilStart <= 1) {
                this.progressStatus = "ABOUT_TO_START";
                this.expired = false;
            } else {
                this.progressStatus = "NOT_STARTED";
                this.expired = false;
            }
        } else if (localNow.isAfter(endTime)) {
            this.progressStatus = "OVERDUE";
            this.expired = true;
        } else {
            this.progressStatus = "IN_PROGRESS";
            this.expired = false;
        }
    }
}
