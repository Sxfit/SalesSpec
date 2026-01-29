package com.enterprise.backend.common.i18n;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * 地址格式工具
 *
 * 支持多国地址格式自适应,
 * 根据国家自动调整地址字段顺序和格式
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
public class AddressFormatUtil {

    /**
     * 地址格式配置缓存
     */
    private static final Map<String, AddressFormatConfig> FORMAT_CONFIG_MAP = new HashMap<>();

    /**
     * 默认配置
     */
    private static final AddressFormatConfig DEFAULT_CONFIG;

    static {
        // 初始化地址格式配置
        initFormatConfigs();
        DEFAULT_CONFIG = FORMAT_CONFIG_MAP.get("DEFAULT");
    }

    /**
     * 初始化地址格式配置
     */
    private static void initFormatConfigs() {
        // 默认配置
        FORMAT_CONFIG_MAP.put("DEFAULT", new AddressFormatConfig(
                "DEFAULT",
                "默认",
                "Default",
                new String[]{"address", "city", "state", "postalCode", "country"},
                new String[]{"地址", "城市", "州/省", "邮编", "国家"},
                new String[]{"Address", "City", "State/Province", "Postal Code", "Country"},
                ", ",
                ", ",
                "\n"
        ));

        // 中国格式: 国家 + 省 + 市 + 区 + 地址 + 邮编
        FORMAT_CONFIG_MAP.put("CN", new AddressFormatConfig(
                "CN",
                "中国",
                "China",
                new String[]{"country", "state", "city", "district", "address", "postalCode"},
                new String[]{"国家", "省", "市", "区", "详细地址", "邮编"},
                new String[]{"Country", "Province", "City", "District", "Address", "Postal Code"},
                "",
                "",
                "\n"
        ));

        // 美国格式: 国家 + 街道 + 城市 + 州 + 邮编
        FORMAT_CONFIG_MAP.put("US", new AddressFormatConfig(
                "US",
                "美国",
                "United States",
                new String[]{"country", "address", "city", "state", "postalCode"},
                new String[]{"国家", "街道地址", "城市", "州", "邮编"},
                new String[]{"Country", "Street Address", "City", "State", "ZIP Code"},
                ", ",
                ", ",
                ", "
        ));

        // 日本格式: 国家 + 都道府县 + 市区町村 + 番地 + 建物名 + 邮编
        FORMAT_CONFIG_MAP.put("JP", new AddressFormatConfig(
                "JP",
                "日本",
                "Japan",
                new String[]{"country", "state", "city", "address", "building", "postalCode"},
                new String[]{"国家", "都道府县", "市区町村", "番地", "建物名", "邮编"},
                new String[]{"Country", "Prefecture", "City/Ward/Town", "Address", "Building", "Postal Code"},
                "",
                "",
                "\n"
        ));

        // 欧洲格式
        FORMAT_CONFIG_MAP.put("DE", new AddressFormatConfig(
                "DE",
                "德国",
                "Germany",
                new String[]{"country", "address", "postalCode", "city"},
                new String[]{"国家", "街道", "邮编", "城市"},
                new String[]{"Country", "Street Address", "Postal Code", "City"},
                ", ",
                ", ",
                "\n"
        ));

        // 东南亚格式
        FORMAT_CONFIG_MAP.put("SG", new AddressFormatConfig(
                "SG",
                "新加坡",
                "Singapore",
                new String[]{"country", "address", "postalCode"},
                new String[]{"国家", "地址", "邮编"},
                new String[]{"Country", "Address", "Postal Code"},
                ", ",
                ", ",
                "\n"
        ));
    }

    /**
     * 获取地址格式配置
     *
     * @param countryCode 国家代码
     * @return 地址格式配置
     */
    public AddressFormatConfig getFormatConfig(String countryCode) {
        if (countryCode == null || countryCode.isEmpty()) {
            return DEFAULT_CONFIG;
        }
        return FORMAT_CONFIG_MAP.getOrDefault(countryCode.toUpperCase(), DEFAULT_CONFIG);
    }

    /**
     * 获取字段标签（多语言）
     *
     * @param countryCode 国家代码
     * @param fieldName   字段名
     * @param locale      语言环境
     * @return 字段标签
     */
    public String getFieldLabel(String countryCode, String fieldName, Locale locale) {
        AddressFormatConfig config = getFormatConfig(countryCode);
        int index = -1;

        for (int i = 0; i < config.getFieldNames().length; i++) {
            if (config.getFieldNames()[i].equals(fieldName)) {
                index = i;
                break;
            }
        }

        if (index == -1) {
            // 未找到，返回通用标签
            return formatFieldLabel(fieldName, locale);
        }

        String[] labels = locale.getLanguage().equals("zh") ?
                config.getLabelsZh() : config.getLabelsEn();
        return labels != null && index < labels.length ? labels[index] : formatFieldLabel(fieldName, locale);
    }

    /**
     * 格式化字段标签
     *
     * @param fieldName 字段名
     * @param locale    语言环境
     * @return 标签
     */
    private String formatFieldLabel(String fieldName, Locale locale) {
        // 驼峰转空格
        String label = fieldName.replaceAll("([A-Z])", " $1").trim();
        // 首字母大写
        label = label.substring(0, 1).toUpperCase() + label.substring(1);
        return label;
    }

