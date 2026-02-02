package com.enterprise.backend.config;

import com.enterprise.backend.common.security.Http401EntryPoint;
import com.enterprise.backend.common.security.JwtAuthenticationFilter;
import com.enterprise.backend.common.security.NoHandlerFoundFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.web.servlet.HandlerMapping;

import java.util.List;

/**
 * Spring Security 配置
 *
 * - 登录接口 /auth/** 放行
 * - 文档、Actuator 放行
 * - 其余 /api/v1 下接口需认证，未认证返回 401 JSON
 *
 * @author Enterprise Team
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final Http401EntryPoint http401EntryPoint;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                         Http401EntryPoint http401EntryPoint) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.http401EntryPoint = http401EntryPoint;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public NoHandlerFoundFilter noHandlerFoundFilter(
            List<HandlerMapping> handlerMappings,
            ObjectMapper objectMapper) {
        return new NoHandlerFoundFilter(handlerMappings, objectMapper);
    }

    /**
     * 将 NoHandlerFoundFilter 注册到 Servlet 过滤器链，且顺序在 Security 之前，
     * 使「无匹配路径」返回 404 而非 401。
     * Spring Security 默认 order=-100，此处用 -200 确保本 filter 先执行。
     */
    @Bean
    public FilterRegistrationBean<NoHandlerFoundFilter> noHandlerFoundFilterRegistration(
            NoHandlerFoundFilter noHandlerFoundFilter) {
        FilterRegistrationBean<NoHandlerFoundFilter> registration =
                new FilterRegistrationBean<>(noHandlerFoundFilter);
        registration.setOrder(-200);
        return registration;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    AntPathRequestMatcher.antMatcher("/auth/**"),
                    AntPathRequestMatcher.antMatcher("/doc.html"),
                    AntPathRequestMatcher.antMatcher("/webjars/**"),
                    AntPathRequestMatcher.antMatcher("/swagger-resources"),
                    AntPathRequestMatcher.antMatcher("/swagger-resources/**"),
                    AntPathRequestMatcher.antMatcher("/v3/api-docs/**"),
                    AntPathRequestMatcher.antMatcher("/actuator/**"),
                    AntPathRequestMatcher.antMatcher("/druid/**")
                ).permitAll()
                .anyRequest().authenticated())
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(http401EntryPoint))
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
