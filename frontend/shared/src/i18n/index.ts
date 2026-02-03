// i18n 导出

export * from './locales';

import { locales, LocaleKey, LocaleValue } from './locales';

// 默认语言
let currentLocale: LocaleKey = 'zh-CN';

// 获取当前语言
export function getLocale(): LocaleKey {
  return currentLocale;
}

// 设置语言
export function setLocale(locale: LocaleKey): void {
  if (locales[locale]) {
    currentLocale = locale;
  }
}

// 翻译函数
export function t(key: string): string {
  const keys = key.split('.');
  let value: unknown = locales[currentLocale];

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
}
