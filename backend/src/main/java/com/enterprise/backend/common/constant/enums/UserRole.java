package com.enterprise.backend.common.constant.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 用户角色枚举
 *
 * @author Enterprise Team
 */
public class UserRole {

    /**
     * 角色代码: 销售代表
     */
    public static final String SALES_REP = "SALES_REP";

    /**
     * 角色代码: 销售主管
     */
    public static final String SALES_MANAGER = "SALES_MANAGER";

    /**
     * 角色代码: 市场经理
     */
    public static final String MARKETING_MANAGER = "MARKETING_MANAGER";

    /**
     * 角色代码: 系统管理员
     */
    public static final String SYSTEM_ADMIN = "SYSTEM_ADMIN";

    /**
     * 角色代码: 超级管理员
     */
    public static final String SUPER_ADMIN = "SUPER_ADMIN";

    /**
     * 默认角色: 销售代表
     */
    public static final String DEFAULT_ROLE = SALES_REP;

    /**
     * 角色信息内部类
     */
    @Getter
    @AllArgsConstructor
    public static class RoleInfo {
        private String code;
        private String name;
        private String description;
    }

    /**
     * 角色显示名称映射
     */
    public static String getRoleName(String roleCode) {
        return switch (roleCode) {
            case SALES_REP -> "销售代表";
            case SALES_MANAGER -> "销售主管";
            case MARKETING_MANAGER -> "市场经理";
            case SYSTEM_ADMIN -> "系统管理员";
            case SUPER_ADMIN -> "超级管理员";
            default -> "未知角色";
        };
    }

    /**
     * 判断是否为管理员角色
     *
     * @param roleCode 角色代码
     * @return 是否为管理员
     */
    public static boolean isAdmin(String roleCode) {
        return SYSTEM_ADMIN.equals(roleCode) || SUPER_ADMIN.equals(roleCode);
    }

    /**
     * 判断是否为销售相关角色
     *
     * @param roleCode 角色代码
     * @return 是否为销售角色
     */
    public static boolean isSalesRole(String roleCode) {
        return SALES_REP.equals(roleCode) || SALES_MANAGER.equals(roleCode);
    }

    /**
     * 判断是否可以管理所有数据
     *
     * @param roleCode 角色代码
     * @return 是否可以管理所有数据
     */
    public static boolean canManageAllData(String roleCode) {
        return isAdmin(roleCode);
    }
}
