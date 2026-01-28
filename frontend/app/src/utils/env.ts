/**
 * 环境配置
 * 根据不同环境（开发、测试、生产）提供不同的配置
 */

import Config from 'react-native-config';

/**
 * 环境配置接口
 */
interface EnvConfig {
  baseURL: string;
  protocolURL: string;
}

/**
 * 环境配置映射
 */
const envs: Record<string, EnvConfig> = {
  prod: {
    baseURL: 'https://www.szzhixiu.cn/api/',
    protocolURL: 'https://www.szzhixiu.cn/',
  },
  staging: {
    baseURL: 'http://22.50.2.192:8090/',
    protocolURL: 'https://www.szzhixiu.cn/',
  },
};

/**
 * 判断是否为开发环境
 * 在 React Native 中优先使用 __DEV__
 */
const isDev = typeof __DEV__ !== 'undefined' && __DEV__;

/**
 * 获取当前Bundle环境
 */
const bundleEnv = 
  Config?.BUNDLE_ENV && envs[Config.BUNDLE_ENV] 
    ? Config.BUNDLE_ENV 
    : 'prod';

/**
 * 开发环境配置
 */
const devConfig: EnvConfig = {
  baseURL: 'http://22.50.2.192:8090/',
  protocolURL: 'http://22.50.2.192/',
};

/**
 * 导出当前环境配置
 */
export default isDev ? devConfig : envs[bundleEnv];

/**
 * 导出类型
 */
export type { EnvConfig };
