package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.service.LeadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * 公海池线索管理控制器
 *
 * 当前聚焦实现：
 * - 公海池线索 CRUD 接口
 * - 基础多条件分页查询（品牌名称/手机号/来源/状态/创建时间范围）
 *
 * 后续可在此基础上扩展导入导出、手动分配等能力。
 *
 * @author Enterprise
 */
@Tag(name = "公海池管理", description = "公海池线索管理相关接口")
@RestController
@RequestMapping("/lead-pool")
@Validated
public class LeadController {

    private final LeadService leadService;

    public LeadController(LeadService leadService) {
        this.leadService = leadService;
    }

    /**
     * 分页查询公海池线索
     */
    @Operation(summary = "分页查询公海池线索")
    @GetMapping("/page")
    public Result<Page<Lead>> page(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") @Min(1) Integer current,
            @Parameter(description = "每页数量(20/50/100/200/1000)") @RequestParam(defaultValue = "20") @Min(1) @Max(1000) Integer size,
            @Parameter(description = "品牌名称/客户名称关键词") @RequestParam(required = false) String customerName,
            @Parameter(description = "联系方式(手机号)") @RequestParam(required = false) String contactPhone,
            @Parameter(description = "线索来源") @RequestParam(required = false) String leadSource,
            @Parameter(description = "线索状态") @RequestParam(required = false) String leadStatus,
            @Parameter(description = "创建时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeStart,
            @Parameter(description = "创建时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd
    ) {
        Page<Lead> page = new Page<>(current, size);
        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();

        if (customerName != null && !customerName.isEmpty()) {
            wrapper.like(Lead::getCustomerName, customerName);
        }
        if (contactPhone != null && !contactPhone.isEmpty()) {
            wrapper.eq(Lead::getContactPhone, contactPhone);
        }
        if (leadSource != null && !leadSource.isEmpty()) {
            wrapper.eq(Lead::getLeadSource, leadSource);
        }
        if (leadStatus != null && !leadStatus.isEmpty()) {
            wrapper.eq(Lead::getLeadStatus, leadStatus);
        }
        if (createTimeStart != null) {
            wrapper.ge(Lead::getCreateTime, createTimeStart);
        }
        if (createTimeEnd != null) {
            wrapper.le(Lead::getCreateTime, createTimeEnd);
        }

        // 默认按最后更新时间降序（最新修改在前）
        wrapper.orderByDesc(Lead::getUpdateTime);

        return Result.success(leadService.page(page, wrapper));
    }

    /**
     * 根据ID查询线索详情
     */
    @Operation(summary = "根据ID查询线索详情")
    @GetMapping("/{id}")
    public Result<Lead> getById(@Parameter(description = "线索ID") @PathVariable Long id) {
        return Result.success(leadService.getById(id));
    }

    /**
     * 新增线索
     */
    @Operation(summary = "新增线索")
    @PostMapping
    public Result<Void> create(@Valid @RequestBody Lead lead) {
        leadService.createLead(lead);
        return Result.success();
    }

    /**
     * 更新线索
     */
    @Operation(summary = "更新线索")
    @PutMapping("/{id}")
    public Result<Void> update(
            @Parameter(description = "线索ID") @PathVariable Long id,
            @Valid @RequestBody Lead lead
    ) {
        lead.setId(id);
        leadService.updateLead(lead);
        return Result.success();
    }

    /**
     * 删除线索（逻辑删除）
     */
    @Operation(summary = "删除线索")
    @DeleteMapping("/{id}")
    public Result<Void> delete(@Parameter(description = "线索ID") @PathVariable Long id) {
        boolean removed = leadService.removeById(id);
        return Result.status(removed);
    }

    /**
     * 批量导入公海池线索（Excel 模板）
     *
     * 说明：
     * - 此处仅提供文件大小等校验骨架，具体解析逻辑留待后续实现。
     */
    @Operation(summary = "批量导入公海池线索")
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<Void> importLeads(
            @Parameter(description = "线索导入文件(.xlsx/.xls)，单文件≤10MB，≤5000条") @RequestPart("file") MultipartFile file
    ) throws IOException {
        if (file.isEmpty()) {
            return Result.error("导入文件不能为空");
        }
        if (file.getSize() > 10 * 1024 * 1024L) {
            return Result.error("文件大小不能超过10MB");
        }

        // TODO: 解析 Excel，按品牌组合去重校验并批量写入 crm_lead

        return Result.success();
    }

    /**
     * 导出当前查询条件下的公海池线索（Excel）
     *
     * 说明：
     * - 此处仅返回占位响应，实际导出逻辑（流式写出 Excel）留待后续实现。
     */
    @Operation(summary = "导出公海池线索")
    @GetMapping("/export")
    public Result<Void> exportLeads(
            @Parameter(description = "品牌名称/客户名称关键词") @RequestParam(required = false) String customerName,
            @Parameter(description = "联系方式(手机号)") @RequestParam(required = false) String contactPhone,
            @Parameter(description = "线索来源") @RequestParam(required = false) String leadSource,
            @Parameter(description = "线索状态") @RequestParam(required = false) String leadStatus,
            @Parameter(description = "创建时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeStart,
            @Parameter(description = "创建时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd
    ) {
        // TODO: 根据查询条件拉取数据并生成 Excel（最多10万条），通过 HttpServletResponse 流式返回
        return Result.success();
    }
}

