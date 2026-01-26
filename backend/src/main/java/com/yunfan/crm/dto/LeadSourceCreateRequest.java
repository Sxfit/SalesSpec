package com.yunfan.crm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/** 线索来源创建请求 */
@Data
public class LeadSourceCreateRequest {

  /** 来源名称 */
  @NotBlank(message = "来源名称不能为空")
  @Size(max = 50, message = "来源名称不能超过50个字符")
  private String sourceName;

  /** 业务线 */
  @NotBlank(message = "业务线不能为空")
  private String businessLine;

  /** 启用状态 */
  private Boolean enabled = true;

  /** 外部可见 */
  private Boolean externallyVisible = false;

  /** 描述 */
  @Size(max = 200, message = "描述不能超过200个字符")
  private String description;
}
