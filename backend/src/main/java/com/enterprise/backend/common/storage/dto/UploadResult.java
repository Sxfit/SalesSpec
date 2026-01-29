package com.enterprise.backend.common.storage.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 文件上传结果
 *
 * @author Enterprise Team
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UploadResult {

    /**
     * 是否成功
     */
    private boolean success;

    /**
     * 文件访问路径
     */
    private String path;

    /**
     * 文件访问 URL
     */
    private String url;

    /**
     * 原始文件名
     */
    private String originalFilename;

    /**
     * 生成的文件名
     */
    private String filename;

    /**
     * 文件大小(字节)
     */
    private long size;

    /**
     * 文件类型(MIME)
     */
    private String contentType;

    /**
     * 文件扩展名
     */
    private String extension;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 创建成功的结果
     */
    public static UploadResult success(String path, String url, String originalFilename,
                                        String filename, long size, String contentType) {
        return UploadResult.builder()
                .success(true)
                .path(path)
                .url(url)
                .originalFilename(originalFilename)
                .filename(filename)
                .size(size)
                .contentType(contentType)
                .extension(getExtension(filename))
                .build();
    }

    /**
     * 创建失败的结果
     */
    public static UploadResult fail(String errorMessage) {
        return UploadResult.builder()
                .success(false)
                .errorMessage(errorMessage)
                .build();
    }

    private static String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }
}
