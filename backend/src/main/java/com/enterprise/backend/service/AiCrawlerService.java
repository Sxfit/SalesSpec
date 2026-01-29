package com.enterprise.backend.service;

import com.enterprise.backend.entity.AiCrawlerLog;
import com.enterprise.backend.entity.AiCrawlerSource;

import java.time.LocalDateTime;
import java.util.List;

/**
 * AI爬虫服务接口
 *
 * @author Enterprise Team
 */
public interface AiCrawlerService {

    /**
     * 执行爬虫抓取(单个来源)
     *
     * @param sourceId 来源ID
     * @param operatorId 操作人ID
     * @param operatorName 操作人姓名
     * @return 执行日志
     */
    AiCrawlerLog executeCrawl(Long sourceId, Long operatorId, String operatorName);

    /**
     * 执行爬虫抓取(单个来源,按编码)
     *
     * @param sourceCode 来源编码
     * @param operatorId 操作人ID
     * @param operatorName 操作人姓名
     * @return 执行日志
     */
    AiCrawlerLog executeCrawlByCode(String sourceCode, Long operatorId, String operatorName);

    /**
     * 执行所有启用的来源爬取
     *
     * @param operatorId 操作人ID
     * @param operatorName 操作人姓名
     * @return 执行日志列表
     */
    List<AiCrawlerLog> executeAllEnabled(Long operatorId, String operatorName);

    /**
     * 执行所有启用的来源爬取(定时任务调用)
     *
     * @return 执行日志列表
     */
    List<AiCrawlerLog> scheduledCrawlAll();

    /**
     * 获取来源的最后执行日志
     *
     * @param sourceId 来源ID
     * @return 最后执行日志
     */
    AiCrawlerLog getLastCrawlLog(Long sourceId);

    /**
     * 获取来源的执行日志列表
     *
     * @param sourceId 来源ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 执行日志列表
     */
    List<AiCrawlerLog> getCrawlLogs(Long sourceId, LocalDateTime startTime, LocalDateTime endTime);
}
