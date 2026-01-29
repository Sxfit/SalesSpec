package com.enterprise.backend.common.i18n;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.context.NoSuchMessageException;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * 国际化消息服务
 *
 * 提供获取国际化消息的功能,
 * 支持根据语言环境获取对应语言的文案
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class I18nMessageService {

    private final MessageSource messageSource;

    /**
     * 获取消息(使用默认语言环境)
     *
     * @param code 消息代码
     * @return 消息内容
     */
    public String getMessage(String code) {
        return getMessage(code, null, Locale.getDefault());
    }

    /**
     * 获取消息(指定语言环境)
     *
     * @param code   消息代码
     * @param locale 语言环境
     * @return 消息内容
     */
    public String getMessage(String code, Locale locale) {
        return getMessage(code, null, locale);
    }

    /**
     * 获取消息(带参数)
     *
     * @param code 消息代码
     * @param args 参数数组
     * @return 消息内容
     */
    public String getMessage(String code, Object[] args) {
        return getMessage(code, args, Locale.getDefault());
    }

    /**
     * 获取消息(带参数和语言环境)
     *
     * @param code   消息代码
     * @param args   参数数组
     * @param locale 语言环境
     * @return 消息内容
     */
    public String getMessage(String code, Object[] args, Locale locale) {
        if (locale == null) {
            locale = Locale.getDefault();
        }

        try {
            return messageSource.getMessage(code, args, locale);
        } catch (NoSuchMessageException e) {
            log.warn("未找到国际化消息: code={}, locale={}", code, locale);
            // 如果找不到消息,返回消息代码
            return code;
        }
    }

    /**
     * 获取中文消息
     *
     * @param code 消息代码
     * @return 中文消息
     */
    public String getChineseMessage(String code) {
        return getMessage(code, null, Locale.SIMPLIFIED_CHINESE);
    }

    /**
     * 获取中文消息(带参数)
     *
     * @param code 消息代码
     * @param args 参数数组
     * @return 中文消息
     */
    public String getChineseMessage(String code, Object[] args) {
        return getMessage(code, args, Locale.SIMPLIFIED_CHINESE);
    }

    /**
     * 获取英文消息
     *
     * @param code 消息代码
     * @return 英文消息
     */
    public String getEnglishMessage(String code) {
        return getMessage(code, null, Locale.ENGLISH);
    }

    /**
     * 获取英文消息(带参数)
     *
     * @param code 消息代码
     * @param args 参数数组
     * @return 英文消息
     */
    public String getEnglishMessage(String code, Object[] args) {
        return getMessage(code, args, Locale.ENGLISH);
    }

    /**
     * 获取日语消息
     *
     * @param code 消息代码
     * @return 日语消息
     */
    public String getJapaneseMessage(String code) {
        return getMessage(code, null, Locale.JAPANESE);
    }

    /**
     * 获取日语消息(带参数)
     *
     * @param code 消息代码
     * @param args 参数数组
     * @return 日语消息
     */
    public String getJapaneseMessage(String code, Object[] args) {
        return getMessage(code, args, Locale.JAPANESE);
    }
}