    /**
     * 格式化地址为字符串
     *
     * @param addressParts 地址组成部分
     * @param countryCode  国家代码
     * @param locale       语言环境
     * @return 格式化的地址字符串
     */
    public String formatAddress(Map<String, String> addressParts, String countryCode, Locale locale) {
        AddressFormatConfig config = getFormatConfig(countryCode);
        StringBuilder sb = new StringBuilder();
        String separator = locale.getLanguage().equals("zh") ? config.getSeparatorZh() : config.getSeparatorEn();
        String lineSeparator = config.getLineSeparator();

        boolean first = true;
        for (String field : config.getFieldNames()) {
            String value = addressParts.get(field);
            if (value != null && !value.isEmpty()) {
                if (!first) {
                    sb.append(separator);
                }
                sb.append(value);
                first = false;
            }
        }

        return sb.toString();
    }

    /**
     * 解析地址字符串
     *
     * @param addressStr   地址字符串
     * @param countryCode  国家代码
     * @return 地址组成部分
     */
    public Map<String, String> parseAddress(String addressStr, String countryCode) {
        Map<String, String> result = new HashMap<>();
        if (addressStr == null || addressStr.isEmpty()) {
            return result;
        }

        AddressFormatConfig config = getFormatConfig(countryCode);
        String[] lines = addressStr.split(config.getLineSeparator() == null ? "\n" : config.getLineSeparator());

        int fieldIndex = 0;
        for (String line : lines) {
            line = line.trim();
            if (line.isEmpty()) continue;

            if (fieldIndex < config.getFieldNames().length) {
                result.put(config.getFieldNames()[fieldIndex], line);
                fieldIndex++;
            }
        }

        return result;
    }

    /**
     * 验证地址字段
     *
     * @param fieldName 字段名
     * @param value     值
     * @param countryCode 国家代码
     * @return 验证结果
     */
    public ValidationResult validateAddressField(String fieldName, String value, String countryCode) {
        AddressFormatConfig config = getFormatConfig(countryCode);

        boolean isRequired = isRequiredField(fieldName, countryCode);
        if (isRequired && (value == null || value.isEmpty())) {
            return ValidationResult.fail(getFieldLabel(countryCode, fieldName, Locale.getDefault()) + "不能为空");
        }

        if (value != null) {
            // 根据字段类型进行验证
            switch (fieldName) {
                case "postalCode":
                    if (!isValidPostalCode(value, countryCode)) {
                        return ValidationResult.fail(getFieldLabel(countryCode, fieldName, Locale.getDefault()) + "格式不正确");
                    }
                    break;
                case "address":
                    if (value.length() < 5) {
                        return ValidationResult.fail(getFieldLabel(countryCode, fieldName, Locale.getDefault()) + "至少需要5个字符");
                    }
                    break;
            }
        }

        return ValidationResult.success();
    }

    /**
     * 验证邮编格式
     */
    private boolean isValidPostalCode(String postalCode, String countryCode) {
        if (postalCode == null || postalCode.isEmpty()) {
            return false;
        }

        String regex = switch (countryCode.toUpperCase()) {
            case "CN" -> "^[0-9]{6}$";
            case "US" -> "^\\d{5}(-\\d{4})?$";
            case "JP" -> "^[0-9]{7}$";
            case "GB" -> "^[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}$";
            case "DE" -> "^\\d{5}$";
            case "FR" -> "^\\d{5}$";
            case "AU" -> "^\\d{4}$";
            case "SG" -> "^\\d{6}$";
            case "KR" -> "^\\d{5}$";
            default -> "^[0-9A-Za-z\\-\\s]{3,10}$";
        };

        return Pattern.matches(regex, postalCode);
    }

    /**
     * 判断字段是否为必填
     */
    private boolean isRequiredField(String fieldName, String countryCode) {
        return "address".equals(fieldName) || "postalCode".equals(fieldName) ||
                ("city".equals(fieldName) && !countryCode.equals("SG"));
    }

    /**
     * 获取支持的国家列表
     */
    public java.util.List<AddressFormatConfig> getSupportedFormats() {
        return new java.util.ArrayList<>(FORMAT_CONFIG_MAP.values());
    }

    /**
     * 地址格式配置
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class AddressFormatConfig {
        /**
         * 国家代码
         */
        private String countryCode;

        /**
         * 国家名称（中文）
         */
        private String countryNameZh;

        /**
         * 国家名称（英文）
         */
        private String countryNameEn;

        /**
         * 字段名列表
         */
        private String[] fieldNames;

        /**
         * 字段标签（中文）
         */
        private String[] labelsZh;

        /**
         * 字段标签（英文）
         */
        private String[] labelsEn;

        /**
         * 同行分隔符（中文）
         */
        private String separatorZh;

        /**
         * 同行分隔符（英文）
         */
        private String separatorEn;

        /**
         * 换行符
         */
        private String lineSeparator;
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
