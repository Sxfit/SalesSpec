package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.dto.ConvertLeadToCustomerRequest;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.LeadStatusHistory;
import com.enterprise.backend.mapper.CustomerMapper;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import com.enterprise.backend.service.CustomerService;
import com.enterprise.backend.service.PersonalLeadService;
import com.enterprise.backend.service.BrandSyncService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 客户服务实现（线索转客户）
 *
 * @author Enterprise
 */
@Slf4j
@Service
public class CustomerServiceImpl extends ServiceImpl<CustomerMapper, Customer> implements CustomerService {

    private static final String STATUS_CONVERTED = "CONVERTED";

    private final LeadMapper leadMapper;
    private final LeadStatusHistoryMapper leadStatusHistoryMapper;
    private final PersonalLeadService personalLeadService;
    private final BrandSyncService brandSyncService;

    public CustomerServiceImpl(LeadMapper leadMapper,
                               LeadStatusHistoryMapper leadStatusHistoryMapper,
                               PersonalLeadService personalLeadService,
                               BrandSyncService brandSyncService) {
        this.leadMapper = leadMapper;
        this.leadStatusHistoryMapper = leadStatusHistoryMapper;
        this.personalLeadService = personalLeadService;
        this.brandSyncService = brandSyncService;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Customer convertFromLeads(ConvertLeadToCustomerRequest request, Long userId, String userName, Long deptId, boolean isManager) {
        List<Long> leadIds = request.getLeadIds();
        if (leadIds == null || leadIds.isEmpty()) {
            throw new BusinessException("请选择要转化的线索");
        }

        // 批量查询线索，避免 N+1；按 leadIds 顺序排列以保持“第一个线索”语义
        List<Lead> batch = leadMapper.selectBatchIds(leadIds);
        if (batch == null || batch.size() != leadIds.size()) {
            throw new BusinessException("部分线索不存在");
        }
        Map<Long, Lead> byId = batch.stream().collect(Collectors.toMap(Lead::getId, Function.identity()));
        List<Lead> leads = leadIds.stream().map(byId::get).filter(Objects::nonNull).toList();

        // 多线索合并校验：介绍人、线索来源、活动名称必须一致
        if (leads.size() > 1) {
            Lead first = leads.get(0);
            for (Lead lead : leads) {
                if (!Objects.equals(lead.getReferrer(), first.getReferrer())) {
                    throw new BusinessException("所选线索的介绍人不一致，无法合并");
                }
                if (!Objects.equals(lead.getLeadSource(), first.getLeadSource())) {
                    throw new BusinessException("所选线索的线索来源不一致，无法合并");
                }
                if (!Objects.equals(lead.getActivityName(), first.getActivityName())) {
                    throw new BusinessException("所选线索的活动名称不一致，无法合并");
                }
            }
        }

        // 权限校验：仅允许线索归属人或上级执行转化
        for (Lead lead : leads) {
            if (!personalLeadService.hasPermission(lead.getId(), userId, deptId, isManager)) {
                throw new BusinessException("无权转化该线索");
            }
            if (STATUS_CONVERTED.equals(lead.getLeadStatus())) {
                throw new BusinessException("线索已转化，不可重复转化");
            }
        }

        // 客户名称唯一性校验（严格区分大小写）
        if (existsCustomerName(request.getCustomerName(), null)) {
            throw new BusinessException("该客户名称已存在，请检查");
        }

        // 企业识别码唯一性校验（当填写了类型和号码时）
        if (request.getEnterpriseIdType() != null && !request.getEnterpriseIdType().isBlank()
                && request.getEnterpriseIdNumber() != null && !request.getEnterpriseIdNumber().isBlank()) {
            if (existsEnterpriseId(request.getEnterpriseIdType(), request.getEnterpriseIdNumber(), null)) {
                throw new BusinessException("该企业识别码已存在，请检查");
            }
        }

        Lead firstLead = leads.get(0);
        String customerNo = generateCustomerNo();

        Customer customer = new Customer();
        customer.setCustomerNo(customerNo);
        customer.setCustomerName(request.getCustomerName().trim());
        customer.setCustomerType(request.getCustomerType() != null ? request.getCustomerType() : "POTENTIAL");
        customer.setEnterpriseIdType(blankToNull(request.getEnterpriseIdType()));
        customer.setEnterpriseIdNumber(blankToNull(request.getEnterpriseIdNumber()));
        customer.setOwnerId(request.getOwnerId() != null ? request.getOwnerId() : firstLead.getOwnerId());
        customer.setOwnerName(request.getOwnerName() != null && !request.getOwnerName().isBlank()
                ? request.getOwnerName() : firstLead.getOwnerName());
        customer.setDepartmentId(request.getDepartmentId() != null ? request.getDepartmentId() : firstLead.getDepartmentId());
        customer.setRemark(request.getRemark());

        save(customer);

        // 同步创建/更新品牌记录
        syncBrandFromCustomer(customer, firstLead);

        LocalDateTime now = LocalDateTime.now();
        for (Lead lead : leads) {
            String oldStatus = lead.getLeadStatus();
            lead.setCustomerId(customer.getId());
            lead.setLeadStatus(STATUS_CONVERTED);
            lead.setConvertTime(now);
            leadMapper.updateById(lead);
            recordStatusHistory(lead.getId(), oldStatus, STATUS_CONVERTED, userId, userName,
                    "将线索转化为客户 " + customer.getCustomerName());
        }

        return customer;
    }

    private boolean existsCustomerName(String customerName, Long excludeId) {
        LambdaQueryWrapper<Customer> w = new LambdaQueryWrapper<Customer>()
                .eq(Customer::getCustomerName, customerName);
        if (excludeId != null) {
            w.ne(Customer::getId, excludeId);
        }
        return baseMapper.selectCount(w) > 0;
    }

    private boolean existsEnterpriseId(String type, String number, Long excludeId) {
        LambdaQueryWrapper<Customer> w = new LambdaQueryWrapper<Customer>()
                .eq(Customer::getEnterpriseIdType, type)
                .eq(Customer::getEnterpriseIdNumber, number);
        if (excludeId != null) {
            w.ne(Customer::getId, excludeId);
        }
        return baseMapper.selectCount(w) > 0;
    }

    private String generateCustomerNo() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        LambdaQueryWrapper<Customer> w = new LambdaQueryWrapper<Customer>()
                .ge(Customer::getCreateTime, LocalDate.now().atStartOfDay())
                .lt(Customer::getCreateTime, LocalDate.now().plusDays(1).atStartOfDay());
        long count = baseMapper.selectCount(w);
        String seq = String.format("%06d", count + 1);
        return "C" + datePart + seq;
    }

    /**
     * 同步创建品牌记录
     */
    private void syncBrandFromCustomer(Customer customer, Lead lead) {
        try {
            brandSyncService.syncFromCustomer(customer);
        } catch (Exception e) {
            // 品牌同步失败不应影响客户转化流程,仅记录日志
            log.error("品牌同步失败: customerId={}", customer.getId(), e);
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private void recordStatusHistory(Long leadId, String oldStatus, String newStatus, Long operatorId, String operatorName, String reason) {
        LeadStatusHistory history = new LeadStatusHistory();
        history.setLeadId(leadId);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangeReason(reason);
        history.setOperatorId(operatorId);
        history.setOperatorName(operatorName);
        leadStatusHistoryMapper.insert(history);
    }
}
