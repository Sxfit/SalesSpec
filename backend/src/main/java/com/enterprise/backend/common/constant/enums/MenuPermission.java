package com.enterprise.backend.common.constant.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.HashMap;
import java.util.Map;

/**
 * 菜单/权限常量
 *
 * @author Enterprise Team
 */
public class MenuPermission {

    // ==================== 模块权限 ====================

    /**
     * 模块: 线索管理
     */
    public static final String MODULE_LEAD = "LEAD";

    /**
     * 模块: 客户管理
     */
    public static final String MODULE_CUSTOMER = "CUSTOMER";

    /**
     * 模块: 公海池
     */
    public static final String MODULE_LEAD_POOL = "LEAD_POOL";

    /**
     * 模块: 个人线索
     */
    public static final String MODULE_PERSONAL_LEAD = "PERSONAL_LEAD";

    /**
     * 模块: 自动分配
     */
    public static final String MODULE_ASSIGNMENT = "ASSIGNMENT";

    /**
     * 模块: 待办管理
     */
    public static final String MODULE_TODO = "TODO";

    /**
     * 模块: 线索来源
     */
    public static final String MODULE_LEAD_SOURCE = "LEAD_SOURCE";

    /**
     * 模块: 系统管理
     */
    public static final String MODULE_SYSTEM = "SYSTEM";

    // ==================== 操作权限 ====================

    /**
     * 操作: 查看
     */
    public static final String PERMISSION_VIEW = "VIEW";

    /**
     * 操作: 新增
     */
    public static final String PERMISSION_CREATE = "CREATE";

    /**
     * 操作: 编辑
     */
    public static final String PERMISSION_EDIT = "EDIT";

    /**
     * 操作: 删除
     */
    public static final String PERMISSION_DELETE = "DELETE";

    /**
     * 操作: 分配
     */
    public static final String PERMISSION_ASSIGN = "ASSIGN";

    /**
     * 操作: 导出
     */
    public static final String PERMISSION_EXPORT = "EXPORT";

    /**
     * 操作: 导入
     */
    public static final String PERMISSION_IMPORT = "IMPORT";

    // ==================== 完整权限代码 ====================

    /**
     * 线索管理-查看
     */
    public static final String LEAD_VIEW = MODULE_LEAD + ":" + PERMISSION_VIEW;

    /**
     * 线索管理-新增
     */
    public static final String LEAD_CREATE = MODULE_LEAD + ":" + PERMISSION_CREATE;

    /**
     * 线索管理-编辑
     */
    public static final String LEAD_EDIT = MODULE_LEAD + ":" + PERMISSION_EDIT;

    /**
     * 线索管理-删除
     */
    public static final String LEAD_DELETE = MODULE_LEAD + ":" + PERMISSION_DELETE;

    /**
     * 公海池-查看
     */
    public static final String LEAD_POOL_VIEW = MODULE_LEAD_POOL + ":" + PERMISSION_VIEW;

    /**
     * 公海池-分配
     */
    public static final String LEAD_POOL_ASSIGN = MODULE_LEAD_POOL + ":" + PERMISSION_ASSIGN;

    /**
     * 公海池-导入
     */
    public static final String LEAD_POOL_IMPORT = MODULE_LEAD_POOL + ":" + PERMISSION_IMPORT;

    /**
     * 公海池-导出
     */
    public static final String LEAD_POOL_EXPORT = MODULE_LEAD_POOL + ":" + PERMISSION_EXPORT;

    /**
     * 个人线索-查看
     */
    public static final String PERSONAL_LEAD_VIEW = MODULE_PERSONAL_LEAD + ":" + PERMISSION_VIEW;

    /**
     * 个人线索-新增
     */
    public static final String PERSONAL_LEAD_CREATE = MODULE_PERSONAL_LEAD + ":" + PERMISSION_CREATE;

    /**
     * 个人线索-编辑
     */
    public static final String PERSONAL_LEAD_EDIT = MODULE_PERSONAL_LEAD + ":" + PERMISSION_EDIT;

    /**
     * 个人线索-释放
     */
    public static final String PERSONAL_LEAD_RELEASE = MODULE_PERSONAL_LEAD + ":RELEASE";

