package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.Lead;

import java.util.List;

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

    /**
     * 将公海池线索分配给指定销售人员。
     *
     * @param leadIds   线索ID列表
     * @param ownerId   销售人员ID
     * @param ownerName 销售人员姓名
     * @return 是否分配成功
     */
    boolean assignLeads(List<Long> leadIds, Long ownerId, String ownerName);

    /**
     * 从爬虫创建线索(用于AI爬虫批量导入)
     *
     * @param lead 线索实体
     * @return 创建的线索
     */
    Lead createFromCrawler(Lead lead);
}

