package com.yunfan.crm.entity;

import com.baomidou.mybatisplus.annotation.*;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/** 线索来源实体 */
@Entity
@Table(name = "lead_source")
@TableName("lead_source")
public class LeadSource {

  /** 来源ID */
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  /** 来源名称(唯一) */
  @Column(name = "source_name", nullable = false, length = 50)
  private String sourceName;

  /** 来源类型(系统预设/自定义) */
  @Column(name = "source_type", nullable = false, length = 50)
  private String sourceType;

  /** 业务线(渠道/直营/通用) */
  @Column(name = "business_line", nullable = false, length = 20)
  private String businessLine;

  /** 启用状态(0:停用 1:启用) */
  @Column(name = "enabled", nullable = false)
  private Boolean enabled;

  /** 外部可见(0:否 1:是) */
  @Column(name = "externally_visible", nullable = false)
  private Boolean externallyVisible;

  /** 描述 */
  @Column(name = "description", length = 200)
  private String description;

  /** 创建人 */
  @Column(name = "created_by", nullable = false, length = 50)
  private String createdBy;

  /** 创建时间 */
  @Column(name = "created_at", nullable = false, updatable = false)
  private LocalDateTime createdAt;

  /** 更新人 */
  @Column(name = "updated_by", length = 50)
  private String updatedBy;

  /** 更新时间 */
  @Column(name = "updated_at")
  private LocalDateTime updatedAt;

  /** 逻辑删除(0:未删除 1:已删除) */
  @TableLogic
  @Column(name = "deleted", nullable = false)
  private Boolean deleted;

  // Getters and Setters

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getSourceName() {
    return sourceName;
  }

  public void setSourceName(String sourceName) {
    this.sourceName = sourceName;
  }

  public String getSourceType() {
    return sourceType;
  }

  public void setSourceType(String sourceType) {
    this.sourceType = sourceType;
  }

  public String getBusinessLine() {
    return businessLine;
  }

  public void setBusinessLine(String businessLine) {
    this.businessLine = businessLine;
  }

  public Boolean getEnabled() {
    return enabled;
  }

  public void setEnabled(Boolean enabled) {
    this.enabled = enabled;
  }

  public Boolean getExternallyVisible() {
    return externallyVisible;
  }

  public void setExternallyVisible(Boolean externallyVisible) {
    this.externallyVisible = externallyVisible;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public String getCreatedBy() {
    return createdBy;
  }

  public void setCreatedBy(String createdBy) {
    this.createdBy = createdBy;
  }

  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(LocalDateTime createdAt) {
    this.createdAt = createdAt;
  }

  public String getUpdatedBy() {
    return updatedBy;
  }

  public void setUpdatedBy(String updatedBy) {
    this.updatedBy = updatedBy;
  }

  public LocalDateTime getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(LocalDateTime updatedAt) {
    this.updatedAt = updatedAt;
  }

  public Boolean getDeleted() {
    return deleted;
  }

  public void setDeleted(Boolean deleted) {
    this.deleted = deleted;
  }
}
