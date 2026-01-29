package com.enterprise.backend.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.entity.Brand;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.Customer;

import java.util.Optional;

/**
 * 品牌服务接口
 *
 * @author Enterprise Team
 */
public interface BrandService extends IService<Brand> {

    /**
     * 根据品牌名称和国家查找品牌
     *
     * @param brandName  品牌名称
     * @param brandCountry 品牌国家
     * @return 品牌信息
     */
    Optional<Brand> findByNameAndCountry(String brandName, String brandCountry);

    /**
     * 检查品牌是否已存在
     *
     * @param brandName  品牌名称
     * @param brandCountry 品牌国家
     * @return 是否存在
     */
    boolean existsByNameAndCountry(String brandName, String brandCountry);

    /**
     * 根据线索创建品牌
     *
     * @param lead 线索
     * @return 创建的品牌
     */
    Brand createFromLead(Lead lead);

    /**
     * 根据客户创建品牌
     *
     * @param customer 客户
     * @return 创建的品牌
     */
    Brand createFromCustomer(Customer customer);

    /**
     * 同步品牌信息
     *
     * @param brand 品牌
     * @return 同步后的品牌
     */
    Brand syncBrand(Brand brand);

    /**
     * 激活品牌
     *
     * @param id 品牌ID
     */
    void activate(Long id);

    /**
     * 停用品牌
     *
     * @param id 品牌ID
     */
    void deactivate(Long id);
}
