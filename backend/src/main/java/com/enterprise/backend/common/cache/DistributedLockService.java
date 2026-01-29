package com.enterprise.backend.common.cache;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Collections;
import java.util.UUID;

/**
 * 分布式锁服务
 *
 * 提供基于 Redis 的分布式锁功能,
 * 用于并发控制、导出任务管理等场景
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DistributedLockService {

    private final RedisTemplate<String, Object> redisTemplate;

    /**
     * 锁前缀
     */
    private static final String LOCK_PREFIX = "lock:";

    /**
     * 默认锁超时时间: 30秒
     */
    private static final Duration DEFAULT_TTL = Duration.ofSeconds(30);

    /**
     * 默认尝试获取锁超时: 5秒
     */
    private static final long DEFAULT_TRY_TIMEOUT = 5000;

    /**
     * 获取锁
     *
     * @param lockKey    锁键
     * @param ttl        锁过期时间
     * @return 锁标识,获取失败返回 null
     */
    public String tryLock(String lockKey, Duration ttl) {
        return tryLock(lockKey, ttl, DEFAULT_TRY_TIMEOUT);
    }

    /**
     * 尝试获取锁
     *
     * @param lockKey     锁键
     * @param ttl         锁过期时间
     * @param tryTimeout  尝试超时时间(毫秒)
     * @return 锁标识,获取失败返回 null
     */
    public String tryLock(String lockKey, Duration ttl, long tryTimeout) {
        String fullKey = LOCK_PREFIX + lockKey;
        String lockId = UUID.randomUUID().toString();
        long startTime = System.currentTimeMillis();

        while (System.currentTimeMillis() - startTime < tryTimeout) {
            Boolean acquired = redisTemplate.opsForValue()
                    .setIfAbsent(fullKey, lockId, ttl);
            if (Boolean.TRUE.equals(acquired)) {
                log.debug("获取锁成功: {}", lockKey);
                return lockId;
            }

            // 短暂休眠后重试
            try {
                Thread.sleep(50);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return null;
            }
        }

        log.debug("获取锁超时: {}", lockKey);
        return null;
    }

    /**
     * 释放锁
     *
     * @param lockKey   锁键
     * @param lockId    锁标识
     * @return 是否释放成功
     */
    public boolean unlock(String lockKey, String lockId) {
        String fullKey = LOCK_PREFIX + lockKey;

        // 使用 Lua 脚本确保原子性: 只删除自己持有的锁
        String luaScript =
                "if redis.call('get', KEYS[1]) == ARGV[1] then " +
                "    return redis.call('del', KEYS[1]) " +
                "else " +
                "    return 0 " +
                "end";

        DefaultRedisScript<Long> script = new DefaultRedisScript<>(luaScript, Long.class);
        Long result = redisTemplate.execute(
                script,
                Collections.singletonList(fullKey),
                lockId
        );

        boolean success = result != null && result == 1;
        if (success) {
            log.debug("释放锁成功: {}", lockKey);
        } else {
            log.warn("释放锁失败或锁已被释放: {}", lockKey);
        }
        return success;
    }

    /**
     * 尝试加锁并在持有一段时间后自动释放
     *
     * @param lockKey     锁键
     * @param ttl         锁过期时间
     * @param holdTime    持有时间
     * @param callback    持有锁期间执行的回调
     * @return 是否成功执行
     */
    public <T> boolean tryLockAndExecute(String lockKey, Duration ttl, Duration holdTime,
                                         java.util.function.Supplier<T> callback) {
        String lockId = tryLock(lockKey, ttl);
        if (lockId == null) {
            log.debug("无法获取锁: {}", lockKey);
            return false;
        }

        try {
            // 在持有锁的时间内执行操作
            Thread.sleep(holdTime.toMillis());
            callback.get();
            return true;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("锁持有期间被中断: {}", lockKey);
            return false;
        } finally {
            unlock(lockKey, lockId);
        }
    }

    /**
     * 检查锁是否被持有
     *
     * @param lockKey 锁键
     * @return 是否被持有
     */
    public boolean isLocked(String lockKey) {
        String fullKey = LOCK_PREFIX + lockKey;
        return Boolean.TRUE.equals(redisTemplate.hasKey(fullKey));
    }

    /**
     * 延长锁过期时间
     *
     * @param lockKey   锁键
     * @param lockId    锁标识
     * @param ttl       新的过期时间
     * @return 是否延长成功
     */
    public boolean extendLock(String lockKey, String lockId, Duration ttl) {
        String fullKey = LOCK_PREFIX + lockKey;

        String luaScript =
                "if redis.call('get', KEYS[1]) == ARGV[1] then " +
                "    return redis.call('expire', KEYS[1], ARGV[2]) " +
                "else " +
                "    return 0 " +
                "end";

        DefaultRedisScript<Long> script = new DefaultRedisScript<>(luaScript, Long.class);
        Long result = redisTemplate.execute(
                script,
                Collections.singletonList(fullKey),
                lockId,
                ttl.getSeconds()
        );

        return result != null && result == 1;
    }
}
