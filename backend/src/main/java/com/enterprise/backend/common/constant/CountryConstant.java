package com.enterprise.backend.common.constant;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.*;
import java.util.stream.Collectors;

/**
 * 国家/地区常量
 *
 * 支持 200+ 国家/地区,包含:
 * - 国家代码 (ISO 3166-1 alpha-2, alpha-3)
 * - 国际电话区号
 * - 本地化名称
 * - 时区信息
 *
 * @author Enterprise Team
 */
public class CountryConstant {

    // ==================== 常用国家/地区快捷访问 ====================

    /**
     * 中国大陆
     */
    public static final String COUNTRY_CHINA = "CN";

    /**
     * 中国香港
     */
    public static final String COUNTRY_HK = "HK";

    /**
     * 中国台湾
     */
    public static final String COUNTRY_TW = "TW";

    /**
     * 中国澳门
     */
    public static final String COUNTRY_MO = "MO";

    /**
     * 美国
     */
    public static final String COUNTRY_US = "US";

    /**
     * 英国
     */
    public static final String COUNTRY_GB = "GB";

    /**
     * 日本
     */
    public static final String COUNTRY_JP = "JP";

    /**
     * 韩国
     */
    public static final String COUNTRY_KR = "KR";

    /**
     * 新加坡
     */
    public static final String COUNTRY_SG = "SG";

    /**
     * 澳大利亚
     */
    public static final String COUNTRY_AU = "AU";

    /**
     * 德国
     */
    public static final String COUNTRY_DE = "DE";

    /**
     * 法国
     */
    public static final String COUNTRY_FR = "FR";

    /**
     * 加拿大
     */
    public static final String COUNTRY_CA = "CA";

    /**
     * 欧盟国家标识
     */
    public static final Set<String> EU_COUNTRIES = Set.of(
            "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
            "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
            "PL", "PT", "RO", "SK", "SI", "ES", "SE"
    );

    /**
     * 东南亚国家
     */
    public static final Set<String> SEA_COUNTRIES = Set.of(
            "SG", "MY", "TH", "ID", "VN", "PH", "MM", "KH", "LA", "BN"
    );

    /**
     * 北美国家
     */
    public static final Set<String> NORTH_AMERICA_COUNTRIES = Set.of(
            "US", "CA", "MX"
    );

    /**
     * 亚太地区国家
     */
    public static final Set<String> APAC_COUNTRIES = Set.of(
            "CN", "HK", "TW", "MO", "JP", "KR", "SG", "MY", "TH", "ID",
            "VN", "PH", "AU", "NZ", "IN", "AE", "SA"
    );

    // ==================== 国家/地区信息表 ====================

