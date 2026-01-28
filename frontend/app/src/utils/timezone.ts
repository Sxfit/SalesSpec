import * as RNLocalize from 'react-native-localize';
import { setHttpHeader } from '../api/client';
import { HEADER_KEYS } from '../constants/config';
import { logger } from './logger';
import { mmkvStorage, STORAGE_KEYS } from './mmkv';

const TIMEZONE_STORAGE_KEY = STORAGE_KEYS.TIMEZONE;

/**
 * 获取系统时区
 * @returns {string} 时区字符串，例如 'Asia/Shanghai'
 */
export function getSystemTimezone() {
  try {
    // 使用 react-native-localize 获取时区
    const timezone = RNLocalize.getTimeZone();
    if (timezone) {
      return timezone;
    }
  } catch (error) {
    logger.warn('Failed to get system timezone:', error);
  }

  // 降级方案：使用 JavaScript Intl API
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone) {
      return timezone;
    }
  } catch (error) {
    logger.warn('Failed to get timezone from Intl API:', error);
  }

  // 默认时区
  return 'Asia/Shanghai';
}

/**
 * 初始化时区
 * 如果存储中没有时区，则使用系统时区并保存
 * @returns {string} 时区字符串（同步操作，无需 Promise）
 */
export function initTimezone() {
  try {
    // 尝试从存储读取时区（MMKV 是同步的）
    const savedTimezone = mmkvStorage.getString(TIMEZONE_STORAGE_KEY);

    if (savedTimezone) {
      return savedTimezone;
    }

    // 如果没有保存的时区，使用系统时区并保存
    const systemTimezone = getSystemTimezone();
    mmkvStorage.setString(TIMEZONE_STORAGE_KEY, systemTimezone);

    return systemTimezone;
  } catch (error) {
    logger.error('Failed to init timezone:', error);
    // 出错时返回系统时区
    return getSystemTimezone();
  }
}

/**
 * 获取当前时区（从存储读取，如果不存在则初始化）
 * @returns {string} 时区字符串（同步操作，无需 Promise）
 */
export function getTimezone() {
  try {
    const timezone = mmkvStorage.getString(TIMEZONE_STORAGE_KEY);

    if (timezone) {
      return timezone;
    }

    // 如果不存在，初始化并返回
    return initTimezone();
  } catch (error) {
    logger.error('Failed to get timezone:', error);
    return getSystemTimezone();
  }
}

/**
 * 设置时区并保存到存储
 * @param {string} timezone 时区字符串，例如 'Asia/Shanghai'
 * @returns {void} 同步操作，无需 Promise
 */
export function setTimezone(timezone: string) {
  if (!timezone || typeof timezone !== 'string') {
    throw new Error('Invalid timezone');
  }

  try {
    mmkvStorage.setString(TIMEZONE_STORAGE_KEY, timezone);
    setHttpHeader(HEADER_KEYS.ACCEPT_TIMEZONE, timezone);
  } catch (error) {
    logger.error('Failed to save timezone:', error);
    throw error;
  }
}

/**
 * 重置时区为系统时区
 * @returns {string} 新的时区字符串（同步操作，无需 Promise）
 */
export function resetTimezone() {
  const systemTimezone = getSystemTimezone();
  setTimezone(systemTimezone);
  return systemTimezone;
}
