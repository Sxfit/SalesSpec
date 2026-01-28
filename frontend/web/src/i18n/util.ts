import { enUS, zhCN } from '@ts-max/antd';
import ant_en_US from 'antd/lib/locale/en_US';
import ant_zh_CN from 'antd/lib/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/zh-cn';
import { getLanguage } from './i18n';

/**
 * 获取项目中第三方库使用的语言配置
 */
export function getLocales() {
  const lang = getLanguage();

  // 英文
  if (lang.startsWith('en')) {
    dayjs.locale('en');
    return {
      antLocale: ant_en_US,
      tsMaxLocale: enUS,
    };
  }

  // 默认中文
  dayjs.locale('zh-cn');
  return {
    antLocale: ant_zh_CN,
    tsMaxLocale: zhCN,
  };
}
