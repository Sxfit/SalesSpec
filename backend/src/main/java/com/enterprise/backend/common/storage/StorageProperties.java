package com.enterprise.backend.common.storage;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 存储配置属性
 *
 * 支持本地存储和云存储(阿里云OSS、AWS S3等)
 * 通过 @EnableConfigurationProperties(StorageProperties.class) 注册，不使用 @Configuration 避免 CGLIB 增强导致启动 NPE。
 *
 * @author Enterprise Team
 */
@Data
@ConfigurationProperties(prefix = "storage")
public class StorageProperties {

    /**
     * 存储类型: local, aliyun-oss, aws-s3, minio
     */
    private String type = "local";

    /**
     * 本地存储配置
     */
    private LocalConfig local = new LocalConfig();

    /**
     * 阿里云 OSS 配置
     */
    private AliyunConfig aliyun = new AliyunConfig();

    /**
     * AWS S3 配置
     */
    private S3Config s3 = new S3Config();

    /**
     * MinIO 配置
     */
    private MinioConfig minio = new MinioConfig();

    /**
     * CDN 配置
     */
    private CdnConfig cdn = new CdnConfig();

    /**
     * 本地存储配置
     */
    @Data
    public static class LocalConfig {
        /**
         * 存储根目录
         */
        private String rootPath = "/data/storage";

        /**
         * 访问基础URL
         */
        private String baseUrl = "http://localhost:8080/files";
    }

    /**
     * 阿里云 OSS 配置
     */
    @Data
    public static class AliyunConfig {
        /**
         * Endpoint
         */
        private String endpoint;

        /**
         * AccessKey ID
         */
        private String accessKeyId;

        /**
         * AccessKey Secret
         */
        private String accessKeySecret;

        /**
         * Bucket 名称
         */
        private String bucketName;

        /**
         * 区域
         */
        private String region = "cn-shanghai";

        /**
         * 访问域名
         */
        private String domain;
    }

    /**
     * AWS S3 配置
     */
    @Data
    public static class S3Config {
        /**
         * Endpoint
         */
        private String endpoint;

        /**
         * Access Key
         */
        private String accessKey;

        /**
         * Secret Key
         */
        private String secretKey;

        /**
         * Bucket 名称
         */
        private String bucketName;

        /**
         * 区域
         */
        private String region = "us-east-1";

        /**
         * 访问域名
         */
        private String domain;
    }

    /**
     * MinIO 配置
     */
    @Data
    public static class MinioConfig {
        /**
         * Endpoint
         */
        private String endpoint;

        /**
         * Access Key
         */
        private String accessKey;

        /**
         * Secret Key
         */
        private String secretKey;

        /**
         * Bucket 名称
         */
        private String bucketName = "sales-spec";
    }

    /**
     * CDN 配置
     */
    @Data
    public static class CdnConfig {
        /**
         * 是否启用 CDN
         */
        private boolean enabled = false;

        /**
         * CDN 域名
         */
        private String domain;

        /**
         * CDN 服务商: cloudflare, aliyun, tencent, custom
         */
        private String provider = "custom";

        /**
         * 缓存过期时间(秒)
         */
        private int cacheExpires = 86400;

        /**
         * 是否启用 HTTPS
         */
        private boolean https = true;
    }
}
