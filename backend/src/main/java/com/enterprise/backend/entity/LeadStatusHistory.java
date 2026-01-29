package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 线索状态变更历史实体
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_lead_status_history")
@Schema(description = "线索状态变更历史")
public class LeadStatusHistory extends BaseEntity {

    @TableField("lead_id")
    @Schema(description = "线索ID")
    private Long leadId;

    @TableField("old_status")
    @Schema(description = "原状态")
    private String oldStatus;

    @TableField("new_status")
    @Schema(description = "新状态")
    private String newStatus;

    @TableField("change_reason")
    @Schema(description = "变更原因")
    private String changeReason;

    @TableField("operator_id")
    @Schema(description = "操作人ID")
    private Long operatorId;

    @TableField("operator_name")
    @Schema(description = "操作人姓名")
    private String operatorName;
}

