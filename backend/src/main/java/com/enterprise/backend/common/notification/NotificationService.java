package com.enterprise.backend.common.notification;

import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.common.i18n.I18nMessageService;
import com.enterprise.backend.common.notification.dto.NotificationContext;
import com.enterprise.backend.common.notification.dto.NotificationResult;
import com.enterprise.backend.common.security.UserContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 多语言通知服务
 *
 * 提供通知的发送、管理功能,
 * 支持邮件、企业微信等多渠道通知
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationTemplateService templateService;
    private final I18nMessageService messageService;
    private final UserContextHolder userContextHolder;

    /**
     * 发送线索分配通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendLeadAssignedNotification(NotificationContext context, Locale locale) {
        log.info("发送线索分配通知: brand={}, assignee={}",
                context.getBrandName(), context.getAssigneeName());

        String type = NotificationType.LEAD_ASSIGNED;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(type, title, content, context, locale);
    }

    /**
     * 发送线索回收通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendLeadRecycledNotification(NotificationContext context, Locale locale) {
        log.info("发送线索回收通知: brand={}, owner={}",
                context.getBrandName(), context.getOwnerName());

        String type = NotificationType.LEAD_RECYCLED;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(type, title, content, context, locale);
    }

    /**
     * 发送待办提醒通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendTodoReminderNotification(NotificationContext context, Locale locale) {
        log.info("发送待办提醒通知: content={}, assignee={}",
                context.getTodoContent(), context.getAssigneeName());

        String type = NotificationType.TODO_REMINDER;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(type, title, content, context, locale);
    }

    /**
     * 发送待办到期通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendTodoExpiredNotification(NotificationContext context, Locale locale) {
        log.info("发送待办到期通知: content={}, assignee={}",
                context.getTodoContent(), context.getAssigneeName());

        String type = NotificationType.TODO_EXPIRED;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(type, title, content, context, locale);
    }

    /**
     * 发送线索转化通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendLeadConvertedNotification(NotificationContext context, Locale locale) {
        log.info("发送线索转化通知: brand={}, owner={}",
                context.getBrandName(), context.getOwnerName());

        String type = NotificationType.LEAD_CONVERTED;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(type, title, content, context, locale);
    }

    /**
     * 批量发送通知
     *
     * @param contexts 通知上下文列表
     * @param type     通知类型
     * @param locale   语言环境
     * @return 发送结果列表
     */
    public List<NotificationResult> sendBatchNotification(List<NotificationContext> contexts,
                                                           String type, Locale locale) {
        log.info("批量发送通知: count={}, type={}", contexts.size(), type);

        List<NotificationResult> results = new ArrayList<>();
        for (NotificationContext context : contexts) {
            try {
                String title = templateService.renderTitle(type, locale);
                String content = templateService.render(type, context, locale);
                results.add(sendNotification(type, title, content, context, locale));
            } catch (Exception e) {
                log.error("批量发送通知失败", e);
                results.add(NotificationResult.fail(type, e.getMessage()));
            }
        }

        return results;
    }

    /**
     * 发送通知(内部方法)
     */
    private NotificationResult sendNotification(String type, String title, String content,
                                                  NotificationContext context, Locale locale) {
        String notificationId = UUID.randomUUID().toString();

        try {
            // TODO: 实际发送通知(邮件/企微)
            // 这里先模拟发送过程

            // 1. 发送邮件通知
            if (context.getRecipientEmail() != null && !context.getRecipientEmail().isEmpty()) {
                sendEmailNotification(context.getRecipientEmail(), title, content, locale);
            }

            // 2. 发送企业微信通知
            if (context.getWorkWechatUserId() != null && !context.getWorkWechatUserId().isEmpty()) {
                sendWorkWechatNotification(context.getWorkWechatUserId(), title, content);
            }

            log.info("通知发送成功: id={}, type={}", notificationId, type);

            return NotificationResult.success(
                    notificationId,
                    type,
                    title,
                    content,
                    context.getRecipientId(),
                    context.getRecipientEmail()
            );

        } catch (Exception e) {
            log.error("通知发送失败: id={}, type={}", notificationId, type, e);
            return NotificationResult.fail(type, e.getMessage());
        }
    }

    /**
     * 发送邮件通知
     */
    private void sendEmailNotification(String email, String title, String content, Locale locale) {
        log.info("发送邮件通知: email={}, title={}", email, title);
        // TODO: 集成邮件服务发送邮件
    }

    /**
     * 发送企业微信通知
     */
    private void sendWorkWechatNotification(String userId, String title, String content) {
        log.info("发送企微通知: userId={}, title={}", userId, title);
        // TODO: 集成企业微信 API 发送通知
    }

    /**
     * 根据用户获取语言环境
     */
    public Locale getUserLocale() {
        String language = userContextHolder.getLanguage();
        if (language == null || language.isEmpty()) {
            return Locale.getDefault();
        }

        // 解析语言代码
        String[] parts = language.split("[-_]");
        if (parts.length >= 2) {
            return new Locale(parts[0], parts[1]);
        }
        return new Locale(parts[0]);
    }

    /**
     * 获取用户时区
     */
    public java.time.ZoneId getUserTimezone() {
        String timezoneId = userContextHolder.getTimezone();
        if (timezoneId == null || timezoneId.isEmpty()) {
            return java.time.ZoneId.systemDefault();
        }
        try {
            return java.time.ZoneId.of(timezoneId);
        } catch (Exception e) {
            return java.time.ZoneId.systemDefault();
        }
    }

    /**
     * 格式化通知时间
     */
    public String formatNotificationTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return "";
        }
        return dateTime.atZone(getUserTimezone())
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
    }
}
