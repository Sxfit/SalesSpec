/**
 * 应用配置常量
 * 统一管理应用级别的配置值
 */

import Config from 'react-native-config';

/**
 * API 配置
 */
export const API_CONFIG = {
  TIMEOUT: 30000, // 30秒
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000, // 1秒
} as const;

/**
 * 导航相关配置
 */
export const NAVIGATION_CONFIG = {
  LOGIN_THROTTLE_TIME: 3000, // 3秒
} as const;

/**
 * 协议 URL（从环境变量获取）
 */
export const PROTOCOL_URLS = {
  USER: Config.USER_PROTOCOL_URL || '',
  PRIVATE: Config.PRIVATE_PROTOCOL_URL || '',
} as const;

/**
 * 请求头 Key
 */
export const HEADER_KEYS = {
  AUTHORIZATION: 'Authorization',
  /** 云帆 CRM 后端 JWT 认证头（与 JwtAuthenticationFilter 一致） */
  AUTH_TOKEN: 'auth-token',
  VULCAN_TOKEN: 'vulcan-token',
  ORGANIZATION_ID: 'organization-Id',
  CORPORATION_ID: 'corporation-id',
  ACCEPT_TIMEZONE: 'accept-timezone',
  LANGUAGE_CODE: 'language-code',
  ORGANIZATION_TYPE: 'organization-type',
  BRAND_ID: 'brand-id',
  DISTRIBUTION_ID: 'distribution-id',
  SHOP_ID: 'shop-id',
} as const;

/**
 * 默认值
 */
export const DEFAULTS = {
  LANGUAGE: 'zh-CN',
  TIMEZONE: 'Asia/Shanghai',
} as const;

