package com.enterprise.backend.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.common.security.UserContextHolder;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.LeadStatusHistory;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import com.enterprise.backend.service.PersonalLeadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 个人线索管理控制器
 *
 * @author Enterprise
 */
@Tag(name = "个人线索管理", description = "个人线索管理相关接口")
@RestController
@RequestMapping("/personal-leads")
@Validated
public class PersonalLeadController {

    private final PersonalLeadService personalLeadService;
    private final LeadStatusHistoryMapper leadStatusHistoryMapper;
    private final UserContextHolder userContextHolder;

    public PersonalLeadController(
            PersonalLeadService personalLeadService,
            LeadStatusHistoryMapper leadStatusHistoryMapper,
            UserContextHolder userContextHolder) {
        this.personalLeadService = personalLeadService;
        this.leadStatusHistoryMapper = leadStatusHistoryMapper;
        this.userContextHolder = userContextHolder;
    }

    /** 解析当前用户ID，未传且未登录时返回 null，由调用方决定是否返回错误 */
    private Long resolveUserId(Long userId) {
        if (userId != null) return userId;
        return userContextHolder.getCurrentUserId();
    }

    /**
     * 分页查询个人线索（带权限过滤）
     */
    @Operation(summary = "分页查询个人线索")
    @GetMapping("/page")
    public Result<Page<Lead>> page(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") @Min(1) Integer current,
            @Parameter(description = "每页数量(20/50/100/200/1000)") @RequestParam(defaultValue = "20") @Min(1) @Max(1000) Integer size,
            @Parameter(description = "品牌名称/客户名称关键词") @RequestParam(required = false) String customerName,
            @Parameter(description = "品牌国家/地区") @RequestParam(required = false) String brandCountry,
            @Parameter(description = "联系方式(手机号)") @RequestParam(required = false) String contactPhone,
            @Parameter(description = "线索来源") @RequestParam(required = false) String leadSource,
            @Parameter(description = "线索状态") @RequestParam(required = false) String leadStatus,
            @Parameter(description = "创建时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeStart,
            @Parameter(description = "创建时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();

        Page<Lead> page = new Page<>(current, size);
        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();

        // 权限过滤：归属人=当前用户 OR (管理员且所属部门=当前用户部门)
        if (isManager && resolvedDeptId != null) {
            wrapper.and(w -> w.eq(Lead::getOwnerId, resolvedUserId)
                    .or()
                    .eq(Lead::getDepartmentId, resolvedDeptId));
        } else {
            wrapper.eq(Lead::getOwnerId, resolvedUserId);
        }

        // 业务查询条件
        if (customerName != null && !customerName.isEmpty()) {
            wrapper.like(Lead::getCustomerName, customerName);
        }
        if (brandCountry != null && !brandCountry.isEmpty()) {
            wrapper.eq(Lead::getBrandCountry, brandCountry);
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

        // 排除未分配状态的线索（公海池线索）
        wrapper.ne(Lead::getLeadStatus, "NEW");

        wrapper.orderByDesc(Lead::getCreateTime);

        Page<Lead> result = personalLeadService.page(page, wrapper);
        return Result.success(result);
    }

    /**
     * 根据ID查询个人线索详情
     */
    @Operation(summary = "根据ID查询个人线索详情")
    @GetMapping("/{id}")
    public Result<Lead> getById(
            @Parameter(description = "线索ID") @PathVariable Long id,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        // 权限校验
        if (!personalLeadService.hasPermission(id, resolvedUserId, resolvedDeptId, isManager)) {
            return Result.error("无权访问该线索");
        }

        return Result.success(personalLeadService.getById(id));
    }

    /**
     * 新增个人线索
     */
    @Operation(summary = "新增个人线索")
    @PostMapping
    public Result<Void> create(
            @Valid @RequestBody Lead lead,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户姓名，不传则从登录态解析") @RequestParam(required = false) String userName,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        String resolvedUserName = userName != null && !userName.isEmpty() ? userName : userContextHolder.getCurrentUsername();
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        personalLeadService.createPersonalLead(lead, resolvedUserId, resolvedUserName != null ? resolvedUserName : "当前用户", resolvedDeptId);
        return Result.success();
    }

    /**
     * 更新个人线索
     */
    @Operation(summary = "更新个人线索")
    @PutMapping("/{id}")
    public Result<Void> update(
            @Parameter(description = "线索ID") @PathVariable Long id,
            @Valid @RequestBody Lead lead,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        lead.setId(id);
        personalLeadService.updatePersonalLead(lead, resolvedUserId, resolvedDeptId, isManager);
        return Result.success();
    }

    /**
     * 更新线索状态
     */
    @Operation(summary = "更新线索状态")
    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(
            @Parameter(description = "线索ID") @PathVariable Long id,
            @Parameter(description = "新状态(PENDING=待处理, FOLLOWING=跟进中, CONVERTED=已转化)") @RequestParam @NotEmpty String newStatus,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        personalLeadService.updateLeadStatus(id, newStatus, resolvedUserId, resolvedDeptId, isManager);
        return Result.success();
    }

    /**
     * 释放线索回公海池
     */
    @Operation(summary = "释放线索回公海池")
    @PostMapping("/release")
    public Result<Void> release(
            @Parameter(description = "待释放的线索ID列表") @RequestBody @NotEmpty List<Long> leadIds,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        personalLeadService.releaseLeads(leadIds, resolvedUserId, resolvedDeptId, isManager);
        return Result.success();
    }

    /**
     * 查询线索状态变更历史
     */
    @Operation(summary = "查询线索状态变更历史")
    @GetMapping("/{id}/status-history")
    public Result<List<LeadStatusHistory>> getStatusHistory(
            @Parameter(description = "线索ID") @PathVariable Long id,
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();
        // 权限校验
        if (!personalLeadService.hasPermission(id, resolvedUserId, resolvedDeptId, isManager)) {
            return Result.error("无权访问该线索");
        }

        LambdaQueryWrapper<LeadStatusHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LeadStatusHistory::getLeadId, id)
                .orderByDesc(LeadStatusHistory::getCreateTime);
        return Result.success(leadStatusHistoryMapper.selectList(wrapper));
    }

    /**
     * 查询个人线索统计
     */
    @Operation(summary = "查询个人线索统计")
    @GetMapping("/statistics")
    public Result<Map<String, Long>> statistics(
            @Parameter(description = "当前用户ID，不传则从登录态解析") @RequestParam(required = false) Long userId,
            @Parameter(description = "当前用户部门ID") @RequestParam(required = false) Long deptId,
            @Parameter(description = "是否为管理员/主管") @RequestParam(defaultValue = "false") boolean isManager
    ) {
        Long resolvedUserId = resolveUserId(userId);
        if (resolvedUserId == null) {
            return Result.error(401, "未登录或缺少当前用户信息");
        }
        Long resolvedDeptId = deptId != null ? deptId : userContextHolder.getCurrentUserDeptId();

        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();

        // 权限过滤
        if (isManager && resolvedDeptId != null) {
            wrapper.and(w -> w.eq(Lead::getOwnerId, resolvedUserId)
                    .or()
                    .eq(Lead::getDepartmentId, resolvedDeptId));
        } else {
            wrapper.eq(Lead::getOwnerId, resolvedUserId);
        }

        // 排除未分配状态的线索
        wrapper.ne(Lead::getLeadStatus, "NEW");

        long total = personalLeadService.count(wrapper);

        // 待处理
        LambdaQueryWrapper<Lead> pendingWrapper = new LambdaQueryWrapper<>();
        if (isManager && resolvedDeptId != null) {
            pendingWrapper.and(w -> w.eq(Lead::getOwnerId, resolvedUserId)
                    .or()
                    .eq(Lead::getDepartmentId, resolvedDeptId));
        } else {
            pendingWrapper.eq(Lead::getOwnerId, resolvedUserId);
        }
        pendingWrapper.ne(Lead::getLeadStatus, "NEW")
                .eq(Lead::getLeadStatus, "PENDING");
        long pending = personalLeadService.count(pendingWrapper);

        // 跟进中
        LambdaQueryWrapper<Lead> followingWrapper = new LambdaQueryWrapper<>();
        if (isManager && resolvedDeptId != null) {
            followingWrapper.and(w -> w.eq(Lead::getOwnerId, resolvedUserId)
                    .or()
                    .eq(Lead::getDepartmentId, resolvedDeptId));
        } else {
            followingWrapper.eq(Lead::getOwnerId, resolvedUserId);
        }
        followingWrapper.ne(Lead::getLeadStatus, "NEW")
                .eq(Lead::getLeadStatus, "FOLLOWING");
        long following = personalLeadService.count(followingWrapper);

        // 已转化
        LambdaQueryWrapper<Lead> convertedWrapper = new LambdaQueryWrapper<>();
        if (isManager && resolvedDeptId != null) {
            convertedWrapper.and(w -> w.eq(Lead::getOwnerId, resolvedUserId)
                    .or()
                    .eq(Lead::getDepartmentId, resolvedDeptId));
        } else {
            convertedWrapper.eq(Lead::getOwnerId, resolvedUserId);
        }
        convertedWrapper.ne(Lead::getLeadStatus, "NEW")
                .eq(Lead::getLeadStatus, "CONVERTED");
        long converted = personalLeadService.count(convertedWrapper);

        Map<String, Long> statistics = new HashMap<>();
        statistics.put("total", total);
        statistics.put("pending", pending);
        statistics.put("following", following);
        statistics.put("converted", converted);

        return Result.success(statistics);
    }
}
