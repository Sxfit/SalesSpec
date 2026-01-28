package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.LeadSource;
import com.enterprise.backend.mapper.LeadSourceMapper;
import com.enterprise.backend.service.LeadSourceService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

/**
 * 线索来源服务实现
 *
 * @author Enterprise
 */
@Service
public class LeadSourceServiceImpl extends ServiceImpl<LeadSourceMapper, LeadSource> implements LeadSourceService {

    @Override
    public void createLeadSource(LeadSource leadSource) {
        validateNameUnique(leadSource.getSourceNameKey(), null);

        if (leadSource.getEnabled() == null) {
            leadSource.setEnabled(1);
        }
        if (leadSource.getExternalVisible() == null) {
            leadSource.setExternalVisible(0);
        }

        boolean saved = this.save(leadSource);
        if (!saved) {
            throw new BusinessException("创建线索来源失败");
        }
    }

    @Override
    public void updateLeadSource(LeadSource leadSource) {
        if (leadSource.getId() == null) {
            throw new BusinessException("来源ID不能为空");
        }
        validateNameUnique(leadSource.getSourceNameKey(), leadSource.getId());

        boolean updated = this.updateById(leadSource);
        if (!updated) {
            throw new BusinessException("更新线索来源失败");
        }
    }

    @Override
    public void changeEnabledStatus(Long id, boolean enabled) {
        LeadSource existing = this.getById(id);
        if (existing == null) {
            throw new BusinessException("线索来源不存在");
        }
        existing.setEnabled(enabled ? 1 : 0);
        boolean updated = this.updateById(existing);
        if (!updated) {
            throw new BusinessException("更新启用状态失败");
        }
    }

    /**
     * 校验来源名称唯一性。
     *
     * @param sourceNameKey 名称Key
     * @param excludeId     排除的ID(用于更新场景)
     */
    private void validateNameUnique(String sourceNameKey, Long excludeId) {
        if (!StringUtils.hasText(sourceNameKey)) {
            throw new BusinessException("来源名称不能为空");
        }

        LambdaQueryWrapper<LeadSource> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(LeadSource::getSourceNameKey, sourceNameKey);
        if (excludeId != null) {
            wrapper.ne(LeadSource::getId, excludeId);
        }

        long count = this.count(wrapper);
        if (count > 0) {
            throw new BusinessException("来源名称已存在");
        }
    }
}

