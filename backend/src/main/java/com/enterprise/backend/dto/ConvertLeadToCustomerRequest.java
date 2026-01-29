package com.enterprise.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

/**
 * 线索转客户请求体
 *
 * @author Enterprise
 */
@Data
@Schema(description = "线索转客户请求")
public class ConvertLeadToCustomerRequest {

    @NotEmpty(message = "请选择要转化的线索")
    @Schema(description = "线索ID列表（单条或批量）", requiredMode = Schema.RequiredMode.REQUIRED)
    private List<Long> leadIds;

    @NotBlank(message = "客户名称不能为空")
    @Size(max = 200)
    @Schema(description = "客户名称", requiredMode = Schema.RequiredMode.REQUIRED)
    private String customerName;

    @Size(max = 50)
    @Schema(description = "客户类型(国内客户/中餐出海客户/海外客户/渠道客户)")
    private String customerType;

    @Size(max = 50)
    @Schema(description = "企业识别码类型(CN_CREDIT_CODE/US_EIN/HK_BR/SG_UEN等)")
    private String enterpriseIdType;

    @Size(max = 100)
    @Schema(description = "企业识别号码")
    private String enterpriseIdNumber;

    @Schema(description = "负责人ID（默认取线索归属人）")
    private Long ownerId;

    @Size(max = 50)
    @Schema(description = "负责人姓名")
    private String ownerName;

    @Schema(description = "所属部门ID")
    private Long departmentId;

    @Size(max = 1000)
    @Schema(description = "备注")
    private String remark;
}
