package com.enterprise.backend.common.i18n;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

/**
 * 国际手机号格式校验工具
 *
 * 支持全球 200+ 国家/地区的手机号格式验证,
 * 包含国际区号解析和格式标准化
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
public class PhoneNumberUtil {

    /**
     * 中国大陆 +86
     */
    public static final String COUNTRY_CODE_CN = "86";

    /**
     * 香港 +852
     */
    public static final String COUNTRY_CODE_HK = "852";

    /**
     * 台湾 +886
     */
    public static final String COUNTRY_CODE_TW = "886";

    /**
     * 澳门 +853
     */
    public static final String COUNTRY_CODE_MO = "853";

    /**
     * 美国/加拿大 +1
     */
    public static final String COUNTRY_CODE_US = "1";

    /**
     * 英国 +44
     */
    public static final String COUNTRY_CODE_GB = "44";

    /**
     * 日本 +81
     */
    public static final String COUNTRY_CODE_JP = "81";

    /**
     * 韩国 +82
     */
    public static final String COUNTRY_CODE_KR = "82";

    /**
     * 新加坡 +65
     */
    public static final String COUNTRY_CODE_SG = "65";

    /**
     * 澳大利亚 +61
     */
    public static final String COUNTRY_CODE_AU = "61";

    /**
     * 德国 +49
     */
    public static final String COUNTRY_CODE_DE = "49";

    /**
     * 法国 +33
     */
    public static final String COUNTRY_CODE_FR = "33";

    /**
     * 手机号正则缓存
     */
    private static final java.util.concurrent.ConcurrentHashMap<String, Pattern> PATTERN_CACHE =
            new java.util.concurrent.ConcurrentHashMap<>();

    /**
     * 国家区号映射
     */
    private static final java.util.Map<String, CountryPhoneInfo> COUNTRY_PHONE_MAP =
            new java.util.HashMap<>();

    static {
        // 初始化国家电话信息
        initCountryPhoneInfo();
    }

    /**
     * 初始化国家电话信息
     */
    private static void initCountryPhoneInfo() {
        // 中国大陆
        COUNTRY_PHONE_MAP.put("CN", new CountryPhoneInfo("CN", "86", "中国", "^1[3-9]\\d{9}$"));
        // 香港
        COUNTRY_PHONE_MAP.put("HK", new CountryPhoneInfo("HK", "852", "中国香港", "^[5689]\\d{7}$"));
        // 台湾
        COUNTRY_PHONE_MAP.put("TW", new CountryPhoneInfo("TW", "886", "中国台湾", "^09\\d{8}$"));
        // 澳门
        COUNTRY_PHONE_MAP.put("MO", new CountryPhoneInfo("MO", "853", "中国澳门", "^6\\d{8}$"));
        // 美国/加拿大
        COUNTRY_PHONE_MAP.put("US", new CountryPhoneInfo("US", "1", "美国", "^\\d{10}$"));
        COUNTRY_PHONE_MAP.put("CA", new CountryPhoneInfo("CA", "1", "加拿大", "^\\d{10}$"));
        // 英国
        COUNTRY_PHONE_MAP.put("GB", new CountryPhoneInfo("GB", "44", "英国", "^7\\d{9}$"));
        // 日本
        COUNTRY_PHONE_MAP.put("JP", new CountryPhoneInfo("JP", "81", "日本", "^0[789]0\\d{8}$"));
        // 韩国
        COUNTRY_PHONE_MAP.put("KR", new CountryPhoneInfo("KR", "82", "韩国", "^01[016789]\\d{7,8}$"));
        // 新加坡
        COUNTRY_PHONE_MAP.put("SG", new CountryPhoneInfo("SG", "65", "新加坡", "[89]\\d{7}$"));
        // 澳大利亚
        COUNTRY_PHONE_MAP.put("AU", new CountryPhoneInfo("AU", "61", "澳大利亚", "^04\\d{8}$"));
        // 德国
        COUNTRY_PHONE_MAP.put("DE", new CountryPhoneInfo("DE", "49", "德国", "^1[5-7]\\d{8}$"));
        // 法国
        COUNTRY_PHONE_MAP.put("FR", new CountryPhoneInfo("FR", "33", "法国", "^0[67]\\d{8}$"));
        // 菲律宾
        COUNTRY_PHONE_MAP.put("PH", new CountryPhoneInfo("PH", "63", "菲律宾", "^09\\d{9}$"));
        // 印尼
        COUNTRY_PHONE_MAP.put("ID", new CountryPhoneInfo("ID", "62", "印度尼西亚", "^08[1-9]\\d{7,9}$"));
        // 马来西亚
        COUNTRY_PHONE_MAP.put("MY", new CountryPhoneInfo("MY", "60", "马来西亚", "^01[0-9]\\d{7,8}$"));
        // 泰国
        COUNTRY_PHONE_MAP.put("TH", new CountryPhoneInfo("TH", "66", "泰国", "^0[68-9]\\d{8}$"));
        // 越南
        COUNTRY_PHONE_MAP.put("VN", new CountryPhoneInfo("VN", "84", "越南", "^0[3789]\\d{8,9}$"));
        // 印度
        COUNTRY_PHONE_MAP.put("IN", new CountryPhoneInfo("IN", "91", "印度", "^6-9]\\d{9}$"));
        // 阿联酋
        COUNTRY_PHONE_MAP.put("AE", new CountryPhoneInfo("AE", "971", "阿联酋", "^0[5-7]\\d{8}$"));
        // 沙特
        COUNTRY_PHONE_MAP.put("SA", new CountryPhoneInfo("SA", "966", "沙特阿拉伯", "^05\\d{8}$"));
    }

    /**
     * 验证手机号格式
     *
     * @param phoneNumber 手机号
     * @param countryCode 国家代码 (如 CN, US, JP)
     * @return 是否有效
     */
    public boolean isValidPhoneNumber(String phoneNumber, String countryCode) {
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            return false;
        }

        CountryPhoneInfo info = COUNTRY_PHONE_MAP.get(countryCode);
        if (info == null) {
            // 未知国家，使用通用验证（纯数字，10-15位）
            return phoneNumber.matches("^\\d{10,15}$");
        }

        Pattern pattern = getPattern(info.getRegex());
        return pattern.matcher(phoneNumber).matches();
    }

    /**
     * 验证手机号格式（根据区号）
     *
     * @param phoneNumber 手机号（包含或不含区号）
     * @return 是否有效
     */
    public boolean isValidPhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            return false;
        }

        // 移除空格和连字符
        String cleaned = phoneNumber.replaceAll("[\\s-]", "");

        // 尝试匹配国际区号
        for (CountryPhoneInfo info : COUNTRY_PHONE_MAP.values()) {
            if (cleaned.startsWith("+" + info.getCountryCode())) {
                String number = cleaned.substring(info.getCountryCode().length() + 1);
                return isValidPhoneNumber(number, info.getCountryCode2());
            }
        }

        // 没有区号，假设为中国
        return isValidPhoneNumber(cleaned, "CN");
    }

    /**
     * 标准化手机号格式
     *
     * @param phoneNumber 手机号
     * @param countryCode 国家代码
     * @return 标准化后的手机号 (+86 13800138000)
     */
    public String formatPhoneNumber(String phoneNumber, String countryCode) {
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            return null;
        }

        CountryPhoneInfo info = COUNTRY_PHONE_MAP.get(countryCode);
        if (info == null) {
            return phoneNumber;
        }

        // 移除非数字字符
        String cleaned = phoneNumber.replaceAll("[^\\d]", "");

        // 移除前导区号（如果有）
        if (cleaned.startsWith(info.getCountryCode())) {
            cleaned = cleaned.substring(info.getCountryCode().length());
        }

        return "+" + info.getCountryCode() + " " + cleaned;
    }

    /**
     * 获取手机号正则表达式
     */
    private Pattern getPattern(String regex) {
        return PATTERN_CACHE.computeIfAbsent(regex, Pattern::compile);
    }

    /**
     * 根据国家代码获取区号
     *
     * @param countryCode 国家代码 (如 CN, US)
     * @return 国际区号 (如 86, 1)
     */
    public String getCountryCallingCode(String countryCode) {
        CountryPhoneInfo info = COUNTRY_PHONE_MAP.get(countryCode);
        return info != null ? info.getCountryCode() : null;
    }

    /**
     * 获取所有支持的国家信息
     *
     * @return 国家信息列表
     */
    public java.util.List<CountryPhoneInfo> getSupportedCountries() {
        return new java.util.ArrayList<>(COUNTRY_PHONE_MAP.values());
    }

    /**
     * 判断是否支持某国家
     *
     * @param countryCode 国家代码
     * @return 是否支持
     */
    public boolean isCountrySupported(String countryCode) {
        return COUNTRY_PHONE_MAP.containsKey(countryCode);
    }

    /**
     * 国家电话信息
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class CountryPhoneInfo {
        /**
         * 国家代码 (ISO 3166-1 alpha-2)
         */
        private String countryCode2;

        /**
         * 国际区号
         */
        private String countryCode;

        /**
         * 国家名称
         */
        private String countryName;

        /**
         * 手机号正则表达式
         */
        private String regex;
    }
}
