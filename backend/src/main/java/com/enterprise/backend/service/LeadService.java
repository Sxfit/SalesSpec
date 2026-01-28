package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.Lead;

/**
 * 公海池线索服务接口
 *
 * @author Enterprise
 */
public interface LeadService extends IService<Lead> {

    /**
     * 创建线索。
     *
     * @param lead 线索实体
     */
    void createLead(Lead lead);

    /**
     * 更新线索。
     *
     * @param lead 线索实体
     */
    void updateLead(Lead lead);
}

