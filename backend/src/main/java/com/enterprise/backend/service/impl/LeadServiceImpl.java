package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.LeadMapper;
import com.enterprise.backend.service.LeadService;
import org.springframework.stereotype.Service;

/**
 * 公海池线索服务实现
 *
 * @author Enterprise
 */
@Service
public class LeadServiceImpl extends ServiceImpl<LeadMapper, Lead> implements LeadService {

    @Override
    public void createLead(Lead lead) {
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
        boolean updated = this.updateById(lead);
        if (!updated) {
            throw new BusinessException("更新线索失败");
        }
    }
}

