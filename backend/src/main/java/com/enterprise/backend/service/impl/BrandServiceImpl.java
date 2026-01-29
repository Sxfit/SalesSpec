package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.Brand;
import com.enterprise.backend.entity.Customer;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.BrandMapper;
import com.enterprise.backend.service.BrandService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 品牌服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BrandServiceImpl extends ServiceImpl<BrandMapper, Brand> implements BrandService {

    @Override
    public Optional<Brand> findByNameAndCountry(String brandName, String brandCountry) {
        if (brandName == null || brandCountry == null) {
            return Optional.empty();
        }

        Brand brand = this.lambdaQuery()
                .eq(Brand::getBrandName, brandName)
                .eq(Brand::getBrandCountry, brandCountry)
                .one();

        return Optional.ofNullable(brand);
    }

    @Override
    public boolean existsByNameAndCountry(String brandName, String brandCountry) {
        if (brandName == null || brandCountry == null) {
            return false;
        }

        return this.lambdaQuery()
                .eq(Brand::getBrandName, brandName)
                .eq(Brand::getBrandCountry, brandCountry)
                .count() > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Brand createFromLead(Lead lead) {
        // 使用 customerName 作为品牌名称
        String brandName = lead.getCustomerName();

        // 检查品牌是否已存在
        if (existsByNameAndCountry(brandName, lead.getBrandCountry())) {
            log.info("品牌已存在: {}-{}", brandName, lead.getBrandCountry());
            return findByNameAndCountry(brandName, lead.getBrandCountry())
                    .orElseThrow(() -> new BusinessException("品牌查询失败"));
        }

        Brand brand = new Brand();
        brand.setBrandName(brandName);
        brand.setBrandCountry(lead.getBrandCountry());
        brand.setBrandStatus(Brand.Status.ACTIVE);
        // Lead 实体没有 logoUrl、website 等字段,跳过设置
        brand.setContactName(lead.getContactName());
        brand.setContactPhone(lead.getContactPhone());
        // Lead 实体使用 contactEmail 字段
        if (lead.getContactEmail() != null) {
            brand.setContactEmail(lead.getContactEmail());
        }
        // Lead 实体使用 companyAddress 字段
        if (lead.getCompanyAddress() != null) {
            brand.setCompanyAddress(lead.getCompanyAddress());
        }
        brand.setDataSource(Brand.DataSource.LEAD);
        brand.setSourceLeadId(lead.getId());
        brand.setSyncedToErp(false);

        boolean saved = this.save(brand);
        if (!saved) {
            throw new BusinessException("创建品牌失败");
        }

        log.info("从线索创建品牌成功: id={}, name={}", brand.getId(), brand.getBrandName());
        return brand;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Brand createFromCustomer(Customer customer) {
        // Customer 实体使用 customerName 作为品牌名称
        // Customer 实体没有 brandCountry 字段,需要特殊处理
        String brandName = customer.getCustomerName();
        // 尝试从其他字段获取国家信息,如果没有则使用默认值
        String brandCountry = "CN"; // 默认使用中国

        // 检查品牌是否已存在
        if (existsByNameAndCountry(brandName, brandCountry)) {
            log.info("品牌已存在: {}-{}", brandName, brandCountry);
            Optional<Brand> existingBrand = findByNameAndCountry(brandName, brandCountry);

            // 如果已存在,更新信息
            if (existingBrand.isPresent()) {
                Brand brand = existingBrand.get();
                return syncBrandInfo(brand, customer);
            }
        }

        Brand brand = new Brand();
        brand.setBrandName(brandName);
        brand.setBrandCountry(brandCountry);
        brand.setBrandStatus(Brand.Status.ACTIVE);
        brand.setCustomerType(customer.getCustomerType());
        // Customer 实体使用 industry 作为业务类型
        if (customer.getIndustry() != null) {
            brand.setBusinessType(customer.getIndustry());
        }
        // Customer 实体没有 logoUrl、website 字段,跳过设置
        // Customer 实体使用 companyAddress
        if (customer.getCompanyAddress() != null) {
            brand.setCompanyAddress(customer.getCompanyAddress());
        }
        brand.setLicenseNumber(customer.getEnterpriseIdNumber());
        brand.setLicenseType(customer.getEnterpriseIdType());
        brand.setContactName(customer.getCustomerName()); // 使用客户名称作为联系人
        // Customer 实体没有独立的 contactPhone、contactEmail 字段
        brand.setDataSource(Brand.DataSource.LEAD);
        brand.setSourceCustomerId(customer.getId());
        brand.setSyncedToErp(false);

        boolean saved = this.save(brand);
        if (!saved) {
            throw new BusinessException("创建品牌失败");
        }

        log.info("从客户创建品牌成功: id={}, name={}", brand.getId(), brand.getBrandName());
        return brand;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Brand syncBrand(Brand brand) {
        if (brand == null) {
            return null;
        }

        brand.setUpdateTime(LocalDateTime.now());
        boolean updated = this.updateById(brand);
        if (!updated) {
            throw new BusinessException("同步品牌失败");
        }

        log.info("品牌同步成功: id={}, name={}", brand.getId(), brand.getBrandName());
        return brand;
    }

    /**
     * 同步品牌信息(从客户)
     */
    private Brand syncBrandInfo(Brand brand, Customer customer) {
        // 更新品牌信息
        if (customer.getCustomerType() != null) {
            brand.setCustomerType(customer.getCustomerType());
        }
        if (customer.getIndustry() != null) {
            brand.setBusinessType(customer.getIndustry());
        }
        if (customer.getCompanyAddress() != null) {
            brand.setCompanyAddress(customer.getCompanyAddress());
        }
        if (customer.getEnterpriseIdNumber() != null) {
            brand.setLicenseNumber(customer.getEnterpriseIdNumber());
        }
        if (customer.getEnterpriseIdType() != null) {
            brand.setLicenseType(customer.getEnterpriseIdType());
        }

        brand.setSourceCustomerId(customer.getId());
        brand.setBrandStatus(Brand.Status.ACTIVE);

        return syncBrand(brand);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void activate(Long id) {
        Brand brand = this.getById(id);
        if (brand == null) {
            throw new BusinessException("品牌不存在");
        }

        brand.setBrandStatus(Brand.Status.ACTIVE);
        this.updateById(brand);
        log.info("品牌已激活: id={}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deactivate(Long id) {
        Brand brand = this.getById(id);
        if (brand == null) {
            throw new BusinessException("品牌不存在");
        }

        brand.setBrandStatus(Brand.Status.INACTIVE);
        this.updateById(brand);
        log.info("品牌已停用: id={}", id);
    }
}
