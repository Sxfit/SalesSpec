package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 客户实体（由线索转化）
 *
 * @author Enterprise
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_customer")
@Schema(description = "客户实体")
public class Customer extends BaseEntity {

    @TableField("customer_no")
    @Schema(description = "客户编号")
    private String customerNo;

    @TableField("customer_name")
    @Schema(description = "客户名称")
    private String customerName;

    @TableField("customer_type")
    @Schema(description = "客户类型")
    private String customerType;

    @TableField("industry")
    @Schema(description = "所属行业")
    private String industry;

    @TableField("company_size")
    @Schema(description = "公司规模")
    private String companySize;

    @TableField("company_address")
    @Schema(description = "公司地址")
    private String companyAddress;

    @TableField("enterprise_id_type")
    @Schema(description = "企业识别码类型(CN_CREDIT_CODE/US_EIN/HK_BR/SG_UEN等)")
    private String enterpriseIdType;

    @TableField("enterprise_id_number")
    @Schema(description = "企业识别号码")
    private String enterpriseIdNumber;

    @TableField("customer_level")
    @Schema(description = "客户等级")
    private String customerLevel;

    @TableField("owner_id")
    @Schema(description = "负责人ID")
    private Long ownerId;

    @TableField("owner_name")
    @Schema(description = "负责人姓名")
    private String ownerName;

    @TableField("department_id")
    @Schema(description = "所属部门ID")
    private Long departmentId;

    @TableField("remark")
    @Schema(description = "备注")
    private String remark;
}
