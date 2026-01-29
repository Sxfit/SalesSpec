package com.enterprise.backend.common.constant;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 语言常量
 *
 * 支持的语言:
 * - 中文 (zh_CN, zh_TW)
 * - 英文 (en_US, en_GB)
 * - 日语 (ja_JP)
 * - 西班牙语 (es_ES, es_MX)
 *
 * @author Enterprise Team
 */
public class LanguageConstant {

    /**
     * 语言代码: 中文简体
     */
    public static final String ZH_CN = "zh_CN";

    /**
     * 语言代码: 中文繁体
     */
    public static final String ZH_TW = "zh_TW";

    /**
     * 语言代码: 美式英文
     */
    public static final String EN_US = "en_US";

    /**
     * 语言代码: 英式英文
     */
    public static final String EN_GB = "en_GB";

    /**
     * 语言代码: 日语
     */
    public static final String JA_JP = "ja_JP";

    /**
     * 语言代码: 西班牙语(西班牙)
     */
    public static final String ES_ES = "es_ES";

    /**
     * 语言代码: 西班牙语(墨西哥)
     */
    public static final String ES_MX = "es_MX";

    /**
     * 语言代码: 韩语
     */
    public static final String KO_KR = "ko_KR";

    /**
     * 语言代码: 法语
     */
    public static final String FR_FR = "fr_FR";

    /**
     * 语言代码: 德语
     */
    public static final String DE_DE = "de_DE";

    /**
     * 默认语言: 中文简体
     */
    public static final String DEFAULT_LANGUAGE = ZH_CN;

    /**
     * 支持的语言列表
     */
    public static final String[] SUPPORTED_LANGUAGES = {
            ZH_CN, ZH_TW, EN_US, EN_GB, JA_JP, ES_ES, ES_MX, KO_KR, FR_FR, DE_DE
    };

    /**
     * 语言代码到 Locale 的映射
     */
    private static final Map<String, Locale> LOCALE_MAP = new ConcurrentHashMap<>();

    static {
        LOCALE_MAP.put(ZH_CN, Locale.SIMPLIFIED_CHINESE);
        LOCALE_MAP.put(ZH_TW, Locale.TRADITIONAL_CHINESE);
        LOCALE_MAP.put(EN_US, Locale.US);
        LOCALE_MAP.put(EN_GB, Locale.UK);
        LOCALE_MAP.put(JA_JP, Locale.JAPANESE);
        LOCALE_MAP.put(ES_ES, new Locale("es", "ES"));
        LOCALE_MAP.put(ES_MX, new Locale("es", "MX"));
        LOCALE_MAP.put(KO_KR, Locale.KOREAN);
        LOCALE_MAP.put(FR_FR, Locale.FRENCH);
        LOCALE_MAP.put(DE_DE, Locale.GERMAN);
    }

    /**
     * 根据语言代码获取 Locale
     *
     * @param languageCode 语言代码
     * @return Locale
     */
    public static Locale getLocale(String languageCode) {
        if (languageCode == null || languageCode.isEmpty()) {
            return Locale.SIMPLIFIED_CHINESE;
        }
        return LOCALE_MAP.getOrDefault(languageCode, Locale.SIMPLIFIED_CHINESE);
    }

    /**
     * 判断是否支持该语言
     *
     * @param languageCode 语言代码
     * @return 是否支持
     */
    public static boolean isSupported(String languageCode) {
        if (languageCode == null || languageCode.isEmpty()) {
            return false;
        }
        return LOCALE_MAP.containsKey(languageCode);
    }

    /**
     * 获取语言显示名称
     *
     * @param languageCode 语言代码
     * @param locale       显示语言环境
     * @return 显示名称
     */
    public static String getDisplayName(String languageCode, Locale locale) {
        Locale loc = getLocale(languageCode);
        return loc.getDisplayName(locale);
    }

    /**
     * 获取语言显示名称(使用默认语言环境)
     *
     * @param languageCode 语言代码
     * @return 显示名称
     */
    public static String getDisplayName(String languageCode) {
        return getDisplayName(languageCode, Locale.getDefault());
    }

    /**
     * 根据浏览器 Accept-Language 头获取最佳匹配语言
     *
     * @param acceptLanguage Accept-Language 头
     * @return 最佳匹配的语言代码
     */
    public static String getBestMatchLanguage(String acceptLanguage) {
        if (acceptLanguage == null || acceptLanguage.isEmpty()) {
            return DEFAULT_LANGUAGE;
        }

        // 解析 Accept-Language 头
        String[] languages = acceptLanguage.split(",");
        for (String lang : languages) {
            // 提取语言代码 (zh-CN, en-US 等)
            String code = lang.trim().split(";")[0].replace("-", "_");
            if (isSupported(code)) {
                return code;
            }
            // 尝试只取主语言部分
            String mainLang = code.split("_")[0];
            for (String supported : SUPPORTED_LANGUAGES) {
                if (supported.startsWith(mainLang)) {
                    return supported;
                }
            }
        }

        return DEFAULT_LANGUAGE;
    }

    /**
     * 语言信息内部类
     */
    @Getter
    @AllArgsConstructor
    public static class LanguageInfo {
        private String code;
        private String name;
        private String nativeName;
        private Locale locale;
    }
}
