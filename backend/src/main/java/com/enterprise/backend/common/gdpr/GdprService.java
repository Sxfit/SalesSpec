package com.enterprise.backend.common.gdpr;

import com.enterprise.backend.common.gdpr.GdprProcessingRecord.ActionType;
import com.enterprise.backend.common.security.UserContextHolder;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * GDPR 合规服务
 *
 * 提供 GDPR 合规相关功能:
 * - 数据处理记录
 * - 数据主体权利响应
 * - 数据脱敏
 * - 数据保留管理
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GdprService {

    private final GdprProcessingRecordRepository repository;
    private final UserContextHolder userContextHolder;
    @PersistenceContext
    private EntityManager entityManager;

    /**
     * 个人数据字段白名单 (需要脱敏的字段)
     */
    /** 个人数据字段：可直接识别个人的字段（不含品牌名等业务标识） */
    private static final Set<String> PERSONAL_DATA_FIELDS = Set.of(
            "name", "realName", "contactName",
            "phone", "contactPhone", "mobile", "telephone",
            "email", "contactEmail",
            "address", "contactAddress", "homeAddress",
            "idCard", "passport", "socialSecurityNumber",
            "bankAccount", "creditCardNumber"
    );

    /**
     * 记录数据处理操作
     */
    @Transactional
    public void recordProcessing(Long dataSubjectId, String dataSubjectType,
                                  String dataType, ActionType actionType,
                                  String purpose, String... processedFields) {
        try {
            GdprProcessingRecord record = GdprProcessingRecord.builder()
                    .dataSubjectId(dataSubjectId)
                    .dataSubjectType(dataSubjectType)
                    .dataType(dataType)
                    .actionType(actionType)
                    .purpose(purpose)
                    .processedFields(String.join(",", processedFields))
                    .processedAt(LocalDateTime.now())
                    .operatorId(userContextHolder.getCurrentUserId())
                    .operatorName(userContextHolder.getCurrentUsername())
                    .requestSource("SYSTEM")
                    .build();

            repository.save(record);
            log.debug("GDPR处理记录已保存: subject={}/{}, action={}",
                    dataSubjectType, dataSubjectId, actionType);
        } catch (Exception e) {
            log.error("保存GDPR处理记录失败", e);
        }
    }

    /**
     * 数据脱敏
     *
     * @param data 待脱敏的数据
     * @return 脱敏后的数据
     */
    public Map<String, Object> anonymizeData(Map<String, Object> data) {
        if (data == null) {
            return null;
        }

        Map<String, Object> result = new HashMap<>(data);
        for (String field : PERSONAL_DATA_FIELDS) {
            if (result.containsKey(field)) {
                result.put(field, maskValue(result.get(field)));
            }
        }
        return result;
    }

    /**
     * 脱敏值
     */
    private String maskValue(Object value) {
        if (value == null) {
            return null;
        }

        String str = value.toString();
        if (str.length() <= 2) {
            return "*".repeat(str.length());
        }

        // 手机号脱敏
        if (str.matches("^1[3-9]\\d{9}$")) {
            return str.substring(0, 3) + "****" + str.substring(7);
        }

        // 邮箱脱敏
        if (str.contains("@")) {
            int atIndex = str.indexOf("@");
            if (atIndex > 2) {
                return str.substring(0, 2) + "***" + str.substring(atIndex);
            }
        }

        // 通用脱敏: 显示首尾字符
        return str.substring(0, 1) + "*".repeat(Math.min(str.length() - 2, 8)) + str.substring(str.length() - 1);
    }

    /**
     * 检测是否包含个人数据
     */
    public boolean containsPersonalData(Map<String, Object> data) {
        if (data == null) {
            return false;
        }
        for (String field : PERSONAL_DATA_FIELDS) {
            if (data.containsKey(field) && data.get(field) != null) {
                return true;
            }
        }
        return false;
    }

    /**
     * 获取数据主体的所有处理记录
     */
    public List<GdprProcessingRecord> getProcessingHistory(Long dataSubjectId, String dataSubjectType) {
        return repository.findByDataSubjectIdAndDataSubjectTypeOrderByProcessedAtDesc(
                dataSubjectId, dataSubjectType);
    }

    /**
     * 数据导出 (响应 DSAR 请求)
     */
    @Transactional
    public Map<String, Object> exportUserData(Long userId) {
        recordProcessing(userId, "User", "用户数据", ActionType.EXPORT,
                "响应用户数据导出请求 (DSAR)");

        Map<String, Object> result = new HashMap<>();
        result.put("userId", userId);
        result.put("exportTime", LocalDateTime.now());
        result.put("data", "实际数据需要从各业务表聚合");

        return result;
    }

    /**
     * 数据删除 (响应删除请求)
     */
    @Transactional
    public void deleteUserData(Long userId, String reason) {
        recordProcessing(userId, "User", "用户数据", ActionType.DELETE,
                "响应用户删除请求", "all_fields");

        // 实际删除需要业务逻辑配合
        log.info("用户数据删除请求: userId={}, reason={}", userId, reason);
    }

    /**
     * 检查是否为欧盟国家
     */
    public boolean isEuCountry(String countryCode) {
        return Set.of(
                "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
                "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
                "PL", "PT", "RO", "SK", "SI", "ES", "SE",
                "GB"  // 英国(脱欧后仍适用 UK GDPR)
        ).contains(countryCode.toUpperCase());
    }

    /**
     * 检查是否需要 GDPR 合规
     */
    public boolean requiresGdprCompliance(String countryCode) {
        return isEuCountry(countryCode);
    }

    /**
     * 标记数据为 GDPR 敏感数据
     */
    public void markAsPersonalData(Object entity) {
        // 可以使用注解或 AOP 自动处理
        log.debug("标记实体为个人数据: {}", entity.getClass().getSimpleName());
    }
}
