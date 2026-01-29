package com.enterprise.backend.common.i18n;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * 多国企业识别码验证工具
 *
 * 支持全球主要国家的企业注册号/统一社会信用代码验证,
 * 包括中国大陆的统一社会信用代码、美国 EIN、香港 BR 等
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
public class BusinessIdUtil {

    /**
     * 企业识别码类型
     */
    public enum BusinessIdType {
        /**
         * 中国统一社会信用代码
         */
        USCC,
        /**
         * 中国工商注册号
         */
        CREDIT_CODE,
        /**
         * 美国 EIN
         */
        EIN,
        /**
         * 美国 SSN (个人)
         */
        SSN,
        /**
         * 香港商业登记号
         */
        BR,
        /**
         * 台湾统一编号
         */
        UNI_NUMBER,
        /**
         * 新加坡 UEN
         */
        UEN,
        /**
         * 日本法人番号
         */
        HOJIN,
        /**
         * 韩国法人注册号
         */
        CORP_REG,
        /**
         * 欧盟 VAT 税号
         */
        VAT,
        /**
         * 澳大利亚 ACN/ABN
         */
        ACN,
        /**
         * 英国公司号
         */
        CRN,
        /**
         * 通用
         */
        GENERAL
    }

    /**
     * 企业识别码配置
     */
    private static final Map<String, BusinessIdConfig> CONFIG_MAP = new HashMap<>();

    /**
     * 默认配置
     */
    private static final BusinessIdConfig DEFAULT_CONFIG;

    static {
        // 初始化配置
        initConfigs();
        DEFAULT_CONFIG = CONFIG_MAP.get("GENERAL");
    }

    /**
     * 初始化配置
     */
    private static void initConfigs() {
        // 中国统一社会信用代码 (18位)
        CONFIG_MAP.put("USCC", new BusinessIdConfig(
                "USCC",
                "统一社会信用代码",
                "Unified Social Credit Code",
                "CN",
                "^[0-9A-HJ-NP-RT-UW-Y]{18}$",
                true
        ));

        // 中国工商注册号 (15位)
        CONFIG_MAP.put("CREDIT_CODE", new BusinessIdConfig(
                "CREDIT_CODE",
                "工商注册号",
                "Credit Code",
                "CN",
                "^[0-9]{15}$",
                true
        ));

        // 美国 EIN (格式: XX-XXXXXXX)
        CONFIG_MAP.put("EIN", new BusinessIdConfig(
                "EIN",
                "雇主识别号",
                "Employer Identification Number",
                "US",
                "^\\d{2}-?\\d{7}$",
                true
        ));

        // 美国 SSN (格式: XXX-XX-XXXX)
        CONFIG_MAP.put("SSN", new BusinessIdConfig(
                "SSN",
                "社会安全号",
                "Social Security Number",
                "US",
                "^\\d{3}-?\\d{2}-?\\d{4}$",
                false // 敏感信息
        ));

        // 香港商业登记号 (8位/10位 + 括号年份)
        CONFIG_MAP.put("BR", new BusinessIdConfig(
                "BR",
                "商业登记号",
                "Business Registration Number",
                "HK",
                "^(?:BR)?(\\d{8})(?:\\((\\d{4}))?$",
                true
        ));

        // 台湾统一编号 (8位数字)
        CONFIG_MAP.put("UNI_NUMBER", new BusinessIdConfig(
                "UNI_NUMBER",
                "统一编号",
                "Uniform Identification Number",
                "TW",
                "^\\d{8}$",
                true
        ));

        // 新加坡 UEN
        CONFIG_MAP.put("UEN", new BusinessIdConfig(
                "UEN",
                "唯一实体编号",
                "Unique Entity Number",
                "SG",
                "^(?:\\d{8}(?:[A-Z])?|[0-9]{2}[A-Z]{2}\\d{4}[A-Z])$",
                true
        ));

        // 日本法人番号 (13位数字)
        CONFIG_MAP.put("HOJIN", new BusinessIdConfig(
                "HOJIN",
                "法人番号",
                "Corporate Number",
                "JP",
                "^\\d{13}$",
                true
        ));

        // 韩国法人注册号
        CONFIG_MAP.put("CORP_REG", new BusinessIdConfig(
                "CORP_REG",
                "法人注册号",
                "Corporate Registration Number",
                "KR",
                "^\\d{13}$",
                true
        ));

        // 欧盟 VAT 税号 (格式因国家而异)
        CONFIG_MAP.put("VAT", new BusinessIdConfig(
                "VAT",
                "增值税号",
                "VAT Number",
                "EU",
                "^[A-Z]{2}[A-Z0-9+*]{2,12}$",
                true
        ));

        // 澳大利亚 ACN (Australian Company Number)
        CONFIG_MAP.put("ACN", new BusinessIdConfig(
                "ACN",
                "公司号",
                "Australian Company Number",
                "AU",
                "^\\d{11}$",
                true
        ));

        // 英国 CRN (Company Registration Number)
        CONFIG_MAP.put("CRN", new BusinessIdConfig(
                "CRN",
                "公司注册号",
                "Company Registration Number",
                "GB",
                "^[0-8]\\d{7}|SC\\d{8}|NI\\d{9}$",
                true
        ));

        // 通用配置
        CONFIG_MAP.put("GENERAL", new BusinessIdConfig(
                "GENERAL",
                "企业识别码",
                "Business ID",
                null,
                "^[A-Za-z0-9\\-]{5,30}$",
                true
        ));
    }

