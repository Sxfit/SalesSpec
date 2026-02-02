package com.enterprise.backend.common.security;

import com.enterprise.backend.common.result.Result;
import com.enterprise.backend.common.result.code.ResultCode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * 在 Security 之前执行：对「无匹配 Controller/资源」的请求直接返回 404，
 * 避免未找到的地址被 Security 当作需认证接口而返回 401。
 *
 * @author Enterprise Team
 */
@RequiredArgsConstructor
public class NoHandlerFoundFilter extends OncePerRequestFilter {

    private final List<HandlerMapping> handlerMappings;
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        if (handlerMappings == null || handlerMappings.isEmpty()) {
            filterChain.doFilter(request, response);
            return;
        }
        for (HandlerMapping mapping : handlerMappings) {
            try {
                Object handler = mapping.getHandler(request);
                if (handler != null) {
                    filterChain.doFilter(request, response);
                    return;
                }
            } catch (Exception ignored) {
                // 某 mapping 对当前请求不匹配时可能抛异常，视为无 handler
            }
        }
        response.setStatus(HttpServletResponse.SC_NOT_FOUND);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        Result<?> result = Result.error(ResultCode.NOT_FOUND);
        response.getWriter().write(objectMapper.writeValueAsString(result));
    }
}
