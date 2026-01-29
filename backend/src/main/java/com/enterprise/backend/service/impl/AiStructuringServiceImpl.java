package com.enterprise.backend.service.impl;

import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.service.AiStructuringService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * AI结构化服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
public class AiStructuringServiceImpl implements AiStructuringService {

    // 客户类型关键词映射
    private static final Map<String, List<String>> CUSTOMER_TYPE_KEYWORDS = Map.of(
            "RESTAURANT", List.of("餐厅", "饭店", "酒楼", "餐饮", "饭店", "饭馆", "美食"),
            "CAFE", List.of("咖啡", "奶茶", "茶饮", "饮品", "咖啡厅", "茶室"),
            "HOTEL", List.of("酒店", "宾馆", "旅店", "民宿", "客栈", "旅馆"),
            "RETAIL", List.of("零售", "超市", "便利店", "商店", "店铺"),
            "ENTERTAINMENT", List.of("娱乐", "影院", "KTV", "酒吧", "健身房"),
            "CORPORATE", List.of("企业", "公司", "集团", "总部")
    );

    // 业态类型关键词映射
    private static final Map<String, List<String>> BUSINESS_TYPE_KEYWORDS = Map.of(
            "HOT_POT", List.of("火锅", "麻辣烫", "串串", "钵钵鸡"),
            "STEAKHOUSE", List.of("牛排", "扒房", "西餐"),
            "JAPANESE", List.of("日料", "寿司", "刺身", "拉面"),
            "KOREAN", List.of("韩料", "韩餐", "烤肉"),
            "CHINESE_SICHUAN", List.of("川菜", "麻辣", "火锅"),
            "CHINESE_CANTONESE", List.of("粤菜", "早茶", "点心"),
            "FAST_FOOD", List.of("快餐", "小吃", "外卖"),
            "BUFFET", List.of("自助", "任吃"),
            "BAKERY", List.of("烘焙", "面包", "甜点", "蛋糕"),
            "BEVERAGE", List.of("茶饮", "果汁", "奶茶")
    );

    // 落地门店关键词
    private static final Set<String> PHYSICAL_STORE_KEYWORDS = Set.of(
            "门店", "分店", "连锁", "直营", "加盟", "实体店",
            "门店地址", "门店数量", "多家门店", "线下"
    );

    // 海外相关关键词
    private static final Set<String> OVERSEAS_KEYWORDS = Set.of(
            "海外", "境外", "国外", "international", "overseas",
            "新加坡", "马来西亚", "泰国", "印尼", "日本", "韩国",
            "美国", "加拿大", "英国", "澳大利亚", "欧洲"
    );

    // 海外招聘关键词
    private static final Set<String> OVERSEAS_RECRUITMENT_KEYWORDS = Set.of(
            "海外招聘", "境外招聘", "global hiring", "海外岗位",
            "海外职位", "international hire"
    );

    // 海外合作商关键词
    private static final Set<String> OVERSEAS_PARTNER_KEYWORDS = Set.of(
            "海外合作", "international partner", "global partner",
            "境外代理", "海外代理", "海外经销商"
    );

    @Override
    public Lead structureLead(Map<String, Object> rawData) {
        return structureLead(rawData, null);
    }

    @Override
    public Lead structureLead(Map<String, Object> rawData, String sourceCode) {
        Lead lead = new Lead();

        // 提取基本信息
        lead.setCustomerName(extractString(rawData, "customerName", "brandName", "name", "storeName"));
        lead.setContactName(extractString(rawData, "contactName", "contact", "owner", "person"));
        lead.setContactPhone(extractString(rawData, "contactPhone", "phone", "tel", "mobile"));
        lead.setContactEmail(extractString(rawData, "contactEmail", "email"));
        lead.setCompanyAddress(extractString(rawData, "companyAddress", "address", "storeAddress"));
        lead.setIndustry(extractCustomerType(rawData));

        // AI结构化提取
        lead.setIndustry(extractCustomerType(rawData));
        String businessType = extractBusinessType(rawData);
        if (businessType != null) {
            // 将业态信息放入标签或备注
            lead.setTags(businessType);
        }

        // 生成智能标签
        List<String> tags = generateTags(rawData);
        String existingTags = lead.getTags();
        if (existingTags != null && !existingTags.isEmpty()) {
            tags.add(0, existingTags);
        }
        lead.setTags(String.join(",", tags));

        // 设置AI标识
        String currentTags = lead.getTags();
        if (currentTags == null || !currentTags.contains("AI")) {
            lead.setTags("AI" + (currentTags != null ? "," + currentTags : ""));
        }

        // 计算置信度
        int confidenceScore = calculateConfidenceScore(rawData);
        lead.setConfidenceScore(confidenceScore);
        lead.setNeedsReview(needsHumanReview(confidenceScore));

        // 设置来源URL
        String sourceUrl = extractString(rawData, "sourceUrl", "originalUrl", "url", "link");
        if (sourceUrl != null) {
            lead.setSourceUrl(sourceUrl);
        }

        // 设置线索状态为待分配(来自AI)
        if (lead.getLeadStatus() == null) {
            lead.setLeadStatus("UNASSIGNED");
        }

        // 设置来源
        if (sourceCode != null) {
            lead.setLeadSource(sourceCode);
        }

        // 记录置信度到备注
        String remark = lead.getRemark();
        lead.setRemark((remark != null ? remark + " | " : "") + "[AI置信度:" + confidenceScore + "%]" +
                (needsHumanReview(confidenceScore) ? " [需复核]" : ""));

        log.debug("AI结构化处理完成: name={}, type={}, tags={}, confidence={}",
                lead.getCustomerName(), lead.getIndustry(), lead.getTags(), confidenceScore);

        return lead;
    }

