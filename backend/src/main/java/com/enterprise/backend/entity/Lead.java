package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 公海池线索实体
 *
 * 对应表：crm_lead
 *
 * 说明：
 * - 当前实现聚焦公海池查询与基础 CRUD，
 *   品牌名称/国家等更细字段可在后续任务中通过表结构扩展补充。
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_lead")
@Schema(description = "公海池线索实体")
public class Lead extends BaseEntity {

    /**
     * 线索编号
     */
    @NotBlank(message = "线索编号不能为空")
    @Size(max = 50, message = "线索编号长度不能超过50个字符")
    @TableField("lead_no")
    @Schema(description = "线索编号")
    private String leadNo;

    /**
     * 客户名称(当前作为品牌名称的占位字段)
     */
    @NotBlank(message = "客户名称不能为空")
    @Size(max = 200, message = "客户名称长度不能超过200个字符")
    @TableField("customer_name")
    @Schema(description = "客户名称(可视为品牌名称)")
    private String customerName;

    /**
     * 品牌国家/地区
     */
    @NotBlank(message = "品牌国家/地区不能为空")
    @Size(max = 50, message = "品牌国家/地区长度不能超过50个字符")
    @TableField("brand_country")
    @Schema(description = "品牌国家/地区(如CN/US/SG等国家代码或名称)")
    private String brandCountry;

    /**
     * 联系人姓名
     */
    @Size(max = 100, message = "联系人姓名长度不能超过100个字符")
    @TableField("contact_name")
    @Schema(description = "联系人姓名")
    private String contactName;

    /**
     * 联系电话
     */
    @NotBlank(message = "联系电话不能为空")
    @Size(max = 20, message = "联系电话长度不能超过20个字符")
    @TableField("contact_phone")
    @Schema(description = "联系电话")
    private String contactPhone;

    /**
     * 联系邮箱
     */
    @Email(message = "邮箱格式不正确")
    @Size(max = 100, message = "邮箱长度不能超过100个字符")
    @TableField("contact_email")
    @Schema(description = "联系邮箱")
    private String contactEmail;

    /**
     * 微信号
     */
    @Size(max = 100, message = "微信号长度不能超过100个字符")
    @TableField("contact_wechat")
    @Schema(description = "微信号")
    private String contactWechat;

    /**
     * 公司地址
     */
    @Size(max = 500, message = "公司地址长度不能超过500个字符")
    @TableField("company_address")
    @Schema(description = "公司地址")
    private String companyAddress;

    /**
     * 所属行业
     */
    @Size(max = 100, message = "所属行业长度不能超过100个字符")
    @TableField("industry")
    @Schema(description = "所属行业")
    private String industry;

    /**
     * 公司规模
     */
    @Size(max = 50, message = "公司规模长度不能超过50个字符")
    @TableField("company_size")
    @Schema(description = "公司规模")
    private String companySize;

    /**
     * 线索来源
     */
    @NotBlank(message = "线索来源不能为空")
    @Size(max = 50, message = "线索来源长度不能超过50个字符")
    @TableField("lead_source")
    @Schema(description = "线索来源")
    private String leadSource;

    /**
     * 介绍人
     */
    @Size(max = 100, message = "介绍人长度不能超过100个字符")
    @TableField("referrer")
    @Schema(description = "介绍人")
    private String referrer;

    /**
     * 活动名称
     */
    @Size(max = 200, message = "活动名称长度不能超过200个字符")
    @TableField("activity_name")
    @Schema(description = "活动名称")
    private String activityName;

    /**
     * 线索状态
     */
    @Size(max = 50, message = "线索状态长度不能超过50个字符")
    @TableField("lead_status")
    @Schema(description = "线索状态")
    private String leadStatus;

    /**
     * 负责人ID
     */
    @TableField("owner_id")
    @Schema(description = "负责人ID")
    private Long ownerId;

    /**
     * 负责人姓名
     */
    @TableField("owner_name")
    @Schema(description = "负责人姓名")
    private String ownerName;

    /**
     * 所属部门ID
     */
    @TableField("department_id")
    @Schema(description = "所属部门ID")
    private Long departmentId;

    /**
     * 需求描述
     */
    @TableField("requirement_desc")
    @Schema(description = "需求描述")
    private String requirementDesc;

    /**
     * 标签
     */
    @Size(max = 500, message = "标签长度不能超过500个字符")
    @TableField("tags")
    @Schema(description = "标签(多个标签用逗号分隔)")
    private String tags;

    /**
     * 备注
     */
    @Size(max = 1000, message = "备注长度不能超过1000个字符")
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    /**
     * 来源URL(可跳转原链接)
     */
    @Size(max = 1000, message = "来源URL长度不能超过1000个字符")
    @TableField("source_url")
    @Schema(description = "来源URL(可跳转原链接)")
    private String sourceUrl;

    /**
     * 数据置信度评分(0-100)
     */
    @TableField("confidence_score")
    @Schema(description = "数据置信度评分(0-100)")
    private Integer confidenceScore;

    /**
     * 是否需要人工复核
     */
    @TableField("needs_review")
    @Schema(description = "是否需要人工复核")
    private Boolean needsReview;

    /**
     * 最后跟进时间
     */
    @TableField("last_follow_time")
    @Schema(description = "最后跟进时间")
    private java.time.LocalDateTime lastFollowTime;

    /**
     * 转换时间
     */
    @TableField("convert_time")
    @Schema(description = "转换时间")
    private java.time.LocalDateTime convertTime;

    /**
     * 转化后的客户ID（已转化时关联客户）
     */
    @TableField("customer_id")
    @Schema(description = "转化后的客户ID")
    private Long customerId;
}

