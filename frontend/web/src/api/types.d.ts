import {
  CancellationInterceptorAxiosRequestConfig,
  DownloadInterceptorAxiosRequestConfig,
  ErrorInterceptorAxiosRequestConfig,
  LoadingInterceptorAxiosRequestConfig,
  RequestDataInterceptorAxiosRequestConfig,
  ResponseDataInterceptorAxiosRequestConfig,
  SuccessInterceptorAxiosRequestConfig,
  UploadInterceptorAxiosRequestConfig,
} from '@ts-max/axios';
import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig
    extends
      LoadingInterceptorAxiosRequestConfig,
      ErrorInterceptorAxiosRequestConfig,
      SuccessInterceptorAxiosRequestConfig,
      ResponseDataInterceptorAxiosRequestConfig,
      RequestDataInterceptorAxiosRequestConfig,
      DownloadInterceptorAxiosRequestConfig,
      UploadInterceptorAxiosRequestConfig,
      CancellationInterceptorAxiosRequestConfig {}
}
