package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.service.LeadService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 公海池线索服务实现
 *
 * @author Enterprise
 */
@Service
public class LeadServiceImpl extends ServiceImpl<LeadMapper, Lead> implements LeadService {

    @Override
    public void createLead(Lead lead) {
        // 品牌名称 + 品牌国家/地区 组合唯一性校验(当前仅校验公海池, 个人线索将在对应模块落地后一并纳入)
        if (existsBrandCombination(lead.getCustomerName(), lead.getBrandCountry(), null)) {
            throw new BusinessException(String.format("品牌'%s'在'%s'已存在", lead.getCustomerName(), lead.getBrandCountry()));
        }

        boolean saved = this.save(lead);
        if (!saved) {
            throw new BusinessException("创建线索失败");
        }
    }

    @Override
    public void updateLead(Lead lead) {
        if (lead.getId() == null) {
            throw new BusinessException("线索ID不能为空");
        }

        // 更新时同样校验组合唯一性, 排除自身记录
        if (existsBrandCombination(lead.getCustomerName(), lead.getBrandCountry(), lead.getId())) {
            throw new BusinessException(String.format("品牌'%s'在'%s'已存在", lead.getCustomerName(), lead.getBrandCountry()));
        }

        boolean updated = this.updateById(lead);
        if (!updated) {
            throw new BusinessException("更新线索失败");
        }
    }

    @Override
    public boolean assignLeads(List<Long> leadIds, Long ownerId, String ownerName) {
        if (leadIds == null || leadIds.isEmpty()) {
            return false;
        }

        // 简单实现：批量更新负责人与状态，后续可引入数据权限与通知等能力
        for (Long leadId : leadIds) {
            Lead lead = this.getById(leadId);
            if (lead == null) {
                continue;
            }
            lead.setOwnerId(ownerId);
            lead.setOwnerName(ownerName);
            // 公海池 → 个人线索，状态从未分配/新线索切换为待处理
            lead.setLeadStatus("FOLLOWING");
            this.updateById(lead);
        }

        return true;
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(rollbackFor = Exception.class)
    public Lead createFromCrawler(Lead lead) {
        // 品牌名称 + 品牌国家/地区 组合唯一性校验
        if (existsBrandCombination(lead.getCustomerName(), lead.getBrandCountry(), null)) {
            throw new BusinessException(String.format("品牌'%s'在'%s'已存在", lead.getCustomerName(), lead.getBrandCountry()));
        }

        // 设置默认值
        if (lead.getLeadNo() == null) {
            lead.setLeadNo("AI" + System.currentTimeMillis());
        }
        if (lead.getLeadStatus() == null) {
            lead.setLeadStatus("UNASSIGNED");
        }
        if (lead.getTags() == null) {
            lead.setTags("AI");
        } else if (!lead.getTags().contains("AI")) {
            lead.setTags("AI," + lead.getTags());
        }

        boolean saved = this.save(lead);
        if (!saved) {
            throw new BusinessException("创建线索失败");
        }

        return lead;
    }

    /**
     * 校验品牌名称 + 品牌国家/地区组合是否已存在
     *
     * @param customerName 品牌/客户名称
     * @param brandCountry 品牌国家/地区
     * @param excludeId    更新场景下需要排除的ID, 创建时传入 null
     * @return 是否存在重复组合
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
}

