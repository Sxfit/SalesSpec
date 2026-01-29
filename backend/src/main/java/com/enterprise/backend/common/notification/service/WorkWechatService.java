package com.enterprise.backend.common.notification.service;

import com.enterprise.backend.common.i18n.I18nMessageService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

/**
 * 企业微信服务
 *
 * 提供企业微信消息推送功能,
 * 支持文本消息、卡片消息和多语言内容
 *
 * @author Enterprise Team
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WorkWechatService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final I18nMessageService messageService;

    @Value("${workweixin.corpid:}")
    private String corpId;

    @Value("${workweixin.corpsecret:}")
    private String corpSecret;

    @Value("${workweixin.agentid:}")
    private String agentId;

    @Value("${workweixin.api-url:https://qyapi.weixin.qq.com}")
    private String apiUrl;

    private String accessToken;
    private Instant tokenExpiry;

    /**
     * 获取访问令牌
     */
    public String getAccessToken() {
        if (accessToken == null || isTokenExpired()) {
            refreshAccessToken();
        }
        return accessToken;
    }

    /**
     * 检查令牌是否过期
     */
    private boolean isTokenExpired() {
        return tokenExpiry == null || Instant.now().isAfter(tokenExpiry);
    }

    /**
     * 刷新访问令牌
     */
    private void refreshAccessToken() {
        try {
            String url = apiUrl + "/cgi-bin/gettoken?corpid=" + corpId + "&corpsecret=" + corpSecret;
            HttpHeaders headers = new HttpHeaders();
            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode result = objectMapper.readTree(response.getBody());
                if (result.has("access_token")) {
                    accessToken = result.get("access_token").asText();
                    // 令牌有效期为2小时，提前10分钟刷新
                    tokenExpiry = Instant.now().plus(Duration.ofMinutes(110));
                    log.info("企业微信access_token刷新成功");
                } else {
                    log.error("获取access_token失败: {}", result);
                    throw new RuntimeException("获取access_token失败");
                }
            } else {
                throw new RuntimeException("请求access_token失败: " + response.getStatusCode());
            }
        } catch (Exception e) {
            log.error("刷新access_token异常", e);
            throw new RuntimeException("刷新access_token异常", e);
        }
    }

    /**
     * 发送文本消息
     *
     * @param userIds  用户ID列表
     * @param content  消息内容
     * @param locale   语言环境
     */
    public void sendTextMessage(List<String> userIds, String content, Locale locale) {
        try {
            String message = messageService.getMessage(content, locale);
            if (message.equals(content)) {
                // 没有找到翻译，使用默认内容
                message = formatMessage(content, locale);
            }

            Map<String, Object> messageBody = new HashMap<>();
            messageBody.put("msgtype", "text");
            messageBody.put("agentid", agentId);

            Map<String, Object> textContent = new HashMap<>();
            textContent.put("content", message);
            messageBody.put("text", textContent);

            Map<String, Object> body = new HashMap<>();
            body.put("touser", String.join("|", userIds));
            body.put("msgid", UUID.randomUUID().toString());
            body.put("messageBody", messageBody);

            sendMessage(body);
        } catch (Exception e) {
            log.error("发送文本消息失败: userIds={}", userIds, e);
            throw new RuntimeException("企业微信消息发送失败", e);
        }
    }

    /**
     * 发送文本卡片消息
     *
     * @param userIds    用户ID列表
     * @param title      卡片标题
     * @param content    卡片内容
     * @param url        跳转链接
     * @param locale     语言环境
     */
    public void sendTextCardMessage(List<String> userIds, String title, String content,
                                    String url, Locale locale) {
        try {
            String localizedTitle = messageService.getMessage(title, locale);
            if (localizedTitle.equals(title)) {
                localizedTitle = formatTitle(title, locale);
            }

            String localizedContent = messageService.getMessage(content, locale);
            if (localizedContent.equals(content)) {
                localizedContent = formatContent(content, locale);
            }

            StringBuilder htmlContent = new StringBuilder();
            htmlContent.append("<div class=\"gray\">").append(localizedContent).append("</div>");
            htmlContent.append("<div class=\"normal\">");
            htmlContent.append(messageService.getMessage("notification.click.view.details", locale));
            htmlContent.append("</div>");
            htmlContent.append("<div class=\"url\">").append(url).append("</div>");

            Map<String, Object> messageBody = new HashMap<>();
            messageBody.put("msgtype", "textcard");
            messageBody.put("agentid", agentId);

            Map<String, Object> textCardContent = new HashMap<>();
            textCardContent.put("title", localizedTitle);
            textCardContent.put("description", htmlContent.toString());
            textCardContent.put("url", url);
            textCardContent.put("btntxt", messageService.getMessage("notification.view.now", locale));
            messageBody.put("textcard", textCardContent);

            Map<String, Object> body = new HashMap<>();
            body.put("touser", String.join("|", userIds));
            body.put("msgid", UUID.randomUUID().toString());
            body.put("messageBody", messageBody);

            sendMessage(body);
        } catch (Exception e) {
            log.error("发送文本卡片消息失败: userIds={}", userIds, e);
            throw new RuntimeException("企业微信消息发送失败", e);
        }
    }

    /**
     * 发送通知消息
     *
     * @param userId      用户ID
     * @param subjectKey  主题键
     * @param contentKey  内容键
     * @param params      参数
     * @param url         跳转链接
     * @param locale      语言环境
     */
    public void sendNotificationMessage(String userId, String subjectKey, String contentKey,
                                        Map<String, Object> params, String url, Locale locale) {
        try {
            String title = messageService.getMessage(subjectKey + ".title", locale);
            if (title.equals(subjectKey + ".title")) {
                title = formatTitle(subjectKey, locale);
            }

            StringBuilder contentBuilder = new StringBuilder();
            contentBuilder.append(messageService.getMessage(contentKey, locale)).append("\n\n");

            for (Map.Entry<String, Object> entry : params.entrySet()) {
                String label = messageService.getMessage("field." + entry.getKey(), locale);
                if (label.equals("field." + entry.getKey())) {
                    label = formatFieldLabel(entry.getKey(), locale);
                }
                contentBuilder.append(label).append(": ").append(entry.getValue()).append("\n");
            }

            if (url != null && !url.isEmpty()) {
                contentBuilder.append("\n").append(messageService.getMessage("notification.click.view", locale));
                contentBuilder.append(": ").append(url);
            }

            sendTextCardMessage(Collections.singletonList(userId), title, contentBuilder.toString(), url, locale);
        } catch (Exception e) {
            log.error("发送通知消息失败: userId={}", userId, e);
            throw new RuntimeException("企业微信消息发送失败", e);
        }
    }

    /**
     * 发送消息到群聊
     *
     * @param chatId    群聊ID
     * @param content   消息内容
     */
    public void sendGroupMessage(String chatId, String content) {
        try {
            Map<String, Object> messageBody = new HashMap<>();
            messageBody.put("msgtype", "text");
            messageBody.put("agentid", agentId);

            Map<String, Object> textContent = new HashMap<>();
            textContent.put("content", content);
            messageBody.put("text", textContent);

            Map<String, Object> body = new HashMap<>();
            body.put("chatid", chatId);
            body.put("msgid", UUID.randomUUID().toString());
            body.put("messageBody", messageBody);

            String url = apiUrl + "/cgi-bin/chat/send?access_token=" + getAccessToken();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode result = objectMapper.readTree(response.getBody());
                if (result.has("errcode") && result.get("errcode").asInt() == 0) {
                    log.info("群消息发送成功: chatId={}", chatId);
                } else {
                    log.error("群消息发送失败: {}", result);
                }
            }
        } catch (Exception e) {
            log.error("发送群消息失败: chatId={}", chatId, e);
        }
    }

    /**
     * 发送消息
     */
    private void sendMessage(Map<String, Object> body) {
        try {
            String url = apiUrl + "/cgi-bin/message/send?access_token=" + getAccessToken();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode() == HttpStatus.OK) {
                JsonNode result = objectMapper.readTree(response.getBody());
                if (result.has("errcode") && result.get("errcode").asInt() == 0) {
                    log.info("企业微信消息发送成功");
                } else {
                    log.error("企业微信消息发送失败: {}", result);
                    throw new RuntimeException("消息发送失败: " + result.get("errmsg"));
                }
            } else {
                throw new RuntimeException("请求失败: " + response.getStatusCode());
            }
        } catch (Exception e) {
            log.error("发送消息异常", e);
            throw new RuntimeException("消息发送异常", e);
        }
    }

    /**
     * 验证用户ID格式
     */
    public boolean isValidUserId(String userId) {
        return userId != null && !userId.isEmpty() && userId.matches("^[a-zA-Z0-9_-]+$");
    }

    /**
     * 格式化消息内容
     */
    private String formatMessage(String contentKey, Locale locale) {
        String key = contentKey.contains(".") ? contentKey.substring(contentKey.lastIndexOf(".") + 1) : contentKey;
        return "【" + key + "】您有一条新消息";
    }

    /**
     * 格式化标题
     */
    private String formatTitle(String titleKey, Locale locale) {
        String key = titleKey.contains(".") ? titleKey.substring(titleKey.lastIndexOf(".") + 1) : titleKey;
        // 首字母大写
        key = key.substring(0, 1).toUpperCase() + key.substring(1);
        return "通知: " + key;
    }

    /**
     * 格式化内容
     */
    private String formatContent(String contentKey, Locale locale) {
        String key = contentKey.contains(".") ? contentKey.substring(contentKey.lastIndexOf(".") + 1) : contentKey;
        return "您有一条新的" + key + "通知";
    }

    /**
     * 格式化字段标签
     */
    private String formatFieldLabel(String fieldKey, Locale locale) {
        // 驼峰转空格分隔
        String label = fieldKey.replaceAll("([A-Z])", " $1").trim();
        // 首字母大写
        label = label.substring(0, 1).toUpperCase() + label.substring(1);
        return label;
    }
}
