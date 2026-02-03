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
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * 在 Security 链最前执行：对「/api/ 下无匹配 @RequestMapping」的请求直接返回 404，
 * 避免未找到的接口被 Security 当作需认证接口而返回 401。
 * 仅用 RequestMappingHandlerMapping 判断，避免 ResourceHandlerMapping 等对任意路径返回 handler。
 *
 * @author Enterprise Team
 */
@RequiredArgsConstructor
public class NoHandlerFoundFilter extends OncePerRequestFilter {

    private static final String API_PATH_PREFIX = "/api/";

    private final RequestMappingHandlerMapping requestMappingHandlerMapping;
    private final ObjectMapper objectMapper;

    /** 接口文档等由 Knife4j/资源处理器提供，非 @RequestMapping，需放行避免误判 404 */
    private static boolean isDocOrSwaggerPath(String path) {
        if (!StringUtils.hasText(path)) return false;
        String p = path.toLowerCase();
        return p.contains("doc.html") || p.contains("doc.htm")
                || p.contains("webjars/") || p.contains("swagger-resources")
                || p.contains("v3/api-docs");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        if (!StringUtils.hasText(path) || !path.startsWith(API_PATH_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }
        if (isDocOrSwaggerPath(path)) {
            filterChain.doFilter(request, response);
            return;
        }
        try {
            Object handler = requestMappingHandlerMapping.getHandler(request);
            if (handler != null) {
                filterChain.doFilter(request, response);
                return;
            }
        } catch (Exception ignored) {
            // 无匹配 Controller 时可能抛异常，视为无 handler
        }
        response.setStatus(HttpServletResponse.SC_NOT_FOUND);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        Result<?> result = Result.error(ResultCode.NOT_FOUND);
        response.getWriter().write(objectMapper.writeValueAsString(result));
    }
}
