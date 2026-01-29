package com.enterprise.backend.common.i18n;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.time.zone.ZoneRules;
import java.util.Locale;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 时区转换工具
 *
 * 支持:
 * - UTC 与本地时区之间的转换
 * - 存储时区统一使用 UTC,展示时区按用户偏好
 * - 定时任务多时区支持
 *
 * @author Enterprise Team
 */
@Slf4j
@Component
public class TimezoneUtil {

    /**
     * UTC 时区
     */
    public static final ZoneId UTC = ZoneId.of("UTC");

    /**
     * 中国时区
     */
    public static final ZoneId CHINA = ZoneId.of("Asia/Shanghai");

    /**
     * 默认显示时区(中国)
     */
    public static final ZoneId DEFAULT_DISPLAY_ZONE = CHINA;

    /**
     * 日期时间格式
     */
    public static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * 日期格式
     */
    public static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    /**
     * 时间格式
     */
    public static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");

    /**
     * ISO 日期时间格式
     */
    public static final DateTimeFormatter ISO_DATE_TIME_FORMATTER = DateTimeFormatter.ISO_DATE_TIME;

    // ==================== UTC 转换方法 ====================

    /**
     * 将本地时间转换为 UTC 时间
     *
     * @param localDateTime 本地时间
     * @param zoneId        本地时区
     * @return UTC 时间
     */
    public LocalDateTime toUtc(LocalDateTime localDateTime, ZoneId zoneId) {
        if (localDateTime == null) {
            return null;
        }
        ZonedDateTime zonedDateTime = localDateTime.atZone(zoneId);
        return zonedDateTime.withZoneSameInstant(UTC).toLocalDateTime();
    }

    /**
     * 将 UTC 时间转换为本地时间
     *
     * @param utcDateTime UTC 时间
     * @param zoneId      目标时区
     * @return 本地时间
     */
    public LocalDateTime fromUtc(LocalDateTime utcDateTime, ZoneId zoneId) {
        if (utcDateTime == null) {
            return null;
        }
        ZonedDateTime utcZoned = utcDateTime.atZone(UTC);
        return utcZoned.withZoneSameInstant(zoneId).toLocalDateTime();
    }

    /**
     * 将 UTC 时间转换为本地时间(使用默认时区)
     *
     * @param utcDateTime UTC 时间
     * @return 本地时间
     */
    public LocalDateTime fromUtc(LocalDateTime utcDateTime) {
        return fromUtc(utcDateTime, DEFAULT_DISPLAY_ZONE);
    }

    // ==================== 时间戳转换方法 ====================

    /**
     * 将时间戳转换为 UTC LocalDateTime
     *
     * @param timestamp 时间戳(毫秒)
     * @return UTC LocalDateTime
     */
    public LocalDateTime timestampToUtc(long timestamp) {
        return Instant.ofEpochMilli(timestamp)
                .atZone(UTC)
                .toLocalDateTime();
    }

    /**
     * 将时间戳转换为本地时间
     *
     * @param timestamp 时间戳(毫秒)
     * @param zoneId    目标时区
     * @return 本地时间
     */
    public LocalDateTime timestampToLocal(long timestamp, ZoneId zoneId) {
        return Instant.ofEpochMilli(timestamp)
                .atZone(zoneId)
                .toLocalDateTime();
    }

    /**
     * 将本地时间转换为时间戳
     *
     * @param localDateTime 本地时间
     * @param zoneId        本地时区
     * @return 时间戳(毫秒)
     */
    public long localToTimestamp(LocalDateTime localDateTime, ZoneId zoneId) {
        return localDateTime.atZone(zoneId)
                .toInstant()
                .toEpochMilli();
    }

    // ==================== ZonedDateTime 转换方法 ====================

    /**
     * 将 ZonedDateTime 转换为指定时区
     *
     * @param dateTime    ZonedDateTime
     * @param targetZone  目标时区
     * @return 转换后的 ZonedDateTime
     */
    public ZonedDateTime toZone(ZonedDateTime dateTime, ZoneId targetZone) {
        if (dateTime == null) {
            return null;
        }
        return dateTime.withZoneSameInstant(targetZone);
    }

    /**
     * 创建指定时区的当前时间
     *
     * @param zoneId 时区
     * @return 当前时间的 ZonedDateTime
     */
    public ZonedDateTime now(ZoneId zoneId) {
        return ZonedDateTime.now(zoneId);
    }

    // ==================== 日期转换方法 ====================

    /**
     * UTC 字符串转换为本地日期
     *
     * @param utcDateTime UTC 字符串 (如: 2024-01-15T10:30:00)
     * @param zoneId      目标时区
     * @return 本地日期
     */
    public LocalDate parseUtcDate(String utcDateTime, ZoneId zoneId) {
        LocalDateTime dateTime = LocalDateTime.parse(utcDateTime, ISO_DATE_TIME_FORMATTER);
        return fromUtc(dateTime, zoneId).toLocalDate();
    }

    /**
     * 格式化日期时间(指定时区)
     *
     * @param dateTime 日期时间
     * @param zoneId   时区
     * @param pattern  格式模式
     * @return 格式化后的字符串
     */
    public String format(LocalDateTime dateTime, ZoneId zoneId, String pattern) {
        if (dateTime == null) {
            return null;
        }
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(pattern);
        return dateTime.atZone(zoneId).format(formatter);
    }

