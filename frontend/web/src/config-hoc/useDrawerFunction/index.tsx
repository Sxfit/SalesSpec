import type { Info } from '@/config-hoc/types';
import { drawerFunctionHoc } from '@ts-max/antd';
import type { ComponentType } from 'react';

export default function useDrawer<P extends object>(info: Info<P>): Info<P> {
  const { options, Component } = info;

  const { drawerFunction } = options;

  if (!drawerFunction) return info;

  const DrawerComponent = drawerFunctionHoc<P>()(
    Component as ComponentType<P & { close: () => void }>,
  );

  return {
    ...info,
    Component: DrawerComponent,
    isFunction: true,
  };
}
