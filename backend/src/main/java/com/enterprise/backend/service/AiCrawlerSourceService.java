package com.enterprise.backend.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.enterprise.backend.dto.AiCrawlerSourceDTO;
import com.enterprise.backend.dto.AiCrawlerSourceQueryDTO;
import com.enterprise.backend.entity.AiCrawlerSource;
import com.enterprise.backend.dto.AiCrawlerSourceVO;

/**
 * AI爬虫来源配置服务接口
 *
 * @author Enterprise Team
 */
public interface AiCrawlerSourceService extends IService<AiCrawlerSource> {

    /**
     * 分页查询爬虫来源配置
     *
     * @param query 查询条件
     * @return 分页结果
     */
    IPage<AiCrawlerSourceVO> pageQuery(AiCrawlerSourceQueryDTO query);

    /**
     * 创建爬虫来源配置
     *
     * @param dto 来源配置
     * @return 创建的记录
     */
    AiCrawlerSource create(AiCrawlerSourceDTO dto);

    /**
     * 更新爬虫来源配置
     *
     * @param id  来源ID
     * @param dto 来源配置
     * @return 更新后的记录
     */
    AiCrawlerSource update(Long id, AiCrawlerSourceDTO dto);

    /**
     * 根据ID查询详情
     *
     * @param id 来源ID
     * @return 来源详情
     */
    AiCrawlerSourceVO getDetail(Long id);

    /**
     * 启用爬虫来源
     *
     * @param id 来源ID
     */
    void enable(Long id);

    /**
     * 停用爬虫来源
     *
     * @param id 来源ID
     */
    void disable(Long id);

    /**
     * 删除爬虫来源配置
     *
     * @param id 来源ID
     */
    void delete(Long id);

    /**
     * 检查来源编码是否已存在
     *
     * @param sourceCode 来源编码
     * @param excludeId  排除的ID(用于更新时校验)
     * @return 是否已存在
     */
    boolean existsBySourceCode(String sourceCode, Long excludeId);
}
