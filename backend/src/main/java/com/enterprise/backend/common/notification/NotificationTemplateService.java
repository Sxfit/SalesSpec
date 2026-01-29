package com.enterprise.backend.common.notification;

import com.enterprise.backend.common.i18n.I18nMessageService;
import com.enterprise.backend.common.notification.dto.NotificationContext;
import com.enterprise.backend.common.notification.dto.NotificationResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * 多语言通知模板服务
 *
 * 提供通知内容的模板渲染,
 * 支持多语言切换
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationTemplateService {

    private final I18nMessageService messageService;

    /**
     * 日期时间格式化器
     */
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    /**
     * 渲染通知内容
     *
     * @param type     通知类型
     * @param context  通知上下文
     * @param locale   语言环境
     * @return 渲染后的内容
     */
    public String render(String type, NotificationContext context, Locale locale) {
        String templateKey = NotificationType.getInfo(type).getTemplateKey();
        String template = getTemplate(templateKey, locale);

        return replacePlaceholders(template, context, locale);
    }

    /**
     * 渲染通知标题
     *
     * @param type   通知类型
     * @param locale 语言环境
     * @return 通知标题
     */
    public String renderTitle(String type, Locale locale) {
        String titleKey = NotificationType.getInfo(type).getTemplateKey() + ".title";
        return messageService.getMessage(titleKey, locale);
    }

    /**
     * 获取模板内容
     */
    private String getTemplate(String templateKey, Locale locale) {
        // 先尝试获取完整模板键
        String fullKey = "notification.template." + templateKey;
        String template = messageService.getMessage(fullKey, locale);

        // 如果没有找到,返回默认模板
        if (template.equals(fullKey)) {
            return getDefaultTemplate(templateKey);
        }

        return template;
    }

    /**
     * 获取默认模板
     */
    private String getDefaultTemplate(String templateKey) {
        return switch (templateKey) {
            case "notification.lead.assigned" -> "您有一条新的线索待跟进: {brandName} ({country})";
            case "notification.lead.recycled" -> "您的线索 {brandName} 已被回收至公海池";
            case "notification.todo.reminder" -> "您有一条待办事项即将到期: {todoContent}";
            case "notification.todo.expired" -> "您的待办事项已过期: {todoContent}";
            case "notification.lead.converted" -> "恭喜!线索 {brandName} 已成功转化为客户";
            case "notification.assignment.failed" -> "线索 {brandName} 自动分配失败,请手动处理";
            default -> "您有一条新消息";
        };
    }

    /**
     * 替换占位符
     */
    private String replacePlaceholders(String template, NotificationContext context, Locale locale) {
        if (template == null || context == null) {
            return template;
        }

        Map<String, Object> params = buildParams(context, locale);

        String result = template;
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            String placeholder = "{" + entry.getKey() + "}";
            String value = entry.getValue() != null ? entry.getValue().toString() : "";
            result = result.replace(placeholder, value);
        }

        return result;
    }

    /**
     * 构建参数映射
     */
    private Map<String, Object> buildParams(NotificationContext context, Locale locale) {
        Map<String, Object> params = new HashMap<>();

        // 基本信息
        params.put("brandName", context.getBrandName() != null ? context.getBrandName() : "");
        params.put("country", context.getCountry() != null ? context.getCountry() : "");
        params.put("customerName", context.getCustomerName() != null ? context.getCustomerName() : "");

        // 待办相关信息
        params.put("todoContent", context.getTodoContent() != null ? context.getTodoContent() : "");
        params.put("todoTime", formatDateTime(context.getTodoTime(), locale));

        // 人员信息
        params.put("assigneeName", context.getAssigneeName() != null ? context.getAssigneeName() : "");
        params.put("ownerName", context.getOwnerName() != null ? context.getOwnerName() : "");

        // 时间信息
        params.put("actionTime", formatDateTime(context.getActionTime(), locale));

        return params;
    }

    /**
     * 格式化日期时间
     */
    private String formatDateTime(LocalDateTime dateTime, Locale locale) {
        if (dateTime == null) {
            return "";
        }
        return dateTime.format(DATE_TIME_FORMATTER);
    }

    /**
     * 验证通知类型是否有效
     */
    public boolean isValidNotificationType(String type) {
        return NotificationType.getInfo(type) != null;
    }

    /**
     * 获取支持的通知类型列表
     */
    public java.util.List<String> getSupportedTypes() {
        return java.util.List.of(
                NotificationType.LEAD_ASSIGNED,
                NotificationType.LEAD_RECYCLED,
                NotificationType.TODO_REMINDER,
                NotificationType.TODO_EXPIRED,
                NotificationType.LEAD_CONVERTED,
                NotificationType.ASSIGNMENT_FAILED
        );
    }
}
