package com.enterprise.backend.controller;

import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.io.IoUtil;
import cn.hutool.core.util.StrUtil;
import cn.hutool.poi.excel.ExcelReader;
import cn.hutool.poi.excel.ExcelUtil;
import cn.hutool.poi.excel.ExcelWriter;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.entity.FollowUp;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.LeadStatusHistory;
import com.enterprise.backend.service.LeadService;
import com.enterprise.backend.mapper.FollowUpMapper;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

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
    private final LeadStatusHistoryMapper leadStatusHistoryMapper;
    private final FollowUpMapper followUpMapper;

    public LeadController(LeadService leadService,
                          LeadStatusHistoryMapper leadStatusHistoryMapper,
                          FollowUpMapper followUpMapper) {
        this.leadService = leadService;
        this.leadStatusHistoryMapper = leadStatusHistoryMapper;
        this.followUpMapper = followUpMapper;
    }

    /**
     * 分页查询公海池线索。
     * 使用 MyBatis-Plus Page 进行 LIMIT 分页，避免全表扫描；排序字段 update_time 已建索引 idx_update_time。
     */
    @Operation(summary = "分页查询公海池线索")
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
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd
    ) {
        Page<Lead> page = new Page<>(current, size);
        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();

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

        // 默认按最后更新时间降序（最新修改在前）
        wrapper.orderByDesc(Lead::getUpdateTime);

        return Result.success(leadService.page(page, wrapper));
    }

    /**
     * 公海池统计卡片数据
     *
     * - 今日新增线索数：按 create_time 当天统计
     * - 累计线索数：未删除的总数
     * - 未分配线索数：lead_status = 'NEW' 且 owner_id 为空
     */
    @Operation(summary = "公海池统计卡片数据")
    @GetMapping("/statistics")
    public Result<Map<String, Long>> statistics() {
        // 今日开始与结束时间（使用系统默认时区）
        LocalDateTime todayStart = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime todayEnd = todayStart.plusDays(1);

        // 今日新增
        LambdaQueryWrapper<Lead> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(Lead::getCreateTime, todayStart)
                .lt(Lead::getCreateTime, todayEnd);
        long todayNew = leadService.count(todayWrapper);

        // 累计线索数
        long totalCount = leadService.count();

        // 未分配线索数：状态为 NEW 且负责人为空
        LambdaQueryWrapper<Lead> unassignedWrapper = new LambdaQueryWrapper<>();
        unassignedWrapper.eq(Lead::getLeadStatus, "NEW")
                .isNull(Lead::getOwnerId);
        long unassigned = leadService.count(unassignedWrapper);

        Map<String, Long> result = new java.util.HashMap<>(4);
        result.put("todayNewCount", todayNew);
        result.put("totalCount", totalCount);
        result.put("unassignedCount", unassigned);
        result.put("assignedCount", totalCount - unassigned);

        return Result.success(result);
    }

    /**
     * 查询线索状态变更历史(修改记录)
     */
    @Operation(summary = "查询线索状态变更历史")
    @GetMapping("/{id}/status-history")
    public Result<List<LeadStatusHistory>> statusHistory(@PathVariable("id") Long leadId) {
        LambdaQueryWrapper<LeadStatusHistory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LeadStatusHistory::getLeadId, leadId)
                .orderByDesc(LeadStatusHistory::getCreateTime);
        return Result.success(leadStatusHistoryMapper.selectList(wrapper));
    }

    /**
     * 查询线索跟进记录
     */
    @Operation(summary = "查询线索跟进记录")
    @GetMapping("/{id}/follow-ups")
    public Result<List<FollowUp>> followUps(@PathVariable("id") Long leadId) {
        LambdaQueryWrapper<FollowUp> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FollowUp::getLeadId, leadId)
                .orderByDesc(FollowUp::getFollowDate);
        return Result.success(followUpMapper.selectList(wrapper));
    }

    /**
     * 将公海池线索分配给指定销售人员
     *
     * 说明：
     * - 当前版本仅更新线索的负责人信息(ownerId/ownerName)及状态，后续可与个人线索模块做更深整合
     */
    @Operation(summary = "手动分配公海池线索")
    @PostMapping("/assign")
    public Result<Void> assignLeads(
            @Parameter(description = "待分配的线索ID列表") @RequestBody List<Long> leadIds,
            @Parameter(description = "目标销售人员ID") @RequestParam Long ownerId,
            @Parameter(description = "目标销售人员姓名") @RequestParam String ownerName
    ) {
        if (CollUtil.isEmpty(leadIds)) {
            return Result.error("请选择要分配的线索");
        }

        boolean updated = leadService.assignLeads(leadIds, ownerId, ownerName);
        return Result.status(updated);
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
     * - 支持 .xlsx/.xls 文件
     * - 单文件 ≤ 10MB
     * - 单次导入 ≤ 5000 条数据
     * - 约定首行为表头，字段示例:
     *   - 线索编号: leadNo
     *   - 客户/品牌名称: customerName
     *   - 联系电话: contactPhone
     *   - 线索来源: leadSource
     *   - 线索状态: leadStatus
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
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || (!originalFilename.endsWith(".xlsx") && !originalFilename.endsWith(".xls"))) {
            return Result.error("仅支持 .xlsx 或 .xls 格式的文件");
        }

        try (InputStream inputStream = file.getInputStream()) {
            ExcelReader reader = ExcelUtil.getReader(inputStream);
            List<Map<String, Object>> rows = reader.readAll();

            if (CollUtil.isEmpty(rows)) {
                return Result.error("导入文件中未检测到数据");
            }
            if (rows.size() > 5000) {
                return Result.error("单次最多导入 5000 条数据, 请拆分后重试");
            }

            List<Lead> leads = new ArrayList<>();
            for (Map<String, Object> row : rows) {
                String leadNo = getCellString(row, "leadNo");
                String customerName = getCellString(row, "customerName");
                String contactPhone = getCellString(row, "contactPhone");

                // 基础必填校验: 线索编号 / 客户名称 / 联系电话
                if (StrUtil.isBlank(leadNo) || StrUtil.isBlank(customerName) || StrUtil.isBlank(contactPhone)) {
                    // 跳过无效行, 避免整批失败
                    continue;
                }

                Lead lead = new Lead();
                lead.setLeadNo(leadNo);
                lead.setCustomerName(customerName);
                lead.setBrandCountry(getCellString(row, "brandCountry"));
                lead.setContactPhone(contactPhone);
                lead.setContactName(getCellString(row, "contactName"));
                lead.setContactEmail(getCellString(row, "contactEmail"));
                lead.setContactWechat(getCellString(row, "contactWechat"));
                lead.setCompanyAddress(getCellString(row, "companyAddress"));
                lead.setIndustry(getCellString(row, "industry"));
                lead.setCompanySize(getCellString(row, "companySize"));
                lead.setLeadSource(getCellString(row, "leadSource"));

                String leadStatus = getCellString(row, "leadStatus");
                lead.setLeadStatus(StrUtil.isNotBlank(leadStatus) ? leadStatus : "NEW");

                lead.setTags(getCellString(row, "tags"));
                lead.setRequirementDesc(getCellString(row, "requirementDesc"));
                lead.setRemark(getCellString(row, "remark"));

                leads.add(lead);
            }

            if (CollUtil.isEmpty(leads)) {
                return Result.error("未找到有效数据行, 请检查模板字段是否正确");
            }

            // 简单批量写入, 后续可在此处补充品牌+国家去重等高级规则
            boolean saved = leadService.saveBatch(leads);
            if (!saved) {
                return Result.error("批量导入失败, 请稍后重试");
            }
        }

        return Result.success();
    }

    /**
     * 导出当前查询条件下的公海池线索（Excel）
     *
     * 说明：
     * - 生成 Excel 文件并通过 HttpServletResponse 以流形式返回
     * - 最多导出 10 万条记录，超出时仅导出前 10 万条
     */
    @Operation(summary = "导出公海池线索")
    @GetMapping("/export")
    public void exportLeads(
            @Parameter(description = "品牌名称/客户名称关键词") @RequestParam(required = false) String customerName,
            @Parameter(description = "联系方式(手机号)") @RequestParam(required = false) String contactPhone,
            @Parameter(description = "线索来源") @RequestParam(required = false) String leadSource,
            @Parameter(description = "线索状态") @RequestParam(required = false) String leadStatus,
            @Parameter(description = "创建时间开始") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeStart,
            @Parameter(description = "创建时间结束") @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createTimeEnd,
            HttpServletResponse response
    ) {
        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();

        if (StrUtil.isNotBlank(customerName)) {
            wrapper.like(Lead::getCustomerName, customerName);
        }
        if (StrUtil.isNotBlank(contactPhone)) {
            wrapper.eq(Lead::getContactPhone, contactPhone);
        }
        if (StrUtil.isNotBlank(leadSource)) {
            wrapper.eq(Lead::getLeadSource, leadSource);
        }
        if (StrUtil.isNotBlank(leadStatus)) {
            wrapper.eq(Lead::getLeadStatus, leadStatus);
        }
        if (createTimeStart != null) {
            wrapper.ge(Lead::getCreateTime, createTimeStart);
        }
        if (createTimeEnd != null) {
            wrapper.le(Lead::getCreateTime, createTimeEnd);
        }

        // 最多导出 10 万条记录, 防止一次性导出过大
        wrapper.last("LIMIT 100000");

        List<Lead> list = leadService.list(wrapper);

        // 使用 Hutool 生成 Excel
        ExcelWriter writer = ExcelUtil.getWriter(true);
        try {
            // 表头映射
            writer.addHeaderAlias("leadNo", "线索编号");
            writer.addHeaderAlias("customerName", "客户/品牌名称");
            writer.addHeaderAlias("brandCountry", "品牌国家/地区");
            writer.addHeaderAlias("contactName", "联系人姓名");
            writer.addHeaderAlias("contactPhone", "联系电话");
            writer.addHeaderAlias("contactEmail", "联系邮箱");
            writer.addHeaderAlias("contactWechat", "微信号");
            writer.addHeaderAlias("companyAddress", "公司地址");
            writer.addHeaderAlias("industry", "所属行业");
            writer.addHeaderAlias("companySize", "公司规模");
            writer.addHeaderAlias("leadSource", "线索来源");
            writer.addHeaderAlias("leadStatus", "线索状态");
            writer.addHeaderAlias("tags", "标签");
            writer.addHeaderAlias("requirementDesc", "需求描述");
            writer.addHeaderAlias("remark", "备注");
            writer.addHeaderAlias("createTime", "创建时间");
            writer.addHeaderAlias("updateTime", "更新时间");

            writer.write(list, true);

            String fileName = URLEncoder.encode("lead-pool.xlsx", StandardCharsets.UTF_8);
            response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            response.setHeader("Content-Disposition", "attachment; filename=" + fileName);

            ServletOutputStream out = response.getOutputStream();
            writer.flush(out, true);
            IoUtil.close(out);
        } catch (IOException e) {
            // 导出异常时抛出运行时异常, 由全局异常处理器统一返回错误
            throw new RuntimeException("导出公海池线索失败", e);
        } finally {
            writer.close();
        }
    }

    /**
     * 简单从 Excel 行 Map 中获取字符串值, 统一做 trim 处理
     */
    private String getCellString(Map<String, Object> row, String key) {
        Object value = row.get(key);
        if (value == null) {
            return null;
        }
        return StrUtil.trimToNull(String.valueOf(value));
    }
}
