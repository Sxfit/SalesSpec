package com.enterprise.backend.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

/**
 * 定时任务配置
 *
 * @author Enterprise Team
 */
@Slf4j
@Configuration
@EnableScheduling
@RequiredArgsConstructor
public class ScheduledConfig {

    private final com.enterprise.backend.service.AiCrawlerService aiCrawlerService;

    /**
     * AI爬虫定时任务
     * 每天凌晨2点执行所有启用的爬虫来源
     *
     * cron: 秒 分 时 日 月 周
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void executeAiCrawler() {
        log.info("开始执行AI爬虫定时任务");
        try {
            aiCrawlerService.scheduledCrawlAll();
            log.info("AI爬虫定时任务执行完成");
        } catch (Exception e) {
            log.error("AI爬虫定时任务执行异常", e);
        }
    }

    /**
     * 测试用定时任务(每5分钟执行一次)
     * 生产环境请注释掉
     */
    // @Scheduled(fixedRate = 300000)
    // public void testScheduledTask() {
    //     log.info("测试定时任务执行");
    // }
}
