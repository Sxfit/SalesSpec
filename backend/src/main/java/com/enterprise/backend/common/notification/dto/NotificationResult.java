package com.enterprise.backend.common.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 通知结果
 *
 * @author Enterprise Team
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResult {

    /**
     * 是否成功
     */
    private boolean success;

    /**
     * 通知ID
     */
    private String notificationId;

    /**
     * 通知类型
     */
    private String type;

    /**
     * 通知标题
     */
    private String title;

    /**
     * 通知内容
     */
    private String content;

    /**
     * 接收人ID
     */
    private Long recipientId;

    /**
     * 接收人邮箱
     */
    private String recipientEmail;

    /**
     * 发送时间
     */
    private LocalDateTime sentAt;

    /**
     * 错误信息
     */
    private String errorMessage;

    /**
     * 重试次数
     */
    private int retryCount;

    /**
     * 创建成功的结果
     */
    public static NotificationResult success(String notificationId, String type,
                                              String title, String content,
                                              Long recipientId, String recipientEmail) {
        return NotificationResult.builder()
                .success(true)
                .notificationId(notificationId)
                .type(type)
                .title(title)
                .content(content)
                .recipientId(recipientId)
                .recipientEmail(recipientEmail)
                .sentAt(LocalDateTime.now())
                .retryCount(0)
                .build();
    }

    /**
     * 创建失败的结果
     */
    public static NotificationResult fail(String type, String errorMessage) {
        return NotificationResult.builder()
                .success(false)
                .type(type)
                .errorMessage(errorMessage)
                .retryCount(0)
                .build();
    }

    /**
     * 创建重试中的结果
     */
    public static NotificationResult retrying(String notificationId, String type,
                                               int retryCount, String errorMessage) {
        return NotificationResult.builder()
                .success(false)
                .notificationId(notificationId)
                .type(type)
                .errorMessage(errorMessage)
                .retryCount(retryCount)
                .build();
    }

    /**
     * 增加重试次数
     */
    public NotificationResult incrementRetry() {
        this.retryCount++;
        return this;
    }
}
