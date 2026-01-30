package com.enterprise.backend.common.cache;

import com.enterprise.backend.common.constant.CountryConstant;
import com.enterprise.backend.common.i18n.EnumI18nUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * 缓存服务
 *
 * 提供系统缓存管理功能:
 * - 枚举值缓存
 * - 国家/地区数据缓存
 * - 配置数据缓存
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CacheService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final EnumI18nUtil enumI18nUtil;

    /**
     * 缓存前缀
     */
    private static final String CACHE_PREFIX = "salesspec:";

    /**
     * 枚举缓存键
     */
    private static final String ENUM_CACHE_KEY = CACHE_PREFIX + "enum:";

    /**
     * 国家缓存键
     */
    private static final String COUNTRY_CACHE_KEY = CACHE_PREFIX + "country:";

    /**
     * 配置缓存键
     */
    private static final String CONFIG_CACHE_KEY = CACHE_PREFIX + "config:";

    /**
     * 默认缓存时间: 24小时
     */
    private static final Duration DEFAULT_TTL = Duration.ofHours(24);

    /**
     * 获取枚举值的多语言显示列表
     */
    @SuppressWarnings("unchecked")
    public <T extends Enum<T>> List<EnumI18nUtil.EnumDisplayItem<?>> getEnumDisplayList(Class<T> enumClass) {
        String cacheKey = ENUM_CACHE_KEY + enumClass.getSimpleName();
        try {
            Object cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                log.debug("枚举缓存命中: {}", cacheKey);
                return (List<EnumI18nUtil.EnumDisplayItem<?>>) cached;
            }
        } catch (Exception e) {
            log.warn("读取枚举缓存失败: {}", cacheKey, e);
        }

        // 缓存未命中,从数据库加载(枚举名作为 value)
        @SuppressWarnings("unchecked")
        List<EnumI18nUtil.EnumDisplayItem<?>> result = (List<EnumI18nUtil.EnumDisplayItem<?>>) (List<?>) enumI18nUtil.getEnumDisplayList(enumClass, Enum::name);
        if (result != null && !result.isEmpty()) {
            putEnumDisplayList(enumClass, result);
        }
        return result;
    }

    /**
     * 缓存枚举值显示列表
     */
    public <T extends Enum<T>> void putEnumDisplayList(Class<T> enumClass,
                                                        List<EnumI18nUtil.EnumDisplayItem<?>> list) {
        String cacheKey = ENUM_CACHE_KEY + enumClass.getSimpleName();
        try {
            redisTemplate.opsForValue().set(cacheKey, list, DEFAULT_TTL);
            log.debug("枚举缓存已更新: {}", cacheKey);
        } catch (Exception e) {
            log.warn("更新枚举缓存失败: {}", cacheKey, e);
        }
    }

    /**
     * 获取国家/地区列表
     */
    @SuppressWarnings("unchecked")
    public List<CountryConstant.CountryInfo> getCountryList() {
        String cacheKey = COUNTRY_CACHE_KEY + "list";
        try {
            Object cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                log.debug("国家列表缓存命中");
                return (List<CountryConstant.CountryInfo>) cached;
            }
        } catch (Exception e) {
            log.warn("读取国家列表缓存失败", e);
        }

        // 缓存未命中
        List<CountryConstant.CountryInfo> result = CountryConstant.COUNTRIES;
        if (result != null) {
            putCountryList(result);
        }
        return result;
    }

    /**
     * 缓存国家/地区列表
     */
    public void putCountryList(List<CountryConstant.CountryInfo> list) {
        String cacheKey = COUNTRY_CACHE_KEY + "list";
        try {
            redisTemplate.opsForValue().set(cacheKey, list, DEFAULT_TTL);
            log.debug("国家列表缓存已更新");
        } catch (Exception e) {
            log.warn("更新国家列表缓存失败", e);
        }
    }

    /**
     * 根据国家代码获取国家信息
     */
    @SuppressWarnings("unchecked")
    public CountryConstant.CountryInfo getCountryByCode(String code) {
        String cacheKey = COUNTRY_CACHE_KEY + "code:" + code.toUpperCase();
        try {
            Object cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                return (CountryConstant.CountryInfo) cached;
            }
        } catch (Exception e) {
            log.warn("读取国家缓存失败: {}", code, e);
        }

        CountryConstant.CountryInfo result = CountryConstant.getByCode(code);
        if (result != null) {
            putCountryByCode(code, result);
        }
        return result;
    }

    /**
     * 缓存单个国家信息
     */
    public void putCountryByCode(String code, CountryConstant.CountryInfo info) {
        String cacheKey = COUNTRY_CACHE_KEY + "code:" + code.toUpperCase();
        try {
            redisTemplate.opsForValue().set(cacheKey, info, DEFAULT_TTL);
        } catch (Exception e) {
            log.warn("更新国家缓存失败: {}", code, e);
        }
    }

    /**
     * 获取配置数据
     */
    @SuppressWarnings("unchecked")
    public <T> T getConfig(String configKey, Class<T> type) {
        String cacheKey = CONFIG_CACHE_KEY + configKey;
        try {
            Object cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                return (T) cached;
            }
        } catch (Exception e) {
            log.warn("读取配置缓存失败: {}", configKey, e);
        }
        return null;
    }

    /**
     * 缓存配置数据
     */
    public <T> void putConfig(String configKey, T value) {
        putConfig(configKey, value, DEFAULT_TTL);
    }

    /**
     * 缓存配置数据(自定义过期时间)
     */
    public <T> void putConfig(String configKey, T value, Duration ttl) {
        String cacheKey = CONFIG_CACHE_KEY + configKey;
        try {
            redisTemplate.opsForValue().set(cacheKey, value, ttl);
            log.debug("配置缓存已更新: {}", configKey);
        } catch (Exception e) {
            log.warn("更新配置缓存失败: {}", configKey, e);
        }
    }

    /**
     * 清除枚举缓存
     */
    public void clearEnumCache() {
        try {
            var keys = redisTemplate.keys(ENUM_CACHE_KEY + "*");
            if (keys != null && !keys.isEmpty()) {
                redisTemplate.delete(keys);
                log.info("枚举缓存已清除: {} 个键", keys.size());
            }
        } catch (Exception e) {
            log.warn("清除枚举缓存失败", e);
        }
    }

    /**
     * 清除国家缓存
     */
    public void clearCountryCache() {
        try {
            var keys = redisTemplate.keys(COUNTRY_CACHE_KEY + "*");
            if (keys != null && !keys.isEmpty()) {
                redisTemplate.delete(keys);
                log.info("国家缓存已清除: {} 个键", keys.size());
            }
        } catch (Exception e) {
            log.warn("清除国家缓存失败", e);
        }
    }

    /**
     * 清除配置缓存
     */
    public void clearConfigCache() {
        try {
            var keys = redisTemplate.keys(CONFIG_CACHE_KEY + "*");
            if (keys != null && !keys.isEmpty()) {
                redisTemplate.delete(keys);
                log.info("配置缓存已清除: {} 个键", keys.size());
            }
        } catch (Exception e) {
            log.warn("清除配置缓存失败", e);
        }
    }

    /**
     * 清除所有应用缓存
     */
    public void clearAllCache() {
        clearEnumCache();
        clearCountryCache();
        clearConfigCache();
        log.info("所有应用缓存已清除");
    }

    /**
     * 检查缓存健康状态
     */
    public boolean isHealthy() {
        try {
            redisTemplate.opsForValue().get(CACHE_PREFIX + "health");
            return true;
        } catch (Exception e) {
            log.warn("缓存服务不可用: {}", e.getMessage());
            return false;
        }
    }
}
