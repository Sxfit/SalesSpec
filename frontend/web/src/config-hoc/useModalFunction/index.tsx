import type { Info } from '@/config-hoc/types';
import { modalFunctionHoc } from '@ts-max/antd';
import type { ModalProps } from 'antd';
import type { ComponentType } from 'react';

export default function useModal<P extends ModalProps = object>(
  info: Info<P>,
): Info<P> {
  const { options, Component } = info;

  const { modalFunction } = options;

  const ModalComponent = modalFunctionHoc<P>()(
    Component as ComponentType<P & { close: () => void }>,
  );

  if (!modalFunction) return info;

  return {
    ...info,
    Component: ModalComponent,
    isFunction: true,
  };
}
