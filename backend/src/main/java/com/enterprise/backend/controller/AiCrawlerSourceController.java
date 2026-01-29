package com.enterprise.backend.controller;

import com.enterprise.backend.dto.AiCrawlerSourceDTO;
import com.enterprise.backend.dto.AiCrawlerSourceQueryDTO;
import com.enterprise.backend.dto.AiCrawlerSourceVO;
import com.enterprise.backend.entity.AiCrawlerSource;
import com.enterprise.backend.common.result.PageResult;
import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.service.AiCrawlerSourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * AI爬虫来源配置控制器
 *
 * @author Enterprise Team
 */
@Tag(name = "AI爬虫来源配置", description = "配置各个平台的爬虫参数")
@RestController
@RequestMapping("/api/v1/ai-crawler-sources")
@RequiredArgsConstructor
public class AiCrawlerSourceController {

    private final AiCrawlerSourceService aiCrawlerSourceService;

    @Operation(summary = "分页查询爬虫来源配置")
    @GetMapping("/page")
    @PreAuthorize("hasAuthority('ai:crawler:list')")
    public Result<PageResult<AiCrawlerSourceVO>> pageQuery(AiCrawlerSourceQueryDTO query) {
        PageResult<AiCrawlerSourceVO> result = aiCrawlerSourceService.pageQuery(query);
        return Result.success(result);
    }

    @Operation(summary = "获取爬虫来源详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ai:crawler:query')")
    public Result<AiCrawlerSourceVO> getDetail(@PathVariable Long id) {
        AiCrawlerSourceVO vo = aiCrawlerSourceService.getDetail(id);
        return Result.success(vo);
    }

    @Operation(summary = "创建爬虫来源配置")
    @PostMapping
    @PreAuthorize("hasAuthority('ai:crawler:create')")
    public Result<AiCrawlerSource> create(@Valid @RequestBody AiCrawlerSourceDTO dto) {
        AiCrawlerSource entity = aiCrawlerSourceService.create(dto);
        return Result.success(entity);
    }

    @Operation(summary = "更新爬虫来源配置")
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ai:crawler:update')")
    public Result<AiCrawlerSource> update(@PathVariable Long id, @Valid @RequestBody AiCrawlerSourceDTO dto) {
        AiCrawlerSource entity = aiCrawlerSourceService.update(id, dto);
        return Result.success(entity);
    }

    @Operation(summary = "启用爬虫来源")
    @PutMapping("/{id}/enable")
    @PreAuthorize("hasAuthority('ai:crawler:update')")
    public Result<Void> enable(@PathVariable Long id) {
        aiCrawlerSourceService.enable(id);
        return Result.success();
    }

    @Operation(summary = "停用爬虫来源")
    @PutMapping("/{id}/disable")
    @PreAuthorize("hasAuthority('ai:crawler:update')")
    public Result<Void> disable(@PathVariable Long id) {
        aiCrawlerSourceService.disable(id);
        return Result.success();
    }

    @Operation(summary = "删除爬虫来源配置")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ai:crawler:delete')")
    public Result<Void> delete(@PathVariable Long id) {
        aiCrawlerSourceService.delete(id);
        return Result.success();
    }
}
