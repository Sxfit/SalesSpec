package com.enterprise.backend.common.storage;

import com.enterprise.backend.common.storage.dto.UploadResult;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * 本地存储服务实现
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@ConditionalOnProperty(name = "storage.type", havingValue = "local", matchIfMissing = true)
@RequiredArgsConstructor
public class LocalStorageService implements StorageService {

    private final StorageProperties storageProperties;

    private Path rootPath;

    @PostConstruct
    public void init() {
        rootPath = Paths.get(storageProperties.getLocal().getRootPath());
        try {
            Files.createDirectories(rootPath);
            log.info("本地存储初始化成功: {}", rootPath.toAbsolutePath());
        } catch (IOException e) {
            log.error("本地存储初始化失败", e);
            throw new RuntimeException("Could not initialize storage", e);
        }
    }

    @Override
    public UploadResult upload(MultipartFile file, String path) {
        String filename = StringUtils.cleanPath(file.getOriginalFilename());
        return upload(file, path, filename);
    }

    @Override
    public UploadResult upload(MultipartFile file, String path, String fileName) {
        try {
            // 验证文件
            if (file.isEmpty()) {
                return UploadResult.fail("文件不能为空");
            }

            String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
            String generatedFileName = StorageConstant.generateFileName(originalFilename, null);

            // 构建完整路径
            String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
            String fullPath = path + datePath + "/";
            Path targetPath = rootPath.resolve(fullPath).resolve(generatedFileName);

            // 创建目录
            Files.createDirectories(targetPath.getParent());

            // 复制文件
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            // 构建访问 URL
            String accessUrl = buildAccessUrl(fullPath, generatedFileName);

            log.info("文件上传成功: {}", targetPath);

            return UploadResult.success(
                    fullPath + generatedFileName,
                    accessUrl,
                    originalFilename,
                    generatedFileName,
                    file.getSize(),
                    file.getContentType()
            );
        } catch (IOException e) {
            log.error("文件上传失败", e);
            return UploadResult.fail("文件上传失败: " + e.getMessage());
        }
    }

    @Override
    public UploadResult upload(InputStream inputStream, String path, String fileName, String contentType) {
        try {
            String generatedFileName = StorageConstant.generateFileName(fileName, null);

            // 构建完整路径
            String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM/dd"));
            String fullPath = path + datePath + "/";
            Path targetPath = rootPath.resolve(fullPath).resolve(generatedFileName);

            // 创建目录
            Files.createDirectories(targetPath.getParent());

            // 复制文件
            Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);

            // 构建访问 URL
            String accessUrl = buildAccessUrl(fullPath, generatedFileName);

            log.info("文件上传成功: {}", targetPath);

            return UploadResult.success(
                    fullPath + generatedFileName,
                    accessUrl,
                    fileName,
                    generatedFileName,
                    Files.size(targetPath),
                    contentType
            );
        } catch (IOException e) {
            log.error("文件上传失败", e);
            return UploadResult.fail("文件上传失败: " + e.getMessage());
        }
    }

    @Override
    public InputStream download(String path) throws IOException {
        Path targetPath = rootPath.resolve(path);
        if (!Files.exists(targetPath)) {
            throw new IOException("文件不存在: " + path);
        }
        return Files.newInputStream(targetPath);
    }

    @Override
    public boolean delete(String path) {
        try {
            Path targetPath = rootPath.resolve(path);
            boolean result = Files.deleteIfExists(targetPath);
            if (result) {
                log.info("文件删除成功: {}", path);
            } else {
                log.warn("文件不存在: {}", path);
            }
            return result;
        } catch (IOException e) {
            log.error("文件删除失败: {}", path, e);
            return false;
        }
    }

    @Override
    public boolean exists(String path) {
        Path targetPath = rootPath.resolve(path);
        return Files.exists(targetPath);
    }

    @Override
    public String getUrl(String path) {
        return buildAccessUrl("", path);
    }

    @Override
    public boolean copy(String sourcePath, String targetPath) {
        try {
            Path source = rootPath.resolve(sourcePath);
            Path target = rootPath.resolve(targetPath);

            if (!Files.exists(source)) {
                log.warn("源文件不存在: {}", sourcePath);
                return false;
            }

            Files.createDirectories(target.getParent());
            Files.copy(source, target, StandardCopyOption.REPLACE_EXISTING);

            log.info("文件复制成功: {} -> {}", sourcePath, targetPath);
            return true;
        } catch (IOException e) {
            log.error("文件复制失败", e);
            return false;
        }
    }

    @Override
    public boolean move(String sourcePath, String targetPath) {
        try {
            Path source = rootPath.resolve(sourcePath);
            Path target = rootPath.resolve(targetPath);

            if (!Files.exists(source)) {
                log.warn("源文件不存在: {}", sourcePath);
                return false;
            }

            Files.createDirectories(target.getParent());
            Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);

            log.info("文件移动成功: {} -> {}", sourcePath, targetPath);
            return true;
        } catch (IOException e) {
            log.error("文件移动失败", e);
            return false;
        }
    }

    @Override
    public long getFileSize(String path) {
        try {
            Path targetPath = rootPath.resolve(path);
            return Files.size(targetPath);
        } catch (IOException e) {
            log.error("获取文件大小失败: {}", path, e);
            return -1;
        }
    }

    @Override
    public String getType() {
        return "local";
    }

    /**
     * 构建访问 URL
     */
    private String buildAccessUrl(String path, String filename) {
        String baseUrl = storageProperties.getLocal().getBaseUrl();
        if (!baseUrl.endsWith("/")) {
            baseUrl += "/";
        }
        return baseUrl + path + filename;
    }
}
