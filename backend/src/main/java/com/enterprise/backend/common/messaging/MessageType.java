package com.enterprise.backend.common.messaging;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 消息类型枚举
 *
 * 定义系统中的所有消息类型
 *
 * @author Enterprise Team
 */
public class MessageType {

    /**
     * 消息类型: 线索分配通知
     */
    public static final String LEAD_ASSIGNED = "LEAD_ASSIGNED";

    /**
     * 消息类型: 线索回收通知
     */
    public static final String LEAD_RECYCLED = "LEAD_RECYCLED";

    /**
     * 消息类型: 待办提醒通知
     */
    public static final String TODO_REMINDER = "TODO_REMINDER";

    /**
     * 消息类型: AI爬虫任务
     */
    public static final String AI_CRAWLER_TASK = "AI_CRAWLER_TASK";

    /**
     * 消息类型: 线索结构化任务
     */
    public static final String LEAD_STRUCTURE_TASK = "LEAD_STRUCTURE_TASK";

    /**
     * 消息类型: 邮件发送
     */
    public static final String EMAIL_SEND = "EMAIL_SEND";

    /**
     * 消息类型: 企业微信通知
     */
    public static final String WORK_WECHAT_NOTIFY = "WORK_WECHAT_NOTIFY";

    /**
     * 消息类型: 线索自动分配
     */
    public static final String LEAD_AUTO_ASSIGN = "LEAD_AUTO_ASSIGN";

    /**
     * 消息类型: 线索回收任务
     */
    public static final String LEAD_RECYCLE_TASK = "LEAD_RECYCLE_TASK";

    /**
     * 消息类型: 线索导入任务
     */
    public static final String LEAD_IMPORT_TASK = "LEAD_IMPORT_TASK";

    /**
     * 消息类型: 线索导出任务
     */
    public static final String LEAD_EXPORT_TASK = "LEAD_EXPORT_TASK";

    /**
     * 消息类型信息
     */
    @Getter
    @AllArgsConstructor
    public static class MessageTypeInfo {
        private String code;
        private String name;
        private String description;
        private String queue;
        private String routingKey;
    }

    /**
     * 获取消息类型信息
     *
     * @param type 消息类型代码
     * @return 消息类型信息
     */
    public static MessageTypeInfo getInfo(String type) {
        return switch (type) {
            case LEAD_ASSIGNED -> new MessageTypeInfo(type, "线索分配通知", "分配线索给销售人员时发送通知", "notification", "notification.lead.assigned");
            case LEAD_RECYCLED -> new MessageTypeInfo(type, "线索回收通知", "线索被回收时发送通知", "notification", "notification.lead.recycled");
            case TODO_REMINDER -> new MessageTypeInfo(type, "待办提醒通知", "待办事项到期前发送提醒", "notification", "notification.todo.reminder");
            case AI_CRAWLER_TASK -> new MessageTypeInfo(type, "AI爬虫任务", "触发AI爬虫抓取线索数据", "ai-task", "ai-task.crawler");
            case LEAD_STRUCTURE_TASK -> new MessageTypeInfo(type, "线索结构化任务", "将爬取的原始数据结构化", "ai-task", "ai-task.structure");
            case EMAIL_SEND -> new MessageTypeInfo(type, "邮件发送", "异步发送邮件", "notification", "notification.email");
            case WORK_WECHAT_NOTIFY -> new MessageTypeInfo(type, "企微通知", "发送企业微信通知", "notification", "notification.workwechat");
            case LEAD_AUTO_ASSIGN -> new MessageTypeInfo(type, "线索自动分配", "按规则自动分配线索", "assignment", "assignment.auto");
            case LEAD_RECYCLE_TASK -> new MessageTypeInfo(type, "线索回收任务", "扫描并回收超时未跟进的线索", "assignment", "assignment.recycle");
            case LEAD_IMPORT_TASK -> new MessageTypeInfo(type, "线索导入任务", "批量导入线索数据", "import-export", "import-export.lead.import");
            case LEAD_EXPORT_TASK -> new MessageTypeInfo(type, "线索导出任务", "批量导出线索数据", "import-export", "import-export.lead.export");
            default -> new MessageTypeInfo(type, "未知类型", "未定义的消息类型", "default", "default");
        };
    }

    /**
     * 判断是否为通知类消息
     *
     * @param type 消息类型
     * @return 是否为通知类消息
     */
    public static boolean isNotification(String type) {
        return LEAD_ASSIGNED.equals(type) ||
                LEAD_RECYCLED.equals(type) ||
                TODO_REMINDER.equals(type) ||
                EMAIL_SEND.equals(type) ||
                WORK_WECHAT_NOTIFY.equals(type);
    }

    /**
     * 判断是否为任务类消息
     *
     * @param type 消息类型
     * @return 是否为任务类消息
     */
    public static boolean isTask(String type) {
        return AI_CRAWLER_TASK.equals(type) ||
                LEAD_STRUCTURE_TASK.equals(type) ||
                LEAD_AUTO_ASSIGN.equals(type) ||
                LEAD_RECYCLE_TASK.equals(type) ||
                LEAD_IMPORT_TASK.equals(type) ||
                LEAD_EXPORT_TASK.equals(type);
    }
}