    /**
     * 格式化日期时间(使用默认时区)
     *
     * @param dateTime 日期时间
     * @param pattern  格式模式
     * @return 格式化后的字符串
     */
    public String format(LocalDateTime dateTime, String pattern) {
        return format(dateTime, DEFAULT_DISPLAY_ZONE, pattern);
    }

    /**
     * 格式化日期时间(默认格式)
     *
     * @param dateTime 日期时间
     * @param zoneId   时区
     * @return 格式化后的字符串
     */
    public String formatDateTime(LocalDateTime dateTime, ZoneId zoneId) {
        return format(dateTime, zoneId, "yyyy-MM-dd HH:mm:ss");
    }

    /**
     * 格式化日期(默认格式)
     *
     * @param date   日期
     * @param zoneId 时区
     * @return 格式化后的字符串
     */
    public String formatDate(LocalDate date, ZoneId zoneId) {
        if (date == null) {
            return null;
        }
        return date.atStartOfDay().atZone(zoneId).format(DATE_FORMATTER);
    }

    /**
     * 格式化时间(默认格式)
     *
     * @param time   时间
     * @param zoneId 时区
     * @return 格式化后的字符串
     */
    public String formatTime(LocalTime time, ZoneId zoneId) {
        if (time == null) {
            return null;
        }
        // LocalTime 没有时区概念,直接格式化
        return time.format(TIME_FORMATTER);
    }

    // ==================== 时区信息方法 ====================

    /**
     * 获取所有可用时区
     *
     * @return 时区集合
     */
    public java.util.Set<String> getAvailableZones() {
        return ZoneId.getAvailableZoneIds();
    }

    /**
     * 获取系统默认时区
     *
     * @return 系统默认时区
     */
    public ZoneId getSystemDefaultZone() {
        return ZoneId.systemDefault();
    }

    /**
     * 根据时区 ID 获取时区
     *
     * @param zoneId 时区 ID (如: Asia/Shanghai, America/New_York)
     * @return ZoneId
     */
    public ZoneId getZoneId(String zoneId) {
        try {
            return ZoneId.of(zoneId);
        } catch (Exception e) {
            log.warn("无效的时区 ID: {}, 使用默认时区", zoneId);
            return DEFAULT_DISPLAY_ZONE;
        }
    }

    /**
     * 判断是否为有效时区
     *
     * @param zoneId 时区 ID
     * @return 是否有效
     */
    public boolean isValidZoneId(String zoneId) {
        try {
            ZoneId.of(zoneId);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * 获取时区的显示名称
     *
     * @param zoneId 时区 ID
     * @param locale 语言环境
     * @return 显示名称
     */
    public String getZoneDisplayName(String zoneId, Locale locale) {
        try {
            ZoneId zid = ZoneId.of(zoneId);
            return zid.getDisplayName(TextStyle.FULL, locale);
        } catch (Exception e) {
            log.warn("无效的时区 ID: {}", zoneId);
            return zoneId;
        }
    }

    /**
     * 获取时区的短显示名称
     *
     * @param zoneId 时区 ID
     * @param locale 语言环境
     * @return 短显示名称
     */
    public String getZoneShortDisplayName(String zoneId, Locale locale) {
        try {
            ZoneId zid = ZoneId.of(zoneId);
            return zid.getDisplayName(TextStyle.SHORT, locale);
        } catch (Exception e) {
            log.warn("无效的时区 ID: {}", zoneId);
            return zoneId;
        }
    }

    // ==================== 商业时间计算方法 ====================

    /**
     * 计算两个日期时间之间的天数差(考虑时区)
     *
     * @param start 开始时间
     * @param end   结束时间
     * @param zone  时区
     * @return 天数差
     */
    public long daysBetween(LocalDateTime start, LocalDateTime end, ZoneId zone) {
        LocalDate startDate = fromUtc(start, zone).toLocalDate();
        LocalDate endDate = fromUtc(end, zone).toLocalDate();
        return ChronoUnit.DAYS.between(startDate, endDate);
    }

    /**
     * 判断时间是否在工作时间范围内(中国时区)
     *
     * @param dateTime 要判断的时间
     * @return 是否在工作时间内 (9:00 - 18:00)
     */
    public boolean isWorkingHours(LocalDateTime dateTime) {
        return isWorkingHours(dateTime, CHINA);
    }

    /**
     * 判断时间是否在指定时区的工作时间范围内
     *
     * @param dateTime 要判断的时间
     * @param zoneId   时区
     * @return 是否在工作时间内 (9:00 - 18:00)
     */
    public boolean isWorkingHours(LocalDateTime dateTime, ZoneId zoneId) {
        LocalDateTime local = fromUtc(dateTime, zoneId);
        int hour = local.getHour();
        return hour >= 9 && hour < 18;
    }

    /**
     * 获取下一个工作日开始时间
     *
     * @param dateTime 参考时间
     * @param zoneId   时区
     * @return 下一个工作日的 09:00
     */
    public LocalDateTime nextWorkDayStart(LocalDateTime dateTime, ZoneId zoneId) {
        LocalDate date = fromUtc(dateTime, zoneId).toLocalDate();
        // 跳过周末
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        int daysToAdd = 1;
        if (dayOfWeek == DayOfWeek.FRIDAY) {
            daysToAdd = 3;
        } else if (dayOfWeek == DayOfWeek.SATURDAY) {
            daysToAdd = 2;
        }

        return date.plusDays(daysToAdd).atTime(9, 0);
    }
}
