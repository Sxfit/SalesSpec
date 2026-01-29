package com.enterprise.backend.common.security;

import com.enterprise.backend.entity.Lead;
import com.enterprise.backend.entity.Todo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.lang.reflect.Field;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 数据权限服务
 *
 * 实现基于归属人和所属部门的数据行级权限控制:
 * - 登录账号匹配「表单归属人」→ 可见
 * - 登录账号所属部门匹配「表单所属部门」→ 可见
 * - 其他情况 → 不可见
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataPermissionService {

    private final UserContextHolder userContextHolder;

    /**
     * 需要过滤数据权限的表字段映射
     * key: 实体类
     * value: 字段配置 (assigneeId=归属人ID, departmentId=部门ID)
     */
    private static final Map<Class<?>, DataPermissionConfig> DATA_PERMISSION_CONFIGS = new ConcurrentHashMap<>();

    static {
        // 线索表 - 按归属人和所属部门过滤
        DATA_PERMISSION_CONFIGS.put(Lead.class, new DataPermissionConfig("assigneeId", "departmentId"));
        // 待办表 - 按归属人过滤
        DATA_PERMISSION_CONFIGS.put(Todo.class, new DataPermissionConfig("assigneeId", null));
    }

    /**
     * 数据权限配置
     */
    private record DataPermissionConfig(String assigneeField, String departmentField) {
    }

    /**
     * 检查当前用户是否有权限访问指定数据
     *
     * @param entity 实体对象
     * @return 是否有权限
     */
    public boolean hasDataPermission(Object entity) {
        if (entity == null) {
            return false;
        }

        // 管理员拥有全部权限
        if (userContextHolder.isAdmin()) {
            return true;
        }

        DataPermissionConfig config = DATA_PERMISSION_CONFIGS.get(entity.getClass());
        if (config == null) {
            return true; // 未配置权限控制的表,默认允许访问
        }

        Long currentUserId = userContextHolder.getCurrentUserId();
        Long currentDeptId = userContextHolder.getCurrentUserDeptId();

        // 检查归属人权限
        if (config.assigneeField() != null) {
            Object assigneeId = getFieldValue(entity, config.assigneeField());
            if (currentUserId != null && currentUserId.equals(assigneeId)) {
                return true;
            }
        }

        // 检查部门权限
        if (config.departmentField() != null) {
            Object deptId = getFieldValue(entity, config.departmentField());
            if (currentDeptId != null && currentDeptId.equals(deptId)) {
                return true;
            }
        }

        return false;
    }

    /**
     * 注册数据权限配置
     *
     * @param entityClass    实体类
     * @param assigneeField  归属人字段名
     * @param departmentField 部门字段名(可为null)
     */
    public static void registerDataPermission(Class<?> entityClass, String assigneeField, String departmentField) {
        DATA_PERMISSION_CONFIGS.put(entityClass, new DataPermissionConfig(assigneeField, departmentField));
    }

    /**
     * 获取实体的数据权限配置
     *
     * @param entityClass 实体类
     * @return 数据权限配置,未配置返回 null
     */
    public static DataPermissionConfig getDataPermissionConfig(Class<?> entityClass) {
        return DATA_PERMISSION_CONFIGS.get(entityClass);
    }

    /**
     * 获取字段值
     *
     * @param entity    实体对象
     * @param fieldName 字段名
     * @return 字段值
     */
    private Object getFieldValue(Object entity, String fieldName) {
        try {
            Field field = entity.getClass().getDeclaredField(fieldName);
            field.setAccessible(true);
            return field.get(entity);
        } catch (NoSuchFieldException | IllegalAccessException e) {
            log.warn("获取字段值失败: field={}", fieldName, e);
            return null;
        }
    }

    /**
     * 检查实体是否需要数据权限过滤
     *
     * @param entity 实体对象
     * @return 是否需要过滤
     */
    public boolean needsDataPermissionFilter(Object entity) {
        if (entity == null) {
            return false;
        }
        return DATA_PERMISSION_CONFIGS.containsKey(entity.getClass());
    }

    /**
     * 根据数据范围获取可见的归属人ID列表
     *
     * @return 归属人ID列表
     */
    public java.util.List<Long> getVisibleAssigneeIds() {
        // TODO: 根据用户数据权限配置返回可见的用户ID列表
        Long currentUserId = userContextHolder.getCurrentUserId();
        if (currentUserId == null) {
            return java.util.Collections.emptyList();
        }

        Integer dataScope = userContextHolder.getDataScope();
        if (dataScope == null) {
            return java.util.List.of(currentUserId);
        }

        return switch (dataScope) {
            case 1 -> null; // 全部数据
            case 2 -> getDeptUserIds(); // 本部门数据
            default -> java.util.List.of(currentUserId); // 本人数据
        };
    }

    /**
     * 获取本部门所有用户ID
     *
     * @return 用户ID列表
     */
    private java.util.List<Long> getDeptUserIds() {
        // TODO: 从部门用户关联表中获取本部门所有用户ID
        Long currentUserId = userContextHolder.getCurrentUserId();
        return currentUserId != null ? java.util.List.of(currentUserId) : java.util.Collections.emptyList();
    }
}
