package com.enterprise.backend.common.notification;

import com.enterprise.backend.common.exception.BusinessException;
import com.enterprise.backend.common.i18n.I18nMessageService;
import com.enterprise.backend.common.notification.dto.NotificationContext;
import com.enterprise.backend.common.notification.dto.NotificationResult;
import com.enterprise.backend.common.notification.service.EmailService;
import com.enterprise.backend.common.notification.service.WorkWechatService;
import com.enterprise.backend.common.security.UserContextHolder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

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
    private final Optional<EmailService> emailService;
    private final WorkWechatService workWechatService;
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

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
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

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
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

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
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

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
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

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
    }

    /**
     * 发送分配失败通知
     *
     * @param context 通知上下文
     * @param locale  语言环境
     * @return 通知结果
     */
    public NotificationResult sendAssignmentFailedNotification(NotificationContext context, Locale locale) {
        log.info("发送分配失败通知: brand={}", context.getBrandName());

        String type = NotificationType.ASSIGNMENT_FAILED;
        String title = templateService.renderTitle(type, locale);
        String content = templateService.render(type, context, locale);

        return sendNotification(
                type,
                title,
                content,
                context.getRecipientId(),
                context.getRecipientEmail(),
                context.getWorkWechatUserId(),
                context.getDetailUrl(),
                locale
        );
    }

    /**
     * 发送通知(内部方法)
     */
    private NotificationResult sendNotification(String type, String title, String content,
                                                Long recipientId, String recipientEmail,
                                                String workWechatUserId, String detailUrl,
                                                Locale locale) {
        String notificationId = UUID.randomUUID().toString();
        List<String> channels = new ArrayList<>();
        Map<String, Object> channelResults = new HashMap<>();

        try {
            // 1. 发送邮件通知（仅当配置了 JavaMailSender 时）
            if (emailService.isPresent() && recipientEmail != null && !recipientEmail.isEmpty() && isValidEmail(recipientEmail)) {
                try {
                    emailService.get().sendHtmlEmail(recipientEmail, title, formatHtmlEmail(title, content, detailUrl, locale), locale);
                    channels.add("email");
                    channelResults.put("email", true);
                } catch (Exception e) {
                    log.error("邮件发送失败", e);
                    channels.add("email");
                    channelResults.put("email", false);
                    channelResults.put("email_error", e.getMessage());
                }
            }

            // 2. 发送企业微信通知
            if (workWechatUserId != null && !workWechatUserId.isEmpty()) {
                try {
                    if (detailUrl != null && !detailUrl.isEmpty()) {
                        workWechatService.sendTextCardMessage(
                                Collections.singletonList(workWechatUserId),
                                title,
                                content,
                                detailUrl,
                                locale
                        );
                    } else {
                        workWechatService.sendTextMessage(
                                Collections.singletonList(workWechatUserId),
                                title + "\n" + content,
                                locale
                        );
                    }
                    channels.add("workwechat");
                    channelResults.put("workwechat", true);
                } catch (Exception e) {
                    log.error("企业微信发送失败", e);
                    channels.add("workwechat");
                    channelResults.put("workwechat", false);
                    channelResults.put("workwechat_error", e.getMessage());
                }
            }

            boolean success = !channels.isEmpty() && channelResults.values().stream()
                    .anyMatch(v -> v instanceof Boolean && (Boolean) v);

            log.info("通知处理完成: id={}, type={}, channels={}, success={}",
                    notificationId, type, channels, success);

            return NotificationResult.success(
                    notificationId,
                    type,
                    title,
                    content,
                    recipientId,
                    recipientEmail,
                    channels,
                    channelResults
            );

        } catch (Exception e) {
            log.error("通知发送异常: id={}, type={}", notificationId, type, e);
            return NotificationResult.fail(type, e.getMessage(), channels, channelResults);
        }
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

                results.add(sendNotification(
                        type,
                        title,
                        content,
                        context.getRecipientId(),
                        context.getRecipientEmail(),
                        context.getWorkWechatUserId(),
                        context.getDetailUrl(),
                        locale
                ));
            } catch (Exception e) {
                log.error("批量发送通知失败", e);
                results.add(NotificationResult.fail(type, e.getMessage()));
            }
        }

        return results;
    }

    /**
     * 批量发送线索分配通知
     *
     * @param contexts 通知上下文列表
     * @param locale   语言环境
     * @return 发送结果列表
     */
    public List<NotificationResult> sendBatchLeadAssignedNotification(List<NotificationContext> contexts, Locale locale) {
        log.info("批量发送线索分配通知: count={}", contexts.size());

        List<NotificationResult> results = new ArrayList<>();
        for (NotificationContext context : contexts) {
            results.add(sendLeadAssignedNotification(context, locale));
        }

        // 汇总结果
        long successCount = results.stream().filter(r -> r.isSuccess()).count();
        log.info("批量发送线索分配通知完成: total={}, success={}", contexts.size(), successCount);

        return results;
    }

    /**
     * 验证邮箱格式
     */
    public boolean isValidEmail(String email) {
        return emailService.map(s -> s.isValidEmail(email)).orElseGet(() -> isValidEmailFallback(email));
    }

    private static boolean isValidEmailFallback(String email) {
        if (email == null || email.isEmpty()) {
            return false;
        }
        return email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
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

    /**
     * 格式化HTML邮件内容
     */
    private String formatHtmlEmail(String title, String content, String detailUrl, Locale locale) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html lang=\"").append(locale.getLanguage()).append("\">");
        html.append("<head>");
        html.append("<meta charset=\"UTF-8\">");
        html.append("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">");
        html.append("<title>").append(title).append("</title>");
        html.append("<style>");
        html.append("body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }");
        html.append(".container { background: #f9f9f9; border-radius: 8px; padding: 24px; }");
        html.append(".header { background: #1890ff; color: white; padding: 16px 24px; margin: -24px -24px 24px -24px; border-radius: 8px 8px 0 0; }");
        html.append(".title { margin: 0; font-size: 18px; }");
        html.append(".content { background: white; padding: 16px; border-radius: 4px; margin-bottom: 16px; }");
        html.append(".button { display: inline-block; background: #1890ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin-top: 16px; }");
        html.append(".footer { text-align: center; color: #999; font-size: 12px; margin-top: 24px; }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class=\"container\">");
        html.append("<div class=\"header\">");
        html.append("<h1 class=\"title\">").append(title).append("</h1>");
        html.append("</div>");
        html.append("<div class=\"content\">");
        html.append("<p>").append(content.replace("\n", "</p><p>")).append("</p>");
        if (detailUrl != null && !detailUrl.isEmpty()) {
            html.append("<a href=\"").append(detailUrl).append("\" class=\"button\">");
            html.append(messageService.getMessage("notification.view.details", locale));
            html.append("</a>");
        }
        html.append("</div>");
        html.append("<div class=\"footer\">");
        html.append("<p>").append(messageService.getMessage("email.footer.auto", locale)).append("</p>");
        html.append("</div>");
        html.append("</div>");
        html.append("</body>");
        html.append("</html>");
        return html.toString();
    }
}
