package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.LeadStatusHistory;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.mapper.LeadStatusHistoryMapper;
import com.enterprise.backend.service.PersonalLeadService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * 个人线索服务实现
 *
 * @author Enterprise
 */
@Service
public class PersonalLeadServiceImpl extends ServiceImpl<LeadMapper, Lead> implements PersonalLeadService {

    private final LeadStatusHistoryMapper leadStatusHistoryMapper;

    // 线索状态常量
    private static final String STATUS_PENDING = "PENDING";      // 待处理
    private static final String STATUS_FOLLOWING = "FOLLOWING"; // 跟进中
    private static final String STATUS_CONVERTED = "CONVERTED";  // 已转化
    private static final String STATUS_UNASSIGNED = "NEW";       // 未分配（公海池）

    public PersonalLeadServiceImpl(LeadStatusHistoryMapper leadStatusHistoryMapper) {
        this.leadStatusHistoryMapper = leadStatusHistoryMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void createPersonalLead(Lead lead, Long userId, String userName, Long deptId) {
        // 校验必填字段
        validateRequiredFields(lead);

        // 校验联系方式（至少填写一种）
        validateContactInfo(lead);

        // 品牌名称 + 品牌国家/地区 组合唯一性校验（包括公海池和个人线索）
        if (existsBrandCombination(lead.getCustomerName(), lead.getBrandCountry(), null)) {
            throw new BusinessException(String.format("品牌'%s'在'%s'已存在", lead.getCustomerName(), lead.getBrandCountry()));
        }

        // 生成线索编号
        if (lead.getLeadNo() == null || lead.getLeadNo().trim().isEmpty()) {
            lead.setLeadNo("LEAD" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        // 设置归属人和部门
        lead.setOwnerId(userId);
        lead.setOwnerName(userName);
        lead.setDepartmentId(deptId);
        lead.setLeadStatus(STATUS_PENDING);

        boolean saved = this.save(lead);
        if (!saved) {
            throw new BusinessException("创建个人线索失败");
        }

        // 记录状态变更历史
        recordStatusHistory(lead.getId(), null, STATUS_PENDING, userId, userName, "创建个人线索");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updatePersonalLead(Lead lead, Long userId, Long deptId, boolean isManager) {
        if (lead.getId() == null) {
            throw new BusinessException("线索ID不能为空");
        }

        Lead existingLead = this.getById(lead.getId());
        if (existingLead == null) {
            throw new BusinessException("线索不存在");
        }

        // 权限校验
        if (!hasPermission(existingLead.getId(), userId, deptId, isManager)) {
            throw new BusinessException("无权访问该线索");
        }

        // 已转化状态不允许修改品牌信息
        if (STATUS_CONVERTED.equals(existingLead.getLeadStatus())) {
            // 保持品牌信息不变
            lead.setCustomerName(existingLead.getCustomerName());
            lead.setBrandCountry(existingLead.getBrandCountry());
        } else {
            // 更新时同样校验组合唯一性, 排除自身记录
            if (existsBrandCombination(lead.getCustomerName(), lead.getBrandCountry(), lead.getId())) {
                throw new BusinessException(String.format("品牌'%s'在'%s'已存在", lead.getCustomerName(), lead.getBrandCountry()));
            }
        }

        boolean updated = this.updateById(lead);
        if (!updated) {
            throw new BusinessException("更新个人线索失败");
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateLeadStatus(Long leadId, String newStatus, Long userId, Long deptId, boolean isManager) {
        Lead lead = this.getById(leadId);
        if (lead == null) {
            throw new BusinessException("线索不存在");
        }

        // 权限校验
        if (!hasPermission(leadId, userId, deptId, isManager)) {
            throw new BusinessException("无权访问该线索");
        }

        String oldStatus = lead.getLeadStatus();

        // 状态流转校验：只允许单向流转 待处理 → 跟进中 → 已转化
        if (!isValidStatusTransition(oldStatus, newStatus)) {
            throw new BusinessException("线索状态不可逆流");
        }

        lead.setLeadStatus(newStatus);
        if (STATUS_CONVERTED.equals(newStatus)) {
            lead.setConvertTime(LocalDateTime.now());
        }

        boolean updated = this.updateById(lead);
        if (!updated) {
            throw new BusinessException("更新线索状态失败");
        }

        // 记录状态变更历史
        recordStatusHistory(leadId, oldStatus, newStatus, userId, null, "状态变更");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void releaseLeads(List<Long> leadIds, Long userId, Long deptId, boolean isManager) {
        if (leadIds == null || leadIds.isEmpty()) {
            throw new BusinessException("请选择要释放的线索");
        }

        for (Long leadId : leadIds) {
            Lead lead = this.getById(leadId);
            if (lead == null) {
                continue;
            }

            // 权限校验
            if (!hasPermission(leadId, userId, deptId, isManager)) {
                throw new BusinessException(String.format("无权访问线索ID: %d", leadId));
            }

            String oldStatus = lead.getLeadStatus();

            // 释放回公海池：清空归属人和部门，状态改为未分配
            lead.setOwnerId(null);
            lead.setOwnerName(null);
            lead.setDepartmentId(null);
            lead.setLeadStatus(STATUS_UNASSIGNED);

            this.updateById(lead);

            // 记录状态变更历史
            recordStatusHistory(leadId, oldStatus, STATUS_UNASSIGNED, userId, null, "释放回公海池");
        }
    }

    @Override
    public boolean hasPermission(Long leadId, Long userId, Long deptId, boolean isManager) {
        Lead lead = this.getById(leadId);
        if (lead == null) {
            return false;
        }

        // 管理员/主管可以访问部门内所有线索
        if (isManager && deptId != null && deptId.equals(lead.getDepartmentId())) {
            return true;
        }

        // 归属人可以访问自己的线索
        return userId != null && userId.equals(lead.getOwnerId());
    }

    /**
     * 校验必填字段
     */
    private void validateRequiredFields(Lead lead) {
        if (lead.getCustomerName() == null || lead.getCustomerName().trim().isEmpty()) {
            throw new BusinessException("品牌名称不能为空");
        }
        if (lead.getBrandCountry() == null || lead.getBrandCountry().trim().isEmpty()) {
            throw new BusinessException("品牌国家/地区不能为空");
        }
        if (lead.getContactName() == null || lead.getContactName().trim().isEmpty()) {
            throw new BusinessException("联系人姓名不能为空");
        }
        if (lead.getLeadSource() == null || lead.getLeadSource().trim().isEmpty()) {
            throw new BusinessException("线索来源不能为空");
        }
    }

    /**
     * 校验联系方式（至少填写一种）
     */
    private void validateContactInfo(Lead lead) {
        boolean hasContact = (lead.getContactPhone() != null && !lead.getContactPhone().trim().isEmpty())
                || (lead.getContactEmail() != null && !lead.getContactEmail().trim().isEmpty())
                || (lead.getContactWechat() != null && !lead.getContactWechat().trim().isEmpty());

        if (!hasContact) {
            throw new BusinessException("至少填写一种联系方式");
        }
    }

    /**
     * 校验品牌名称 + 品牌国家/地区组合是否已存在
     */
    private boolean existsBrandCombination(String customerName, String brandCountry, Long excludeId) {
        LambdaQueryWrapper<Lead> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Lead::getCustomerName, customerName)
                .eq(Lead::getBrandCountry, brandCountry)
                .eq(Lead::getDeleted, 0);
        if (excludeId != null) {
            wrapper.ne(Lead::getId, excludeId);
        }
        return this.count(wrapper) > 0;
    }

    /**
     * 校验状态流转是否有效
     */
    private boolean isValidStatusTransition(String oldStatus, String newStatus) {
        // 状态流转规则：待处理 → 跟进中 → 已转化（单向）
        if (STATUS_PENDING.equals(oldStatus)) {
            return STATUS_FOLLOWING.equals(newStatus) || STATUS_CONVERTED.equals(newStatus);
        }
        if (STATUS_FOLLOWING.equals(oldStatus)) {
            return STATUS_CONVERTED.equals(newStatus);
        }
        // 已转化状态不允许再变更
        if (STATUS_CONVERTED.equals(oldStatus)) {
            return false;
        }
        return false;
    }

    /**
     * 记录状态变更历史
     */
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
