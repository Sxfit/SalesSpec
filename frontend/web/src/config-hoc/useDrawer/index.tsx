import type { Info } from '@/config-hoc/types';
import { drawerHoc } from '@ts-max/antd';

export default function useDrawer<P extends object>(info: Info<P>): Info<P> {
  const { options, Component } = info;

  const { drawer } = options;

  // 有hooks，必须先定义
  const DrawerComponent = drawerHoc<P>()(Component);

  if (!drawer) return info;

  return {
    ...info,
    Component: DrawerComponent,
  };
}
