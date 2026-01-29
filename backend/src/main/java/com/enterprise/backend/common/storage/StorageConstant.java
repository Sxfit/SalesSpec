package com.enterprise.backend.common.storage;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.Set;

/**
 * 文件存储常量
 *
 * @author Enterprise Team
 */
public class StorageConstant {

    // ==================== 允许的文件类型 ====================

    /**
     * 允许的图片类型
     */
    public static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"
    );

    /**
     * 允许的文档类型
     */
    public static final Set<String> ALLOWED_DOCUMENT_TYPES = Set.of(
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "text/plain",
            "text/csv",
            "application/zip",
            "application/x-zip-compressed"
    );

    /**
     * 允许的Excel类型
     */
    public static final Set<String> ALLOWED_EXCEL_TYPES = Set.of(
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    /**
     * 允许的文件扩展名
     */
    public static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "gif", "webp", "svg",
            "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
            "txt", "csv", "zip"
    );

    // ==================== 文件大小限制 ====================

    /**
     * 单文件最大大小: 10MB
     */
    public static final long MAX_FILE_SIZE = 10 * 1024 * 1024L;

    /**
     * 导入文件最大大小: 10MB
     */
    public static final long MAX_IMPORT_FILE_SIZE = 10 * 1024 * 1024L;

    /**
     * Logo 文件最大大小: 5MB
     */
    public static final long MAX_LOGO_FILE_SIZE = 5 * 1024 * 1024L;

    /**
     * 名片文件最大大小: 5MB
     */
    public static final long MAX_CARD_FILE_SIZE = 5 * 1024 * 1024L;

    /**
     * 批量导入文件数量限制
     */
    public static final int MAX_IMPORT_FILES = 3;

    /**
     * 批量导入数据条数限制
     */
    public static final int MAX_IMPORT_RECORDS = 5000;

    /**
     * 导出数据条数限制
     */
    public static final int MAX_EXPORT_RECORDS = 100000;

    // ==================== 存储目录 ====================

    /**
     * 线索相关文件目录
     */
    public static final String LEAD_DIR = "leads/";

    /**
     * 品牌Logo目录
     */
    public static final String LOGO_DIR = "logo/";

    /**
     * 名片目录
     */
    public static final String CARD_DIR = "card/";

    /**
     * 导入文件目录
     */
    public static final String IMPORT_DIR = "import/";

    /**
     * 导出文件目录
     */
    public static final String EXPORT_DIR = "export/";

    /**
     * 临时文件目录
     */
    public static final String TEMP_DIR = "temp/";

    // ==================== 图片尺寸限制 ====================

    /**
     * Logo 最大宽度
     */
    public static final int LOGO_MAX_WIDTH = 500;

    /**
     * Logo 最大高度
     */
    public static final int LOGO_MAX_HEIGHT = 500;

    /**
     * 名片最大宽度
     */
    public static final int CARD_MAX_WIDTH = 800;

    /**
     * 名片最大高度
     */
    public static final int CARD_MAX_HEIGHT = 600;

    /**
     * 缩略图尺寸
     */
    public static final int THUMBNAIL_SIZE = 200;

    // ==================== 分页配置 ====================

    /**
     * 默认每页条数
     */
    public static final int DEFAULT_PAGE_SIZE = 20;

    /**
     * 可选每页条数
     */
    public static final List<Integer> PAGE_SIZES = List.of(20, 50, 100, 200, 1000);

    /**
     * 最大每页条数
     */
    public static final int MAX_PAGE_SIZE = 1000;

    // ==================== 文件分类枚举 ====================

    /**
     * 文件分类
     */
    @Getter
    @AllArgsConstructor
    public static enum FileCategory {
        /**
         * 图片
         */
        IMAGE("image", "图片"),

        /**
         * 文档
         */
        DOCUMENT("document", "文档"),

        /**
         * 压缩包
         */
        ARCHIVE("archive", "压缩包"),

        /**
         * 其他
         */
        OTHER("other", "其他");

        private final String code;
        private final String name;
    }

    /**
     * 根据 MIME 类型获取文件分类
     *
     * @param mimeType MIME 类型
     * @return 文件分类
     */
    public static FileCategory getCategory(String mimeType) {
        if (mimeType == null) {
            return FileCategory.OTHER;
        }

        if (ALLOWED_IMAGE_TYPES.contains(mimeType)) {
            return FileCategory.IMAGE;
        }

        if (ALLOWED_DOCUMENT_TYPES.contains(mimeType)) {
            return FileCategory.DOCUMENT;
        }

        if (mimeType.contains("zip") || mimeType.contains("compressed")) {
            return FileCategory.ARCHIVE;
        }

        return FileCategory.OTHER;
    }

    /**
     * 判断是否为图片类型
     *
     * @param mimeType MIME 类型
     * @return 是否为图片
     */
    public static boolean isImage(String mimeType) {
        return ALLOWED_IMAGE_TYPES.contains(mimeType);
    }

    /**
     * 判断是否为 Excel 类型
     *
     * @param mimeType MIME 类型
     * @return 是否为 Excel
     */
    public static boolean isExcel(String mimeType) {
        return ALLOWED_EXCEL_TYPES.contains(mimeType);
    }

    /**
     * 判断文件大小是否超过限制
     *
     * @param size     文件大小
     * @param maxSize  最大限制
     * @return 是否超过限制
     */
    public static boolean isOverSize(long size, long maxSize) {
        return size > maxSize;
    }

    /**
     * 获取文件扩展名
     *
     * @param filename 文件名
     * @return 扩展名(小写)
     */
    public static String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    /**
     * 生成新的文件名
     *
     * @param originalFilename 原始文件名
     * @param prefix           前缀
     * @return 新的文件名
     */
    public static String generateFileName(String originalFilename, String prefix) {
        String extension = getExtension(originalFilename);
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int) (Math.random() * 10000));

        StringBuilder sb = new StringBuilder();
        if (prefix != null && !prefix.isEmpty()) {
            sb.append(prefix).append("-");
        }
        sb.append(timestamp).append("-").append(random);

        if (!extension.isEmpty()) {
            sb.append(".").append(extension);
        }

        return sb.toString();
    }
}
