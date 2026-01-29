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
 * 自动分配规则实体
 *
 * 对应表：crm_assignment_rule
 *
 * 说明：
 * - 当前实现为简化版本,聚焦满足后端 CRUD 与基础查询需求,
 *   后续可按规格逐步扩展字段与关联关系。
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_assignment_rule")
@Schema(description = "自动分配规则实体")
public class AssignmentRule extends BaseEntity {

    /**
     * 规则名称
     */
    @NotBlank(message = "规则名称不能为空")
    @Size(max = 80, message = "规则名称不能超过80个字符")
    @TableField("rule_name")
    @Schema(description = "规则名称(不超过40个汉字或80个英文字符)")
    private String ruleName;

    /**
     * 业务线
     */
    @Size(max = 50, message = "业务线长度不能超过50个字符")
    @TableField("business_line")
    @Schema(description = "业务线(CHANNEL=渠道, DIRECT=直营, ALL=通用)")
    private String businessLine;

    /**
     * 分配方式
     */
    @NotBlank(message = "分配方式不能为空")
    @Size(max = 32, message = "分配方式长度不能超过32个字符")
    @TableField("assign_strategy")
    @Schema(description = "分配方式(RANDOM=随机平均, SEQUENCE=顺序平均, WEIGHTED=自定义比例)")
    private String assignStrategy;

    /**
     * 适用线索来源编码(逗号分隔)
     */
    @Size(max = 500, message = "线索来源列表长度不能超过500个字符")
    @TableField("lead_source_codes")
    @Schema(description = "适用线索来源编码列表(逗号分隔,与线索来源表对齐)")
    private String leadSourceCodes;

    /**
     * 目标员工ID列表(逗号分隔)
     */
    @Size(max = 1000, message = "目标员工ID列表长度不能超过1000个字符")
    @TableField("target_owner_ids")
    @Schema(description = "目标员工ID列表(逗号分隔)")
    private String targetOwnerIds;

    /**
     * 目标员工姓名列表(逗号分隔)
     */
    @Size(max = 1000, message = "目标员工姓名列表长度不能超过1000个字符")
    @TableField("target_owner_names")
    @Schema(description = "目标员工姓名列表(逗号分隔,与ID顺序对应)")
    private String targetOwnerNames;

    /**
     * 自定义比例权重列表(逗号分隔)
     */
    @Size(max = 1000, message = "权重列表长度不能超过1000个字符")
    @TableField("target_weights")
    @Schema(description = "自定义比例权重列表(逗号分隔,与ID顺序对应)")
    private String targetWeights;

    /**
     * 回收规则
     */
    @Size(max = 32, message = "回收规则长度不能超过32个字符")
    @TableField("recycle_mode")
    @Schema(description = "回收规则(NONE=不回收, SINGLE=单次回收)")
    private String recycleMode;

    /**
     * 回收超时时间(小时)
     */
    @TableField("recycle_timeout_hours")
    @Schema(description = "回收超时时间(单位:小时,如7天=168小时)")
    private Integer recycleTimeoutHours;

    /**
     * 分配规则启用状态
     */
    @TableField("enabled")
    @Schema(description = "分配规则启用状态(0=停用, 1=启用)")
    private Integer enabled;

    /**
     * 回收规则启用状态
     */
    @TableField("recycle_enabled")
    @Schema(description = "回收规则启用状态(0=停用, 1=启用)")
    private Integer recycleEnabled;

    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过500个字符")
    @TableField("remark")
    @Schema(description = "备注")
    private String remark;
}

