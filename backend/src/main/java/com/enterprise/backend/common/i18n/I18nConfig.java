package com.enterprise.backend.common.i18n;

import org.springframework.context.MessageSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.support.ReloadableResourceBundleMessageSource;
import org.springframework.web.servlet.LocaleResolver;
import org.springframework.web.servlet.i18n.AcceptHeaderLocaleResolver;
import org.springframework.web.servlet.i18n.SessionLocaleResolver;

import java.util.Locale;

/**
 * 国际化配置
 *
 * 支持多语言切换:
 * - 中文 (zh_CN)
 * - 英文 (en_US)
 * - 日语 (ja_JP) - 可扩展
 * - 西班牙语 (es_ES) - 可扩展
 *
 * @author Enterprise Team
 */
@Configuration
public class I18nConfig {

    /**
     * 配置消息源
     * 使用 ReloadableResourceBundleMessageSource 支持热更新
     */
    @Bean
    public MessageSource messageSource() {
        ReloadableResourceBundleMessageSource messageSource = new ReloadableResourceBundleMessageSource();
        // 配置语言文件路径 (classpath:messages/messages)
        messageSource.setBasename("classpath:messages/messages");
        // 默认编码
        messageSource.setDefaultEncoding("UTF-8");
        // 缓存时间(秒), -1表示不缓存
        messageSource.setCacheSeconds(3600);
        // 是否始终使用消息代码作为默认消息
        messageSource.setUseCodeAsDefaultMessage(true);
        return messageSource;
    }

    /**
     * 配置本地解析器
     * 使用 AcceptHeaderLocaleResolver 从请求头 Accept-Language 解析语言
     */
    @Bean
    public LocaleResolver localeResolver() {
        AcceptHeaderLocaleResolver localeResolver = new AcceptHeaderLocaleResolver();
        // 设置默认语言
        localeResolver.setDefaultLocale(Locale.SIMPLIFIED_CHINESE);
        return localeResolver;
    }
}
