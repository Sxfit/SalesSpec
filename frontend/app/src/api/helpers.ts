/**
 * API 辅助工具
 * 提供通用的 API 调用逻辑，如分页查询、重试机制等
 */

import type { AxiosRequestConfig } from 'axios';
import type { PaginationParams, PaginationResponse } from '../types/api';
import { get, post, put, remove } from './client';

/**
 * 分页查询参数扩展接口
 * 添加常用默认值
 */
export interface PageQuery extends PaginationParams {
  pageNum?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 默认分页参数
 */
export const DEFAULT_PAGE_PARAMS: Required<PaginationParams> = {
  pageNum: 1,
  pageSize: 20,
};

/**
 * 通用分页查询工具
 * @template T - 数据项类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param params - 查询参数
 * @param config - 请求配置
 * @returns 分页响应数据
 */
export async function paginate<T>(
  apiFn: typeof get | typeof post,
  url: string,
  params?: PageQuery,
  config?: AxiosRequestConfig,
): Promise<PaginationResponse<T>> {
  const queryParams = {
    ...DEFAULT_PAGE_PARAMS,
    ...params,
  };

  // 生成缓存键
  const cacheKey = `paginate:${url}:${JSON.stringify(queryParams)}`;

  // 对于 GET 请求，使用缓存
  if (apiFn === get) {
    const cached = getCache<PaginationResponse<T>>(cacheKey);
    if (cached) {
      return cached;
    }

    const response = await (apiFn as typeof get)<PaginationResponse<T>>(url, { params: queryParams, ...config });

    // 缓存 5 分钟
    setCache(cacheKey, response, 5 * 60 * 1000);

    return response;
  } else {
    const response = await (apiFn as typeof post)<PaginationResponse<T>>(url, queryParams, config);
    return response;
  }
}

// 简单的内存缓存实现
const cacheStore = new Map<string, { data: unknown; expires: number }>();

function getCache<T = unknown>(key: string): T | null {
  const cached = cacheStore.get(key);
  if (cached && cached.expires > Date.now()) {
    return cached.data as T;
  }
  cacheStore.delete(key);
  return null;
}

function setCache(key: string, data: unknown, ttl: number): void {
  cacheStore.set(key, {
    data,
    expires: Date.now() + ttl,
  });
}

/**
 * 通用列表查询工具（无分页）
 * @template T - 数据项类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param params - 查询参数
 * @param config - 请求配置
 * @returns 列表数据
 */
export async function queryList<T>(
  apiFn: typeof get | typeof post,
  url: string,
  params?: Record<string, unknown>,
  config?: AxiosRequestConfig,
): Promise<T[]> {
  const response = await apiFn<{ list: T[] }>(url, params, config);
  return response.list;
}

/**
 * 通用详情查询工具
 * @template T - 数据类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL（包含 id 参数或作为路径参数）
 * @param id - 资源 ID
 * @param config - 请求配置
 * @returns 详情数据
 */
export async function fetchDetail<T>(
  apiFn: typeof get,
  url: string,
  id?: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const detailUrl = id ? `${url}/${id}` : url;
  return await apiFn<T>(detailUrl, config);
}

/**
 * 通用创建工具
 * @template T - 请求数据类型
 * @template R - 响应数据类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param data - 请求数据
 * @param config - 请求配置
 * @returns 创建结果
 */
export async function create<T, R = T>(
  apiFn: typeof post,
  url: string,
  data: T,
  config?: AxiosRequestConfig,
): Promise<R> {
  return await apiFn<R>(url, data, config);
}

/**
 * 通用更新工具
 * @template T - 请求数据类型
 * @template R - 响应数据类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param id - 资源 ID
 * @param data - 请求数据
 * @param config - 请求配置
 * @returns 更新结果
 */
export async function update<T, R = T>(
  apiFn: typeof put,
  url: string,
  id: string,
  data: T,
  config?: AxiosRequestConfig,
): Promise<R> {
  return await apiFn<R>(`${url}/${id}`, data, config);
}

/**
 * 通用删除工具
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param id - 资源 ID
 * @param config - 请求配置
 * @returns 删除结果
 */
export async function removeItem(
  apiFn: typeof remove,
  url: string,
  id: string,
  config?: AxiosRequestConfig,
): Promise<void> {
  await apiFn<void>(`${url}/${id}`, config);
}

/**
 * 批量操作工具
 * @template T - 请求数据类型
 * @param apiFn - API 调用函数
 * @param url - 请求 URL
 * @param data - 请求数据（数组）
 * @param config - 请求配置
 * @returns 批量操作结果
 */
export async function batch<T>(
  apiFn: typeof post,
  url: string,
  data: T[],
  config?: AxiosRequestConfig,
): Promise<void> {
  await apiFn<void>(`${url}/batch`, data, config);
}

/**
 * API 调用重试装饰器
 * @param apiFn - API 调用函数
 * @param maxRetries - 最大重试次数
 * @param delay - 重试延迟（毫秒）
 * @returns 装饰后的 API 函数
 */
export function withRetry<T extends unknown[], R>(
  apiFn: (...args: T) => Promise<R>,
  maxRetries = 3,
  delay = 1000,
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await apiFn(...args);
      } catch (error) {
        lastError = error;

        if (attempt === maxRetries) {
          break;
        }

        // 等待后重试
        await new Promise<void>((resolve) => setTimeout(resolve, delay * attempt));
      }
    }

    throw lastError;
  };
}

/**
 * 带缓存的 API 调用
 * @template T - 响应类型
 * @param apiFn - API 调用函数
 * @param cacheKey - 缓存键
 * @param ttl - 缓存有效期（毫秒）
 * @returns 装饰后的 API 函数
 */
export function withCache<T extends unknown[], R>(
  apiFn: (...args: T) => Promise<R>,
  cacheKey: string,
  ttl = 5 * 60 * 1000, // 默认 5 分钟
): (...args: T) => Promise<R> {
  // 简单内存缓存实现
  const cache = new Map<string, { data: R; expires: number }>();

  return async (...args: T): Promise<R> => {
    const now = Date.now();
    const cached = cache.get(cacheKey);

    if (cached && cached.expires > now) {
      return cached.data;
    }

    const data = await apiFn(...args);
    cache.set(cacheKey, { data, expires: now + ttl });

    return data;
  };
}

/**
 * 构建查询字符串
 * @param params - 参数对象
 * @returns 查询字符串
 */
export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        value.forEach((v) => searchParams.append(key, String(v)));
      } else {
        searchParams.append(key, String(value));
      }
    }
  });

  return searchParams.toString();
}

/**
 * 验证分页参数
 * @param params - 分页参数
 * @returns 验证后的参数
 */
export function validatePageParams(params: PageQuery = {}): Required<PageQuery> {
  const validated = {
    pageNum: 1,
    pageSize: 20,
    ...params,
  } as Required<PageQuery>;

  // 确保 pageNum 和 pageSize 为正数
  validated.pageNum = Math.max(1, validated.pageNum || 1);
  validated.pageSize = Math.min(
    100,
    Math.max(1, typeof validated.pageSize === 'number' ? validated.pageSize : 20),
  );

  return validated;
}

// 注意：PageQuery 接口已在文件顶部定义
