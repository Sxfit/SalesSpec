package com.enterprise.backend.common.audit;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 审计日志实体
 *
 * 记录所有数据变更操作,
 * 支持 CRUD 操作、分配、释放、转化等业务操作
 *
 * @author Enterprise Team
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "audit_log", indexes = {
        @Index(name = "idx_audit_user", columnList = "user_id"),
        @Index(name = "idx_audit_action", columnList = "action_type"),
        @Index(name = "idx_audit_entity", columnList = "entity_type, entity_id"),
        @Index(name = "idx_audit_time", columnList = "created_at")
})
@EntityListeners(AuditingEntityListener.class)
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 操作类型
     */
    @Comment("操作类型")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ActionType actionType;

    /**
     * 实体类型 (如 Lead, Todo, Customer)
     */
    @Comment("实体类型")
    @Column(nullable = false, length = 100)
    private String entityType;

    /**
     * 实体ID
     */
    @Comment("实体ID")
    @Column(nullable = false)
    private Long entityId;

    /**
     * 实体名称 (用于展示,如品牌名称)
     */
    @Comment("实体名称")
    @Column(length = 255)
    private String entityName;

    /**
     * 操作人ID
     */
    @Comment("操作人ID")
    @CreatedBy
    @Column(nullable = false)
    private Long userId;

    /**
     * 操作人姓名
     */
    @Comment("操作人姓名")
    @Column(length = 100)
    private String userName;

    /**
     * 操作人部门
     */
    @Comment("操作人部门")
    @Column(length = 100)
    private String departmentName;

    /**
     * 操作时间
     */
    @Comment("操作时间")
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * 操作前内容 (JSON格式)
     */
    @Comment("操作前内容")
    @Column(columnDefinition = "TEXT")
    private String beforeContent;

    /**
     * 操作后内容 (JSON格式)
     */
    @Comment("操作后内容")
    @Column(columnDefinition = "TEXT")
    private String afterContent;

    /**
     * 变更字段列表 (JSON格式)
     */
    @Comment("变更字段列表")
    @Column(columnDefinition = "TEXT")
    private String changedFields;

    /**
     * 客户端IP
     */
    @Comment("客户端IP")
    @Column(length = 45)
    private String clientIp;

    /**
     * User-Agent
     */
    @Comment("User-Agent")
    @Column(length = 500)
    private String userAgent;

    /**
     * 请求ID (用于追踪)
     */
    @Comment("请求ID")
    @Column(length = 50)
    private String requestId;

    /**
     * 备注
     */
    @Comment("备注")
    @Column(length = 500)
    private String remark;

    /**
     * 操作类型枚举
     */
    public enum ActionType {
        // CRUD 操作
        CREATE("创建"),
        READ("查看"),
        UPDATE("更新"),
        DELETE("删除"),

        // 业务操作
        ASSIGN("分配"),
        RELEASE("释放"),
        CONVERT("转化"),
        IMPORT("导入"),
        EXPORT("导出"),

        // 系统操作
        LOGIN("登录"),
        LOGOUT("登出"),
        LOGIN_FAILED("登录失败"),

        // 定时任务
        SCHEDULED_TASK("定时任务"),

        // 其他
        OTHER("其他");

        private final String description;

        ActionType(String description) {
            this.description = description;
        }

        public String getDescription() {
            return description;
        }
    }
}
