// i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// 导入语言资源
import enTranslations from './locales/en.json';
import zhTranslations from './locales/zh.json';
import { getLanguage } from './src/utils/language';

const resources = {
  en: { translation: enTranslations },
  zh: { translation: zhTranslations },
};

// 获取初始化的语言（跟随系统或从存储读取）
const initialLanguage = getLanguage();

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLanguage, // 使用统一的语言管理
    fallbackLng: 'zh',   // 默认回退到中文
    compatibilityJSON: 'v3', // 兼容旧版Android
    interpolation: {
      escapeValue: false, // React Native 已安全转义
    },
    supportedLngs: ['en', 'zh'], // 明确指定支持的语言
  });

export default i18n;