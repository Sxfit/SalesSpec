package com.enterprise.backend.common.scheduler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

/**
 * 异步任务服务
 *
 * 提供异步任务执行能力,
 * 支持超时控制、失败重试、任务监控
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AsyncTaskService {

    private final Executor taskExecutor;

    /**
     * 默认超时时间(30秒)
     */
    private static final long DEFAULT_TIMEOUT_SECONDS = 30;

    /**
     * 默认最大重试次数(3次)
     */
    private static final int DEFAULT_MAX_RETRIES = 3;

    /**
     * 默认重试间隔(1秒)
     */
    private static final long DEFAULT_RETRY_INTERVAL_MS = 1000;

    /**
     * 执行异步任务
     *
     * @param task 任务
     * @return CompletableFuture
     */
    public CompletableFuture<Void> execute(Runnable task) {
        return CompletableFuture.runAsync(task, taskExecutor);
    }

    /**
     * 执行异步任务(带返回值)
     *
     * @param task 任务
     * @param <T>  返回值类型
     * @return CompletableFuture
     */
    public <T> CompletableFuture<T> execute(Callable<T> task) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return task.call();
            } catch (Exception e) {
                throw new RuntimeException(e);
            }
        }, taskExecutor);
    }

    /**
     * 执行异步任务(带重试)
     *
     * @param task        任务
     * @param maxRetries  最大重试次数
     * @param retryInterval 重试间隔(毫秒)
     * @return 是否执行成功
     */
    public boolean executeWithRetry(Runnable task, int maxRetries, long retryInterval) {
        int attempt = 0;
        while (attempt < maxRetries) {
            try {
                task.run();
                return true;
            } catch (Exception e) {
                attempt++;
                log.warn("任务执行失败,重试第{}次: {}/{}", attempt, maxRetries, e.getMessage());

                if (attempt < maxRetries) {
                    try {
                        Thread.sleep(retryInterval * (long) Math.pow(2, attempt - 1)); // 指数退避
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        return false;
                    }
                }
            }
        }
        log.error("任务执行失败,已重试{}次", maxRetries);
        return false;
    }

    /**
     * 执行异步任务(带重试和超时)
     *
     * @param task        任务
     * @param timeout     超时时间(秒)
     * @param maxRetries  最大重试次数
     * @param retryInterval 重试间隔(毫秒)
     * @return 是否执行成功
     */
    public boolean executeWithRetryAndTimeout(Runnable task, long timeout, int maxRetries, long retryInterval) {
        CompletableFuture<Boolean> future = CompletableFuture.supplyAsync(() ->
                executeWithRetry(task, maxRetries, retryInterval), taskExecutor);

        try {
            return future.get(timeout, TimeUnit.SECONDS);
        } catch (TimeoutException e) {
            log.warn("任务执行超时: timeout={}s", timeout);
            future.cancel(true);
            return false;
        } catch (Exception e) {
            log.error("任务执行失败", e);
            return false;
        }
    }

    /**
     * 批量执行任务
     *
     * @param tasks 任务列表
     * @return CompletableFuture列表
     */
    public List<CompletableFuture<Void>> executeBatch(List<Runnable> tasks) {
        List<CompletableFuture<Void>> futures = new ArrayList<>();
        for (Runnable task : tasks) {
            futures.add(execute(task));
        }
        return futures;
    }

    /**
     * 等待所有任务完成
     *
     * @param futures futures
     * @param timeout 超时时间
     * @return 是否全部完成
     */
    public boolean waitForAll(List<CompletableFuture<?>> futures, long timeout) {
        try {
            CompletableFuture.allOf(futures.toArray(new CompletableFuture[0]))
                    .get(timeout, TimeUnit.SECONDS);
            return true;
        } catch (Exception e) {
            log.error("等待任务完成失败", e);
            return false;
        }
    }

    /**
     * 任务执行结果
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class TaskResult {
        private boolean success;
        private String message;
        private long executionTimeMs;
        private int attemptCount;
        private Exception error;
    }

    /**
     * 执行任务并记录结果
     *
     * @param task 任务
     * @param taskName 任务名称
     * @return 任务结果
     */
    public TaskResult executeWithResult(Runnable task, String taskName) {
        long startTime = System.currentTimeMillis();
        int attemptCount = 0;

        try {
            while (attemptCount < DEFAULT_MAX_RETRIES) {
                attemptCount++;
                try {
                    task.run();
                    long executionTime = System.currentTimeMillis() - startTime;
                    log.info("任务执行成功: task={}, attemptCount={}, executionTime={}ms",
                            taskName, attemptCount, executionTime);
                    return new TaskResult(true, "执行成功", executionTime, attemptCount, null);
                } catch (Exception e) {
                    log.warn("任务执行失败,重试第{}次: {}", attemptCount, e.getMessage());
                    if (attemptCount < DEFAULT_MAX_RETRIES) {
                        try {
                            Thread.sleep(DEFAULT_RETRY_INTERVAL_MS * attemptCount);
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            break;
                        }
                    }
                }
            }

            long executionTime = System.currentTimeMillis() - startTime;
            log.error("任务执行失败: task={}, attemptCount={}", taskName, attemptCount);
            return new TaskResult(false, "执行失败", executionTime, attemptCount, null);
        } catch (Exception e) {
            long executionTime = System.currentTimeMillis() - startTime;
            log.error("任务执行异常: task={}", taskName, e);
            return new TaskResult(false, "执行异常", executionTime, attemptCount, e);
        }
    }
}
