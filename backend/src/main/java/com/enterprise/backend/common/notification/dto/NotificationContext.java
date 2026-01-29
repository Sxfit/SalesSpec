package com.enterprise.backend.common.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 通知上下文
 *
 * 用于构建通知内容的上下文数据
 *
 * @author Enterprise Team
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationContext {

    /**
     * 品牌名称
     */
    private String brandName;

    /**
     * 品牌国家/地区
     */
    private String country;

    /**
     * 客户名称
     */
    private String customerName;

    /**
     * 待办内容
     */
    private String todoContent;

    /**
     * 待办时间
     */
    private LocalDateTime todoTime;

    /**
     * 归属人ID
     */
    private Long assigneeId;

    /**
     * 归属人姓名
     */
    private String assigneeName;

    /**
     * 原归属人ID
     */
    private Long ownerId;

    /**
     * 原归属人姓名
     */
    private String ownerName;

    /**
     * 动作时间
     */
    private LocalDateTime actionTime;

    /**
     * 线索ID
     */
    private Long leadId;

    /**
     * 待办ID
     */
    private Long todoId;

    /**
     * 客户ID
     */
    private Long customerId;

    /**
     * 通知接收人ID
     */
    private Long recipientId;

    /**
     * 通知接收人邮箱
     */
    private String recipientEmail;

    /**
     * 通知接收人手机号
     */
    private String recipientPhone;

    /**
     * 企业微信UserId
     */
    private String workWechatUserId;

    /**
     * 详情页链接
     */
    private String detailUrl;

    /**
     * 额外参数
     */
    private java.util.Map<String, Object> extraParams;

    /**
     * 添加额外参数
     */
    public NotificationContext addExtraParam(String key, Object value) {
        if (extraParams == null) {
            extraParams = new java.util.HashMap<>();
        }
        extraParams.put(key, value);
        return this;
    }

    /**
     * 创建线索分配通知上下文
     */
    public static NotificationContext forLeadAssigned(String brandName, String country,
                                                       Long assigneeId, String assigneeName,
                                                       Long leadId) {
        return NotificationContext.builder()
                .brandName(brandName)
                .country(country)
                .assigneeId(assigneeId)
                .assigneeName(assigneeName)
                .leadId(leadId)
                .actionTime(LocalDateTime.now())
                .build();
    }

    /**
     * 创建线索回收通知上下文
     */
    public static NotificationContext forLeadRecycled(String brandName, String country,
                                                        Long ownerId, String ownerName,
                                                        Long leadId) {
        return NotificationContext.builder()
                .brandName(brandName)
                .country(country)
                .ownerId(ownerId)
                .ownerName(ownerName)
                .leadId(leadId)
                .actionTime(LocalDateTime.now())
                .build();
    }

    /**
     * 创建待办提醒通知上下文
     */
    public static NotificationContext forTodoReminder(String todoContent, LocalDateTime todoTime,
                                                        Long assigneeId, String assigneeName,
                                                        Long todoId) {
        return NotificationContext.builder()
                .todoContent(todoContent)
                .todoTime(todoTime)
                .assigneeId(assigneeId)
                .assigneeName(assigneeName)
                .todoId(todoId)
                .actionTime(LocalDateTime.now())
                .build();
    }

    /**
     * 创建线索转化通知上下文
     */
    public static NotificationContext forLeadConverted(String brandName, String country,
                                                         Long ownerId, String ownerName,
                                                         Long leadId, Long customerId) {
        return NotificationContext.builder()
                .brandName(brandName)
                .country(country)
                .ownerId(ownerId)
                .ownerName(ownerName)
                .leadId(leadId)
                .customerId(customerId)
                .actionTime(LocalDateTime.now())
                .build();
    }
}