    /**
     * 自动分配-管理
     */
    public static final String ASSIGNMENT_MANAGE = MODULE_ASSIGNMENT + ":MANAGE";

    /**
     * 待办管理-查看
     */
    public static final String TODO_VIEW = MODULE_TODO + ":" + PERMISSION_VIEW;

    /**
     * 待办管理-新增
     */
    public static final String TODO_CREATE = MODULE_TODO + ":" + PERMISSION_CREATE;

    /**
     * 待办管理-编辑
     */
    public static final String TODO_EDIT = MODULE_TODO + ":" + PERMISSION_EDIT;

    /**
     * 待办管理-完成
     */
    public static final String TODO_COMPLETE = MODULE_TODO + ":COMPLETE";

    /**
     * 线索来源-管理
     */
    public static final String LEAD_SOURCE_MANAGE = MODULE_LEAD_SOURCE + ":MANAGE";

    /**
     * 系统管理
     */
    public static final String SYSTEM_MANAGE = MODULE_SYSTEM + ":MANAGE";

    /**
     * 全部权限(用于管理员)
     */
    public static final String ALL_PERMISSIONS = "*:*:*";

    /**
     * 权限名称映射
     */
    private static final Map<String, String> PERMISSION_NAMES = new HashMap<>();

    static {
        PERMISSION_NAMES.put(LEAD_VIEW, "查看线索");
        PERMISSION_NAMES.put(LEAD_CREATE, "新增线索");
        PERMISSION_NAMES.put(LEAD_EDIT, "编辑线索");
        PERMISSION_NAMES.put(LEAD_DELETE, "删除线索");
        PERMISSION_NAMES.put(LEAD_POOL_VIEW, "查看公海池");
        PERMISSION_NAMES.put(LEAD_POOL_ASSIGN, "分配线索");
        PERMISSION_NAMES.put(LEAD_POOL_IMPORT, "导入线索");
        PERMISSION_NAMES.put(LEAD_POOL_EXPORT, "导出线索");
        PERMISSION_NAMES.put(PERSONAL_LEAD_VIEW, "查看个人线索");
        PERMISSION_NAMES.put(PERSONAL_LEAD_CREATE, "新增个人线索");
        PERMISSION_NAMES.put(PERSONAL_LEAD_EDIT, "编辑个人线索");
        PERMISSION_NAMES.put(PERSONAL_LEAD_RELEASE, "释放线索");
        PERMISSION_NAMES.put(ASSIGNMENT_MANAGE, "管理分配规则");
        PERMISSION_NAMES.put(TODO_VIEW, "查看待办");
        PERMISSION_NAMES.put(TODO_CREATE, "新增待办");
        PERMISSION_NAMES.put(TODO_EDIT, "编辑待办");
        PERMISSION_NAMES.put(TODO_COMPLETE, "完成待办");
        PERMISSION_NAMES.put(LEAD_SOURCE_MANAGE, "管理线索来源");
        PERMISSION_NAMES.put(SYSTEM_MANAGE, "系统管理");
    }

    /**
     * 获取权限显示名称
     *
     * @param permissionCode 权限代码
     * @return 显示名称
     */
    public static String getPermissionName(String permissionCode) {
        return PERMISSION_NAMES.getOrDefault(permissionCode, permissionCode);
    }

    /**
     * 根据模块获取所有权限
     *
     * @param module 模块代码
     * @return 权限代码列表
     */
    public static java.util.List<String> getPermissionsByModule(String module) {
        return PERMISSION_NAMES.keySet().stream()
                .filter(code -> code.startsWith(module + ":"))
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * 判断权限代码是否有效
     *
     * @param permissionCode 权限代码
     * @return 是否有效
     */
    public static boolean isValidPermission(String permissionCode) {
        if (ALL_PERMISSIONS.equals(permissionCode)) {
            return true;
        }
        return PERMISSION_NAMES.containsKey(permissionCode);
    }

    /**
     * 权限信息内部类
     */
    @Getter
    @AllArgsConstructor
    public static class PermissionInfo {
        private String code;
        private String name;
        private String module;
        private String action;
    }
}
