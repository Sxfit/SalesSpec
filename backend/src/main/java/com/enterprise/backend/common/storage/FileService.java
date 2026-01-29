package com.enterprise.backend.common.storage;

import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.common.storage.dto.UploadResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.Set;

/**
 * 文件上传服务
 *
 * 提供统一的文件上传接口,
 * 支持文件验证、格式转换、CDN 加速
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FileService {

    private final StorageService storageService;

    /**
     * 上传图片
     *
     * @param file     文件
     * @param directory 存储目录
     * @return 上传结果
     */
    public UploadResult uploadImage(MultipartFile file, String directory) {
        // 验证文件类型
        String contentType = file.getContentType();
        if (contentType == null || !StorageConstant.isImage(contentType)) {
            return UploadResult.fail("不支持的文件类型,仅支持 JPG/PNG/GIF/WEBP");
        }

        // 验证文件大小
        if (StorageConstant.isOverSize(file.getSize(), StorageConstant.MAX_LOGO_FILE_SIZE)) {
            return UploadResult.fail("文件大小超过限制,最大 " + (StorageConstant.MAX_LOGO_FILE_SIZE / 1024 / 1024) + "MB");
        }

        return storageService.upload(file, directory);
    }

    /**
     * 上传品牌 Logo
     *
     * @param file 文件
     * @return 上传结果
     */
    public UploadResult uploadLogo(MultipartFile file) {
        return uploadImage(file, StorageConstant.LOGO_DIR);
    }

    /**
     * 上传名片
     *
     * @param file 文件
     * @return 上传结果
     */
    public UploadResult uploadCard(MultipartFile file) {
        // 验证文件类型
        String contentType = file.getContentType();
        if (contentType == null || !StorageConstant.isImage(contentType)) {
            return UploadResult.fail("不支持的文件类型,仅支持 JPG/PNG/GIF");
        }

        // 验证文件大小
        if (StorageConstant.isOverSize(file.getSize(), StorageConstant.MAX_CARD_FILE_SIZE)) {
            return UploadResult.fail("文件大小超过限制,最大 " + (StorageConstant.MAX_CARD_FILE_SIZE / 1024 / 1024) + "MB");
        }

        return storageService.upload(file, StorageConstant.CARD_DIR);
    }

    /**
     * 上传导入文件
     *
     * @param file 文件
     * @return 上传结果
     */
    public UploadResult uploadImportFile(MultipartFile file) {
        // 验证文件类型
        String contentType = file.getContentType();
        String originalFilename = file.getOriginalFilename();
        String extension = StorageConstant.getExtension(originalFilename);

        // 支持 .xlsx, .xls
        if (!"xlsx".equals(extension) && !"xls".equals(extension)) {
            return UploadResult.fail("不支持的文件格式,仅支持 Excel 文件(.xlsx, .xls)");
        }

        // 验证文件大小
        if (StorageConstant.isOverSize(file.getSize(), StorageConstant.MAX_IMPORT_FILE_SIZE)) {
            return UploadResult.fail("文件大小超过限制,最大 " + (StorageConstant.MAX_IMPORT_FILE_SIZE / 1024 / 1024) + "MB");
        }

        return storageService.upload(file, StorageConstant.IMPORT_DIR);
    }

    /**
     * 上传通用文件
     *
     * @param file     文件
     * @param directory 存储目录
     * @param maxSize   最大大小(字节)
     * @param allowedTypes 允许的文件类型
     * @return 上传结果
     */
    public UploadResult uploadFile(MultipartFile file, String directory, long maxSize, Set<String> allowedTypes) {
        // 验证文件
        if (file.isEmpty()) {
            return UploadResult.fail("文件不能为空");
        }

        // 验证文件大小
        if (StorageConstant.isOverSize(file.getSize(), maxSize)) {
            return UploadResult.fail("文件大小超过限制,最大 " + (maxSize / 1024 / 1024) + "MB");
        }

        // 验证文件类型
        String contentType = file.getContentType();
        if (contentType != null && !allowedTypes.isEmpty() && !allowedTypes.contains(contentType)) {
            return UploadResult.fail("不支持的文件类型");
        }

        return storageService.upload(file, directory);
    }

    /**
     * 上传文件流
     *
     * @param inputStream 文件流
     * @param filename    文件名
     * @param contentType 内容类型
     * @param directory   存储目录
     * @return 上传结果
     */
    public UploadResult uploadStream(InputStream inputStream, String filename, String contentType, String directory) {
        return storageService.upload(inputStream, directory, filename, contentType);
    }

    /**
     * 下载文件
     *
     * @param path 文件路径
     * @return 文件流
     */
    public InputStream download(String path) {
        try {
            return storageService.download(path);
        } catch (IOException e) {
            throw new BusinessException("文件下载失败: " + e.getMessage());
        }
    }

    /**
     * 删除文件
     *
     * @param path 文件路径
     * @return 是否删除成功
     */
    public boolean delete(String path) {
        if (path == null || path.isEmpty()) {
            return false;
        }
        return storageService.delete(path);
    }

    /**
     * 检查文件是否存在
     *
     * @param path 文件路径
     * @return 是否存在
     */
    public boolean exists(String path) {
        if (path == null || path.isEmpty()) {
            return false;
        }
        return storageService.exists(path);
    }

    /**
     * 获取文件访问 URL
     *
     * @param path 文件路径
     * @return 访问 URL
     */
    public String getUrl(String path) {
        if (path == null || path.isEmpty()) {
            return null;
        }
        return storageService.getUrl(path);
    }

    /**
     * 复制文件
     *
     * @param sourcePath 源路径
     * @param targetPath 目标路径
     * @return 是否复制成功
     */
    public boolean copy(String sourcePath, String targetPath) {
        return storageService.copy(sourcePath, targetPath);
    }

    /**
     * 移动文件
     *
     * @param sourcePath 源路径
     * @param targetPath 目标路径
     * @return 是否移动成功
     */
    public boolean move(String sourcePath, String targetPath) {
        return storageService.move(sourcePath, targetPath);
    }

    /**
     * 获取文件大小
     *
     * @param path 文件路径
     * @return 文件大小(字节)
     */
    public long getFileSize(String path) {
        return storageService.getFileSize(path);
    }

    /**
     * 验证文件类型
     *
     * @param file 文件
     * @param allowedTypes 允许的类型
     * @return 是否合法
     */
    public boolean validateFileType(MultipartFile file, Set<String> allowedTypes) {
        if (file == null || file.isEmpty()) {
            return false;
        }

        String contentType = file.getContentType();
        return contentType != null && allowedTypes.contains(contentType);
    }

    /**
     * 验证文件大小
     *
     * @param file    文件
     * @param maxSize 最大大小
     * @return 是否合法
     */
    public boolean validateFileSize(MultipartFile file, long maxSize) {
        if (file == null || file.isEmpty()) {
            return false;
        }
        return !StorageConstant.isOverSize(file.getSize(), maxSize);
    }
}
