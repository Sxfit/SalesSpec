package com.enterprise.backend;

import com.enterprise.backend.common.storage.StorageProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

/**
 * 企业级后端框架应用启动类
 *
 * @author Enterprise Team
 * @version 1.0.0
 */
@SpringBootApplication(exclude = {
    org.springframework.boot.autoconfigure.data.redis.RedisRepositoriesAutoConfiguration.class
})
@EnableScheduling
@EnableConfigurationProperties(StorageProperties.class)
public class BackendApplication {

    private static final Path DEBUG_LOG = Path.of("/Volumes/Samsung/temp/SalesSpec/.cursor/debug.log");

    public static void main(String[] args) {
        // #region agent log
        try {
            String pre = "{\"timestamp\":" + System.currentTimeMillis() + ",\"sessionId\":\"debug-session\",\"message\":\"main pre run\",\"data\":{\"thread\":\"" + Thread.currentThread().getName() + "\"},\"hypothesisId\":\"A,B,C\"}\n";
            Files.write(DEBUG_LOG, pre.getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (Throwable ignored) {}
        // #endregion
        SpringApplication.run(BackendApplication.class, args);
        // #region agent log
        try {
            String post = "{\"timestamp\":" + System.currentTimeMillis() + ",\"sessionId\":\"debug-session\",\"message\":\"main post run\",\"data\":{\"startup\":\"ok\"},\"hypothesisId\":\"C\",\"runId\":\"post-fix\"}\n";
            Files.write(DEBUG_LOG, post.getBytes(StandardCharsets.UTF_8), StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (Throwable ignored) {}
        // #endregion
        System.out.println("""

                ======================================
                  云帆CRM后端启动成功！
                  API 文档地址: http://localhost:8080/api/v1/doc.html
                ======================================
                """);
    }
}
