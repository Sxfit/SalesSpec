package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.entity.AssignmentRule;
import com.enterprise.backend.service.AssignmentRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 自动分配规则管理控制器
 *
 * 说明：
 * - 当前聚焦满足任务 4.1「实现分配规则CRUD接口」,
 *   仅提供后端基础增删改查与分页查询能力。
 * - 分配算法、定时任务、通知、多语言等能力将在后续任务中逐步补充。
 */
@Tag(name = "自动分配规则管理", description = "自动分配规则相关接口")
@RestController
@RequestMapping("/assignment-rules")
@Validated
public class AssignmentRuleController {

    private final AssignmentRuleService assignmentRuleService;

    public AssignmentRuleController(AssignmentRuleService assignmentRuleService) {
        this.assignmentRuleService = assignmentRuleService;
    }

    /**
     * 分页查询自动分配规则
     */
    @Operation(summary = "分页查询自动分配规则")
    @GetMapping("/page")
    public Result<Page<AssignmentRule>> page(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") @Min(1) Integer current,
            @Parameter(description = "每页数量(20/50/100/200/1000)") @RequestParam(defaultValue = "20") @Min(1) @Max(1000) Integer size,
            @Parameter(description = "规则名称关键词") @RequestParam(required = false) String ruleName,
            @Parameter(description = "业务线") @RequestParam(required = false) String businessLine,
            @Parameter(description = "分配规则启用状态(0=停用,1=启用)") @RequestParam(required = false) Integer enabled
    ) {
        Page<AssignmentRule> page = new Page<>(current, size);
        LambdaQueryWrapper<AssignmentRule> wrapper = new LambdaQueryWrapper<>();

        if (ruleName != null && !ruleName.isEmpty()) {
            wrapper.like(AssignmentRule::getRuleName, ruleName);
        }
        if (businessLine != null && !businessLine.isEmpty()) {
            wrapper.eq(AssignmentRule::getBusinessLine, businessLine);
        }
        if (enabled != null) {
            wrapper.eq(AssignmentRule::getEnabled, enabled);
        }

        wrapper.orderByDesc(AssignmentRule::getUpdateTime);

        return Result.success(assignmentRuleService.page(page, wrapper));
    }

    /**
     * 根据ID查询规则详情
     */
    @Operation(summary = "根据ID查询分配规则详情")
    @GetMapping("/{id}")
    public Result<AssignmentRule> getById(@PathVariable("id") Long id) {
        return Result.success(assignmentRuleService.getById(id));
    }

    /**
     * 新增分配规则
     */
    @Operation(summary = "新增分配规则")
    @PostMapping
    public Result<Void> create(@Valid @RequestBody AssignmentRule rule) {
        // 默认启用标记为空时置为启用=1
        if (rule.getEnabled() == null) {
            rule.setEnabled(1);
        }
        assignmentRuleService.save(rule);
        return Result.success();
    }

    /**
     * 更新分配规则
     */
    @Operation(summary = "更新分配规则")
    @PutMapping("/{id}")
    public Result<Void> update(
            @Parameter(description = "规则ID") @PathVariable("id") Long id,
            @Valid @RequestBody AssignmentRule rule
    ) {
        rule.setId(id);
        assignmentRuleService.updateById(rule);
        return Result.success();
    }

    /**
     * 删除分配规则(逻辑删除)
     */
    @Operation(summary = "删除分配规则")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@Parameter(description = "规则ID") @PathVariable("id") Long id) {
        boolean removed = assignmentRuleService.removeById(id);
        return Result.status(removed);
    }
}

