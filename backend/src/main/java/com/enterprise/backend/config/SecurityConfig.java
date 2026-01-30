package com.enterprise.backend.config;

import com.enterprise.backend.common.security.Http401EntryPoint;
import com.enterprise.backend.common.security.JwtAuthenticationFilter;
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
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatcher(AntPathRequestMatcher.antMatcher("/auth/**")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/doc.html")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/webjars/**")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/swagger-resources")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/swagger-resources/**")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/v3/api-docs/**")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/actuator/**")).permitAll()
                .requestMatcher(AntPathRequestMatcher.antMatcher("/druid/**")).permitAll()
                .anyRequest().authenticated())
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(http401EntryPoint))
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
