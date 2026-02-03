/**
 * 认证服务
 * 提供用户登录等认证相关功能，对接云帆 CRM 后端 /api/v1/auth/login
 */

import Config from 'react-native-config';
import { createApi } from '@sales-spec/shared/api';
import { setHttpHeader } from '../api/client';
import { HEADER_KEYS } from '../constants/config';
import { logger } from '../utils';
import { STORAGE_KEYS, userMmkvStorage } from '../utils/mmkv';
import { saveAuthToken } from '../utils/requestHeaders';

/**
 * 云帆 CRM 登录响应（与后端 LoginResponse 一致）
 */
export interface LoginResponseData {
  token: string;
  userId: number;
  username: string;
  nickname?: string;
}

/**
 * 认证错误类
 */
class AuthError extends Error {
  public readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

// 创建 API 实例
const api = createApi((Config.BASE_SERVER || '').replace(/\/$/, ''));

/**
 * 调用 /api/v1/auth/login 获取 token 与用户信息
 * @param username - 用户名（支持邮箱或账号）
 * @param password - 密码
 * @returns 登录响应数据
 */
async function callLoginApi(
  username: string,
  password: string,
): Promise<LoginResponseData> {
  const baseUrl = (Config.BASE_SERVER || '').replace(/\/$/, '');
  if (!baseUrl) {
    throw new AuthError('服务器地址未配置');
  }

  // 路径：使用 /api/v1/auth/login
  const path = '/api/v1/auth/login';
  const data = await api.post<LoginResponseData>(path, { username, password });

  if (!data?.token) {
    throw new AuthError('未获取到有效的登录凭证');
  }

  return {
    token: data.token,
    userId: data.userId ?? 0,
    username: data.username ?? '',
    nickname: data.nickname ?? undefined,
  };
}

/**
 * 保存登录态与用户信息
 */
async function saveAuthInfo(payload: LoginResponseData): Promise<void> {
  const isSaved = await saveAuthToken(payload.token);
  if (!isSaved) {
    throw new AuthError('保存登录凭证失败');
  }

  setHttpHeader(HEADER_KEYS.AUTH_TOKEN, payload.token);
  const displayName = payload.nickname ?? payload.username ?? '';
  userMmkvStorage.setString(STORAGE_KEYS.USER_NAME, displayName);
  userMmkvStorage.setString(STORAGE_KEYS.USER_CODE, payload.username);
  userMmkvStorage.setNumber(STORAGE_KEYS.USER_ID, payload.userId);
  if (payload.nickname != null && payload.nickname !== '') {
    userMmkvStorage.setString(STORAGE_KEYS.NICKNAME, payload.nickname);
  }
}

/**
 * 登录：调用 /api/v1/auth/login，保存 token 与用户信息
 * @param username - 用户名（支持邮箱或账号，与登录页“账号”一致）
 * @param password - 密码
 * @throws {AuthError} 登录或保存失败时抛出
 */
export async function login(username: string, password: string): Promise<void> {
  if (!username?.trim()) {
    throw new AuthError('请输入用户名或邮箱');
  }
  if (!password?.trim()) {
    throw new AuthError('请输入密码');
  }

  const payload = await callLoginApi(username.trim(), password.trim());
  await saveAuthInfo(payload);

  if (__DEV__) {
    logger.debug('Login successful:', {
      userId: payload.userId,
      username: payload.username,
    });
  }
}

export const authService = {
  login,
};