    /**
     * 验证企业识别码
     *
     * @param businessId   企业识别码
     * @param countryCode  国家代码
     * @return 验证结果
     */
    public ValidationResult validateBusinessId(String businessId, String countryCode) {
        if (businessId == null || businessId.isEmpty()) {
            return ValidationResult.fail("企业识别码不能为空");
        }

        // 移除空格和连字符
        String cleaned = businessId.trim().replaceAll("[\\s-]", "");

        // 获取适用的配置
        BusinessIdConfig config = findConfig(countryCode, cleaned);

        // 验证格式
        if (!Pattern.matches(config.getRegex(), cleaned)) {
            return ValidationResult.fail(config.getNameZh() + "格式不正确");
        }

        // 特殊验证规则
        if ("USCC".equals(config.getType())) {
            if (!validateUSCC(cleaned)) {
                return ValidationResult.fail("统一社会信用代码校验失败");
            }
        }

        if ("BR".equals(config.getType())) {
            if (!validateHongKongBR(cleaned)) {
                return ValidationResult.fail("香港商业登记号校验失败");
            }
        }

        return ValidationResult.success();
    }

    /**
     * 根据国家代码查找配置
     */
    private BusinessIdConfig findConfig(String countryCode, String businessId) {
        if (countryCode == null) {
            return DEFAULT_CONFIG;
        }

        // 根据国家代码映射到配置
        BusinessIdConfig config = switch (countryCode.toUpperCase()) {
            case "CN" -> {
                if (businessId.length() == 18) {
                    yield CONFIG_MAP.get("USCC");
                } else {
                    yield CONFIG_MAP.get("CREDIT_CODE");
                }
            }
            case "US" -> {
                if (businessId.length() == 9 && businessId.matches("\\d+")) {
                    // 可能是 EIN 或 SSN
                    if (businessId.startsWith("9")) {
                        yield CONFIG_MAP.get("EIN");
                    } else {
                        yield CONFIG_MAP.get("SSN");
                    }
                }
                yield CONFIG_MAP.get("EIN");
            }
            case "HK" -> CONFIG_MAP.get("BR");
            case "TW" -> CONFIG_MAP.get("UNI_NUMBER");
            case "SG" -> CONFIG_MAP.get("UEN");
            case "JP" -> CONFIG_MAP.get("HOJIN");
            case "KR" -> CONFIG_MAP.get("CORP_REG");
            case "AU" -> CONFIG_MAP.get("ACN");
            case "GB" -> CONFIG_MAP.get("CRN");
            default -> {
                // 检查是否为 VAT 号码
                if (businessId.matches("^[A-Z]{2}.*")) {
                    yield CONFIG_MAP.get("VAT");
                }
                yield DEFAULT_CONFIG;
            }
        };

        return config != null ? config : DEFAULT_CONFIG;
    }

