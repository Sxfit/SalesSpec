package com.yunfan.crm.service;

import com.yunfan.crm.common.exception.BusinessException;
import com.yunfan.crm.dto.LeadSourceCreateRequest;
import com.yunfan.crm.dto.LeadSourceResponse;
import com.yunfan.crm.dto.LeadSourceUpdateRequest;
import com.yunfan.crm.dto.PageResponse;
import com.yunfan.crm.entity.LeadSource;
import com.yunfan.crm.repository.LeadSourceRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 线索来源服务 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LeadSourceService {

  private final LeadSourceRepository repository;

  /** 创建线索来源 */
  @Transactional
  public LeadSourceResponse create(LeadSourceCreateRequest request) {
    log.info("创建线索来源: {}", request.getSourceName());

    // 校验来源名称唯一性
    repository
        .findBySourceNameAndDeletedFalse(request.getSourceName())
        .ifPresent(
            existing -> {
              throw new BusinessException("来源名称已存在");
            });

    LeadSource entity = new LeadSource();
    entity.setSourceName(request.getSourceName());
    entity.setSourceType("自定义");
    entity.setBusinessLine(request.getBusinessLine());
    entity.setEnabled(request.getEnabled());
    entity.setExternallyVisible(request.getExternallyVisible());
    entity.setDescription(request.getDescription());
    entity.setCreatedBy("system");
    entity.setCreatedAt(LocalDateTime.now());

    LeadSource saved = repository.save(entity);
    log.info("线索来源创建成功, ID: {}", saved.getId());
    return toResponse(saved);
  }

  /** 更新线索来源 */
  @Transactional
  public LeadSourceResponse update(Long id, LeadSourceUpdateRequest request) {
    log.info("更新线索来源: ID={}, {}", id, request.getSourceName());

    LeadSource entity = repository.findById(id).orElseThrow(() -> new BusinessException("线索来源不存在"));

    // 校验来源名称唯一性(排除自身)
    repository
        .findBySourceNameAndIdNotAndDeletedFalse(request.getSourceName(), id)
        .ifPresent(
            existing -> {
              throw new BusinessException("来源名称已存在");
            });

    entity.setSourceName(request.getSourceName());
    entity.setBusinessLine(request.getBusinessLine());
    entity.setEnabled(request.getEnabled());
    entity.setExternallyVisible(request.getExternallyVisible());
    entity.setDescription(request.getDescription());
    entity.setUpdatedBy("system");
    entity.setUpdatedAt(LocalDateTime.now());

    LeadSource saved = repository.save(entity);
    log.info("线索来源更新成功: ID={}", id);
    return toResponse(saved);
  }

  /** 删除线索来源 */
  @Transactional
  public void delete(Long id) {
    log.info("删除线索来源: ID={}", id);
    LeadSource entity = repository.findById(id).orElseThrow(() -> new BusinessException("线索来源不存在"));
    repository.delete(entity);
    log.info("线索来源删除成功: ID={}", id);
  }

  /** 根据ID查询 */
  public LeadSourceResponse getById(Long id) {
    LeadSource entity = repository.findById(id).orElseThrow(() -> new BusinessException("线索来源不存在"));
    return toResponse(entity);
  }

  /** 分页查询 */
  public PageResponse<LeadSourceResponse> query(
      String sourceName,
      String sourceType,
      List<String> businessLines,
      Boolean enabled,
      Integer page,
      Integer pageSize,
      String sortField,
      String sortOrder) {

    // 构建查询条件
    Specification<LeadSource> spec =
        buildSpecification(sourceName, sourceType, businessLines, enabled);

    // 构建分页和排序
    Sort sort =
        buildSort(sortField, sortOrder).orElseGet(() -> Sort.by(Sort.Direction.DESC, "updatedAt"));
    Pageable pageable = PageRequest.of(page - 1, pageSize, sort);

    // 执行查询
    Page<LeadSource> pageResult = repository.findAll(spec, pageable);

    // 转换响应
    List<LeadSourceResponse> records =
        pageResult.getContent().stream().map(this::toResponse).collect(Collectors.toList());

    return PageResponse.of(
        records, pageResult.getTotalElements(), pageResult.getNumber() + 1L, (long) pageSize);
  }

  /** 切换启用状态 */
  @Transactional
  public void toggleEnabled(Long id) {
    log.info("切换线索来源启用状态: ID={}", id);
    LeadSource entity = repository.findById(id).orElseThrow(() -> new BusinessException("线索来源不存在"));

    entity.setEnabled(!entity.getEnabled());
    entity.setUpdatedBy("system");
    entity.setUpdatedAt(LocalDateTime.now());

    repository.save(entity);
    log.info("线索来源启用状态切换成功: ID={}, enabled={}", id, entity.getEnabled());
  }

  /** 构建查询条件 */
  private Specification<LeadSource> buildSpecification(
      String sourceName, String sourceType, List<String> businessLines, Boolean enabled) {

    return (root, query, cb) -> {
      List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();

      if (sourceName != null && !sourceName.isEmpty()) {
        predicates.add(cb.like(root.get("sourceName"), "%" + sourceName + "%"));
      }

      if (sourceType != null && !sourceType.isEmpty()) {
        predicates.add(cb.equal(root.get("sourceType"), sourceType));
      }

      if (businessLines != null && !businessLines.isEmpty()) {
        predicates.add(root.get("businessLine").in(businessLines));
      }

      if (enabled != null) {
        predicates.add(cb.equal(root.get("enabled"), enabled));
      }

      return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
    };
  }

  /** 构建排序 */
  private java.util.Optional<Sort> buildSort(String sortField, String sortOrder) {
    if (sortField == null || sortField.isEmpty()) {
      return java.util.Optional.empty();
    }

    Sort.Direction direction =
        "asc".equalsIgnoreCase(sortOrder) ? Sort.Direction.ASC : Sort.Direction.DESC;
    return java.util.Optional.of(Sort.by(direction, sortField));
  }

  /** 转换为响应对象 */
  private LeadSourceResponse toResponse(LeadSource entity) {
    LeadSourceResponse response = new LeadSourceResponse();
    response.setId(entity.getId());
    response.setSourceName(entity.getSourceName());
    response.setSourceType(entity.getSourceType());
    response.setBusinessLine(entity.getBusinessLine());
    response.setEnabled(entity.getEnabled());
    response.setExternallyVisible(entity.getExternallyVisible());
    response.setDescription(entity.getDescription());
    response.setCreatedBy(entity.getCreatedBy());
    response.setCreatedAt(entity.getCreatedAt());
    response.setUpdatedBy(entity.getUpdatedBy());
    response.setUpdatedAt(entity.getUpdatedAt());
    return response;
  }
}
