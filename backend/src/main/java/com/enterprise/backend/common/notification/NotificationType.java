package com.enterprise.backend.common.notification;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Locale;

/**
 * 通知类型枚举
 *
 * @author Enterprise Team
 */
public class NotificationType {

    /**
     * 通知类型: 线索分配
     */
    public static final String LEAD_ASSIGNED = "LEAD_ASSIGNED";

    /**
     * 通知类型: 线索回收
     */
    public static final String LEAD_RECYCLED = "LEAD_RECYCLED";

    /**
     * 通知类型: 待办提醒
     */
    public static final String TODO_REMINDER = "TODO_REMINDER";

    /**
     * 通知类型: 待办到期
     */
    public static final String TODO_EXPIRED = "TODO_EXPIRED";

    /**
     * 通知类型: 线索转化为客户
     */
    public static final String LEAD_CONVERTED = "LEAD_CONVERTED";

    /**
     * 通知类型: 规则分配失败
     */
    public static final String ASSIGNMENT_FAILED = "ASSIGNMENT_FAILED";

    /**
     * 通知类型信息
     */
    @Getter
    @AllArgsConstructor
    public static class NotificationTypeInfo {
        private String code;
        private String name;
        private String description;
        private String templateKey;
    }

    /**
     * 获取通知类型信息
     */
    public static NotificationTypeInfo getInfo(String type) {
        return switch (type) {
            case LEAD_ASSIGNED -> new NotificationTypeInfo(type, "线索分配通知", "分配线索给销售人员时发送", "notification.lead.assigned");
            case LEAD_RECYCLED -> new NotificationTypeInfo(type, "线索回收通知", "线索被回收时发送", "notification.lead.recycled");
            case TODO_REMINDER -> new NotificationTypeInfo(type, "待办提醒通知", "待办事项即将到期", "notification.todo.reminder");
            case TODO_EXPIRED -> new NotificationTypeInfo(type, "待办到期通知", "待办事项已到期", "notification.todo.expired");
            case LEAD_CONVERTED -> new NotificationTypeInfo(type, "线索转化通知", "线索成功转化为客户", "notification.lead.converted");
            case ASSIGNMENT_FAILED -> new NotificationTypeInfo(type, "分配失败通知", "线索自动分配失败", "notification.assignment.failed");
            default -> new NotificationTypeInfo(type, "未知类型", "未定义的通知类型", "notification.unknown");
        };
    }
}
