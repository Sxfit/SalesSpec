package com.enterprise.backend.service;

import com.enterprise.backend.entity.Brand;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.entity.Lead;

/**
 * 品牌同步服务接口
 *
 * 负责线索/客户转化为品牌记录的同步逻辑
 *
 * @author Enterprise Team
 */
public interface BrandSyncService {

    /**
     * 从线索同步品牌
     *
     * @param lead 线索
     * @return 同步后的品牌
     */
    Brand syncFromLead(Lead lead);

    /**
     * 从客户同步品牌
     *
     * @param customer 客户
     * @return 同步后的品牌
     */
    Brand syncFromCustomer(Customer customer);

    /**
     * 检查品牌是否唯一(品牌名称+国家)
     *
     * @param brandName    品牌名称
     * @param brandCountry 品牌国家
     * @return 是否唯一
     */
    boolean isBrandUnique(String brandName, String brandCountry);
}