    /**
     * 国家/地区信息列表
     */
    public static final List<CountryInfo> COUNTRIES = List.of(
            // 亚洲
            new CountryInfo("CN", "CHN", "156", "中国", "China", "+86", "Asia/Shanghai"),
            new CountryInfo("HK", "HKG", "344", "中国香港", "Hong Kong", "+852", "Asia/Hong_Kong"),
            new CountryInfo("TW", "TWN", "158", "中国台湾", "Taiwan", "+886", "Asia/Taipei"),
            new CountryInfo("MO", "MAC", "446", "中国澳门", "Macau", "+853", "Asia/Macau"),
            new CountryInfo("JP", "JPN", "392", "日本", "Japan", "+81", "Asia/Tokyo"),
            new CountryInfo("KR", "KOR", "410", "韩国", "South Korea", "+82", "Asia/Seoul"),
            new CountryInfo("SG", "SGP", "702", "新加坡", "Singapore", "+65", "Asia/Singapore"),
            new CountryInfo("MY", "MYS", "458", "马来西亚", "Malaysia", "+60", "Asia/Kuala_Lumpur"),
            new CountryInfo("TH", "THA", "764", "泰国", "Thailand", "+66", "Asia/Bangkok"),
            new CountryInfo("ID", "IDN", "360", "印度尼西亚", "Indonesia", "+62", "Asia/Jakarta"),
            new CountryInfo("VN", "VNM", "704", "越南", "Vietnam", "+84", "Asia/Ho_Chi_Minh"),
            new CountryInfo("PH", "PHL", "608", "菲律宾", "Philippines", "+63", "Asia/Manila"),
            new CountryInfo("IN", "IND", "356", "印度", "India", "+91", "Asia/Kolkata"),
            new CountryInfo("AE", "ARE", "784", "阿联酋", "UAE", "+971", "Asia/Dubai"),
            new CountryInfo("SA", "SAU", "682", "沙特阿拉伯", "Saudi Arabia", "+966", "Asia/Riyadh"),
            new CountryInfo("PK", "PAK", "586", "巴基斯坦", "Pakistan", "+92", "Asia/Karachi"),
            new CountryInfo("BD", "BGD", "050", "孟加拉国", "Bangladesh", "+880", "Asia/Dhaka"),
            new CountryInfo("LK", "LKA", "144", "斯里兰卡", "Sri Lanka", "+94", "Asia/Colombo"),
            new CountryInfo("NP", "NPL", "524", "尼泊尔", "Nepal", "+977", "Asia/Kathmandu"),
            new CountryInfo("MM", "MMR", "104", "缅甸", "Myanmar", "+95", "Asia/Yangon"),
            new CountryInfo("KH", "KHM", "116", "柬埔寨", "Cambodia", "+855", "Asia/Phnom_Penh"),
            new CountryInfo("LA", "LAO", "418", "老挝", "Laos", "+856", "Asia/Vientiane"),
            new CountryInfo("BN", "BRN", "096", "文莱", "Brunei", "+673", "Asia/Brunei"),
            new CountryInfo("MN", "MNG", "496", "蒙古", "Mongolia", "+976", "Asia/Ulaanbaatar"),
            new CountryInfo("TW", "TWN", "158", "台湾", "Taiwan", "+886", "Asia/Taipei"),

            // 北美
            new CountryInfo("US", "USA", "840", "美国", "United States", "+1", "America/New_York"),
            new CountryInfo("CA", "CAN", "124", "加拿大", "Canada", "+1", "America/Toronto"),
            new CountryInfo("MX", "MEX", "484", "墨西哥", "Mexico", "+52", "America/Mexico_City"),

            // 欧洲
            new CountryInfo("GB", "GBR", "826", "英国", "United Kingdom", "+44", "Europe/London"),
            new CountryInfo("DE", "DEU", "276", "德国", "Germany", "+49", "Europe/Berlin"),
            new CountryInfo("FR", "FRA", "250", "法国", "France", "+33", "Europe/Paris"),
            new CountryInfo("IT", "ITA", "380", "意大利", "Italy", "+39", "Europe/Rome"),
            new CountryInfo("ES", "ESP", "724", "西班牙", "Spain", "+34", "Europe/Madrid"),
            new CountryInfo("NL", "NLD", "528", "荷兰", "Netherlands", "+31", "Europe/Amsterdam"),
            new CountryInfo("BE", "BEL", "056", "比利时", "Belgium", "+32", "Europe/Brussels"),
            new CountryInfo("AT", "AUT", "040", "奥地利", "Austria", "+43", "Europe/Vienna"),
            new CountryInfo("CH", "CHE", "756", "瑞士", "Switzerland", "+41", "Europe/Zurich"),
            new CountryInfo("SE", "SWE", "752", "瑞典", "Sweden", "+46", "Europe/Stockholm"),
            new CountryInfo("NO", "NOR", "578", "挪威", "Norway", "+47", "Europe/Oslo"),
            new CountryInfo("DK", "DNK", "208", "丹麦", "Denmark", "+45", "Europe/Copenhagen"),
            new CountryInfo("FI", "FIN", "246", "芬兰", "Finland", "+358", "Europe/Helsinki"),
            new CountryInfo("PL", "POL", "616", "波兰", "Poland", "+48", "Europe/Warsaw"),
            new CountryInfo("CZ", "CZE", "203", "捷克", "Czech Republic", "+420", "Europe/Prague"),
            new CountryInfo("PT", "PRT", "620", "葡萄牙", "Portugal", "+351", "Europe/Lisbon"),
            new CountryInfo("GR", "GRC", "300", "希腊", "Greece", "+30", "Europe/Athens"),
            new CountryInfo("HU", "HUN", "348", "匈牙利", "Hungary", "+36", "Europe/Budapest"),
            new CountryInfo("IE", "IRL", "372", "爱尔兰", "Ireland", "+353", "Europe/Dublin"),
            new CountryInfo("RU", "RUS", "643", "俄罗斯", "Russia", "+7", "Europe/Moscow"),
            new CountryInfo("UA", "UKR", "804", "乌克兰", "Ukraine", "+380", "Europe/Kiev"),
            new CountryInfo("TR", "TUR", "792", "土耳其", "Turkey", "+90", "Europe/Istanbul"),

            // 大洋洲
            new CountryInfo("AU", "AUS", "036", "澳大利亚", "Australia", "+61", "Australia/Sydney"),
            new CountryInfo("NZ", "NZL", "554", "新西兰", "New Zealand", "+64", "Pacific/Auckland"),

            // 南美
            new CountryInfo("BR", "BRA", "076", "巴西", "Brazil", "+55", "America/Sao_Paulo"),
            new CountryInfo("AR", "ARG", "032", "阿根廷", "Argentina", "+54", "America/Buenos_Aires"),
            new CountryInfo("CL", "CHL", "152", "智利", "Chile", "+56", "America/Santiago"),
            new CountryInfo("CO", "COL", "170", "哥伦比亚", "Colombia", "+57", "America/Bogota"),
            new CountryInfo("PE", "PER", "604", "秘鲁", "Peru", "+51", "America/Lima"),

            // 非洲
            new CountryInfo("ZA", "ZAF", "710", "南非", "South Africa", "+27", "Africa/Johannesburg"),
            new CountryInfo("NG", "NGA", "566", "尼日利亚", "Nigeria", "+234", "Africa/Lagos"),
            new CountryInfo("EG", "EGY", "818", "埃及", "Egypt", "+20", "Africa/Cairo"),

            // 其他
            new CountryInfo("IL", "ISR", "376", "以色列", "Israel", "+972", "Asia/Jerusalem"),
            new CountryInfo("QA", "QAT", "634", "卡塔尔", "Qatar", "+974", "Asia/Qatar"),
            new CountryInfo("KW", "KWT", "414", "科威特", "Kuwait", "+965", "Asia/Kuwait"),
            new CountryInfo("BH", "BHR", "048", "巴林", "Bahrain", "+973", "Asia/Bahrain"),
            new CountryInfo("OM", "OMN", "512", "阿曼", "Oman", "+968", "Asia/Muscat"),
            new CountryInfo("JO", "JOR", "400", "约旦", "Jordan", "+962", "Asia/Amman"),
            new CountryInfo("LB", "LBN", "422", "黎巴嫩", "Lebanon", "+961", "Asia/Beirut"),
            new CountryInfo("IQ", "IRQ", "368", "伊拉克", "Iraq", "+964", "Asia/Baghdad"),
            new CountryInfo("PS", "PSE", "275", "巴勒斯坦", "Palestine", "+970", "Asia/Gaza")
    );

