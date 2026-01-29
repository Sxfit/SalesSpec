package com.enterprise.backend.common.security;

import com.enterprise.backend.entity.User;
import com.enterprise.backend.service.UserService;
import com.enterprise.backend.common.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * JWT 认证过滤器
 *
 * 从请求头 auth-token 或 Authorization Bearer 读取 Token，
 * 校验后加载用户并设置 SecurityContext。
 *
 * @author Enterprise Team
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String HEADER_AUTH_TOKEN = "auth-token";
    private static final String HEADER_AUTHORIZATION = "Authorization";
    private static final String PREFIX_BEARER = "Bearer ";

    private final JwtUtil jwtUtil;
    private final UserService userService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        String token = resolveToken(request);
        if (StringUtils.hasText(token) && jwtUtil.validateToken(token)) {
            try {
                String subject = jwtUtil.getSubjectFromToken(token);
                Long userId = Long.parseLong(subject);
                User user = userService.getById(userId);
                if (user != null) {
                    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            Collections.emptyList()
                    );
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (NumberFormatException ignored) {
                // subject 非数字，忽略
            }
        }
        filterChain.doFilter(request, response);
    }

    private String resolveToken(HttpServletRequest request) {
        String bearer = request.getHeader(HEADER_AUTH_TOKEN);
        if (StringUtils.hasText(bearer)) {
            return bearer.trim();
        }
        String auth = request.getHeader(HEADER_AUTHORIZATION);
        if (StringUtils.hasText(auth) && auth.startsWith(PREFIX_BEARER)) {
            return auth.substring(PREFIX_BEARER.length()).trim();
        }
        return null;
    }
}
