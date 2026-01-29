package com.enterprise.backend.common.audit;

import com.enterprise.backend.common.security.UserContextHolder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * JPA 审计配置
 *
 * 启用 JPA 审计功能,
 * 自动填充审计字段
 *
 * @author Enterprise Team
 */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorAware")
@EnableAsync
public class AuditConfig {

    /**
     * 审计者提供者
     */
    @Bean
    public AuditorAware<Long> auditorAware(UserContextHolder userContextHolder) {
        return () -> {
            Long userId = userContextHolder.getCurrentUserId();
            return java.util.Optional.ofNullable(userId);
        };
    }
}
