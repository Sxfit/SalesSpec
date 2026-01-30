package com.enterprise.backend.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 当未显式启用 RabbitMQ 时，排除 Rabbit 自动配置，避免启动时连接 localhost:5672。
 *
 * 仅当配置了 spring.rabbitmq.enabled=true 时才加载 Rabbit 相关 Bean；
 * 未配置或为 false 时排除 {@code org.springframework.boot.autoconfigure.amqp.RabbitAutoConfiguration}。
 *
 * @author Enterprise Team
 */
public class RabbitExcludeEnvironmentPostProcessor implements EnvironmentPostProcessor {

    private static final String RABBIT_ENABLED_KEY = "spring.rabbitmq.enabled";
    private static final String RABBIT_AUTO_CONFIG = "org.springframework.boot.autoconfigure.amqp.RabbitAutoConfiguration";
    private static final String EXCLUDE_KEY = "spring.autoconfigure.exclude";
    private static final String PROPERTY_SOURCE_NAME = "rabbitExcludeOverride";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String enabled = environment.getProperty(RABBIT_ENABLED_KEY);
        if ("true".equalsIgnoreCase(enabled)) {
            return;
        }
        List<String> excludes = new ArrayList<>();
        String existing = environment.getProperty(EXCLUDE_KEY);
        if (StringUtils.hasText(existing)) {
            for (String s : existing.split(",")) {
                String trimmed = s.trim();
                if (StringUtils.hasText(trimmed)) {
                    excludes.add(trimmed);
                }
            }
        }
        if (!excludes.contains(RABBIT_AUTO_CONFIG)) {
            excludes.add(RABBIT_AUTO_CONFIG);
        }
        Map<String, Object> map = new HashMap<>();
        map.put(EXCLUDE_KEY, String.join(",", excludes));
        environment.getPropertySources().addFirst(new MapPropertySource(PROPERTY_SOURCE_NAME, map));
    }
}
