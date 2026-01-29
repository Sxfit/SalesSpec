package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 跟进记录实体
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_follow_up")
@Schema(description = "跟进记录")
public class FollowUp extends BaseEntity {

    @TableField("follow_no")
    @Schema(description = "跟进编号")
    private String followNo;

    @TableField("lead_id")
    @Schema(description = "线索ID")
    private Long leadId;

    @TableField("customer_id")
    @Schema(description = "客户ID")
    private Long customerId;

    @TableField("follow_type")
    @Schema(description = "跟进方式")
    private String followType;

    @TableField("follow_content")
    @Schema(description = "跟进内容")
    private String followContent;

    @TableField("follow_result")
    @Schema(description = "跟进结果")
    private String followResult;

    @TableField("follow_date")
    @Schema(description = "跟进时间")
    private java.time.LocalDateTime followDate;

    @TableField("follower_id")
    @Schema(description = "跟进人ID")
    private Long followerId;

    @TableField("follower_name")
    @Schema(description = "跟进人姓名")
    private String followerName;
}

