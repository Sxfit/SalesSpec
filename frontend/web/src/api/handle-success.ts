import { confirm, notification, message as pcMessage } from '@ts-max/antd';
import { type SuccessTip, SuccessTipMode } from '@ts-max/axios';
import { type AxiosResponse } from 'axios';
import { isValidElement, type ReactNode } from 'react';

export function handleSuccess(response: AxiosResponse) {
  const { config } = response;
  if (!config) return;

  const { successTip = false } = config;
  if (!successTip) return;

  let mode = SuccessTipMode.message;
  let title = '成功';
  let message: ReactNode | string = response?.data?.message;

  if (typeof (successTip as any) === 'string' || isValidElement(successTip)) {
    message = successTip as string;
  }

  if (typeof successTip === 'object' && !isValidElement(successTip)) {
    const _errorTip = successTip as SuccessTip;

    mode = _errorTip.mode || mode;
    title = _errorTip.title || title;
    message = _errorTip.content || message;
  }

  if (mode === SuccessTipMode.message) {
    pcMessage.success(message).then(() => {});
  }
  if (mode === SuccessTipMode.notification) {
    notification.success({
      title: title,
      description: message,
    });
  }
  if (mode === SuccessTipMode.modal) {
    confirm({
      title: title,
      content: message,
      okText: '知道了',
    }).then(() => {});
  }
}
