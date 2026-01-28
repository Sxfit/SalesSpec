import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import locals from './locales';

export type LocalOption = {
  value: string;
  label: string;
  translation: Record<string, string>;
};

export type LocalLanguageType = 'zh-CN' | 'en-US';

const defaultLanguage = 'zh-CN';

const localeOptions: LocalOption[] = (window as any).__I18N__ || locals;

/**
 * 自定义语言检测器，在检测到语言后进行标准化
 */
const normalizeLanguageDetector = {
  name: 'normalizeLanguageDetector',
  lookup: () => {
    // 按优先级检测语言
    const fromStorage = localStorage.getItem('i18nextLng');
    if (fromStorage) {
      return normalizeLanguage(fromStorage);
    }

    // 从浏览器语言中检测
    const browserLang = navigator.language || (navigator as any).userLanguage;
    if (browserLang) {
      return normalizeLanguage(browserLang);
    }

    return defaultLanguage;
  },
  cacheUserLanguage: (lng: string) => {
    localStorage.setItem('i18nextLng', lng);
  },
};

// 创建自定义的语言检测器
const customLanguageDetector = new LanguageDetector();
customLanguageDetector.addDetector(normalizeLanguageDetector);

i18n
  // 使用自定义语言检测器
  .use(customLanguageDetector)
  // 绑定 react-i18next
  .use(initReactI18next)
  // 初始化
  .init({
    // 多语言资源
    resources: localeOptions.reduce((prev, curr) => {
      const { value, translation } = curr;

      return {
        ...prev,
        [value]: { translation },
      };
    }, {}),
    // 默认语言（当检测失败时使用）
    fallbackLng: defaultLanguage,
    debug: false,
    interpolation: {
      // React 已经处理 XSS，不需要转义
      escapeValue: false,
    },
    detection: {
      // 配置语言检测策略：优先使用自定义检测器
      order: ['normalizeLanguageDetector', 'localStorage', 'navigator'],
      // 用户手动切换语言后会被存储
      caches: ['localStorage'],
    },
  })
  .then();

/**
 * 将语言代码标准化：en* -> en-US, zh* -> zh-CN
 */
function normalizeLanguage(lng: string): LocalLanguageType {
  if (!lng) return defaultLanguage;

  if (lng.startsWith('en')) {
    return 'en-US';
  }

  if (lng.startsWith('zh')) {
    return 'zh-CN';
  }

  // 不支持的语言，返回默认语言
  return defaultLanguage;
}
/**
 * 获取项目中支持的语言选项
 */
export function getLocaleOptions(): LocalOption[] {
  return localeOptions;
}

/**
 * 翻译函数
 */
export const t = i18n.t;

/**
 * 当前语言
 */
export function getLanguage(): LocalLanguageType {
  return normalizeLanguage(i18n.language);
}

/**
 * 切换语言
 */
export async function changeLanguage(lng: string) {
  return i18n.changeLanguage(normalizeLanguage(lng));
}

/**
 * 是否是中文环境
 * */
export const isZhCN = () => getLanguage() === 'zh-CN';
