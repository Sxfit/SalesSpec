/**
 * Axios HTTP 客户端配置
 * 提供统一的请求拦截、响应拦截、错误处理和 Loading 管理
 */

import axios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import Config from 'react-native-config';
import { Loader } from '../components/loading';
import { API_CONFIG, NAVIGATION_CONFIG } from '../constants/config';
import { navigateToLogin } from '../navigation/helpers';
import { getBaseHeaders } from '../utils/requestHeaders';
import { showToast } from '../utils/toast';

/**
 * 自定义请求配置
 * 扩展 Axios 配置以支持自定义选项
 */
interface CustomRequestConfig extends InternalAxiosRequestConfig {
  /** 是否隐藏全局 Loading */
  hideLoading?: boolean;
  /** Loading 追踪标记（内部使用） */
  __shouldTrackLoading?: boolean;
  /** 重试次数（网络错误时最多重试 1 次） */
  __retryCount?: number;
}

/**
 * API 响应数据结构
 * 兼容后端返回 message 或 msg
 */
export interface ApiResponse<T = unknown> {
  code: string | number;
  msg?: string;
  message?: string;
  data?: T;
}

/**
 * API 业务错误码常量
 */
export const API_ERROR_CODES = {
  SUCCESS: '000',
  SYSTEM_ERROR: '500',
  UNAUTHORIZED: '401',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

import { logger } from '../utils/logger';

/**
 * 创建 Axios 实例
 */
const client = axios.create({
  baseURL: Config.BASE_SERVER,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_CONFIG.TIMEOUT,
});

// ==================== Loading 管理 ====================

/** Loading 追踪标记键 */
const LOADING_FLAG_KEY = '__shouldTrackLoading' as const;

/**
 * Loading 管理器类
 * 负责全局 Loading 状态的显示和隐藏，支持并发请求计数
 */
class LoadingManager {
  /** 并发请求计数器：避免多个请求导致 Loading 提前隐藏 */
  private pendingCount = 0;

  /**
   * 显示全局 Loading
   */
  private show(): void {
    // Loader 在组件挂载前可能为 undefined，必须兜底避免崩溃
    Loader?.current?.show?.();
  }

  /**
   * 隐藏全局 Loading
   */
  private hide(): void {
    Loader?.current?.hide?.();
  }

  /**
   * 开始追踪 Loading 状态
   */
  trackStart(config: CustomRequestConfig): CustomRequestConfig {
    const shouldTrack = !config?.hideLoading;

    config[LOADING_FLAG_KEY] = shouldTrack;

    if (!shouldTrack) {
      return config;
    }

    this.pendingCount += 1;
    if (this.pendingCount === 1) {
      this.show();
    }

    return config;
  }

  /**
   * 结束追踪 Loading 状态
   */
  trackEnd(config?: CustomRequestConfig): void {
    if (!config?.[LOADING_FLAG_KEY]) {
      return;
    }

    this.pendingCount = Math.max(0, this.pendingCount - 1);
    if (this.pendingCount === 0) {
      this.hide();
    }
  }

  /**
   * 重置 Loading 状态
   * 用于错误恢复场景
   */
  reset(): void {
    this.pendingCount = 0;
    this.hide();
  }

  /**
   * 获取当前 Loading 计数
   */
  getCount(): number {
    return this.pendingCount;
  }
}

/** 全局 Loading 管理器实例 */
const loadingManager = new LoadingManager();

// ==================== 导航管理 ====================

/** 401 处理节流标志：防止短时间内多次跳转登录页 */
let isNavigatingToLogin = false;

/**
 * 节流跳转到登录页
 * 防止多个 401 响应同时触发跳转
 */
function navigateToLoginThrottle(): void {
  if (isNavigatingToLogin) {
    return;
  }

  isNavigatingToLogin = true;
  showToast('登录已过期，请重新登录', { duration: 'long' });
  navigateToLogin();

  // 节流时间后重置标志，允许再次跳转
  setTimeout(() => {
    isNavigatingToLogin = false;
  }, NAVIGATION_CONFIG.LOGIN_THROTTLE_TIME);
}

// ==================== 请求拦截器 ====================
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    // 追踪 Loading 状态
    const customConfig = config as CustomRequestConfig;
    return loadingManager.trackStart(customConfig);
  },
  (error: AxiosError): Promise<AxiosError> => {
    const customConfig = error?.config as CustomRequestConfig | undefined;
    loadingManager.trackEnd(customConfig);
    logger.error('Request error:', error);
    return Promise.reject(error);
  },
);

// ==================== 响应拦截器 ====================

/**
 * 处理业务成功响应
 */
function handleSuccessResponse<T = unknown>(
  response: AxiosResponse<ApiResponse<T>>,
): T | Promise<never> {
  loadingManager.trackEnd(response.config as CustomRequestConfig);

  // 开发环境打印请求日志
  if (__DEV__) {
    const isPost = response.config?.method?.toUpperCase() === 'POST';
    logger.debug('API Request:', {
      url: response.config?.url,
      method: response.config?.method,
      params: isPost ? response.config?.data : undefined,
      response: response.data,
    });
  }

  const { code, data, msg, message } = response.data;
  const msgText = msg ?? message;

  // 成功响应（兼容后端数字 200 与字符串 '000'）
  if (code === API_ERROR_CODES.SUCCESS || code === 200) {
    return data as T;
  }

  // 业务错误处理
  handleBusinessError(code, msgText);

  return Promise.reject(response.data) as Promise<never>;
}

