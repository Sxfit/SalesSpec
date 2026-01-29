package com.enterprise.backend.common.storage;

import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.common.storage.dto.UploadResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * 文件控制器
 *
 * 提供文件上传、下载、删除等 REST API
 *
 * @author Enterprise Team
 */
@Slf4j
@RestController
@RequestMapping("/files")
@Tag(name = "文件管理", description = "文件上传、下载、删除等操作")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;
    private final CdnService cdnService;
    private final StorageService storageService;

    /**
     * 上传品牌 Logo
     */
    @PostMapping("/logo")
    @Operation(summary = "上传品牌 Logo", description = "上传品牌 Logo 图片,支持 JPG/PNG/GIF,最大 5MB")
    public Result<UploadResult> uploadLogo(
            @Parameter(description = "Logo 文件")
            @RequestParam("file") MultipartFile file) {

        UploadResult result = fileService.uploadLogo(file);
        if (result.isSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    /**
     * 上传名片
     */
    @PostMapping("/card")
    @Operation(summary = "上传名片", description = "上传名片图片,支持 JPG/PNG/GIF,最大 5MB")
    public Result<UploadResult> uploadCard(
            @Parameter(description = "名片文件")
            @RequestParam("file") MultipartFile file) {

        UploadResult result = fileService.uploadCard(file);
        if (result.isSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    /**
     * 上传导入文件
     */
    @PostMapping("/import")
    @Operation(summary = "上传导入文件", description = "上传 Excel 导入文件,支持 .xlsx/.xls,最大 10MB")
    public Result<UploadResult> uploadImportFile(
            @Parameter(description = "导入文件")
            @RequestParam("file") MultipartFile file) {

        UploadResult result = fileService.uploadImportFile(file);
        if (result.isSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    /**
     * 上传通用文件
     */
    @PostMapping("/upload")
    @Operation(summary = "上传通用文件", description = "上传通用文件,最大 10MB")
    public Result<UploadResult> uploadFile(
            @Parameter(description = "文件")
            @RequestParam("file") MultipartFile file,
            @Parameter(description = "存储目录")
            @RequestParam(value = "directory", required = false, defaultValue = "common/") String directory) {

        UploadResult result = fileService.uploadFile(
                file, directory,
                StorageConstant.MAX_FILE_SIZE,
                StorageConstant.ALLOWED_IMAGE_TYPES
        );
        if (result.isSuccess()) {
            return Result.success(result);
        } else {
            return Result.error(result.getErrorMessage());
        }
    }

    /**
     * 下载文件
     */
    @GetMapping("/download/**")
    @Operation(summary = "下载文件", description = "根据文件路径下载文件")
    public ResponseEntity<Resource> downloadFile(
            @Parameter(description = "文件路径")
            @RequestHeader(value = "X-File-Path") String path) {

        try {
            InputStream inputStream = fileService.download(path);
            String filename = path.substring(path.lastIndexOf("/") + 1);

            Resource resource = new InputStreamResource(inputStream);

            HttpHeaders headers = new HttpHeaders();
            headers.add(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=" + URLEncoder.encode(filename, StandardCharsets.UTF_8));
            headers.add(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, must-revalidate");
            headers.add(HttpHeaders.PRAGMA, "no-cache");
            headers.add(HttpHeaders.EXPIRES, "0");

            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(resource);
        } catch (Exception e) {
            log.error("文件下载失败: {}", path, e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * 预览图片
     */
    @GetMapping("/preview/**")
    @Operation(summary = "预览图片", description = "预览图片文件")
    public ResponseEntity<Resource> previewImage(
            @Parameter(description = "文件路径")
            @RequestHeader(value = "X-File-Path") String path) {

        try {
            if (!fileService.exists(path)) {
                return ResponseEntity.notFound().build();
            }

            InputStream inputStream = fileService.download(path);
            Resource resource = new InputStreamResource(inputStream);

            return ResponseEntity.ok()
                    .contentType(MediaType.IMAGE_JPEG) // 根据实际类型调整
                    .cacheControl(org.springframework.http.CacheControl.noCache())
                    .body(resource);
        } catch (Exception e) {
            log.error("图片预览失败: {}", path, e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * 获取文件访问 URL
     */
    @GetMapping("/url")
    @Operation(summary = "获取文件访问 URL", description = "根据文件路径获取访问 URL(包含 CDN)")
    public Result<String> getFileUrl(
            @Parameter(description = "文件路径")
            @RequestParam("path") String path) {

        String url = fileService.getUrl(path);

        // 如果启用 CDN,返回 CDN URL
        if (cdnService.getCacheStatus(path).isCached() || StorageConstant.getCategory(
                storageService.getType()) != null) {
            url = cdnService.getCdnUrl(url);
        }

        return Result.success(url);
    }

    /**
     * 删除文件
     */
    @DeleteMapping
    @Operation(summary = "删除文件", description = "根据文件路径删除文件")
    public Result<Void> deleteFile(
            @Parameter(description = "文件路径")
            @RequestParam("path") String path) {

        boolean success = fileService.delete(path);
        if (success) {
            // 刷新 CDN 缓存
            cdnService.refreshCache(fileService.getUrl(path));
            return Result.success();
        } else {
            return Result.error("文件删除失败");
        }
    }

    /**
     * 检查文件是否存在
     */
    @GetMapping("/exists")
    @Operation(summary = "检查文件是否存在", description = "检查文件是否存在")
    public Result<Boolean> exists(
            @Parameter(description = "文件路径")
            @RequestParam("path") String path) {

        return Result.success(fileService.exists(path));
    }

    /**
     * 刷新 CDN 缓存
     */
    @PostMapping("/cdn/refresh")
    @Operation(summary = "刷新 CDN 缓存", description = "刷新指定 URL 的 CDN 缓存")
    public Result<Void> refreshCdnCache(
            @Parameter(description = "URL 列表")
            @RequestBody java.util.List<String> urls) {

        boolean success = cdnService.refreshCache(urls);
        if (success) {
            return Result.success();
        } else {
            return Result.error("CDN 缓存刷新失败");
        }
    }

    /**
     * 预热 CDN 缓存
     */
    @PostMapping("/cdn/preload")
    @Operation(summary = "预热 CDN 缓存", description = "预热指定 URL 的 CDN 缓存")
    public Result<Void> preloadCdnCache(
            @Parameter(description = "URL 列表")
            @RequestBody java.util.List<String> urls) {

        boolean success = cdnService.preloadCache(urls);
        if (success) {
            return Result.success();
        } else {
            return Result.error("CDN 缓存预热失败");
        }
    }
}
