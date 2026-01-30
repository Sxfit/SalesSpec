package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 待办实体
 *
 * 对应表：crm_todo
 *
 * @author Enterprise
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_todo")
@Schema(description = "待办实体")
public class Todo extends BaseEntity {

    /**
     * 待办编号（新增可不传，由服务端自动生成）
     */
    @Size(max = 50, message = "待办编号长度不能超过50个字符")
    @TableField("todo_no")
    @Schema(description = "待办编号(新增可不传，由服务端自动生成)")
    private String todoNo;

    /**
     * 待办内容(支持富文本,500字符)
     */
    @NotBlank(message = "待办内容不能为空")
    @Size(max = 500, message = "待办内容长度不能超过500个字符")
    @TableField("todo_content")
    @Schema(description = "待办内容(支持富文本,500字符)")
    private String todoContent;

    /**
     * 品牌名称
     */
    @Size(max = 200, message = "品牌名称长度不能超过200个字符")
    @TableField("brand_name")
    @Schema(description = "品牌名称")
    private String brandName;

    /**
     * 品牌国家/地区
     */
    @Size(max = 50, message = "品牌国家/地区长度不能超过50个字符")
    @TableField("brand_country")
    @Schema(description = "品牌国家/地区")
    private String brandCountry;

    /**
     * 联系人姓名
     */
    @Size(max = 100, message = "联系人姓名长度不能超过100个字符")
    @TableField("contact_name")
    @Schema(description = "联系人姓名")
    private String contactName;

    /**
     * 公司名称
     */
    @Size(max = 200, message = "公司名称长度不能超过200个字符")
    @TableField("company_name")
    @Schema(description = "公司名称")
    private String companyName;

    /**
     * 联系方式(手机号或电话)
     */
    @Size(max = 20, message = "联系方式长度不能超过20个字符")
    @TableField("contact_phone")
    @Schema(description = "联系方式(手机号或电话)")
    private String contactPhone;

    /**
     * 待办开始时间(UTC存储)
     */
    @NotNull(message = "待办开始时间不能为空")
    @TableField("start_time")
    @Schema(description = "待办开始时间(UTC存储)")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    /**
     * 待办结束时间(UTC存储)
     */
    @NotNull(message = "待办结束时间不能为空")
    @TableField("end_time")
    @Schema(description = "待办结束时间(UTC存储)")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    /**
     * 待办状态(0=未完成, 1=已完成)
     */
    @TableField("todo_status")
    @Schema(description = "待办状态(0=未完成, 1=已完成)")
    private Integer todoStatus;

    /**
     * 拜访形式(1=电话沟通, 2=发邮件, 3=实地拜访, 4=微信沟通, 99=其他)
     */
    @Size(max = 50, message = "拜访形式长度不能超过50个字符")
    @TableField("visit_method")
    @Schema(description = "拜访形式(1=电话沟通, 2=发邮件, 3=实地拜访, 4=微信沟通, 99=其他)")
    private String visitMethod;

    /**
     * 关联线索ID
     */
    @TableField("lead_id")
    @Schema(description = "关联线索ID")
    private Long leadId;

    /**
     * 关联客户ID
     */
    @TableField("customer_id")
    @Schema(description = "关联客户ID")
    private Long customerId;

    /**
     * 参与人ID列表(逗号分隔)
     */
    @Size(max = 500, message = "参与人ID列表长度不能超过500个字符")
    @TableField("participants")
    @Schema(description = "参与人ID列表(逗号分隔)")
    private String participants;

    /**
     * 参与人姓名列表(逗号分隔)
     */
    @Size(max = 500, message = "参与人姓名列表长度不能超过500个字符")
    @TableField("participant_names")
    @Schema(description = "参与人姓名列表(逗号分隔)")
    private String participantNames;

    /**
     * 合作意向(1=有意向, 0=无意向)
     */
    @Size(max = 50, message = "合作意向长度不能超过50个字符")
    @TableField("cooperation_intent")
    @Schema(description = "合作意向(1=有意向, 0=无意向)")
    private String cooperationIntent;

    /**
     * 销售阶段(1=初步接触, 2=确定合作, 3=客户流失, 4=已注册)
     */
    @Size(max = 50, message = "销售阶段长度不能超过50个字符")
    @TableField("sales_stage")
    @Schema(description = "销售阶段(1=初步接触, 2=确定合作, 3=客户流失, 4=已注册)")
    private String salesStage;

    /**
     * 访问时间
     */
    @TableField("visit_time")
    @Schema(description = "访问时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime visitTime;

    /**
     * 访问详情
     */
    @TableField("visit_details")
    @Schema(description = "访问详情")
    private String visitDetails;

    /**
     * 待办跟进记录ID(完成待办时生成的跟进记录ID)
     */
    @TableField("todo_follow_record_id")
    @Schema(description = "待办跟进记录ID(完成待办时生成的跟进记录ID)")
    private Long todoFollowRecordId;

    /**
     * 归属人员工ID(待办创建人)
     */
    @NotNull(message = "归属人员工ID不能为空")
    @TableField("belong_employee_id")
    @Schema(description = "归属人员工ID(待办创建人)")
    private Long belongEmployeeId;

    /**
     * 归属人员工姓名
     */
    @Size(max = 50, message = "归属人员工姓名长度不能超过50个字符")
    @TableField("belong_employee_name")
    @Schema(description = "归属人员工姓名")
    private String belongEmployeeName;
}
