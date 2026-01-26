package com.yunfan.crm.controller;

import com.yunfan.crm.common.response.ApiResponse;
import com.yunfan.crm.dto.LeadSourceCreateRequest;
import com.yunfan.crm.dto.LeadSourceResponse;
import com.yunfan.crm.dto.LeadSourceUpdateRequest;
import com.yunfan.crm.dto.PageResponse;
import com.yunfan.crm.service.LeadSourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/** 线索来源管理 API */
@Tag(name = "线索来源管理", description = "线索来源的增删改查接口")
@RestController
@RequestMapping("/v1/lead-sources")
@RequiredArgsConstructor
public class LeadSourceController {

  private final LeadSourceService leadSourceService;

  /** 创建线索来源 */
  @Operation(summary = "创建线索来源", description = "创建新的线索来源")
  @PostMapping
  public ApiResponse<LeadSourceResponse> create(
      @Valid @RequestBody LeadSourceCreateRequest request) {
    LeadSourceResponse response = leadSourceService.create(request);
    return ApiResponse.success("创建成功", response);
  }

  /** 更新线索来源 */
  @Operation(summary = "更新线索来源", description = "更新线索来源信息")
  @PutMapping("/{id}")
  public ApiResponse<LeadSourceResponse> update(
      @Parameter(description = "线索来源ID") @PathVariable Long id,
      @Valid @RequestBody LeadSourceUpdateRequest request) {
    LeadSourceResponse response = leadSourceService.update(id, request);
    return ApiResponse.success("更新成功", response);
  }

  /** 删除线索来源 */
  @Operation(summary = "删除线索来源", description = "删除指定的线索来源")
  @DeleteMapping("/{id}")
  public ApiResponse<Void> delete(@Parameter(description = "线索来源ID") @PathVariable Long id) {
    leadSourceService.delete(id);
    return ApiResponse.success("删除成功", null);
  }

  /** 根据ID查询 */
  @Operation(summary = "查询线索来源详情", description = "根据ID查询线索来源详情")
  @GetMapping("/{id}")
  public ApiResponse<LeadSourceResponse> getById(
      @Parameter(description = "线索来源ID") @PathVariable Long id) {
    LeadSourceResponse response = leadSourceService.getById(id);
    return ApiResponse.success(response);
  }

  /** 分页查询 */
  @Operation(summary = "分页查询线索来源", description = "根据条件分页查询线索来源列表")
  @GetMapping
  public ApiResponse<PageResponse<LeadSourceResponse>> query(
      @Parameter(description = "来源名称(模糊查询)") @RequestParam(required = false) String sourceName,
      @Parameter(description = "来源类型") @RequestParam(required = false) String sourceType,
      @Parameter(description = "业务线(多选)") @RequestParam(required = false) List<String> businessLine,
      @Parameter(description = "启用状态") @RequestParam(required = false) Boolean enabled,
      @Parameter(description = "页码(从1开始)") @RequestParam(defaultValue = "1") Integer page,
      @Parameter(description = "每页大小") @RequestParam(defaultValue = "20") Integer pageSize,
      @Parameter(description = "排序字段") @RequestParam(required = false) String sortField,
      @Parameter(description = "排序方向(asc/desc)") @RequestParam(required = false) String sortOrder) {
    PageResponse<LeadSourceResponse> response =
        leadSourceService.query(
            sourceName, sourceType, businessLine, enabled, page, pageSize, sortField, sortOrder);
    return ApiResponse.success(response);
  }

  /** 切换启用状态 */
  @Operation(summary = "切换启用状态", description = "切换线索来源的启用/停用状态")
  @PatchMapping("/{id}/toggle-enabled")
  public ApiResponse<Void> toggleEnabled(@Parameter(description = "线索来源ID") @PathVariable Long id) {
    leadSourceService.toggleEnabled(id);
    return ApiResponse.success("状态切换成功", null);
  }
}