/**
 * 处理业务错误码（兼容后端数字 code）
 */
function handleBusinessError(code: string | number, msg?: string): void {
  const codeStr = String(code);
  switch (codeStr) {
    case API_ERROR_CODES.SYSTEM_ERROR:
      showToast(msg || '系统异常');
      break;
    case API_ERROR_CODES.UNAUTHORIZED:
      showToast(msg || '登录已过期，请重新登录', { duration: 'long' });
      navigateToLoginThrottle();
      break;
    default:
      // 其他错误码
      showToast(msg || '请求失败');
      logger.warn('Unknown API error code:', codeStr, msg);
      break;
  }
}

/**
 * HTTP 状态码常量
 */
const HTTP_STATUS = {
  UNAUTHORIZED: 401,
  SERVER_ERROR: 500,
} as const;

/**
 * 处理网络错误响应
 * 对无响应的网络错误（如超时、断网）最多重试 1 次
 */
function handleErrorResponse(error: AxiosError): Promise<AxiosError> {
  const customConfig = error?.config as CustomRequestConfig | undefined;
  loadingManager.trackEnd(customConfig);

  // 请求已发出但无响应（超时、断网等）：最多重试 1 次
  if (error.request && !error.response && customConfig) {
    const retryCount = customConfig.__retryCount ?? 0;
    if (retryCount < 1) {
      customConfig.__retryCount = retryCount + 1;
      return client.request(customConfig) as Promise<AxiosError>;
    }
  }

  // 服务器返回了错误状态码
  if (error.response) {
    const { status } = error.response;
    const msgOrMessage = (error.response.data as ApiResponse)?.msg ?? (error.response.data as ApiResponse)?.message;
    const message = msgOrMessage ?? `请求失败 (${status})`;

    if (status === HTTP_STATUS.UNAUTHORIZED) {
      navigateToLoginThrottle();
    } else if (status >= HTTP_STATUS.SERVER_ERROR) {
      showToast('服务器错误，请稍后重试');
    } else {
      showToast(message);
    }

    logger.error('Response error:', {
      status,
      message,
      url: error.config?.url,
    });
    return Promise.reject(error);
  }

  // 请求已发出但没有收到响应
  if (error.request) {
    showToast('网络连接失败，请检查网络设置');
    logger.error('Network error:', error.message);
    return Promise.reject(error);
  }

  // 其他错误
  showToast('请求失败，请稍后重试');
  logger.error('Request setup error:', error.message);
  return Promise.reject(error);
}

// 注册响应拦截器
client.interceptors.response.use(handleSuccessResponse, handleErrorResponse);

// ==================== 请求头管理 ====================

/**
 * 设置单个请求头
 * @param key - 请求头键名
 * @param value - 请求头值
 */
export function setHttpHeader(key: string, value: string): void {
  client.defaults.headers.common[key] = value;
}

/**
 * 初始化基础请求头
 * 在应用启动时调用，设置语言和时区等基础信息
 */
export function initializeHeaders(): void {
  try {
    const baseHeaders = getBaseHeaders();

    // 设置默认请求头
    Object.entries(baseHeaders).forEach(([key, value]) => {
      if (typeof value === 'string') {
        setHttpHeader(key, value);
      }
    });

    if (__DEV__) {
      logger.debug('Initialized base headers:', baseHeaders);
    }
  } catch (error) {
    logger.error('Failed to initialize headers:', error);
  }
}

// ==================== 类型化的请求方法 ====================

/**
 * GET 请求
 * @template T - 响应数据类型
 * @param url - 请求 URL
 * @param config - 请求配置
 * @returns 响应数据
 */
export function get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return client.get<ApiResponse<T>, T>(url, config);
}

/**
 * POST 请求
 * @template T - 响应数据类型
 * @param url - 请求 URL
 * @param data - 请求数据
 * @param config - 请求配置
 * @returns 响应数据
 */
export function post<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return client.post<ApiResponse<T>, T>(url, data, config);
}

/**
 * PUT 请求
 * @template T - 响应数据类型
 * @param url - 请求 URL
 * @param data - 请求数据
 * @param config - 请求配置
 * @returns 响应数据
 */
export function put<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return client.put<ApiResponse<T>, T>(url, data, config);
}

/**
 * DELETE 请求
 * @template T - 响应数据类型
 * @param url - 请求 URL
 * @param config - 请求配置
 * @returns 响应数据
 */
export function remove<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
  return client.delete<ApiResponse<T>, T>(url, config);
}

/**
 * PATCH 请求
 * @template T - 响应数据类型
 * @param url - 请求 URL
 * @param data - 请求数据
 * @param config - 请求配置
 * @returns 响应数据
 */
export function patch<T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  return client.patch<ApiResponse<T>, T>(url, data, config);
}

/**
 * 重置 Loading 管理器状态
 * 用于错误恢复或应用重启场景
 */
export function resetLoadingState(): void {
  loadingManager.reset();
}

/**
 * 获取当前 Loading 请求数量
 */
export function getLoadingCount(): number {
  return loadingManager.getCount();
}

/**
 * 导出类型
 */
export type { CustomRequestConfig };

/**
 * 默认导出 Axios 实例
 */
export default client;
