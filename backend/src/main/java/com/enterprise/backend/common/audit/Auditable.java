package com.enterprise.backend.common.audit;

import com.enterprise.backend.common.audit.AuditLog.ActionType;

import java.lang.annotation.*;

/**
 * 审计日志注解
 *
 * 用于标记需要记录审计日志的方法
 *
 * @author Enterprise Team
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Auditable {

    /**
     * 是否启用审计
     */
    boolean enabled() default true;

    /**
     * 实体类型
     */
    String entityType();

    /**
     * 操作类型
     */
    ActionType actionType();

    /**
     * 操作描述
     */
    String description() default "";

    /**
     * 备注
     */
    String remark() default "";
}
