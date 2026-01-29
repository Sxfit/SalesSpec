package com.enterprise.backend.service.impl;

import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Brand;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.service.BrandService;
import com.enterprise.backend.service.BrandSyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 品牌同步服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrandSyncServiceImpl implements BrandSyncService {

    private final BrandService brandService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Brand syncFromLead(Lead lead) {
        log.info("从线索同步品牌: leadId={}, brandName={}, country={}",
                lead.getId(), lead.getCustomerName(), lead.getBrandCountry());

        // 验证品牌名称和国家不能为空
        if (lead.getCustomerName() == null || lead.getCustomerName().isEmpty()) {
            throw new BusinessException("品牌名称不能为空");
        }
        if (lead.getBrandCountry() == null || lead.getBrandCountry().isEmpty()) {
            throw new BusinessException("品牌国家/地区不能为空");
        }

        // 检查品牌唯一性
        if (!isBrandUnique(lead.getCustomerName(), lead.getBrandCountry())) {
            // 品牌已存在,返回已存在的品牌
            log.info("品牌已存在,返回已有品牌: {}-{}",
                    lead.getCustomerName(), lead.getBrandCountry());
            return brandService.findByNameAndCountry(lead.getCustomerName(), lead.getBrandCountry())
                    .orElse(null);
        }

        // 创建新品牌
        Brand brand = brandService.createFromLead(lead);
        log.info("品牌创建成功: brandId={}, name={}", brand.getId(), brand.getBrandName());

        return brand;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Brand syncFromCustomer(Customer customer) {
        log.info("从客户同步品牌: customerId={}, customerName={}",
                customer.getId(), customer.getCustomerName());

        // Customer 实体使用 customerName 作为品牌名称
        // Customer 实体没有 brandCountry 字段,使用默认值
        String brandName = customer.getCustomerName();
        String brandCountry = "CN"; // 默认使用中国

        // 验证品牌名称不能为空
        if (brandName == null || brandName.isEmpty()) {
            throw new BusinessException("品牌名称不能为空");
        }

        // 检查品牌唯一性
        if (!isBrandUnique(brandName, brandCountry)) {
            // 品牌已存在,返回已存在的品牌
            log.info("品牌已存在,返回已有品牌: {}-{}", brandName, brandCountry);
            return brandService.findByNameAndCountry(brandName, brandCountry)
                    .orElse(null);
        }

        // 创建新品牌
        Brand brand = brandService.createFromCustomer(customer);
        log.info("品牌同步成功: brandId={}, name={}", brand.getId(), brand.getBrandName());

        return brand;
    }

    @Override
    public boolean isBrandUnique(String brandName, String brandCountry) {
        return !brandService.existsByNameAndCountry(brandName, brandCountry);
    }
}