    @Override
    public String extractCustomerType(Map<String, Object> rawData) {
        // 优先使用原始数据中的类型
        String type = extractString(rawData, "customerType", "industry", "category");
        if (type != null) {
            // 检查是否匹配已知类型
            for (Map.Entry<String, List<String>> entry : CUSTOMER_TYPE_KEYWORDS.entrySet()) {
                for (String keyword : entry.getValue()) {
                    if (type.contains(keyword)) {
                        return entry.getKey();
                    }
                }
            }
            return type.toUpperCase();
        }

        // 从名称中推断
        String name = extractString(rawData, "customerName", "brandName", "name", "storeName");
        if (name != null) {
            for (Map.Entry<String, List<String>> entry : CUSTOMER_TYPE_KEYWORDS.entrySet()) {
                for (String keyword : entry.getValue()) {
                    if (name.contains(keyword)) {
                        return entry.getKey();
                    }
                }
            }
        }

        return "UNKNOWN";
    }

    @Override
    public String extractBusinessType(Map<String, Object> rawData) {
        String name = extractString(rawData, "customerName", "brandName", "name", "storeName");

        if (name != null) {
            for (Map.Entry<String, List<String>> entry : BUSINESS_TYPE_KEYWORDS.entrySet()) {
                for (String keyword : entry.getValue()) {
                    if (name.contains(keyword)) {
                        return entry.getKey();
                    }
                }
            }
        }

        return null;
    }

    @Override
    public String extractLogoUrl(Map<String, Object> rawData) {
        return extractString(rawData, "logoUrl", "logo", "imageUrl", "storeLogo");
    }

    @Override
    public List<String> generateTags(Map<String, Object> rawData) {
        List<String> tags = new ArrayList<>();

        // 落地门店
        if (isPhysicalStore(rawData)) {
            tags.add("落地门店");
        }

        // 海外落地
        if (isOverseas(rawData)) {
            tags.add("海外落地");
        }

        // 海外招聘
        if (isOverseasRecruitment(rawData)) {
            tags.add("海外招聘");
        }

        // 海外合作商
        if (isOverseasPartner(rawData)) {
            tags.add("海外合作商");
        }

        // 根据行业添加标签
        String customerType = extractCustomerType(rawData);
        if (customerType != null) {
            switch (customerType) {
                case "RESTAURANT" -> tags.add("餐饮");
                case "CAFE" -> tags.add("咖啡茶饮");
                case "HOTEL" -> tags.add("酒店住宿");
                case "RETAIL" -> tags.add("零售");
                case "ENTERTAINMENT" -> tags.add("休闲娱乐");
                case "CORPORATE" -> tags.add("企业客户");
            }
        }

        return tags;
    }

    @Override
    public boolean isPhysicalStore(Map<String, Object> rawData) {
        String text = extractAllText(rawData);
        for (String keyword : PHYSICAL_STORE_KEYWORDS) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public boolean isOverseas(Map<String, Object> rawData) {
        String text = extractAllText(rawData);
        for (String keyword : OVERSEAS_KEYWORDS) {
            if (text.contains(keyword)) {
                return true;
            }
        }

        // 检查国家代码
        String country = extractString(rawData, "country", "regionCode", "brandCountry");
        if (country != null) {
            Set<String> overseasCountries = Set.of("US", "UK", "CA", "AU", "JP", "KR", "SG", "MY", "TH", "ID", "HK", "TW", "EU");
            return overseasCountries.contains(country.toUpperCase());
        }

        return false;
    }

    @Override
    public boolean isOverseasRecruitment(Map<String, Object> rawData) {
        String text = extractAllText(rawData);
        for (String keyword : OVERSEAS_RECRUITMENT_KEYWORDS) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public boolean isOverseasPartner(Map<String, Object> rawData) {
        String text = extractAllText(rawData);
        for (String keyword : OVERSEAS_PARTNER_KEYWORDS) {
            if (text.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public int calculateConfidenceScore(Map<String, Object> rawData) {
        int score = 50; // 基础分数

        // 字段完整性加分
        String[] importantFields = {"customerName", "contactName", "contactPhone", "companyAddress"};
        for (String field : importantFields) {
            if (rawData.containsKey(field) && rawData.get(field) != null) {
                String value = rawData.get(field).toString();
                if (!value.isEmpty() && value.length() > 2) {
                    score += 10;
                }
            }
        }

        // 数据来源可靠性加分
        String source = extractString(rawData, "__source", "source");
        if (source != null && !source.isEmpty()) {
            score += 5;
        }

        // 限制最高分数
        return Math.min(score, 95);
    }

    @Override
    public boolean needsHumanReview(int confidenceScore) {
        return confidenceScore < 70;
    }

    /**
     * 提取字符串字段(多个备选字段名)
     */
    private String extractString(Map<String, Object> rawData, String... fieldNames) {
        for (String fieldName : fieldNames) {
            if (rawData.containsKey(fieldName) && rawData.get(fieldName) != null) {
                String value = rawData.get(fieldName).toString().trim();
                if (!value.isEmpty()) {
                    return value;
                }
            }
        }
        return null;
    }

    /**
     * 提取所有文本内容
     */
    private String extractAllText(Map<String, Object> rawData) {
        StringBuilder sb = new StringBuilder();
        for (Object value : rawData.values()) {
            if (value != null) {
                sb.append(value.toString()).append(" ");
            }
        }
        return sb.toString();
    }
}