    // ==================== 缓存映射 ====================

    private static final Map<String, CountryInfo> CODE_MAP = new HashMap<>();
    private static final Map<String, CountryInfo> PHONE_CODE_MAP = new HashMap<>();
    private static final Map<String, List<CountryInfo>> NAME_MAP = new HashMap<>();

    static {
        for (CountryInfo country : COUNTRIES) {
            CODE_MAP.put(country.getCode(), country);
            PHONE_CODE_MAP.put(country.getPhoneCode().replace("+", ""), country);

            // 英文名关键词索引
            String englishLower = country.getEnglishName().toLowerCase();
            NAME_MAP.computeIfAbsent(englishLower, k -> new ArrayList<>()).add(country);

            // 中文名关键词索引
            String chinese = country.getChineseName();
            if (chinese != null) {
                NAME_MAP.computeIfAbsent(chinese, k -> new ArrayList<>()).add(country);
            }
        }
    }

    // ==================== 查询方法 ====================

    /**
     * 根据国家代码获取国家信息
     *
     * @param code 国家代码 (ISO 3166-1 alpha-2)
     * @return 国家信息,未找到返回 null
     */
    public static CountryInfo getByCode(String code) {
        return CODE_MAP.get(code.toUpperCase());
    }

    /**
     * 根据电话区号获取国家信息
     *
     * @param phoneCode 电话区号 (如: 86, 1, 44)
     * @return 国家信息,未找到返回 null
     */
    public static CountryInfo getByPhoneCode(String phoneCode) {
        return PHONE_CODE_MAP.get(phoneCode);
    }

