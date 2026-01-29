package com.enterprise.backend.common.security;

import com.enterprise.backend.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Set;

/**
 * 用户上下文工具
 *
 * 提供获取当前登录用户信息的功能,
 * 支持从 Spring Security 上下文中获取认证信息
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
public class UserContextHolder {

    /**
     * 获取当前登录用户
     *
     * @return 当前用户,未登录返回 null
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof User) {
            return (User) principal;
        }

        return null;
    }

    /**
     * 获取当前登录用户ID
     *
     * @return 用户ID,未登录返回 null
     */
    public Long getCurrentUserId() {
        User user = getCurrentUser();
        return user != null ? user.getId() : null;
    }

    /**
     * 获取当前登录用户名
     *
     * @return 用户名,未登录返回 null
     */
    public String getCurrentUsername() {
        User user = getCurrentUser();
        return user != null ? user.getUsername() : null;
    }

    /**
     * 获取当前登录用户昵称
     *
     * @return 昵称,未登录返回 null
     */
    public String getCurrentNickname() {
        User user = getCurrentUser();
        return user != null ? user.getNickname() : null;
    }

    /**
     * 获取当前登录用户角色
     *
     * @return 角色代码,未登录返回 null
     */
    public String getCurrentUserRole() {
        User user = getCurrentUser();
        if (user == null) {
            return null;
        }
        // TODO: 从用户角色关联表中获取角色
        return "SALES_REP";
    }

    /**
     * 获取当前登录用户所属部门ID
     *
     * @return 部门ID,未登录返回 null
     */
    public Long getCurrentUserDeptId() {
        User user = getCurrentUser();
        if (user == null) {
            return null;
        }
        // TODO: 从用户部门关联表中获取部门ID
        return null;
    }

    /**
     * 获取当前登录用户所有角色
     *
     * @return 角色代码集合
     */
    public Set<String> getCurrentUserRoles() {
        // TODO: 从用户角色关联表中获取所有角色
        return Set.of(getCurrentUserRole());
    }

    /**
     * 判断当前用户是否登录
     *
     * @return 是否已登录
     */
    public boolean isLoggedIn() {
        return getCurrentUser() != null;
    }

    /**
     * 判断当前用户是否为管理员
     *
     * @return 是否为管理员
     */
    public boolean isAdmin() {
        String role = getCurrentUserRole();
        return "SYSTEM_ADMIN".equals(role) || "SUPER_ADMIN".equals(role);
    }

    /**
     * 判断当前用户是否具有指定权限
     *
     * @param permission 权限代码
     * @return 是否具有权限
     */
    public boolean hasPermission(String permission) {
        if (isAdmin()) {
            return true;
        }
        // TODO: 从用户权限关联表中检查权限
        Set<String> roles = getCurrentUserRoles();
        return roles.contains(permission);
    }

    /**
     * 判断当前用户是否具有指定角色
     *
     * @param role 角色代码
     * @return 是否具有角色
     */
    public boolean hasRole(String role) {
        Set<String> roles = getCurrentUserRoles();
        return roles.contains(role);
    }

    /**
     * 获取当前用户可访问的数据范围
     *
     * @return 数据范围类型: 1=全部, 2=本部门, 3=本人
     */
    public Integer getDataScope() {
        if (isAdmin()) {
            return 1; // 全部数据
        }
        // TODO: 从用户数据权限配置中获取
        return 3; // 默认本人数据
    }

    /**
     * 获取当前用户的时区偏好
     *
     * @return 时区ID,默认 Asia/Shanghai
     */
    public String getTimezone() {
        User user = getCurrentUser();
        if (user == null) {
            return "Asia/Shanghai";
        }
        // TODO: 从用户配置中获取时区
        return "Asia/Shanghai";
    }

    /**
     * 获取当前用户的语言偏好
     *
     * @return 语言代码,默认 zh_CN
     */
    public String getLanguage() {
        User user = getCurrentUser();
        if (user == null) {
            return "zh_CN";
        }
        // TODO: 从用户配置中获取语言
        return "zh_CN";
    }

    /**
     * 获取当前用户所属国家代码
     *
     * @return 国家代码,默认 CN
     */
    public String getCountryCode() {
        User user = getCurrentUser();
        if (user == null) {
            return "CN";
        }
        // TODO: 从用户配置中获取国家
        return "CN";
    }

    /**
     * 获取当前用户可访问的国家列表
     *
     * @return 可访问的国家代码集合,null 表示所有国家
     */
    public Set<String> getAllowedCountries() {
        if (isAdmin()) {
            return null; // 管理员可访问所有国家
        }
        // TODO: 从用户数据权限配置中获取可访问国家列表
        // 默认只能访问本国
        Set<String> countries = new java.util.HashSet<>();
        countries.add(getCountryCode());
        return countries;
    }

    /**
     * 获取当前用户部门名称
     *
     * @return 部门名称
     */
    public String getCurrentUserDeptName() {
        User user = getCurrentUser();
        if (user == null || user.getDepartment() == null) {
            return null;
        }
        return user.getDepartment().getName();
    }
}
