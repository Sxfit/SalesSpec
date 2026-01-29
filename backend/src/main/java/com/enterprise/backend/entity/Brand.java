package com.enterprise.backend.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import com.enterprise.backend.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * 品牌实体
 *
 * 对应表: crm_brand
 *
 * @author Enterprise Team
 */
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("crm_brand")
@Schema(description = "品牌实体")
public class Brand extends BaseEntity {

    /**
     * 品牌名称
     */
    @NotBlank(message = "品牌名称不能为空")
    @Size(max = 200, message = "品牌名称长度不能超过200个字符")
    @TableField("brand_name")
    @Schema(description = "品牌名称")
    private String brandName;

    /**
     * 品牌国家/地区
     */
    @NotBlank(message = "品牌国家/地区不能为空")
    @Size(max = 10, message = "品牌国家/地区代码长度不能超过10个字符")
    @TableField("brand_country")
    @Schema(description = "品牌国家/地区代码 (ISO 3166-1 alpha-2)")
    private String brandCountry;

    /**
     * 品牌状态: ACTIVE-活跃, INACTIVE-不活跃, PENDING-待审核
     */
    @Size(max = 20, message = "品牌状态长度不能超过20个字符")
    @TableField("brand_status")
    @Schema(description = "品牌状态 (ACTIVE/INACTIVE/PENDING)")
    private String brandStatus;

    /**
     * 客户类型: CHAIN-连锁, FRANCHISE-单店加盟, DIRECT-直营
     */
    @Size(max = 20, message = "客户类型长度不能超过20个字符")
    @TableField("customer_type")
    @Schema(description = "客户类型 (CHAIN/FRANCHISE/DIRECT)")
    private String customerType;

    /**
     * 品牌业态
     */
    @Size(max = 100, message = "品牌业态长度不能超过100个字符")
    @TableField("business_type")
    @Schema(description = "品牌业态")
    private String businessType;

    /**
     * 品牌Logo URL
     */
    @Size(max = 500, message = "品牌Logo URL长度不能超过500个字符")
    @TableField("logo_url")
    @Schema(description = "品牌Logo URL")
    private String logoUrl;

    /**
     * 官网URL
     */
    @Size(max = 500, message = "官网URL长度不能超过500个字符")
    @TableField("website")
    @Schema(description = "官网URL")
    private String website;

    /**
     * 成立年份
     */
    @TableField("established_year")
    @Schema(description = "成立年份")
    private Integer establishedYear;

    /**
     * 门店数量
     */
    @TableField("store_count")
    @Schema(description = "门店数量")
    private Integer storeCount;

    /**
     * 员工人数
     */
    @TableField("employee_count")
    @Schema(description = "员工人数")
    private Integer employeeCount;

    /**
     * 企业识别码
     */
    @Size(max = 50, message = "企业识别码长度不能超过50个字符")
    @TableField("license_number")
    @Schema(description = "企业识别码")
    private String licenseNumber;

    /**
     * 企业识别码类型: USCC-统一社会信用代码, EIN-美国雇主识别号, BR-香港商业登记号
     */
    @Size(max = 20, message = "企业识别码类型长度不能超过20个字符")
    @TableField("license_type")
    @Schema(description = "企业识别码类型 (USCC/EIN/BR)")
    private String licenseType;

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
    @Size(max = 20, message = "联系电话长度不能超过20个字符")
    @TableField("contact_phone")
    @Schema(description = "联系电话")
    private String contactPhone;

    /**
     * 联系邮箱
     */
    @Size(max = 100, message = "联系邮箱长度不能超过100个字符")
    @TableField("contact_email")
    @Schema(description = "联系邮箱")
    private String contactEmail;

    /**
     * 公司地址
     */
    @Size(max = 500, message = "公司地址长度不能超过500个字符")
    @TableField("company_address")
    @Schema(description = "公司地址")
    private String companyAddress;

    /**
     * 数据来源: LEAD-线索转化, MANUAL-手动录入, IMPORT-批量导入
     */
    @Size(max = 20, message = "数据来源长度不能超过20个字符")
    @TableField("data_source")
    @Schema(description = "数据来源 (LEAD/MANUAL/IMPORT)")
    private String dataSource;

    /**
     * 来源线索ID
     */
    @TableField("source_lead_id")
    @Schema(description = "来源线索ID")
    private Long sourceLeadId;

    /**
     * 来源客户ID
     */
    @TableField("source_customer_id")
    @Schema(description = "来源客户ID")
    private Long sourceCustomerId;

    /**
     * 是否已同步到ERP
     */
    @TableField("synced_to_erp")
    @Schema(description = "是否已同步到ERP")
    private Boolean syncedToErp;

    /**
     * ERP同步时间
     */
    @TableField("erp_sync_time")
    @Schema(description = "ERP同步时间")
    private LocalDateTime erpSyncTime;

    /**
     * 品牌状态常量
     */
    public static class Status {
        public static final String ACTIVE = "ACTIVE";
        public static final String INACTIVE = "INACTIVE";
        public static final String PENDING = "PENDING";
    }

    /**
     * 客户类型常量
     */
    public static class CustomerType {
        public static final String CHAIN = "CHAIN";
        public static final String FRANCHISE = "FRANCHISE";
        public static final String DIRECT = "DIRECT";
    }

    /**
     * 数据来源常量
     */
    public static class DataSource {
        public static final String LEAD = "LEAD";
        public static final String MANUAL = "MANUAL";
        public static final String IMPORT = "IMPORT";
    }
}
