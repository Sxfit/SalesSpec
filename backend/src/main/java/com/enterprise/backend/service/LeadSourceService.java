package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.LeadSource;

/**
 * 线索来源服务接口
 *
 * @author Enterprise
 */
public interface LeadSourceService extends IService<LeadSource> {

    /**
     * 创建线索来源，包含名称唯一性校验。
     *
     * @param leadSource 线索来源实体
     */
    void createLeadSource(LeadSource leadSource);

    /**
     * 更新线索来源，包含名称唯一性校验。
     *
     * @param leadSource 线索来源实体
     */
    void updateLeadSource(LeadSource leadSource);

    /**
     * 切换启用状态。
     *
     * @param id      来源ID
     * @param enabled 是否启用
     */
    void changeEnabledStatus(Long id, boolean enabled);
}

