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
 * 线索来源实体
 *
 * 对应表：crm_lead_source
 *
 * @author Enterprise
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_lead_source")
@Schema(description = "线索来源实体")
public class LeadSource extends BaseEntity {

    /**
     * 来源名称多语言 Key，例如：lead.source.official_website
     */
    @NotBlank(message = "来源名称不能为空")
    @Size(max = 50, message = "来源名称长度不能超过50个字符")
    @TableField("source_name_key")
    @Schema(description = "来源名称多语言Key")
    private String sourceNameKey;

    /**
     * 业务线(CHANNEL=渠道, DIRECT=直营, ALL=通用)
     */
    @NotBlank(message = "业务线不能为空")
    @Size(max = 50, message = "业务线长度不能超过50个字符")
    @TableField("business_line")
    @Schema(description = "业务线")
    private String businessLine;

    /**
     * 来源类型(内部/外部/第三方等)
     */
    @Size(max = 50, message = "来源类型长度不能超过50个字符")
    @TableField("source_type")
    @Schema(description = "来源类型")
    private String sourceType;

    /**
     * 数据域(如CN=中国, GLOBAL=全球等)
     */
    @Size(max = 50, message = "数据域长度不能超过50个字符")
    @TableField("data_domain")
    @Schema(description = "数据域")
    private String dataDomain;

    /**
     * 启用状态(0=停用, 1=启用)
     */
    @TableField("enabled")
    @Schema(description = "启用状态(0=停用, 1=启用)")
    private Integer enabled;

    /**
     * 外部可见(0=否, 1=是)
     */
    @TableField("external_visible")
    @Schema(description = "外部可见(0=否, 1=是)")
    private Integer externalVisible;

    /**
     * 描述
     */
    @Size(max = 200, message = "描述长度不能超过200个字符")
    @TableField("description")
    @Schema(description = "描述")
    private String description;
}

