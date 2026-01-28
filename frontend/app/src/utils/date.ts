/**
 * 日期时间处理工具
 * 使用 dayjs 统一处理日期格式化
 */

import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

// 配置 dayjs
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('zh-cn');

/**
 * 默认时区（Asia/Shanghai）
 */
const DEFAULT_TIMEZONE = 'Asia/Shanghai';

/**
 * 格式化日期为 YYYY-MM-DD
 * @param dateStr - 日期字符串
 * @param defaultValue - 默认值，当日期无效时返回
 * @returns 格式化后的日期字符串
 */
export function formatDate(dateStr?: string | null, defaultValue = '—'): string {
  if (!dateStr) return defaultValue;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return defaultValue;
    return date.format('YYYY-MM-DD');
  } catch {
    return defaultValue;
  }
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm
 * @param dateStr - 日期时间字符串
 * @param defaultValue - 默认值，当日期无效时返回
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(dateStr?: string | null, defaultValue = '—'): string {
  if (!dateStr) return defaultValue;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return defaultValue;
    return date.format('YYYY-MM-DD HH:mm');
  } catch {
    return defaultValue;
  }
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm:ss
 * @param dateStr - 日期时间字符串
 * @param defaultValue - 默认值，当日期无效时返回
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTimeFull(dateStr?: string | null, defaultValue = '—'): string {
  if (!dateStr) return defaultValue;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return defaultValue;
    return date.format('YYYY-MM-DD HH:mm:ss');
  } catch {
    return defaultValue;
  }
}

/**
 * 格式化相对时间（如：2小时前、3天前）
 * @param dateStr - 日期时间字符串
 * @param defaultValue - 默认值，当日期无效时返回
 * @returns 相对时间字符串
 */
export function formatRelativeTime(dateStr?: string | null, defaultValue = '—'): string {
  if (!dateStr) return defaultValue;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return defaultValue;
    return date.fromNow();
  } catch {
    return defaultValue;
  }
}

/**
 * 标准化日期字符串
 * 将各种格式的日期字符串转换为统一的 YYYY-MM-DD 格式
 * @param dateStr - 日期字符串
 * @returns 标准化后的日期字符串，如果无效则返回原值
 */
export function normalizeDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return dateStr;
    return date.format('YYYY-MM-DD');
  } catch {
    return dateStr;
  }
}

/**
 * 标准化日期时间字符串
 * 将各种格式的日期时间字符串转换为统一的 YYYY-MM-DD HH:mm:ss 格式
 * @param dateStr - 日期时间字符串
 * @returns 标准化后的日期时间字符串，如果无效则返回原值
 */
export function normalizeDateTime(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  try {
    const date = dayjs(dateStr);
    if (!date.isValid()) return dateStr;
    return date.format('YYYY-MM-DD HH:mm:ss');
  } catch {
    return dateStr;
  }
}

/**
 * 处理 API 返回的日期字段
 * 标准化日期字符串格式
 * @param obj - 包含日期字段的对象
 * @param dateFields - 需要处理的日期字段名数组
 * @returns 处理后的对象
 */
export function processDateFields<T extends Record<string, unknown>>(
  obj: T,
  dateFields: string[],
): T {
  if (!obj || typeof obj !== 'object') return obj;

  const processed = { ...obj } as Record<string, unknown>;
  for (const field of dateFields) {
    if (field in processed && processed[field] !== null && processed[field] !== undefined) {
      const normalized = normalizeDate(String(processed[field]));
      if (normalized) {
        processed[field] = normalized;
      }
    }
  }
  return processed as T;
}

/**
 * 处理 API 返回的日期时间字段
 * 标准化日期时间字符串格式
 * @param obj - 包含日期时间字段的对象
 * @param dateTimeFields - 需要处理的日期时间字段名数组
 * @returns 处理后的对象
 */
export function processDateTimeFields<T extends Record<string, unknown>>(
  obj: T,
  dateTimeFields: string[],
): T {
  if (!obj || typeof obj !== 'object') return obj;

  const processed = { ...obj } as Record<string, unknown>;
  for (const field of dateTimeFields) {
    if (field in processed && processed[field] !== null && processed[field] !== undefined) {
      const normalized = normalizeDateTime(String(processed[field]));
      if (normalized) {
        processed[field] = normalized;
      }
    }
  }
  return processed as T;
}

