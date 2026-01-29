package com.enterprise.backend.common.gdpr;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Comment;

import java.time.LocalDateTime;

/**
 * GDPR 数据处理记录
 *
 * 记录个人数据的收集、处理、存储和删除操作,
 * 用于合规审计和数据主体权利响应
 *
 * @author Enterprise Team
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "gdpr_processing_record", indexes = {
        @Index(name = "idx_gdpr_data_subject", columnList = "data_subject_id"),
        @Index(name = "idx_gdpr_data_type", columnList = "data_type"),
        @Index(name = "idx_gdpr_action", columnList = "action_type"),
        @Index(name = "idx_gdpr_time", columnList = "processed_at")
})
public class GdprProcessingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 数据主体ID (如用户ID、客户ID)
     */
    @Comment("数据主体ID")
    @Column(nullable = false)
    private Long dataSubjectId;

    /**
     * 数据主体类型 (如 User, Lead, Customer)
     */
    @Comment("数据主体类型")
    @Column(nullable = false, length = 50)
    private String dataSubjectType;

    /**
     * 数据类型
     */
    @Comment("数据类型")
    @Column(nullable = false, length = 100)
    private String dataType;

    /**
     * 处理动作类型
     */
    @Comment("处理动作类型")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ActionType actionType;

    /**
     * 处理目的
     */
    @Comment("处理目的")
    @Column(length = 255)
    private String purpose;

    /**
     * 法律依据
     */
    @Comment("法律依据")
    @Column(length = 100)
    private String legalBasis;

    /**
     * 处理的个人数据字段
     */
    @Comment("处理的个人数据字段")
    @Column(columnDefinition = "TEXT")
    private String processedFields;

    /**
     * 数据来源
     */
    @Comment("数据来源")
    @Column(length = 100)
    private String dataSource;

    /**
     * 接收方 (如第三方服务)
     */
    @Comment("接收方")
    @Column(length = 255)
    private String recipient;

    /**
     * 处理时间
     */
    @Comment("处理时间")
    @Column(nullable = false)
    private LocalDateTime processedAt;

    /**
     * 操作人ID
     */
    @Comment("操作人ID")
    private Long operatorId;

    /**
     * 操作人姓名
     */
    @Comment("操作人姓名")
    @Column(length = 100)
    private String operatorName;

    /**
     * 请求来源 (如 API、数据主体请求)
     */
    @Comment("请求来源")
    @Column(length = 50)
    private String requestSource;

    /**
     * 关联请求ID (如 DSAR 请求ID)
     */
    @Comment("关联请求ID")
    @Column(length = 50)
    private String relatedRequestId;

    /**
     * 备注
     */
    @Comment("备注")
    @Column(length = 500)
    private String remark;

    /**
     * 处理动作类型
     */
    public enum ActionType {
        COLLECT("数据收集"),
        PROCESS("数据处理"),
        STORE("数据存储"),
        SHARE("数据共享"),
        TRANSFER("数据传输"),
        DELETE("数据删除"),
        EXPORT("数据导出"),
        CORRECT("数据更正"),
        ACCESS("数据访问"),
        RESTRICT("限制处理"),
        OBJECT("反对处理");

        private final String description;

        ActionType(String description) {
            this.description = description;
        }

        public String getDescription() {
            return description;
        }
    }
}