    /**
     * 验证中国统一社会信用代码
     * 统一社会信用代码由18位字符组成,采用加权校验
     */
    private boolean validateUSCC(String code) {
        if (code.length() != 18) {
            return false;
        }

        // 最后一位是校验码
        String body = code.substring(0, 17);
        char checkChar = code.charAt(17);

        // 统一社会信用代码校验字符集
        String chars = "0123456789ABCDEFGHJKLMNPQRTUWXY";
        int[] weights = {1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28};

        int sum = 0;
        for (int i = 0; i < body.length(); i++) {
            char c = body.charAt(i);
            int charIndex = chars.indexOf(c);
            if (charIndex == -1) {
                return false;
            }
            sum += charIndex * weights[i];
        }

        int remainder = sum % 31;
        char expectedCheckChar = chars.charAt((31 - remainder) % 31);

        return checkChar == expectedCheckChar;
    }

    /**
     * 验证香港商业登记号
     */
    private boolean validateHongKongBR(String br) {
        // 纯数字部分应该是8位
        String numericPart = br.replaceAll("[^0-9]", "");
        return numericPart.length() == 8;
    }

    /**
     * 标准化企业识别码格式
     *
     * @param businessId  企业识别码
     * @param countryCode 国家代码
     * @return 标准化后的识别码
     */
    public String formatBusinessId(String businessId, String countryCode) {
        if (businessId == null || businessId.isEmpty()) {
            return null;
        }

        String cleaned = businessId.trim().replaceAll("[\\s-]", "");

        return switch (countryCode.toUpperCase()) {
            case "US" -> {
                if (cleaned.length() == 9) {
                    yield cleaned.substring(0, 2) + "-" + cleaned.substring(2);
                }
                yield cleaned;
            }
            case "HK" -> {
                // 保留括号年份格式
                if (businessId.matches(".*\\(\\d{4}\\).*")) {
                    yield businessId;
                }
                yield "(" + businessId.substring(0, Math.min(4, businessId.length())) + ")" + businessId;
            }
            default -> cleaned;
        };
    }

    /**
     * 根据国家代码获取支持的企业识别码类型
     *
     * @param countryCode 国家代码
     * @return 支持的类型列表
     */
    public java.util.List<BusinessIdConfig> getSupportedTypes(String countryCode) {
        java.util.List<BusinessIdConfig> result = new java.util.ArrayList<>();

        if (countryCode == null) {
            result.add(DEFAULT_CONFIG);
            return result;
        }

        switch (countryCode.toUpperCase()) {
            case "CN" -> {
                result.add(CONFIG_MAP.get("USCC"));
                result.add(CONFIG_MAP.get("CREDIT_CODE"));
            }
            case "US" -> {
                result.add(CONFIG_MAP.get("EIN"));
                result.add(CONFIG_MAP.get("SSN"));
            }
            case "HK" -> result.add(CONFIG_MAP.get("BR"));
            case "TW" -> result.add(CONFIG_MAP.get("UNI_NUMBER"));
            case "SG" -> result.add(CONFIG_MAP.get("UEN"));
            case "JP" -> result.add(CONFIG_MAP.get("HOJIN"));
            case "KR" -> result.add(CONFIG_MAP.get("CORP_REG"));
            case "AU" -> result.add(CONFIG_MAP.get("ACN"));
            case "GB" -> result.add(CONFIG_MAP.get("CRN"));
            default -> {
                result.add(CONFIG_MAP.get("VAT"));
                result.add(DEFAULT_CONFIG);
            }
        }

        return result;
    }

    /**
     * 检查是否为敏感信息
     *
     * @param businessId   企业识别码
     * @param countryCode  国家代码
     * @return 是否为敏感信息
     */
    public boolean isSensitive(String businessId, String countryCode) {
        BusinessIdConfig config = findConfig(countryCode, businessId);
        return config != null && !config.isPublicVisible();
    }

    /**
     * 企业识别码配置
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class BusinessIdConfig {
        /**
         * 类型代码
         */
        private String type;

        /**
         * 名称（中文）
         */
        private String nameZh;

        /**
         * 名称（英文）
         */
        private String nameEn;

        /**
         * 适用国家
         */
        private String applicableCountry;

        /**
         * 正则表达式
         */
        private String regex;

        /**
         * 是否公开可见
         */
        private boolean publicVisible;
    }

    /**
     * 验证结果
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class ValidationResult {
        private boolean valid;
        private String message;

        public static ValidationResult success() {
            return new ValidationResult(true, null);
        }

        public static ValidationResult fail(String message) {
            return new ValidationResult(false, message);
        }
    }
}
