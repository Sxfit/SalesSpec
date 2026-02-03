// 基础请求函数

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse } from './types';

const DEFAULT_TIMEOUT = 30000;

export interface RequestConfig extends AxiosRequestConfig {
  /** 是否显示成功提示 */
  successTip?: boolean | string;
  /** 是否显示错误提示 */
  errorTip?: boolean | string;
}

export interface RequestInstance {
  get<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
}

// 获取 token 的函数，需要由使用者注入
let getToken: () => string = () => '';

export function configureSharedApi(options: { getToken: () => string }) {
  getToken = options.getToken;
}

export function createApi(baseURL: string): RequestInstance {
  const instance = axios.create({
    baseURL,
    timeout: DEFAULT_TIMEOUT,
  });

  // 请求拦截器
  instance.interceptors.request.use(
    config => {
      const token = getToken();
      if (token) {
        config.headers = config.headers || {};
        config.headers['auth-token'] = token;
      }
      return config;
    },
    error => Promise.reject(error)
  );

  // 响应拦截器
  instance.interceptors.response.use(
    response => {
      const { code, data, msg, message } = response.data;
      const msgText = msg ?? message;

      if (code === 200 || code === '000') {
        return data;
      }

      // 业务错误
      throw new Error(msgText || '请求失败');
    },
    error => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const msg = axiosError.response?.data?.message || axiosError.message || '网络错误';
      return Promise.reject(new Error(msg));
    }
  );

  return instance as unknown as RequestInstance;
}
