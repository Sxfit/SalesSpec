import { assertResponse } from '@/api/assert-response.ts';
import { handleError } from '@/api/handle-error';
import { handleSuccess } from '@/api/handle-success';
import { getToken } from '@/commons';
import { CONFIG } from '@/config';
import {
  cancellationInterceptor,
  cancelRequest,
  downloadInterceptor,
  errorInterceptor,
  loadingInterceptor,
  normalizeAxios,
  requestDataInterceptor,
  responseDataInterceptor,
  successInterceptor,
  uploadInterceptor,
} from '@ts-max/axios';
import axios from 'axios';

const instance = axios.create({
  baseURL: CONFIG.baseUrl,
  timeout: CONFIG.timeout,
});

export const ajax = normalizeAxios(instance);
export { cancelRequest }; // 导出 cancelRequest

instance.interceptors.request.use((config) => {
  config.headers['auth-token'] = getToken();
  return config;
});

// 请求拦截 先注册，后执行 (cancellationInterceptor 应最先注册)
cancellationInterceptor.request(instance);
requestDataInterceptor.request(instance, {
  filterEmpty: false,
  trim: true,
  undefinedToNull: true,
  filterSpecial: true,
});
loadingInterceptor.request(instance);
uploadInterceptor.request(instance);
downloadInterceptor.request(instance);

// 相应拦截 先注册，先执行 (cancellationInterceptor 应最先注册)
cancellationInterceptor.response(instance);
downloadInterceptor.response(instance);
loadingInterceptor.response(instance);
responseDataInterceptor.response(instance, { assertResponse });
successInterceptor.response(instance, { handleSuccess });
errorInterceptor.response(instance, { handleError });
