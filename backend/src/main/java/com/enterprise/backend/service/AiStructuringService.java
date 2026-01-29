package com.enterprise.backend.service;

import com.enterprise.backend.entity.Lead;

import java.util.List;
import java.util.Map;

/**
 * AI结构化服务接口
 *
 * 负责从爬取的原始数据中提取结构化字段并打标签
 *
 * @author Enterprise Team
 */
public interface AiStructuringService {

    /**
     * 对线索进行AI结构化处理
     *
     * @param rawData 原始数据(Map格式)
     * @return 结构化后的线索
     */
    Lead structureLead(Map<String, Object> rawData);

    /**
     * 对线索进行AI结构化处理(带来源信息)
     *
     * @param rawData   原始数据
     * @param sourceCode 来源编码
     * @return 结构化后的线索
     */
    Lead structureLead(Map<String, Object> rawData, String sourceCode);

    /**
     * 提取客户类型
     *
     * @param rawData 原始数据
     * @return 客户类型
     */
    String extractCustomerType(Map<String, Object> rawData);

    /**
     * 提取品牌业态
     *
     * @param rawData 原始数据
     * @return 品牌业态
     */
    String extractBusinessType(Map<String, Object> rawData);

    /**
     * 提取门店Logo URL
     *
     * @param rawData 原始数据
     * @return Logo URL
     */
    String extractLogoUrl(Map<String, Object> rawData);

    /**
     * 生成智能标签
     *
     * @param rawData 原始数据
     * @return 标签列表
     */
    List<String> generateTags(Map<String, Object> rawData);

    /**
     * 判断是否落地门店
     *
     * @param rawData 原始数据
     * @return 是否落地门店
     */
    boolean isPhysicalStore(Map<String, Object> rawData);

    /**
     * 判断是否海外落地
     *
     * @param rawData 原始数据
     * @return 是否海外落地
     */
    boolean isOverseas(Map<String, Object> rawData);

    /**
     * 判断是否海外招聘
     *
     * @param rawData 原始数据
     * @return 是否海外招聘
     */
    boolean isOverseasRecruitment(Map<String, Object> rawData);

    /**
     * 判断是否海外合作商
     *
     * @param rawData 原始数据
     * @return 是否海外合作商
     */
    boolean isOverseasPartner(Map<String, Object> rawData);

    /**
     * 计算数据置信度评分
     *
     * @param rawData 原始数据
     * @return 置信度评分(0-100)
     */
    int calculateConfidenceScore(Map<String, Object> rawData);

    /**
     * 判断是否需要人工复核
     *
     * @param confidenceScore 置信度评分
     * @return 是否需要人工复核
     */
    boolean needsHumanReview(int confidenceScore);
}
