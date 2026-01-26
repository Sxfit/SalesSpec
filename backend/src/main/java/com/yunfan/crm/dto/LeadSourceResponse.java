package com.yunfan.crm.dto;

import java.time.LocalDateTime;
import lombok.Data;

/** 线索来源响应 */
@Data
public class LeadSourceResponse {

  /** 来源ID */
  private Long id;

  /** 来源名称 */
  private String sourceName;

  /** 来源类型 */
  private String sourceType;

  /** 业务线 */
  private String businessLine;

  /** 启用状态 */
  private Boolean enabled;

  /** 外部可见 */
  private Boolean externallyVisible;

  /** 描述 */
  private String description;

  /** 创建人 */
  private String createdBy;

  /** 创建时间 */
  private LocalDateTime createdAt;

  /** 更新人 */
  private String updatedBy;

  /** 更新时间 */
  private LocalDateTime updatedAt;
}
