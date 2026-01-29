package com.enterprise.backend.common.storage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * CDN 服务
 *
 * 提供 CDN 缓存刷新、URL 签名、缓存预热等功能
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CdnService {

    private final StorageProperties storageProperties;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    /**
     * CDN 缓存(内存缓存)
     */
    private final Map<String, CdnCacheEntry> cdnCache = new ConcurrentHashMap<>();

    /**
     * 获取 CDN 加速 URL
     *
     * @param originUrl 原始 URL
     * @return CDN 加速 URL
     */
    public String getCdnUrl(String originUrl) {
        if (!storageProperties.getCdn().isEnabled()) {
            return originUrl;
        }

        String cdnDomain = storageProperties.getCdn().getDomain();
        if (cdnDomain == null || cdnDomain.isEmpty()) {
            return originUrl;
        }

        // 从原始 URL 提取路径
        String path = extractPath(originUrl);
        if (path == null) {
            return originUrl;
        }

        // 构建 CDN URL
        if (cdnDomain.endsWith("/")) {
            cdnDomain = cdnDomain.substring(0, cdnDomain.length() - 1);
        }

        return cdnDomain + path;
    }

    /**
     * 获取带签名的 CDN URL
     *
     * @param originUrl 原始 URL
     * @param expires   过期时间(秒)
     * @return 带签名的 URL
     */
    public String getSignedCdnUrl(String originUrl, long expires) {
        String cdnUrl = getCdnUrl(originUrl);

        if (!storageProperties.getCdn().isEnabled()) {
            return cdnUrl;
        }

        // TODO: 实现 URL 签名逻辑
        // 1. 获取签名密钥
        // 2. 计算签名
        // 3. 添加签名参数

        return cdnUrl;
    }

    /**
     * 刷新 CDN 缓存
     *
     * @param urls URL 列表
     * @return 是否刷新成功
     */
    public boolean refreshCache(java.util.List<String> urls) {
        if (!storageProperties.getCdn().isEnabled()) {
            log.info("CDN 未启用,跳过缓存刷新");
            return true;
        }

        String provider = storageProperties.getCdn().getProvider();
        log.info("刷新 CDN 缓存: provider={}, count={}", provider, urls.size());

        try {
            return switch (provider) {
                case "cloudflare" -> refreshCloudflare(urls);
                case "aliyun" -> refreshAliyun(urls);
                case "tencent" -> refreshTencent(urls);
                default -> refreshCustom(urls);
            };
        } catch (Exception e) {
            log.error("CDN 缓存刷新失败", e);
            return false;
        }
    }

    /**
     * 刷新单个 URL
     *
     * @param url URL
     * @return 是否刷新成功
     */
    public boolean refreshCache(String url) {
        return refreshCache(java.util.List.of(url));
    }

    /**
     * 预热 CDN 缓存
     *
     * @param urls URL 列表
     * @return 是否预热成功
     */
    public boolean preloadCache(java.util.List<String> urls) {
        if (!storageProperties.getCdn().isEnabled()) {
            log.info("CDN 未启用,跳过缓存预热");
            return true;
        }

        log.info("预热 CDN 缓存: count={}", urls.size());

        // 模拟预热(实际需要调用 CDN API)
        for (String url : urls) {
            cdnCache.put(url, new CdnCacheEntry(url, System.currentTimeMillis()));
        }

        return true;
    }

    /**
     * 获取缓存状态
     *
     * @param url URL
     * @return 缓存状态
     */
    public CdnCacheStatus getCacheStatus(String url) {
        CdnCacheEntry entry = cdnCache.get(url);
        if (entry == null) {
            return new CdnCacheStatus(url, false, 0);
        }

        long cacheTime = System.currentTimeMillis() - entry.getCacheTime();
        long expires = storageProperties.getCdn().getCacheExpires() * 1000L;

        return new CdnCacheStatus(url, cacheTime < expires, cacheTime);
    }

    /**
     * 刷新 Cloudflare CDN
     */
    private boolean refreshCloudflare(java.util.List<String> urls) {
        // TODO: 实现 Cloudflare API 调用
        log.info("Cloudflare CDN 刷新: {}", urls);
        return true;
    }

    /**
     * 刷新阿里云 CDN
     */
    private boolean refreshAliyun(java.util.List<String> urls) {
        // TODO: 实现阿里云 CDN API 调用
        log.info("阿里云 CDN 刷新: {}", urls);
        return true;
    }

    /**
     * 刷新腾讯云 CDN
     */
    private boolean refreshTencent(java.util.List<String> urls) {
        // TODO: 实现腾讯云 CDN API 调用
        log.info("腾讯云 CDN 刷新: {}", urls);
        return true;
    }

    /**
     * 自定义 CDN 刷新(简单实现)
     */
    private boolean refreshCustom(java.util.List<String> urls) {
        // 简单实现: 发送刷新请求
        for (String url : urls) {
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .method("PURGE", HttpRequest.BodyPublishers.noBody())
                        .build();
                // httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                log.debug("刷新 URL: {}", url);
            } catch (Exception e) {
                log.warn("刷新 URL 失败: {}", url, e);
            }
        }
        return true;
    }

    /**
     * 从 URL 提取路径
     */
    private String extractPath(String url) {
        if (url == null || url.isEmpty()) {
            return null;
        }

        try {
            URI uri = URI.create(url);
            return uri.getPath();
        } catch (Exception e) {
            // 尝试直接解析
            int index = url.indexOf("/files/");
            if (index >= 0) {
                return url.substring(index);
            }
            return url;
        }
    }

    /**
     * CDN 缓存条目
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class CdnCacheEntry {
        private String url;
        private long cacheTime;
    }

    /**
     * CDN 缓存状态
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class CdnCacheStatus {
        private String url;
        private boolean cached;
        private long cacheAgeMs;
    }
}
