import type { Info } from '@/config-hoc/types';
import { modalHoc } from '@ts-max/antd';
import type { ModalProps } from 'antd';
import type { ComponentType } from 'react';

export default function useModal<P extends ModalProps = object>(
  info: Info<P>,
): Info<P> {
  const { options, Component } = info;

  const { modal } = options;

  // 有hooks，必须先定义
  const ModalComponent = modalHoc<P>()(Component as ComponentType<P>);

  if (!modal) return info;

  return {
    ...info,
    Component: ModalComponent,
  };
}
