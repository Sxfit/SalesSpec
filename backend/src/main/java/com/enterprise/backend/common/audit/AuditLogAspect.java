package com.enterprise.backend.common.audit;

import com.enterprise.backend.common.audit.AuditLog.ActionType;
import com.enterprise.backend.common.security.UserContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * 审计日志 AOP 切面
 *
 * 自动记录 Controller 层操作的审计日志
 *
 * @author Enterprise Team
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class AuditLogAspect {

    private final AuditLogService auditLogService;
    private final UserContextHolder userContextHolder;

    /**
     * 记录 CRUD 操作
     */
    @Around("@annotation(auditable)")
    public Object auditCrudOperation(ProceedingJoinPoint joinPoint, Auditable auditable) throws Throwable {
        // 检查是否启用审计
        if (!auditable.enabled()) {
            return joinPoint.proceed();
        }

        String entityType = auditable.entityType();
        ActionType actionType = auditable.actionType();
        String description = auditable.description();

        Object result = joinPoint.proceed();

        // 异步记录日志
        try {
            // 从返回结果中提取实体信息
            if (result != null) {
                Long entityId = extractEntityId(result);
                String entityName = extractEntityName(result);
                auditLogService.log(actionType, entityType, entityId, entityName,
                        null, toJson(result), description);
            }
        } catch (Exception e) {
            log.error("记录审计日志失败", e);
        }

        return result;
    }

    /**
     * 从结果中提取实体ID
     */
    private Long extractEntityId(Object result) {
        try {
            if (result instanceof java.util.Map) {
                java.util.Map<?, ?> map = (java.util.Map<?, ?>) result;
                Object id = map.get("id");
                if (id instanceof Number) {
                    return ((Number) id).longValue();
                }
            }
            // 尝试反射获取
            java.lang.reflect.Method getIdMethod = result.getClass().getMethod("getId");
            Object id = getIdMethod.invoke(result);
            if (id instanceof Number) {
                return ((Number) id).longValue();
            }
        } catch (Exception e) {
            log.debug("提取实体ID失败", e);
        }
        return 0L;
    }

    /**
     * 从结果中提取实体名称
     */
    private String extractEntityName(Object result) {
        try {
            // 尝试获取 brandName、name、title 等字段
            String[] nameFields = {"brandName", "name", "title", "customerName"};
            for (String field : nameFields) {
                try {
                    java.lang.reflect.Method getMethod = result.getClass().getMethod("get" +
                            field.substring(0, 1).toUpperCase() + field.substring(1));
                    Object value = getMethod.invoke(result);
                    if (value != null) {
                        return value.toString();
                    }
                } catch (Exception ignored) {
                }
            }
        } catch (Exception e) {
            log.debug("提取实体名称失败", e);
        }
        return null;
    }

    /**
     * 转换为 JSON
     */
    private String toJson(Object obj) {
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper()
                    .writeValueAsString(obj);
        } catch (Exception e) {
            return obj.toString();
        }
    }
}
