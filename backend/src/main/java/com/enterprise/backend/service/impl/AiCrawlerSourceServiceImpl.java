package com.enterprise.backend.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.dto.AiCrawlerSourceDTO;
import com.enterprise.backend.dto.AiCrawlerSourceQueryDTO;
import com.enterprise.backend.dto.AiCrawlerSourceVO;
import com.enterprise.backend.entity.AiCrawlerSource;
import com.enterprise.backend.mapper.AiCrawlerSourceMapper;
import com.enterprise.backend.service.AiCrawlerSourceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

/**
 * AI爬虫来源配置服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiCrawlerSourceServiceImpl extends ServiceImpl<AiCrawlerSourceMapper, AiCrawlerSource>
        implements AiCrawlerSourceService {

    @Override
    public IPage<AiCrawlerSourceVO> pageQuery(AiCrawlerSourceQueryDTO query) {
        // 构建查询条件
        LambdaQueryWrapper<AiCrawlerSource> wrapper = new LambdaQueryWrapper<>();

        // 模糊查询：来源名称
        if (StringUtils.hasText(query.getSourceName())) {
            wrapper.like(AiCrawlerSource::getSourceName, query.getSourceName());
        }

        // 精确匹配：来源编码
        if (StringUtils.hasText(query.getSourceCode())) {
            wrapper.eq(AiCrawlerSource::getSourceCode, query.getSourceCode());
        }

        // 精确匹配：来源类型
        if (StringUtils.hasText(query.getSourceType())) {
            wrapper.eq(AiCrawlerSource::getSourceType, query.getSourceType());
        }

        // 精确匹配：区域代码
        if (StringUtils.hasText(query.getRegionCode())) {
            wrapper.eq(AiCrawlerSource::getRegionCode, query.getRegionCode());
        }

        // 精确匹配：状态
        if (StringUtils.hasText(query.getStatus())) {
            wrapper.eq(AiCrawlerSource::getStatus, query.getStatus());
        }

        // 精确匹配：AI启用状态
        if (query.getAiEnabled() != null) {
            wrapper.eq(AiCrawlerSource::getAiEnabled, query.getAiEnabled());
        }

        // 排序
        String orderBy = StringUtils.hasText(query.getOrderBy()) ? query.getOrderBy() : "createTime";
        boolean isAsc = "asc".equalsIgnoreCase(query.getOrderDirection());
        if ("createTime".equals(orderBy)) {
            wrapper.orderBy(true, isAsc, AiCrawlerSource::getCreateTime);
        } else if ("sourceName".equals(orderBy)) {
            wrapper.orderBy(true, isAsc, AiCrawlerSource::getSourceName);
        } else if ("sourceType".equals(orderBy)) {
            wrapper.orderBy(true, isAsc, AiCrawlerSource::getSourceType);
        } else {
            wrapper.orderBy(true, false, AiCrawlerSource::getCreateTime);
        }

        // 分页查询
        int pageNum = query.getPage() != null && query.getPage() > 0 ? query.getPage() : 1;
        int pageSize = query.getSize() != null && query.getSize() > 0 ? query.getSize() : 10;
        Page<AiCrawlerSource> pageParam = new Page<>(pageNum, pageSize);

        IPage<AiCrawlerSource> pageResult = this.page(pageParam, wrapper);

        // 转换为VO并返回
        Page<AiCrawlerSourceVO> voPage = new Page<>(pageParam.getCurrent(), pageParam.getSize(), pageResult.getTotal());
        voPage.setRecords(pageResult.getRecords().stream()
                .map(this::convertToVO)
                .toList());

        return voPage;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AiCrawlerSource create(AiCrawlerSourceDTO dto) {
        // 检查来源编码唯一性
        if (existsBySourceCode(dto.getSourceCode(), null)) {
            throw new BusinessException("来源编码已存在");
        }

        AiCrawlerSource entity = new AiCrawlerSource();
        BeanUtils.copyProperties(dto, entity);

        // 设置默认值
        if (entity.getStatus() == null) {
            entity.setStatus(AiCrawlerSource.Status.DISABLED);
        }
        if (entity.getAuthType() == null) {
            entity.setAuthType(AiCrawlerSource.AuthType.NONE);
        }
        if (entity.getCrawlInterval() == null) {
            entity.setCrawlInterval(1440); // 默认每天爬取一次
        }
        if (entity.getBatchSize() == null) {
            entity.setBatchSize(100);
        }
        if (entity.getRequestDelay() == null) {
            entity.setRequestDelay(1000L); // 默认1秒
        }
        if (entity.getTimeout() == null) {
            entity.setTimeout(30000L); // 默认30秒
        }
        if (entity.getRetryCount() == null) {
            entity.setRetryCount(3);
        }
        if (entity.getAiEnabled() == null) {
            entity.setAiEnabled(true);
        }
        if (entity.getTotalCrawledCount() == null) {
            entity.setTotalCrawledCount(0L);
        }

        boolean saved = this.save(entity);
        if (!saved) {
            throw new BusinessException("创建爬虫来源配置失败");
        }

        log.info("创建AI爬虫来源配置成功: id={}, sourceCode={}", entity.getId(), entity.getSourceCode());
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public AiCrawlerSource update(Long id, AiCrawlerSourceDTO dto) {
        AiCrawlerSource entity = this.getById(id);
        if (entity == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }

        // 检查来源编码唯一性(排除自身)
        if (existsBySourceCode(dto.getSourceCode(), id)) {
            throw new BusinessException("来源编码已存在");
        }

        // 更新字段
        entity.setSourceName(dto.getSourceName());
        entity.setSourceCode(dto.getSourceCode());
        entity.setSourceType(dto.getSourceType());
        entity.setRegionCode(dto.getRegionCode());
        entity.setTargetUrl(dto.getTargetUrl());
        entity.setApiBaseUrl(dto.getApiBaseUrl());
        entity.setAuthType(dto.getAuthType());
        entity.setAuthConfig(dto.getAuthConfig());
        entity.setCrawlInterval(dto.getCrawlInterval());
        entity.setBatchSize(dto.getBatchSize());
        entity.setHeadersConfig(dto.getHeadersConfig());
        entity.setRequestDelay(dto.getRequestDelay());
        entity.setTimeout(dto.getTimeout());
        entity.setRetryCount(dto.getRetryCount());
        entity.setStatus(dto.getStatus());
        entity.setAiEnabled(dto.getAiEnabled());
        entity.setAiModelConfig(dto.getAiModelConfig());
        entity.setRemark(dto.getRemark());

        boolean updated = this.updateById(entity);
        if (!updated) {
            throw new BusinessException("更新爬虫来源配置失败");
        }

        log.info("更新AI爬虫来源配置成功: id={}, sourceCode={}", id, entity.getSourceCode());
        return entity;
    }

    @Override
    public AiCrawlerSourceVO getDetail(Long id) {
        AiCrawlerSource entity = this.getById(id);
        if (entity == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }
        return convertToVO(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void enable(Long id) {
        AiCrawlerSource entity = this.getById(id);
        if (entity == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }

        entity.setStatus(AiCrawlerSource.Status.ENABLED);
        entity.setUpdateTime(LocalDateTime.now());
        this.updateById(entity);

        log.info("启用AI爬虫来源配置: id={}, sourceCode={}", id, entity.getSourceCode());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void disable(Long id) {
        AiCrawlerSource entity = this.getById(id);
        if (entity == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }

        entity.setStatus(AiCrawlerSource.Status.DISABLED);
        entity.setUpdateTime(LocalDateTime.now());
        this.updateById(entity);

        log.info("停用AI爬虫来源配置: id={}, sourceCode={}", id, entity.getSourceCode());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        AiCrawlerSource entity = this.getById(id);
        if (entity == null) {
            throw new BusinessException("爬虫来源配置不存在");
        }

        boolean removed = this.removeById(id);
        if (!removed) {
            throw new BusinessException("删除爬虫来源配置失败");
        }

        log.info("删除AI爬虫来源配置: id={}, sourceCode={}", id, entity.getSourceCode());
    }

    @Override
    public boolean existsBySourceCode(String sourceCode, Long excludeId) {
        LambdaQueryWrapper<AiCrawlerSource> wrapper = new LambdaQueryWrapper<AiCrawlerSource>()
                .eq(AiCrawlerSource::getSourceCode, sourceCode);

        if (excludeId != null) {
            wrapper.ne(AiCrawlerSource::getId, excludeId);
        }

        return this.count(wrapper) > 0;
    }

    /**
     * 转换为VO
     */
    private AiCrawlerSourceVO convertToVO(AiCrawlerSource entity) {
        AiCrawlerSourceVO vo = new AiCrawlerSourceVO();
        BeanUtils.copyProperties(entity, vo);
        // 创建人、更新人姓名需要关联查询，这里简化处理
        return vo;
    }
}
