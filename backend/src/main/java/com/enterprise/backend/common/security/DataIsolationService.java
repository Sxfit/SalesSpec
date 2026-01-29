package com.enterprise.backend.common.security;

import com.enterprise.backend.common.constant.CountryConstant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

/**
 * 数据隔离服务
 *
 * 实现基于国家和数据分类的数据隔离功能:
 * - 按国家/地区控制数据可见性
 * - 跨境数据传输校验
 * - 数据分类标签管理
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DataIsolationService {

    private final UserContextHolder userContextHolder;

    /**
     * 数据分类
     */
    public enum DataClassification {
        PUBLIC("公开数据"),
        INTERNAL("内部数据"),
        CONFIDENTIAL("机密数据"),
        RESTRICTED("受限数据");

        private final String description;

        DataClassification(String description) {
            this.description = description;
        }

        public String getDescription() {
            return description;
        }
    }

    /**
     * 检查用户是否有权限访问指定国家的数据
     *
     * @param countryCode 国家代码
     * @return 是否有权限
     */
    public boolean canAccessCountry(String countryCode) {
        // 管理员可以访问所有国家
        if (userContextHolder.isAdmin()) {
            return true;
        }

        // 获取用户可访问的国家列表
        Set<String> allowedCountries = getUserAllowedCountries();
        if (allowedCountries == null || allowedCountries.isEmpty()) {
            // 默认只能访问本国
            String userCountry = getUserCountry();
            return userCountry != null && userCountry.equalsIgnoreCase(countryCode);
        }

        return allowedCountries.contains(countryCode.toUpperCase());
    }

    /**
     * 检查是否可以进行跨境数据传输
     *
     * @param sourceCountry  数据来源国家
     * @param targetCountry  目标国家
     * @param classification 数据分类
     * @return 是否允许传输
     */
    public CrossBorderResult canTransferCrossBorder(String sourceCountry, String targetCountry,
                                                     DataClassification classification) {
        // 同国家传输
        if (sourceCountry.equalsIgnoreCase(targetCountry)) {
            return CrossBorderResult.allow("同国家数据传输");
        }

        // 检查源国家是否为 GDPR 管辖范围
        boolean sourceIsEu = isGdprJurisdiction(sourceCountry);
        boolean targetIsEu = isGdprJurisdiction(targetCountry);

        // 如果涉及欧盟数据，需要特殊处理
        if (sourceIsEu || targetIsEu) {
            if (!hasGdprCompliance()) {
                return CrossBorderResult.deny("涉及欧盟数据，需要 GDPR 合规认证");
            }

            // GDPR 数据传输限制
            if (sourceIsEu && !targetIsEu) {
                // 从欧盟向非欧盟传输：低分类数据可放行
                if (classification == DataClassification.PUBLIC ||
                        classification == DataClassification.INTERNAL) {
                    return CrossBorderResult.allow("低敏感数据跨境传输允许");
                }
                if (classification == DataClassification.CONFIDENTIAL ||
                        classification == DataClassification.RESTRICTED) {
                    return CrossBorderResult.requireApproval("高敏感数据跨境传输需要审批");
                }
                return CrossBorderResult.requireApproval("欧盟数据向第三国传输需要适当保障");
            }
        }

        // 检查目标国家是否在允许列表中
        Set<String> allowedCountries = getUserAllowedCountries();
        if (allowedCountries != null && !allowedCountries.isEmpty()) {
            if (!allowedCountries.contains(targetCountry.toUpperCase())) {
                return CrossBorderResult.deny("目标国家不在您的访问范围内");
            }
        }

        return CrossBorderResult.allow("跨境传输允许");
    }

    /**
     * 获取用户可访问的国家列表
     */
    private Set<String> getUserAllowedCountries() {
        // 从用户上下文获取
        return userContextHolder.getAllowedCountries();
    }

    /**
     * 获取用户所属国家
     */
    private String getUserCountry() {
        return userContextHolder.getCountryCode();
    }

    /**
     * 检查是否为 GDPR 管辖范围
     */
    private boolean isGdprJurisdiction(String countryCode) {
        return CountryConstant.EU_COUNTRIES.contains(countryCode.toUpperCase());
    }

    /**
     * 是否有 GDPR 合规能力
     */
    private boolean hasGdprCompliance() {
        // 检查系统配置或用户权限
        return userContextHolder.isAdmin();
    }

    /**
     * 获取数据分类级别
     */
    public DataClassification getDataClassification(String entityType) {
        // 根据实体类型返回默认分类
        return switch (entityType.toLowerCase()) {
            case "lead", "customer" -> DataClassification.CONFIDENTIAL;
            case "todo" -> DataClassification.INTERNAL;
            case "user" -> DataClassification.RESTRICTED;
            default -> DataClassification.INTERNAL;
        };
    }

    /**
     * 跨境传输结果
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class CrossBorderResult {
        private boolean allowed;
        private String status; // allow, deny, approval_required
        private String message;

        public static CrossBorderResult allow(String message) {
            return new CrossBorderResult(true, "allow", message);
        }

        public static CrossBorderResult deny(String message) {
            return new CrossBorderResult(false, "deny", message);
        }

        public static CrossBorderResult requireApproval(String message) {
            return new CrossBorderResult(false, "approval_required", message);
        }
    }
}
