package com.enterprise.backend.service.impl;

import com.enterprise.backend.entity.AiCrawlerLog;
import com.enterprise.backend.entity.AiCrawlerSource;
import com.enterprise.backend.mapper.AiCrawlerLogMapper;
import com.enterprise.backend.mapper.AiCrawlerSourceMapper;
import com.enterprise.backend.service.AiCrawlerRetryService;
import com.enterprise.backend.service.AiCrawlerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * AI爬虫重试服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiCrawlerRetryServiceImpl implements AiCrawlerRetryService {

    private final AiCrawlerSourceMapper sourceMapper;
    private final AiCrawlerLogMapper crawlerLogMapper;
    private final AiCrawlerService aiCrawlerService;

    // 内存中的重试配置缓存
    private final Map<Long, RetryConfig> retryConfigCache = new ConcurrentHashMap<>();

    // 默认重试配置
    private static final RetryConfig DEFAULT_CONFIG = new RetryConfig(3, 60000, 7200000, 2.0);

    @Override
    public boolean retry(Long sourceId) {
        AiCrawlerSource source = sourceMapper.selectById(sourceId);
        if (source == null) {
            log.warn("重试失败: 来源不存在, sourceId={}", sourceId);
            return false;
        }

        RetryConfig config = getRetryConfig(sourceId);

        // 检查是否还有重试次数
        AiCrawlerLog lastLog = getLastCrawlLog(sourceId);
        if (lastLog != null && lastLog.getFailedCount() > 0) {
            // 检查是否超过最大重试次数
            int recentFailedCount = countRecentFailedAttempts(sourceId, config.maxRetries());
            if (recentFailedCount >= config.maxRetries()) {
                log.info("重试跳过: 已达到最大重试次数, sourceId={}", sourceId);
                return false;
            }
        }

        // 计算延迟时间(指数退避)
        int attemptCount = lastLog != null ? countRecentFailedAttempts(sourceId, config.maxRetries()) + 1 : 1;
        long delayMs = calculateDelay(attemptCount, config);

        log.info("准备重试爬虫: sourceId={}, attempt={}, delay={}ms", sourceId, attemptCount, delayMs);

        // 延迟执行
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }

        // 执行爬取
        try {
            AiCrawlerLog newLog = aiCrawlerService.executeCrawl(sourceId, null, "RETRY");
            log.info("重试成功: sourceId={}, result={}", sourceId, newLog.getStatus());
            return AiCrawlerLog.Status.SUCCESS.equals(newLog.getStatus()) ||
                    AiCrawlerLog.Status.PARTIAL.equals(newLog.getStatus());
        } catch (Exception e) {
            log.error("重试失败: sourceId={}, error={}", sourceId, e.getMessage());
            return false;
        }
    }

    @Override
    public int retryAllFailed() {
        // 查找所有失败的爬虫记录
        List<AiCrawlerSource> sources = sourceMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<AiCrawlerSource>()
                        .eq(AiCrawlerSource::getStatus, com.enterprise.backend.entity.AiCrawlerSource.Status.ENABLED)
        );

        int successCount = 0;
        for (AiCrawlerSource source : sources) {
            AiCrawlerLog lastLog = getLastCrawlLog(source.getId());
            if (lastLog != null && com.enterprise.backend.entity.AiCrawlerLog.Status.FAILED.equals(lastLog.getStatus())) {
                if (retry(source.getId())) {
                    successCount++;
                }
            }
        }

        log.info("批量重试完成: total={}, success={}", sources.size(), successCount);
        return successCount;
    }

    @Override
    public RetryConfig getRetryConfig(Long sourceId) {
        return retryConfigCache.getOrDefault(sourceId, DEFAULT_CONFIG);
    }

    @Override
    public void setRetryConfig(Long sourceId, RetryConfig config) {
        if (config == null) {
            retryConfigCache.remove(sourceId);
        } else {
            retryConfigCache.put(sourceId, config);
        }
        log.info("重试配置已更新: sourceId={}, config={}", sourceId, config);
    }

    /**
     * 获取最后爬取日志
     */
    private AiCrawlerLog getLastCrawlLog(Long sourceId) {
        return crawlerLogMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<AiCrawlerLog>()
                        .eq(AiCrawlerLog::getSourceId, sourceId)
                        .orderByDesc(AiCrawlerLog::getStartTime)
                        .last("LIMIT 1")
        );
    }

    /**
     * 统计最近失败次数
     */
    private int countRecentFailedAttempts(Long sourceId, int limit) {
        List<AiCrawlerLog> recentLogs = crawlerLogMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<AiCrawlerLog>()
                        .eq(AiCrawlerLog::getSourceId, sourceId)
                        .eq(AiCrawlerLog::getStatus, com.enterprise.backend.entity.AiCrawlerLog.Status.FAILED)
                        .orderByDesc(AiCrawlerLog::getStartTime)
        );

        int count = 0;
        for (AiCrawlerLog log : recentLogs) {
            if (count >= limit) break;
            if (isRecent(log.getStartTime())) {
                count++;
            }
        }
        return count;
    }

    /**
     * 判断是否在最近24小时内
     */
    private boolean isRecent(LocalDateTime time) {
        return time.isAfter(LocalDateTime.now().minusHours(24));
    }

    /**
     * 计算延迟时间(指数退避)
     */
    private long calculateDelay(int attemptNumber, RetryConfig config) {
        // 延迟序列: 1分钟, 5分钟, 30分钟, 2小时
        long delay = config.baseDelayMs();
        for (int i = 1; i < attemptNumber; i++) {
            delay = (long) (delay * config.backoffMultiplier());
        }
        return Math.min(delay, config.maxDelayMs());
    }
}
