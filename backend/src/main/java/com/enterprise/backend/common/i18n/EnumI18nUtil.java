package com.enterprise.backend.common.i18n;

import com.enterprise.backend.common.i18n.I18nMessageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 枚举值国际化工具
 *
 * 提供枚举值的多语言翻译功能,
 * 格式: {enumClass}.{enumName} = 翻译文本
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EnumI18nUtil {

    private final I18nMessageService messageService;

    /**
     * 获取枚举值的多语言显示名称
     *
     * @param enumClass 枚举类
     * @param enumName  枚举名称
     * @return 多语言显示名称
     */
    public <T extends Enum<T>> String getEnumDisplayName(Class<T> enumClass, String enumName) {
        String code = buildEnumMessageCode(enumClass, enumName);
        return messageService.getMessage(code);
    }

    /**
     * 获取枚举值的多语言显示名称(带默认值)
     *
     * @param enumClass     枚举类
     * @param enumName      枚举名称
     * @param defaultValue  默认值
     * @return 多语言显示名称
     */
    public <T extends Enum<T>> String getEnumDisplayName(Class<T> enumClass, String enumName, String defaultValue) {
        String code = buildEnumMessageCode(enumClass, enumName);
        String message = messageService.getMessage(code);
        return message.equals(code) ? defaultValue : message;
    }

    /**
     * 获取枚举值的多语言显示名称(根据枚举对象)
     *
     * @param enumValue 枚举对象
     * @return 多语言显示名称
     */
    public <T extends Enum<T>> String getEnumDisplayName(T enumValue) {
        if (enumValue == null) {
            return null;
        }
        return getEnumDisplayName(enumValue.getDeclaringClass(), enumValue.name());
    }

    /**
     * 构建枚举消息代码
     *
     * @param enumClass 枚举类
     * @param enumName  枚举名称
     * @return 消息代码
     */
    private <T extends Enum<T>> String buildEnumMessageCode(Class<T> enumClass, String enumName) {
        // 获取简类名(去掉包名)
        String simpleName = enumClass.getSimpleName();
        // 格式: enum.simpleName.enumName
        return "enum." + simpleName.toLowerCase() + "." + enumName.toLowerCase();
    }

    /**
     * 获取枚举列表的多语言映射
     *
     * @param enumClass 枚举类
     * @return 枚举名称到多语言显示名称的映射
     */
    public <T extends Enum<T>> Map<String, String> getEnumDisplayNameMap(Class<T> enumClass) {
        T[] enumValues = enumClass.getEnumConstants();
        Map<String, String> result = new HashMap<>();
        for (T value : enumValues) {
            result.put(value.name(), getEnumDisplayName(value));
        }
        return result;
    }

    /**
     * 获取枚举列表的多语言映射(包含值)
     *
     * @param enumClass   枚举类
     * @param valueGetter 值获取函数
     * @param <T>         枚举类型
     * @param <V>         值类型
     * @return 列表
     */
    public <T extends Enum<T>, V> List<EnumDisplayItem<V>> getEnumDisplayList(
            Class<T> enumClass,
            Function<T, V> valueGetter) {

        T[] enumValues = enumClass.getEnumConstants();
        return java.util.Arrays.stream(enumValues)
                .map(value -> new EnumDisplayItem<>(valueGetter.apply(value), getEnumDisplayName(value)))
                .collect(Collectors.toList());
    }

    /**
     * 枚举显示项
     *
     * @param <V> 值类型
     */
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class EnumDisplayItem<V> {
        /**
         * 枚举的值
         */
        private V value;

        /**
         * 多语言显示名称
         */
        private String displayName;
    }

    /**
     * 根据值获取枚举项的多语言显示名称
     *
     * @param enumClass 枚举类
     * @param value     值
     * @param nameGetter 值到枚举名称的映射函数
     * @return 多语言显示名称
     */
    public <T extends Enum<T>, V> String getDisplayNameByValue(
            Class<T> enumClass,
            V value,
            Function<V, String> nameGetter) {

        if (value == null) {
            return null;
        }
        String enumName = nameGetter.apply(value);
        return getEnumDisplayName(enumClass, enumName, value.toString());
    }
}
