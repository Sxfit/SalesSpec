package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.StringUtils;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.entity.LeadSource;
import com.enterprise.backend.service.LeadSourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 线索来源管理控制器
 *
 * 实现能力：
 * - 线索来源CRUD接口
 * - 名称唯一性校验
 * - 启用/停用状态切换
 * - 条件查询与分页
 *
 * @author Enterprise
 */
@Tag(name = "线索来源管理", description = "线索来源管理相关接口")
@RestController
@RequestMapping("/lead-sources")
@Validated
public class LeadSourceController {

    private final LeadSourceService leadSourceService;

    public LeadSourceController(LeadSourceService leadSourceService) {
        this.leadSourceService = leadSourceService;
    }

    /**
     * 分页查询线索来源列表
     */
    @Operation(summary = "分页查询线索来源列表")
    @GetMapping("/page")
    public Result<Page<LeadSource>> page(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") @Min(1) Integer current,
            @Parameter(description = "每页数量(20/50/100/200/1000)") @RequestParam(defaultValue = "20") @Min(1) @Max(1000) Integer size,
            @Parameter(description = "来源名称关键词(支持模糊)") @RequestParam(required = false) String keyword,
            @Parameter(description = "业务线(可多选)") @RequestParam(required = false) List<String> businessLines,
            @Parameter(description = "启用状态(0=停用,1=启用)") @RequestParam(required = false) Integer enabled,
            @Parameter(description = "更新时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime updateTimeStart,
            @Parameter(description = "更新时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime updateTimeEnd
    ) {
        Page<LeadSource> page = new Page<>(current, size);
        LambdaQueryWrapper<LeadSource> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.isNotBlank(keyword)) {
            wrapper.like(LeadSource::getSourceNameKey, keyword);
        }
        if (businessLines != null && !businessLines.isEmpty()) {
            wrapper.in(LeadSource::getBusinessLine, businessLines);
        }
        if (enabled != null) {
            wrapper.eq(LeadSource::getEnabled, enabled);
        }
        if (updateTimeStart != null) {
            wrapper.ge(LeadSource::getUpdateTime, updateTimeStart);
        }
        if (updateTimeEnd != null) {
            wrapper.le(LeadSource::getUpdateTime, updateTimeEnd);
        }

        // 默认按更新时间倒序排序(最新在前)
        wrapper.orderByDesc(LeadSource::getUpdateTime);

        return Result.success(leadSourceService.page(page, wrapper));
    }

    /**
     * 根据ID查询线索来源
     */
    @Operation(summary = "根据ID查询线索来源")
    @GetMapping("/{id}")
    public Result<LeadSource> getById(@Parameter(description = "来源ID") @PathVariable Long id) {
        return Result.success(leadSourceService.getById(id));
    }

    /**
     * 新增线索来源
     */
    @Operation(summary = "新增线索来源")
    @PostMapping
    public Result<Void> create(@Valid @RequestBody LeadSource leadSource) {
        leadSourceService.createLeadSource(leadSource);
        return Result.success();
    }

    /**
     * 更新线索来源
     */
    @Operation(summary = "更新线索来源")
    @PutMapping("/{id}")
    public Result<Void> update(
            @Parameter(description = "来源ID") @PathVariable Long id,
            @Valid @RequestBody LeadSource leadSource
    ) {
        leadSource.setId(id);
        leadSourceService.updateLeadSource(leadSource);
        return Result.success();
    }

    /**
     * 删除线索来源(逻辑删除)
     */
    @Operation(summary = "删除线索来源")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@Parameter(description = "来源ID") @PathVariable Long id) {
        boolean removed = leadSourceService.removeById(id);
        return Result.status(removed);
    }

    /**
     * 切换启用状态
     */
    @Operation(summary = "切换启用状态")
    @PatchMapping("/{id}/enabled")
    public Result<Void> changeEnabled(
            @Parameter(description = "来源ID") @PathVariable Long id,
            @Parameter(description = "是否启用") @RequestParam boolean enabled
    ) {
        leadSourceService.changeEnabledStatus(id, enabled);
        return Result.success();
    }
}

