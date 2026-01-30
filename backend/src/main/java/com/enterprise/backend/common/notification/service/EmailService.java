package com.enterprise.backend.common.notification.service;

import com.enterprise.backend.common.i18n.I18nMessageService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * 邮件服务
 *
 * 提供邮件发送功能,
 * 支持HTML模板和多语言内容
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnBean(JavaMailSender.class)
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final I18nMessageService messageService;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${spring.mail.nickname:SalesSpec}")
    private String fromNickname;

    /**
     * 发送简单文本邮件
     *
     * @param to        收件人邮箱
     * @param subject   邮件主题
     * @param content   邮件内容
     * @param locale    语言环境
     */
    public void sendSimpleEmail(String to, String subject, String content, Locale locale) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());

            helper.setFrom(formatFromAddress(fromNickname, locale));
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, false);

            mailSender.send(message);
            log.info("邮件发送成功: to={}, subject={}", to, subject);
        } catch (MessagingException e) {
            log.error("邮件发送失败: to={}, subject={}", to, subject, e);
            throw new RuntimeException("邮件发送失败", e);
        }
    }

    /**
     * 发送HTML格式邮件
     *
     * @param to          收件人邮箱
     * @param subject     邮件主题
     * @param htmlContent HTML内容
     * @param locale      语言环境
     */
    public void sendHtmlEmail(String to, String subject, String htmlContent, Locale locale) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());

            helper.setFrom(formatFromAddress(fromNickname, locale));
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("HTML邮件发送成功: to={}, subject={}", to, subject);
        } catch (MessagingException e) {
            log.error("HTML邮件发送失败: to={}, subject={}", to, subject, e);
            throw new RuntimeException("邮件发送失败", e);
        }
    }

    /**
     * 发送模板邮件
     *
     * @param to           收件人邮箱
     * @param subject      邮件主题
     * @param templateName 模板名称
     * @param context      模板变量
     * @param locale       语言环境
     */
    public void sendTemplateEmail(String to, String subject, String templateName,
                                  Context context, Locale locale) {
        try {
            // 设置语言上下文
            context.setLocale(locale);

            // 渲染HTML内容
            String htmlContent = templateEngine.process(templateName, context);

            // 获取本地化主题
            String localizedSubject = messageService.getMessage(subject, locale);
            if (localizedSubject.equals(subject)) {
                // 如果没有找到翻译，使用默认主题
                localizedSubject = formatSubject(subject, locale);
            }

            sendHtmlEmail(to, localizedSubject, htmlContent, locale);
        } catch (Exception e) {
            log.error("模板邮件发送失败: to={}, template={}", to, templateName, e);
            throw new RuntimeException("邮件发送失败", e);
        }
    }

    /**
     * 发送通知邮件
     *
     * @param to           收件人邮箱
     * @param subjectKey   主题键
     * @param contentKey   内容键
     * @param params       模板参数
     * @param locale       语言环境
     */
    public void sendNotificationEmail(String to, String subjectKey, String contentKey,
                                      java.util.Map<String, Object> params, Locale locale) {
        try {
            Context context = new Context(locale);
            context.setVariables(params);

            String subject = messageService.getMessage(subjectKey, locale);
            String templateName = "email/" + contentKey.replace(".", "/");

            sendTemplateEmail(to, subject, templateName, context, locale);
        } catch (Exception e) {
            log.error("通知邮件发送失败: to={}, subjectKey={}", to, subjectKey, e);
            // 降级为简单邮件
            String subject = messageService.getMessage(subjectKey, locale);
            StringBuilder content = new StringBuilder();
            content.append(messageService.getMessage(contentKey, locale)).append("\n\n");
            for (java.util.Map.Entry<String, Object> entry : params.entrySet()) {
                content.append(entry.getKey()).append(": ").append(entry.getValue()).append("\n");
            }
            sendSimpleEmail(to, subject, content.toString(), locale);
        }
    }

    /**
     * 批量发送邮件
     *
     * @param tos     收件人邮箱列表
     * @param subject 邮件主题
     * @param content 邮件内容
     * @param locale  语言环境
     */
    public void sendBatchEmail(java.util.List<String> tos, String subject, String content, Locale locale) {
        for (String to : tos) {
            try {
                sendSimpleEmail(to, subject, content, locale);
            } catch (Exception e) {
                log.error("批量邮件发送失败: to={}", to, e);
            }
        }
    }

    /**
     * 验证邮箱格式
     *
     * @param email 邮箱地址
     * @return 是否有效
     */
    public boolean isValidEmail(String email) {
        if (email == null || email.isEmpty()) {
            return false;
        }
        return email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    }

    /**
     * 格式化发件人地址
     */
    private String formatFromAddress(String nickname, Locale locale) {
        try {
            String localizedNickname = messageService.getMessage("email.sender.nickname", locale);
            if (localizedNickname.equals("email.sender.nickname")) {
                localizedNickname = nickname;
            }
            return String.format("%s <%s>", localizedNickname, fromEmail);
        } catch (Exception e) {
            return String.format("%s <%s>", nickname, fromEmail);
        }
    }

    /**
     * 格式化主题
     */
    private String formatSubject(String subjectKey, Locale locale) {
        try {
            return messageService.getMessage(subjectKey, locale);
        } catch (Exception e) {
            // 返回默认主题格式
            String key = subjectKey.contains(".") ? subjectKey.substring(subjectKey.lastIndexOf(".") + 1) : subjectKey;
            return "[" + key + "] Notification";
        }
    }
}
