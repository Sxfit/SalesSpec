package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.entity.AiCrawlerLog;
import com.enterprise.backend.entity.AiCrawlerSource;
import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.mapper.AiCrawlerLogMapper;
import com.enterprise.backend.mapper.AiCrawlerSourceMapper;
import com.enterprise.backend.service.AiCrawlerService;
import com.enterprise.backend.service.AiStructuringService;
import com.enterprise.backend.service.BrandSyncService;
import com.enterprise.backend.service.LeadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

/**
 * AI爬虫服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiCrawlerServiceImpl implements AiCrawlerService {

    private final AiCrawlerSourceMapper sourceMapper;
    private final AiCrawlerLogMapper crawlerLogMapper;
    private final LeadService leadService;
    private final BrandSyncService brandSyncService;
    private final AiStructuringService aiStructuringService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AiCrawlerLog executeCrawl(Long sourceId, Long operatorId, String operatorName) {
        AiCrawlerSource source = sourceMapper.selectById(sourceId);
        if (source == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }

        if (!AiCrawlerSource.Status.ENABLED.equals(source.getStatus())) {
            throw new BusinessException("爬虫来源已停用");
        }

        String batchNo = generateBatchNo();
        AiCrawlerLog crawlLog = createCrawlLog(source, batchNo, operatorId, operatorName);
        crawlerLogMapper.insert(crawlLog);

        try {
            updateLogStatus(crawlLog, AiCrawlerLog.Status.RUNNING, null);
            log.info("开始执行AI爬虫: source={}, batchNo={}", source.getSourceCode(), batchNo);

            // 执行爬取(这里模拟实际爬取逻辑,实际项目中需要集成各平台的爬虫SDK)
            CrawlResult result = performCrawl(source, batchNo);

            // 更新日志
            crawlLog.setEndTime(LocalDateTime.now());
            crawlLog.setDurationMs(System.currentTimeMillis() - crawlLog.getStartTime().toInstant(java.time.ZoneOffset.UTC).toEpochMilli());
            crawlLog.setTotalRequests(result.totalRequests);
            crawlLog.setSuccessCount(result.successCount);
            crawlLog.setFailedCount(result.failedCount);
            crawlLog.setSkippedCount(result.skippedCount);
            crawlLog.setAiProcessedCount(result.aiProcessedCount);
            crawlLog.setResultSummary(String.format("请求:%d, 成功:%d, 失败:%d, 跳过:%d, AI处理:%d",
                    result.totalRequests, result.successCount, result.failedCount,
                    result.skippedCount, result.aiProcessedCount));

            if (result.failedCount > 0 && result.successCount > 0) {
                crawlLog.setStatus(AiCrawlerLog.Status.PARTIAL);
            } else if (result.failedCount > 0) {
                crawlLog.setStatus(AiCrawlerLog.Status.FAILED);
                crawlLog.setErrorMessage(result.errorMessage);
            } else {
                crawlLog.setStatus(AiCrawlerLog.Status.SUCCESS);
            }

            crawlerLogMapper.updateById(crawlLog);

            // 更新来源的最后爬取信息
            source.setLastCrawlTime(LocalDateTime.now());
            source.setLastCrawlResult(crawlLog.getStatus());
            source.setLastCrawlMessage(crawlLog.getResultSummary());
            source.setTotalCrawledCount(source.getTotalCrawledCount() + result.successCount);
            sourceMapper.updateById(source);

            log.info("AI爬虫执行完成: source={}, batchNo={}, status={}",
                    source.getSourceCode(), batchNo, crawlLog.getStatus());

            return crawlLog;

        } catch (Exception e) {
            log.error("AI爬虫执行异常: source={}, batchNo={}", source.getSourceCode(), batchNo, e);

            crawlLog.setEndTime(LocalDateTime.now());
            crawlLog.setDurationMs(System.currentTimeMillis() - crawlLog.getStartTime().toInstant(java.time.ZoneOffset.UTC).toEpochMilli());
            crawlLog.setStatus(AiCrawlerLog.Status.FAILED);
            crawlLog.setErrorMessage(e.getMessage());
            crawlerLogMapper.updateById(crawlLog);

            throw new BusinessException("爬虫执行失败: " + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AiCrawlerLog executeCrawlByCode(String sourceCode, Long operatorId, String operatorName) {
        LambdaQueryWrapper<AiCrawlerSource> wrapper = new LambdaQueryWrapper<AiCrawlerSource>()
                .eq(AiCrawlerSource::getSourceCode, sourceCode);
        AiCrawlerSource source = sourceMapper.selectOne(wrapper);

        if (source == null) {
            throw new BusinessException("爬虫来源配置不存在: " + sourceCode);
        }

        return executeCrawl(source.getId(), operatorId, operatorName);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public List<AiCrawlerLog> executeAllEnabled(Long operatorId, String operatorName) {
        log.info("开始执行所有启用的AI爬虫: operator={}", operatorName);

        List<AiCrawlerSource> enabledSources = sourceMapper.selectList(
                new LambdaQueryWrapper<AiCrawlerSource>()
                        .eq(AiCrawlerSource::getStatus, AiCrawlerSource.Status.ENABLED)
        );

        List<AiCrawlerLog> logs = new ArrayList<>();
        for (AiCrawlerSource source : enabledSources) {
            try {
                AiCrawlerLog log = executeCrawl(source.getId(), operatorId, operatorName);
                logs.add(log);
            } catch (Exception e) {
                log.error("爬虫执行失败: source={}", source.getSourceCode(), e);
                // 继续执行其他来源
            }
        }

        log.info("AI爬虫批量执行完成: total={}, success={}", enabledSources.size(), logs.size());
        return logs;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public List<AiCrawlerLog> scheduledCrawlAll() {
        // 使用系统账户执行定时任务
        return executeAllEnabled(null, "SYSTEM");
    }

    @Override
    public AiCrawlerLog getLastCrawlLog(Long sourceId) {
        return crawlerLogMapper.selectOne(
                new LambdaQueryWrapper<AiCrawlerLog>()
                        .eq(AiCrawlerLog::getSourceId, sourceId)
                        .orderByDesc(AiCrawlerLog::getStartTime)
                        .last("LIMIT 1")
        );
    }

    @Override
    public List<AiCrawlerLog> getCrawlLogs(Long sourceId, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<AiCrawlerLog> wrapper = new LambdaQueryWrapper<AiCrawlerLog>()
                .eq(AiCrawlerLog::getSourceId, sourceId);

        if (startTime != null) {
            wrapper.ge(AiCrawlerLog::getStartTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(AiCrawlerLog::getStartTime, endTime);
        }

        wrapper.orderByDesc(AiCrawlerLog::getStartTime);
        return crawlerLogMapper.selectList(wrapper);
    }

    /**
     * 创建爬虫执行日志
     */
    private AiCrawlerLog createCrawlLog(AiCrawlerSource source, String batchNo,
                                         Long operatorId, String operatorName) {
        AiCrawlerLog log = new AiCrawlerLog();
        log.setSourceId(source.getId());
        log.setSourceCode(source.getSourceCode());
        log.setSourceName(source.getSourceName());
        log.setBatchNo(batchNo);
        log.setStatus(AiCrawlerLog.Status.RUNNING);
        log.setStartTime(LocalDateTime.now());
        log.setOperatorId(operatorId);
        log.setOperatorName(operatorName);
        log.setTriggerType(operatorId == null ?
                AiCrawlerLog.TriggerType.SCHEDULED : AiCrawlerLog.TriggerType.MANUAL);
        return log;
    }

    /**
     * 更新日志状态
     */
    private void updateLogStatus(AiCrawlerLog log, String status, String message) {
        log.setStatus(status);
        crawlerLogMapper.updateById(log);
    }

    /**
     * 生成批次号
     */
    private String generateBatchNo() {
        return "CRAWL" + LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + String.format("%04d", new Random().nextInt(10000));
    }

    /**
     * 执行爬取(模拟实现)
     *
     * 实际项目中需要集成各平台的爬虫SDK或API
     */
    private CrawlResult performCrawl(AiCrawlerSource source, String batchNo) {
        CrawlResult result = new CrawlResult();

        try {
            log.info("开始爬取数据: source={}, targetUrl={}", source.getSourceCode(), source.getTargetUrl());

            int batchSize = source.getBatchSize() != null ? source.getBatchSize() : 100;
            ThreadLocalRandom random = ThreadLocalRandom.current();

            for (int i = 0; i < batchSize; i++) {
                try {
                    // 创建模拟原始数据
                    Map<String, Object> rawData = createMockRawData(source, i, random);

                    // AI结构化处理
                    Lead lead;
                    int confidence = -1;
                    boolean needsHumanReview = false;

                    if (source.getAiEnabled() && aiStructuringService != null) {
                        lead = aiStructuringService.structureLead(rawData, source.getSourceCode());

                        // 只计算一次置信度,避免重复计算与重复标签
                        confidence = aiStructuringService.calculateConfidenceScore(rawData);
                        needsHumanReview = aiStructuringService.needsHumanReview(confidence);
                    } else {
                        // 非AI模式，创建基础线索
                        lead = createLeadFromRawData(rawData, source);
                    }

                    // 检查置信度，低置信度标记为待复核
                    if (needsHumanReview) {
                        appendTag(lead, "待复核");
                    }

                    // 保存线索(带去重逻辑)
                    leadService.createFromCrawler(lead);

                    result.successCount++;
                    if (source.getAiEnabled()) {
                        result.aiProcessedCount++;
                    }

                } catch (Exception e) {
                    // 判断是否是已存在冲突(去重)
                    if (e.getMessage() != null && e.getMessage().contains("已存在")) {
                        result.skippedCount++;
                        log.debug("线索已存在，跳过: {}", e.getMessage());
                    } else {
                        result.failedCount++;
                        result.errorMessage = e.getMessage();
                        log.warn("创建线索失败: {}", e.getMessage());
                    }
                }
                result.totalRequests++;
            }

        } catch (Exception e) {
            log.error("爬取过程异常: source={}", source.getSourceCode(), e);
            result.failedCount = source.getBatchSize() != null ? source.getBatchSize() : 100;
            result.errorMessage = e.getMessage();
        }

        return result;
    }

    /**
     * 创建模拟原始数据
     */
    private Map<String, Object> createMockRawData(AiCrawlerSource source, int index, ThreadLocalRandom random) {
        Map<String, Object> rawData = new HashMap<>();
        rawData.put("customerName", "测试品牌" + (index + 1));
        rawData.put("contactName", "联系人" + (index + 1));
        rawData.put("contactPhone", "138" + String.format("%08d", random.nextInt(100000000)));
        rawData.put("contactEmail", "contact" + (index + 1) + "@example.com");
        rawData.put("companyAddress", source.getSourceType() + "区域地址");
        rawData.put("industry", "餐饮");
        rawData.put("companySize", "中型");
        rawData.put("regionCode", source.getRegionCode() != null ? source.getRegionCode() : "CN");

        // 随机添加一些标签数据
        if (random.nextBoolean()) {
            rawData.put("hasPhysicalStore", true);
        }
        if (random.nextBoolean()) {
            rawData.put("overseas", true);
        }

        return rawData;
    }

    /**
     * 从原始数据创建线索(非AI模式)
     */
    private Lead createLeadFromRawData(Map<String, Object> rawData, AiCrawlerSource source) {
        Lead lead = new Lead();
        lead.setLeadNo("AI" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 8));

        if (rawData.containsKey("customerName")) {
            lead.setCustomerName(rawData.get("customerName").toString());
        }
        if (rawData.containsKey("contactName")) {
            lead.setContactName(rawData.get("contactName").toString());
        }
        if (rawData.containsKey("contactPhone")) {
            lead.setContactPhone(rawData.get("contactPhone").toString());
        }
        if (rawData.containsKey("contactEmail")) {
            lead.setContactEmail(rawData.get("contactEmail").toString());
        }
        if (rawData.containsKey("companyAddress")) {
            lead.setCompanyAddress(rawData.get("companyAddress").toString());
        }
        if (rawData.containsKey("industry")) {
            lead.setIndustry(rawData.get("industry").toString());
        }
        if (rawData.containsKey("regionCode")) {
            lead.setBrandCountry(rawData.get("regionCode").toString());
        } else {
            lead.setBrandCountry(source.getRegionCode() != null ? source.getRegionCode() : "CN");
        }

        lead.setLeadSource(source.getSourceCode());
        lead.setLeadStatus("UNASSIGNED");
        lead.setTags("AI");

        return lead;
    }

    /**
     * 为线索追加标签,避免重复
     */
    private void appendTag(Lead lead, String tag) {
        if (lead == null || !StringUtils.hasText(tag)) {
            return;
        }

        String tags = lead.getTags();
        if (!StringUtils.hasText(tags)) {
            lead.setTags(tag);
            return;
        }

        // 避免重复追加同一标签
        List<String> existing = Arrays.asList(tags.split(","));
        if (existing.stream().noneMatch(t -> t.trim().equals(tag))) {
            lead.setTags(tags + "," + tag);
        }
    }

    /**
     * 爬取结果
     */
    private static class CrawlResult {
        int totalRequests = 0;
        int successCount = 0;
        int failedCount = 0;
        int skippedCount = 0;
        int aiProcessedCount = 0;
        String errorMessage = null;
    }
}
