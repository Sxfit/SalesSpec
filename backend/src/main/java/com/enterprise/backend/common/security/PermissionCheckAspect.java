package com.enterprise.backend.common.security;

import com.enterprise.backend.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;
import java.util.Set;

/**
 * 权限检查切面
 *
 * 在方法执行前检查用户权限,
 * 支持 @RequiresPermission 注解
 *
 * @author Enterprise Team
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class PermissionCheckAspect {

    private final UserContextHolder userContextHolder;

    /**
     * 在方法执行前检查权限
     *
     * @param joinPoint 连接点
     */
    @Before("@annotation(com.enterprise.backend.common.security.RequiresPermission)")
    public void checkPermission(JoinPoint joinPoint) {
        // 获取当前用户
        if (!userContextHolder.isLoggedIn()) {
            throw new BusinessException(401, "请先登录");
        }

        // 获取方法签名
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();

        // 获取权限注解
        RequiresPermission annotation = method.getAnnotation(RequiresPermission.class);
        if (annotation == null) {
            return;
        }

        String permission = annotation.value();

        // 检查权限
        if (!hasPermission(permission, annotation.requireAll())) {
            log.warn("用户 {} 试图访问需要权限 {} 的方法 {}",
                    userContextHolder.getCurrentUsername(),
                    permission,
                    method.getName());

            throw new AccessDeniedException("没有操作权限");
        }
    }

    /**
     * 检查是否具有指定权限
     *
     * @param permission  权限代码
     * @param requireAll  是否需要所有权限
     * @return 是否具有权限
     */
    private boolean hasPermission(String permission, boolean requireAll) {
        // 管理员拥有所有权限
        if (userContextHolder.isAdmin()) {
            return true;
        }

        // 检查用户权限
        if (requireAll) {
            // 需要所有权限(AND逻辑)
            // TODO: 实现多权限检查
            return userContextHolder.hasPermission(permission);
        } else {
            // 需要任一权限(OR逻辑)
            return userContextHolder.hasPermission(permission);
        }
    }

    /**
     * 检查是否具有指定角色
     *
     * @param role 角色代码
     * @return 是否具有角色
     */
    public boolean hasRole(String role) {
        return userContextHolder.hasRole(role);
    }

    /**
     * 检查是否具有指定角色中的任意一个
     *
     * @param roles 角色代码数组
     * @return 是否具有任一角色
     */
    public boolean hasAnyRole(String... roles) {
        Set<String> userRoles = userContextHolder.getCurrentUserRoles();
        for (String role : roles) {
            if (userRoles.contains(role)) {
                return true;
            }
        }
        return false;
    }

    /**
     * 检查是否具有所有指定角色
     *
     * @param roles 角色代码数组
     * @return 是否具有所有角色
     */
    public boolean hasAllRoles(String... roles) {
        Set<String> userRoles = userContextHolder.getCurrentUserRoles();
        for (String role : roles) {
            if (!userRoles.contains(role)) {
                return false;
            }
        }
        return true;
    }
}
