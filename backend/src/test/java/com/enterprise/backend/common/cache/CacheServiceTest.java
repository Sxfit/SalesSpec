package com.enterprise.backend.common.cache;

import com.enterprise.backend.common.constant.CountryConstant;
import com.enterprise.backend.common.i18n.EnumI18nUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * 缓存服务测试
 *
 * @author Enterprise Team
 */
@ExtendWith(MockitoExtension.class)
class CacheServiceTest {

    @Mock
    private RedisTemplate<String, Object> redisTemplate;

    @Mock
    private ValueOperations<String, Object> valueOperations;

    @Mock
    private EnumI18nUtil enumI18nUtil;

    private CacheService cacheService;

    @BeforeEach
    void setUp() {
        cacheService = new CacheService(redisTemplate, enumI18nUtil);
    }

    @Nested
    @DisplayName("缓存健康检查测试")
    class HealthCheckTest {

        @Test
        @DisplayName("测试缓存服务健康状态 - 正常")
        void testCacheHealthy() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            when(valueOperations.get(anyString())).thenReturn(null);

            assertTrue(cacheService.isHealthy());
        }

        @Test
        @DisplayName("测试缓存服务健康状态 - 异常")
        void testCacheUnhealthy() {
            when(redisTemplate.opsForValue()).thenThrow(new RuntimeException("Redis connection failed"));

            assertFalse(cacheService.isHealthy());
        }
    }

    @Nested
    @DisplayName("枚举缓存测试")
    class EnumCacheTest {

        @Test
        @DisplayName("测试枚举缓存 - 缓存命中")
        void testEnumCacheHit() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            @SuppressWarnings("unchecked")
            List<EnumI18nUtil.EnumDisplayItem<?>> mockList = mock(List.class);
            when(valueOperations.get(anyString())).thenReturn(mockList);

            List<EnumI18nUtil.EnumDisplayItem<?>> result = cacheService.getEnumDisplayList(TestEnum.class);

            assertNotNull(result);
            verify(valueOperations).get(contains("TestEnum"));
        }

        @Test
        @DisplayName("测试枚举缓存 - 缓存未命中")
        void testEnumCacheMiss() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            when(valueOperations.get(anyString())).thenReturn(null);
            when(enumI18nUtil.getEnumDisplayList(eq(TestEnum.class), any())).thenReturn(List.of());

            List<EnumI18nUtil.EnumDisplayItem<?>> result = cacheService.getEnumDisplayList(TestEnum.class);

            assertNotNull(result);
            verify(enumI18nUtil).getEnumDisplayList(eq(TestEnum.class), any());
        }
    }

    @Nested
    @DisplayName("国家数据缓存测试")
    class CountryCacheTest {

        @Test
        @DisplayName("测试获取国家列表")
        void testGetCountryList() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            when(valueOperations.get(anyString())).thenReturn(null);

            List<CountryConstant.CountryInfo> result = cacheService.getCountryList();

            assertNotNull(result);
            assertFalse(result.isEmpty());
        }

        @Test
        @DisplayName("测试根据代码获取国家")
        void testGetCountryByCode() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            when(valueOperations.get(contains("CN"))).thenReturn(null);

            CountryConstant.CountryInfo result = cacheService.getCountryByCode("CN");

            assertNotNull(result);
            assertEquals("CN", result.getCode());
        }

        @Test
        @DisplayName("测试根据代码获取国家 - 缓存命中")
        void testGetCountryByCodeCacheHit() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);

            CountryConstant.CountryInfo mockInfo = new CountryConstant.CountryInfo(
                    "CN", "CHN", "156", "中国", "China", "+86", "Asia/Shanghai");
            when(valueOperations.get(contains("CN"))).thenReturn(mockInfo);

            CountryConstant.CountryInfo result = cacheService.getCountryByCode("CN");

            assertNotNull(result);
            assertEquals("中国", result.getChineseName());
        }
    }

    @Nested
    @DisplayName("配置缓存测试")
    class ConfigCacheTest {

        @Test
        @DisplayName("测试获取配置")
        void testGetConfig() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);
            when(valueOperations.get(anyString())).thenReturn("test-value");

            String result = cacheService.getConfig("test-key", String.class);

            assertEquals("test-value", result);
        }

        @Test
        @DisplayName("测试缓存配置")
        void testPutConfig() {
            when(redisTemplate.opsForValue()).thenReturn(valueOperations);

            assertDoesNotThrow(() -> cacheService.putConfig("test-key", "test-value"));

            verify(valueOperations).set(contains("test-key"), eq("test-value"), any(Duration.class));
        }
    }

    /**
     * 测试用枚举
     */
    private enum TestEnum {
        VALUE1, VALUE2, VALUE3
    }
}
