/**
 * 语言管理工具
 * 支持跟随系统语言设置
 */

import * as RNLocalize from 'react-native-localize';
import { setHttpHeader } from '../api/client';
import { HEADER_KEYS } from '../constants/config';
import { logger } from './logger';
import { mmkvStorage, STORAGE_KEYS } from './mmkv';

/**
 * 支持的语言列表
 */
export const SUPPORTED_LANGUAGES = {
  EN: 'en',
  ZH: 'zh',
} as const;

/**
 * 语言代码映射（用于 API 请求头）
 * 将 i18n 的语言代码映射为 API 需要的格式
 */
export const LANGUAGE_CODE_MAP: Record<string, string> = {
  en: 'en-US',
  'en-US': 'en-US',
  'en-GB': 'en-US',
  zh: 'zh-CN',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  'zh-HK': 'zh-HK',
};

/**
 * 获取系统语言
 * @returns 系统语言代码（例如 'en', 'zh'）
 */
export function getSystemLanguage(): string {
  try {
    // 使用 react-native-localize 获取系统语言
    const locales = RNLocalize.getLocales();
    if (locales && locales.length > 0) {
      const primaryLocale = locales[0];
      const languageCode = primaryLocale.languageCode;
      
      // 检查是否支持该语言
      const supportedValues = Object.values(SUPPORTED_LANGUAGES) as string[];
      if (supportedValues.includes(languageCode)) {
        return languageCode as typeof SUPPORTED_LANGUAGES[keyof typeof SUPPORTED_LANGUAGES];
      }
      
      // 如果不支持，检查是否是中文的变体
      if (languageCode.startsWith('zh')) {
        return SUPPORTED_LANGUAGES.ZH;
      }
    }
  } catch (error) {
    logger.warn('Failed to get system language:', error);
  }

  // 默认返回中文
  return SUPPORTED_LANGUAGES.ZH;
}

/**
 * 获取 API 请求头使用的语言代码
 * @param language i18n 语言代码（例如 'en', 'zh'）
 * @returns API 语言代码（例如 'en-US', 'zh-CN'）
 */
export function getLanguageCode(language?: string): string {
  const lang = language || getLanguage();
  
  // 尝试获取完整的语言标签（例如 'zh-CN'）
  try {
    const locales = RNLocalize.getLocales();
    if (locales && locales.length > 0) {
      const primaryLocale = locales[0];
      const languageTag = primaryLocale.languageTag;
      
      // 如果映射表中有对应的语言代码，使用它
      if (LANGUAGE_CODE_MAP[languageTag]) {
        return LANGUAGE_CODE_MAP[languageTag];
      }
    }
  } catch (error) {
    logger.warn('Failed to get language tag:', error);
  }

  // 使用映射表转换
  return LANGUAGE_CODE_MAP[lang] || LANGUAGE_CODE_MAP['zh-CN'];
}

/**
 * 将语言代码转换为请求头语言代码
 * @param language 语言代码（例如 'en', 'zh'）
 * @returns 请求头语言代码（例如 'en_US', 'zh_CN'）
 */
export function getHeaderLanguageCodeFromLanguage(language: string): string {
  return language.replace('-', '_');
}

/**
 * 初始化语言
 * 如果存储中没有语言设置，则使用系统语言并保存
 * @returns 语言代码（同步操作）
 */
export function initLanguage(): string {
  try {
    // 尝试从存储读取语言（MMKV 是同步的）
    const savedLanguage = mmkvStorage.getString(STORAGE_KEYS.LANGUAGE);

    if (savedLanguage) {
      return savedLanguage;
    }

    // 如果没有保存的语言，使用系统语言并保存
    const systemLanguage = getSystemLanguage();
    mmkvStorage.setString(STORAGE_KEYS.LANGUAGE, systemLanguage);

    return systemLanguage;
  } catch (error) {
    logger.error('Failed to init language:', error);
    // 出错时返回系统语言
    return getSystemLanguage();
  }
}

/**
 * 获取当前语言（从存储读取，如果不存在则初始化）
 * @returns 语言代码（同步操作）
 */
export function getLanguage(): string {
  try {
    const language = mmkvStorage.getString(STORAGE_KEYS.LANGUAGE);

    if (language) {
      return language;
    }

    // 如果不存在，初始化并返回
    return initLanguage();
  } catch (error) {
    logger.error('Failed to get language:', error);
    return getSystemLanguage();
  }
}

/**
 * 设置语言并保存到存储
 * @param language 语言代码（例如 'en', 'zh'）
 */
export function setLanguage(language: string): void {
  if (!language || typeof language !== 'string') {
    throw new Error('Invalid language');
  }

  // 验证语言是否支持
  const supportedValues = Object.values(SUPPORTED_LANGUAGES) as string[];
  if (!supportedValues.includes(language)) {
    throw new Error(`Unsupported language: ${language}`);
  }

  try {
    mmkvStorage.setString(STORAGE_KEYS.LANGUAGE, language);
    setHttpHeader(
      HEADER_KEYS.LANGUAGE_CODE,
      getHeaderLanguageCodeFromLanguage(getLanguageCode(language)),
    );
  } catch (error) {
    logger.error('Failed to save language:', error);
    throw error;
  }
}

/**
 * 重置语言为系统语言
 * @returns 新的语言代码（同步操作）
 */
export function resetLanguage(): string {
  const systemLanguage = getSystemLanguage();
  setLanguage(systemLanguage);
  return systemLanguage;
}

/**
 * 检查是否需要重启应用以应用语言更改
 * 某些语言更改可能需要重启应用才能完全生效
 * @returns 是否需要重启
 */
export function needsRestart(): boolean {
  // React Native 的 i18n 支持热更新，通常不需要重启
  // 但如果有原生代码依赖语言设置，可能需要重启
  return false;
}
