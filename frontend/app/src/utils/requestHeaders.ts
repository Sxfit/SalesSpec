/**
 * 请求头管理工具
 * 统一管理 API 请求头的设置和获取
 */

import * as Keychain from 'react-native-keychain';
import { HEADER_KEYS } from '../constants/config';
import { getHeaderLanguageCodeFromLanguage } from './language';
import { logger } from './logger';
import { mmkvStorage, STORAGE_KEYS, userMmkvStorage } from './mmkv';

/**
 * 请求头接口
 */
export interface RequestHeaders extends Record<string, string | undefined> {
  [HEADER_KEYS.ACCEPT_TIMEZONE]?: string;
  [HEADER_KEYS.LANGUAGE_CODE]?: string;
  [HEADER_KEYS.AUTH_TOKEN]?: string;
  [HEADER_KEYS.VULCAN_TOKEN]?: string;
  [HEADER_KEYS.ORGANIZATION_ID]?: string;
  [HEADER_KEYS.CORPORATION_ID]?: string;
  'Content-Type'?: string;
}

const DEFAULT_LANGUAGE_CODE = 'zh-CN';
const DEFAULT_TIMEZONE = 'Asia/Shanghai';

/**
 * Keychain 中存储 token 的 username
 * 注意：历史代码里使用过 '0'，这里保持兼容
 */
const KEYCHAIN_TOKEN_USERNAME = '0';

/**
 * 将存储中的 language（通常是 'zh'/'en'）映射为 API 需要的 language-code
 * 同时兼容保存为完整语言标签的场景（如 'zh-CN'）
 */
function resolveLanguageCodeFromStorage(): string {
  const stored = mmkvStorage.getString(STORAGE_KEYS.LANGUAGE);
  if (!stored) {
    return DEFAULT_LANGUAGE_CODE;
  }

  const normalized = stored.trim();
  if (!normalized) {
    return DEFAULT_LANGUAGE_CODE;
  }

  // 若已是完整 tag，直接返回（做最小校验）
  if (normalized.includes('-')) {
    return normalized;
  }

  if (normalized === 'en') {
    return 'en-US';
  }
  if (normalized === 'zh') {
    return 'zh-CN';
  }

  return DEFAULT_LANGUAGE_CODE;
}

function resolveTimezoneFromStorage(): string {
  const stored = mmkvStorage.getString(STORAGE_KEYS.TIMEZONE);
  const normalized = stored?.trim();
  return normalized ? normalized : DEFAULT_TIMEZONE;
}

/**
 * 基础请求头（所有请求都需要）
 * 包括：语言、时区、Content-Type
 */
export function getBaseHeaders(): RequestHeaders {
  const timezone = resolveTimezoneFromStorage();
  const languageCode = resolveLanguageCodeFromStorage();
  const headerLanguageCode = getHeaderLanguageCodeFromLanguage(languageCode);
  return {
    'Content-Type': 'application/json',
    [HEADER_KEYS.ORGANIZATION_TYPE]: '0',
    [HEADER_KEYS.ACCEPT_TIMEZONE]: timezone,
    [HEADER_KEYS.LANGUAGE_CODE]: headerLanguageCode,
  };
}

/**
 * 登录请求头
 * 只包含基础请求头（语言和时区），不包含 token
 * 用于 POST /api/v1/auth/login 等登录接口
 */
export function getLoginHeaders(): RequestHeaders {
  return getBaseHeaders();
}

/**
 * 获取认证 Token
 * 从 Keychain 中获取存储的 token
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword();
    return credentials ? credentials.password : null;
  } catch (error) {
    logger.error('Failed to get auth token:', error);
    return null;
  }
}

/**
 * 保存认证 Token
 * 将 token 保存到 Keychain 中
 */
export async function saveAuthToken(token: string): Promise<boolean> {
  try {
    await Keychain.setGenericPassword(KEYCHAIN_TOKEN_USERNAME, token);
    return true;
  } catch (error) {
    logger.error('Failed to save auth token:', error);
    return false;
  }
}

/**
 * 获取组织 ID
 */
export function getOrganizationId(): string | undefined {
  return userMmkvStorage.getString(STORAGE_KEYS.ORGANIZATION_ID);
}

/**
 * 保存组织 ID
 */
export function saveOrganizationId(organizationId: string): void {
  userMmkvStorage.setString(STORAGE_KEYS.ORGANIZATION_ID, organizationId);
}

/**
 * 获取公司 ID
 */
export function getCorporationId(): string | undefined {
  return userMmkvStorage.getString(STORAGE_KEYS.CORPORATION_ID);
}

/**
 * 保存公司 ID
 */
