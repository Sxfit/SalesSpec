import { toLogin } from '@/commons';
import { confirm, notification, message as pcMessage } from '@ts-max/antd';
import { type ErrorTip, ErrorTipMode } from '@ts-max/axios';
import axios, { AxiosError, type AxiosResponse } from 'axios';
import { isValidElement, type ReactNode } from 'react';

export function handleError(error: AxiosError) {
  // 如果是请求被取消的错误，则不进行任何处理
  if (axios.isCancel(error)) {
    return;
  }
  const config = error?.config;

  const status = error.response?.status;
  if (status === 401 && config?.toLogin !== false)
    return toLogin({ response: error.response });

  if (!config) return;

  const { errorTip = true } = config;
  if (!errorTip) return;

  let mode = ErrorTipMode.message;
  let title = '错误';
  let message: ReactNode | string = getMessage(error);

  if (typeof errorTip === 'object' && !isValidElement(errorTip)) {
    const _errorTip = errorTip as ErrorTip;

    mode = _errorTip.mode || mode;
    title = _errorTip.title || title;
    message = _errorTip.content || message;
  }

  if (mode === ErrorTipMode.message) {
    pcMessage.error(message).then(() => {});
  }
  if (mode === ErrorTipMode.notification) {
    notification.error({
      title: title,
      description: message,
    });
  }
  if (mode === ErrorTipMode.modal) {
    confirm({
      title: title,
      content: message,
      okText: '知道了',
    }).then(() => {});
  }
}

function getMessage(error: AxiosError) {
  const { errorTip = true } = error.config!;

  if (typeof (errorTip as any) === 'string' || isValidElement(errorTip)) {
    return errorTip;
  }

  const response: AxiosResponse = error.response!;
  const status = response?.status;

  if (status) {
    if (status === 403) return '您无权访问';
    if (status === 404) return '您访问的资源不存在';
    if (status === 413) return '上传文件过大';
    if (status >= 500) return '系统繁忙，请稍候再试';
  }

  if (response?.data?.message) return response?.data?.message;

  return error.message;
}
