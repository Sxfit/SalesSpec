package com.enterprise.backend.common.audit;

import com.enterprise.backend.common.audit.AuditLog.ActionType;
import com.enterprise.backend.common.security.UserContextHolder;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.fasterxml.jackson.core.type.TypeReference;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 审计日志服务
 *
 * 提供审计日志的记录和查询功能,
 * 支持手动记录和 AOP 自动记录
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserContextHolder userContextHolder;

    /**
     * 记录审计日志
     *
     * @param actionType   操作类型
     * @param entityType   实体类型
     * @param entityId     实体ID
     * @param entityName   实体名称
     * @param beforeContent 操作前内容
     * @param afterContent  操作后内容
     * @param remark       备注
     */
    @Async
    public void log(ActionType actionType, String entityType, Long entityId,
                    String entityName, String beforeContent, String afterContent,
                    String remark) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .actionType(actionType)
                    .entityType(entityType)
                    .entityId(entityId)
                    .entityName(entityName)
                    .userId(userContextHolder.getCurrentUserId())
                    .userName(userContextHolder.getCurrentUsername())
                    .departmentName(userContextHolder.getCurrentUserDeptName())
                    .createdAt(LocalDateTime.now())
                    .beforeContent(beforeContent)
                    .afterContent(afterContent)
                    .changedFields(calculateChangedFields(beforeContent, afterContent))
                    .clientIp(getClientIp())
                    .userAgent(getUserAgent())
                    .requestId(getRequestId())
                    .remark(remark)
                    .build();

            auditLogRepository.save(auditLog);
            log.debug("审计日志已记录: action={}, entity={}/{}",
                    actionType, entityType, entityId);
        } catch (Exception e) {
            log.error("记录审计日志失败", e);
        }
    }

    /**
     * 记录创建操作
     */
    @Async
    public void logCreate(String entityType, Long entityId, String entityName,
                          String afterContent, String remark) {
        log(ActionType.CREATE, entityType, entityId, entityName,
                null, afterContent, remark);
    }

    /**
     * 记录查看操作
     */
    @Async
    public void logRead(String entityType, Long entityId, String entityName, String remark) {
        log(ActionType.READ, entityType, entityId, entityName,
                null, null, remark);
    }

    /**
     * 记录更新操作
     */
    @Async
    public void logUpdate(String entityType, Long entityId, String entityName,
                          String beforeContent, String afterContent, String remark) {
        log(ActionType.UPDATE, entityType, entityId, entityName,
                beforeContent, afterContent, remark);
    }

    /**
     * 记录删除操作
     */
    @Async
    public void logDelete(String entityType, Long entityId, String entityName,
                          String beforeContent, String remark) {
        log(ActionType.DELETE, entityType, entityId, entityName,
                beforeContent, null, remark);
    }

    /**
     * 记录分配操作
     */
    @Async
    public void logAssign(String entityType, Long entityId, String entityName,
                          String assigneeName, String remark) {
        log(ActionType.ASSIGN, entityType, entityId, entityName,
                null, "分配给: " + assigneeName, remark);
    }

    /**
     * 记录释放操作
     */
    @Async
    public void logRelease(String entityType, Long entityId, String entityName, String remark) {
        log(ActionType.RELEASE, entityType, entityId, entityName,
                null, null, remark);
    }

    /**
     * 记录转化操作
     */
    @Async
    public void logConvert(String entityType, Long entityId, String entityName,
                           String customerName, String remark) {
        log(ActionType.CONVERT, entityType, entityId, entityName,
                null, "转化为客户: " + customerName, remark);
    }

    /**
     * 记录导入操作
     */
    @Async
    public void logImport(String entityType, int count, String remark) {
        AuditLog auditLog = AuditLog.builder()
                .actionType(ActionType.IMPORT)
                .entityType(entityType)
                .entityId(0L)
                .entityName("批量导入")
                .userId(userContextHolder.getCurrentUserId())
                .userName(userContextHolder.getCurrentUsername())
                .departmentName(userContextHolder.getCurrentUserDeptName())
                .createdAt(LocalDateTime.now())
                .afterContent("导入数量: " + count)
                .clientIp(getClientIp())
                .userAgent(getUserAgent())
                .requestId(getRequestId())
                .remark(remark)
                .build();

        auditLogRepository.save(auditLog);
    }

    /**
     * 记录导出操作
     */
    @Async
    public void logExport(String entityType, int count, String remark) {
        AuditLog auditLog = AuditLog.builder()
                .actionType(ActionType.EXPORT)
                .entityType(entityType)
                .entityId(0L)
                .entityName("批量导出")
                .userId(userContextHolder.getCurrentUserId())
                .userName(userContextHolder.getCurrentUsername())
                .departmentName(userContextHolder.getCurrentUserDeptName())
                .createdAt(LocalDateTime.now())
                .afterContent("导出数量: " + count)
                .clientIp(getClientIp())
                .userAgent(getUserAgent())
                .requestId(getRequestId())
                .remark(remark)
                .build();

        auditLogRepository.save(auditLog);
    }

    /**
     * 计算变更字段
     */
    private String calculateChangedFields(String beforeContent, String afterContent) {
        if (beforeContent == null || afterContent == null) {
            return null;
        }

        try {
            Map<String, Object> before = parseJson(beforeContent);
            Map<String, Object> after = parseJson(afterContent);

            if (before == null || after == null) {
                return null;
            }

            List<String> changed = new ArrayList<>();
            Set<String> allKeys = new HashSet<>();
            allKeys.addAll(before.keySet());
            allKeys.addAll(after.keySet());

            for (String key : allKeys) {
                Object beforeVal = before.get(key);
                Object afterVal = after.get(key);

                boolean beforeEmpty = beforeVal == null || beforeVal.toString().isEmpty();
                boolean afterEmpty = afterVal == null || afterVal.toString().isEmpty();

                if (!beforeEmpty || !afterEmpty) {
                    if (beforeVal == null || !beforeVal.equals(afterVal)) {
                        changed.add(key);
                    }
                }
            }

            return changed.isEmpty() ? null : String.join(",", changed);
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * 解析 JSON
     */
    private Map<String, Object> parseJson(String json) {
        if (json == null || json.isEmpty()) {
            return null;
        }
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper()
                    .readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * 获取客户端IP
     */
    private String getClientIp() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes)
                    RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest request = attrs.getRequest();
                String ip = request.getHeader("X-Forwarded-For");
                if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                    ip = request.getHeader("Proxy-Client-IP");
                }
                if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                    ip = request.getHeader("WL-Proxy-Client-IP");
                }
                if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                    ip = request.getHeader("HTTP_CLIENT_IP");
                }
                if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                    ip = request.getHeader("HTTP_X_FORWARDED_FOR");
                }
                if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                    ip = request.getRemoteAddr();
                }
                // 多个代理时，第一个IP为真实IP
                if (ip != null && ip.contains(",")) {
                    ip = ip.split(",")[0].trim();
                }
                return ip;
            }
        } catch (Exception e) {
            log.debug("获取客户端IP失败", e);
        }
        return null;
    }

    /**
     * 获取User-Agent
     */
    private String getUserAgent() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes)
                    RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest request = attrs.getRequest();
                return request.getHeader("User-Agent");
            }
        } catch (Exception e) {
            log.debug("获取User-Agent失败", e);
        }
        return null;
    }

    /**
     * 获取请求ID
     */
    private String getRequestId() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes)
                    RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                return attrs.getRequest().getHeader("X-Request-ID");
            }
        } catch (Exception e) {
            log.debug("获取请求ID失败", e);
        }
        return null;
    }
}
