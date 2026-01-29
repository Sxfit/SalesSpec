package com.enterprise.backend.service;

import com.enterprise.backend.entity.AiCrawlerSource;

import java.util.List;

/**
 * AI爬虫重试服务接口
 *
 * @author Enterprise Team
 */
public interface AiCrawlerRetryService {

    /**
     * 执行重试逻辑
     *
     * @param sourceId 来源ID
     * @return 重试结果
     */
    boolean retry(Long sourceId);

    /**
     * 执行所有失败的爬虫重试
     *
     * @return 重试的来源数量
     */
    int retryAllFailed();

    /**
     * 获取重试配置
     *
     * @param sourceId 来源ID
     * @return 重试配置
     */
    RetryConfig getRetryConfig(Long sourceId);

    /**
     * 设置重试配置
     *
     * @param sourceId 来源ID
     * @param config   重试配置
     */
    void setRetryConfig(Long sourceId, RetryConfig config);

    /**
     * 重试配置
     */
    record RetryConfig(
            int maxRetries,           // 最大重试次数
            long baseDelayMs,         // 基础延迟(毫秒)
            long maxDelayMs,          // 最大延迟(毫秒)
            double backoffMultiplier  // 退避乘数
    ) {
        public RetryConfig {
            // 设置默认值
            if (maxRetries <= 0) maxRetries = 3;
            if (baseDelayMs <= 0) baseDelayMs = 60000; // 1分钟
            if (maxDelayMs <= 0) maxDelayMs = 7200000; // 2小时
            if (backoffMultiplier <= 0) backoffMultiplier = 2.0;
        }
    }

    /**
     * 重试结果
     */
    record RetryResult(
            boolean success,
            int attemptCount,
            long totalDelayMs,
            String lastError
    ) {}
}
