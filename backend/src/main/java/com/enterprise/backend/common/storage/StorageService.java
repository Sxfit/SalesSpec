package com.enterprise.backend.common.storage;

import com.enterprise.backend.common.storage.dto.UploadResult;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

/**
 * 存储服务接口
 *
 * 定义文件存储的通用操作
 *
 * @author Enterprise Team
 */
public interface StorageService {

    /**
     * 上传文件
     *
     * @param file   文件
     * @param path   存储路径
     * @return 上传结果
     */
    UploadResult upload(MultipartFile file, String path);

    /**
     * 上传文件(指定文件名)
     *
     * @param file        文件
     * @param path        存储路径
     * @param fileName    文件名
     * @return 上传结果
     */
    UploadResult upload(MultipartFile file, String path, String fileName);

    /**
     * 上传文件流
     *
     * @param inputStream 文件流
     * @param path        存储路径
     * @param fileName    文件名
     * @param contentType 内容类型
     * @return 上传结果
     */
    UploadResult upload(InputStream inputStream, String path, String fileName, String contentType);

    /**
     * 下载文件
     *
     * @param path 文件路径
     * @return 文件流
     * @throws IOException IO异常
     */
    InputStream download(String path) throws IOException;

    /**
     * 删除文件
     *
     * @param path 文件路径
     * @return 是否删除成功
     */
    boolean delete(String path);

    /**
     * 检查文件是否存在
     *
     * @param path 文件路径
     * @return 是否存在
     */
    boolean exists(String path);

    /**
     * 获取文件访问 URL
     *
     * @param path 文件路径
     * @return 访问 URL
     */
    String getUrl(String path);

    /**
     * 复制文件
     *
     * @param sourcePath 源路径
     * @param targetPath 目标路径
     * @return 是否复制成功
     */
    boolean copy(String sourcePath, String targetPath);

    /**
     * 移动文件
     *
     * @param sourcePath 源路径
     * @param targetPath 目标路径
     * @return 是否移动成功
     */
    boolean move(String sourcePath, String targetPath);

    /**
     * 获取文件大小
     *
     * @param path 文件路径
     * @return 文件大小(字节)
     */
    long getFileSize(String path);

    /**
     * 获取存储类型
     *
     * @return 存储类型
     */
    String getType();
}