export function saveCorporationId(corporationId: string): void {
  userMmkvStorage.setString(STORAGE_KEYS.CORPORATION_ID, corporationId);
}

/**
 * 获取认证请求头
 * 包括基础请求头、Token、组织ID 和公司ID
 * 用于所有需要认证的接口请求
 */
export async function getAuthHeaders(): Promise<RequestHeaders> {
  const baseHeaders = getBaseHeaders();
  const [token, organizationId, corporationId] = await Promise.all([
    getAuthToken(),
    Promise.resolve(getOrganizationId()),
    Promise.resolve(getCorporationId()),
  ]);

  const headers: RequestHeaders = {
    ...baseHeaders,
  };

  // 添加 Token（云帆 CRM 后端使用 auth-token）
  if (token) {
    headers[HEADER_KEYS.AUTH_TOKEN] = token;
  }

  // 添加组织 ID（如果存在）
  if (organizationId) {
    headers[HEADER_KEYS.ORGANIZATION_ID] = organizationId;
  }

  // 添加公司 ID（如果存在）
  if (corporationId) {
    headers[HEADER_KEYS.CORPORATION_ID] = corporationId;
  }

  return headers;
}

/**
 * 根据用户信息设置请求头
 * 根据 orgType 的值条件设置不同的请求头
 * 在登录成功或恢复登录状态时调用
 */
export function setUserInfoHeaders(): void {
  const { setHttpHeader } = require('../api/client');
  const { HEADER_KEYS } = require('../constants/config');

  // 从存储中读取用户信息
  const orgType = userMmkvStorage.getString(STORAGE_KEYS.ORGANIZATION_TYPE);
  const brandId = userMmkvStorage.getString(STORAGE_KEYS.BRAND_ID);
  const businessId = userMmkvStorage.getString(STORAGE_KEYS.DISTRIBUTION_ID);
  const shopId = userMmkvStorage.getString(STORAGE_KEYS.SHOP_ID);
  const orgId = userMmkvStorage.getString(STORAGE_KEYS.ORGANIZATION_ID);
  const corporationId = userMmkvStorage.getString(STORAGE_KEYS.CORPORATION_ID);

  if (orgType) {
    // 根据 orgType 设置不同的请求头
    if (orgType === '1' || orgType === '8') {
      if (brandId) {
        setHttpHeader(HEADER_KEYS.BRAND_ID, brandId);
      }
    } else if (orgType === '5') {
      if (businessId) {
        setHttpHeader(HEADER_KEYS.DISTRIBUTION_ID, businessId);
      }
    } else if (orgType === '7') {
      if (brandId) {
        setHttpHeader(HEADER_KEYS.BRAND_ID, brandId);
      }
      if (shopId) {
        setHttpHeader(HEADER_KEYS.SHOP_ID, shopId);
      }
    }

    // 设置通用请求头
    if (corporationId) {
      setHttpHeader(HEADER_KEYS.CORPORATION_ID, corporationId);
    }

    if (orgId) {
      setHttpHeader(HEADER_KEYS.ORGANIZATION_ID, orgId);
    }

    // 设置 Organization-Type（转换为整数）
    const orgTypeNum = parseInt(orgType, 10);
    if (!isNaN(orgTypeNum)) {
      setHttpHeader(HEADER_KEYS.ORGANIZATION_TYPE, String(orgTypeNum));
    }
  }
}

/**
 * 清除认证信息
 * 在退出登录时调用
 */
export async function clearAuthInfo(): Promise<void> {
  try {
    // 清除 token
    await Keychain.resetGenericPassword();
    
    // 清除用户信息（含云帆 CRM 登录态：userId/username/nickname/USER_NAME 及旧版 org 等）
    userMmkvStorage.delete(STORAGE_KEYS.USER_NAME);
    userMmkvStorage.delete(STORAGE_KEYS.USER_CODE);
    userMmkvStorage.delete(STORAGE_KEYS.USER_ID);
    userMmkvStorage.delete(STORAGE_KEYS.NICKNAME);
    userMmkvStorage.delete(STORAGE_KEYS.ORGANIZATION_ID);
    userMmkvStorage.delete(STORAGE_KEYS.CORPORATION_ID);
    userMmkvStorage.delete(STORAGE_KEYS.ORGANIZATION_TYPE);
    userMmkvStorage.delete(STORAGE_KEYS.BRAND_ID);
    userMmkvStorage.delete(STORAGE_KEYS.DISTRIBUTION_ID);
    userMmkvStorage.delete(STORAGE_KEYS.SHOP_ID);

  } catch (error) {
    logger.error('Failed to clear auth info:', error);
  }
}
