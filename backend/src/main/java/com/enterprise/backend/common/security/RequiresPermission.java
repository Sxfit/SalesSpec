package com.enterprise.backend.common.security;

import java.lang.annotation.*;

/**
 * 权限注解
 *
 * 用于标注需要权限控制的方法,
 * 支持角色检查和权限检查
 *
 * @author Enterprise Team
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequiresPermission {

    /**
     * 权限代码
     *
     * @return 权限代码
     */
    String value();

    /**
     * 是否需要所有权限(AND逻辑)
     *
     * @return 是否需要所有权限
     */
    boolean requireAll() default false;

    /**
     * 权限类型(用于区分菜单权限和按钮权限)
     *
     * @return 权限类型
     */
    PermissionType type() default PermissionType.MENU;

    /**
     * 权限类型枚举
     */
    enum PermissionType {
        /**
         * 菜单权限
         */
        MENU,
        /**
         * 按钮权限
         */
        BUTTON,
        /**
         * API权限
         */
        API
    }
}
