// 语言包导出

import { zhCN } from './zhCN';
import { enUS } from './enUS';

export { zhCN, enUS };

export const locales = {
  'zh-CN': zhCN,
  'en-US': enUS,
} as const;

export type LocaleKey = keyof typeof locales;
export type LocaleValue = typeof locales['zh-CN'];