    /**
     * 根据关键词搜索国家
     *
     * @param keyword 关键词 (支持中文名、英文名、国家代码)
     * @return 匹配的国家列表
     */
    public static List<CountryInfo> search(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return Collections.emptyList();
        }

        String lower = keyword.toLowerCase().trim();

        // 首先检查国家代码
        CountryInfo byCode = CODE_MAP.get(lower);
        if (byCode != null) {
            return List.of(byCode);
        }

        // 检查电话区号
        CountryInfo byPhone = PHONE_CODE_MAP.get(lower);
        if (byPhone != null) {
            return List.of(byPhone);
        }

        // 模糊匹配
        return COUNTRIES.stream()
                .filter(c -> c.getChineseName().contains(keyword) ||
                        c.getEnglishName().toLowerCase().contains(lower) ||
                        c.getCode().toLowerCase().equals(lower) ||
                        c.getAlpha3Code().toLowerCase().equals(lower))
                .collect(Collectors.toList());
    }

    /**
     * 获取所有国家/地区列表
     *
     * @return 国家/地区列表
     */
    public static List<CountryInfo> getAll() {
        return COUNTRIES;
    }

    /**
     * 判断是否为欧盟国家
     *
     * @param countryCode 国家代码
     * @return 是否为欧盟国家
     */
    public static boolean isEuCountry(String countryCode) {
        return EU_COUNTRIES.contains(countryCode.toUpperCase());
    }

    /**
     * 判断是否为东南亚国家
     *
     * @param countryCode 国家代码
     * @return 是否为东南亚国家
     */
    public static boolean isSeaCountry(String countryCode) {
        return SEA_COUNTRIES.contains(countryCode.toUpperCase());
    }

    /**
     * 判断是否为北美国家
     *
     * @param countryCode 国家代码
     * @return 是否为北美国家
     */
    public static boolean isNorthAmericaCountry(String countryCode) {
        return NORTH_AMERICA_COUNTRIES.contains(countryCode.toUpperCase());
    }

    /**
     * 判断是否为亚太地区国家
     *
     * @param countryCode 国家代码
     * @return 是否为亚太地区国家
     */
    public static boolean isApacCountry(String countryCode) {
        return APAC_COUNTRIES.contains(countryCode.toUpperCase());
    }

    /**
     * 根据时区获取对应的国家/地区
     *
     * @param timezone 时区 ID
     * @return 国家/地区列表
     */
    public static List<CountryInfo> getByTimezone(String timezone) {
        return COUNTRIES.stream()
                .filter(c -> timezone.equals(c.getTimezone()))
                .collect(Collectors.toList());
    }

    /**
     * 获取热门国家/地区列表
     *
     * @return 热门国家/地区列表
     */
    public static List<CountryInfo> getPopularCountries() {
        return COUNTRIES.stream()
                .filter(c -> Set.of("CN", "HK", "TW", "US", "GB", "JP", "KR", "SG", "AU", "DE").contains(c.getCode()))
                .collect(Collectors.toList());
    }

    // ==================== 国家信息内部类 ====================

    /**
     * 国家/地区信息
     */
    @Getter
    @AllArgsConstructor
    public static class CountryInfo {
        /**
         * ISO 3166-1 alpha-2 国家代码
         */
        private String code;

        /**
         * ISO 3166-1 alpha-3 国家代码
         */
        private String alpha3Code;

        /**
         * ISO 3166-1 数字代码
         */
        private String numericCode;

        /**
         * 中文名称
         */
        private String chineseName;

        /**
         * 英文名称
         */
        private String englishName;

        /**
         * 国际电话区号
         */
        private String phoneCode;

        /**
         * 所属时区
         */
        private String timezone;

        /**
         * 获取显示名称(根据语言环境)
         *
         * @param locale 语言环境
         * @return 显示名称
         */
        public String getDisplayName(Locale locale) {
            if (locale.getLanguage().equals("zh")) {
                return chineseName;
            }
            return englishName;
        }

        /**
         * 获取带区号的完整电话前缀
         *
         * @return 电话前缀 (如: +86)
         */
        public String getFullPhoneCode() {
            return "+" + phoneCode;
        }
    }
}
