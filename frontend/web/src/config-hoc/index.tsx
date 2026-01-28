import React, { memo } from 'react';
import type { ConfigOptions, Info } from './types';
import useAuth from './useAuth';
import useDrawer from './useDrawer';
import useDrawerFunction from './useDrawerFunction';
import useModal from './useModal';
import useModalFunction from './useModalFunction';
import usePermission from './usePermission';
import useTitle from './useTitle';

// 组件型中间件
const middlewares = [useAuth, useTitle, usePermission, useModal, useDrawer];
// 函数型中间件
const functionMiddlewares = [useModalFunction, useDrawerFunction];

/**
 * 插拔式混合高阶组件
 */
export function config<T = any>(options?: ConfigOptions<T>) {
  return function withConfig<P extends object>(
    Component: React.ComponentType<P>,
  ): React.FC<P> {
    const WrappedComponent: React.FC<P> = (props) => {
      const next: Info<P> = middlewares.reduce((prev, fn) => fn(prev), {
        Component,
        props,
        options: (options as unknown as ConfigOptions<P>) || {},
      });

      return <next.Component {...next.props} />;
    };

    WrappedComponent.displayName = `WithConfig(${Component.displayName || Component.name || 'Component'})`;

    const FinalComponent = memo(WrappedComponent);

    if (!functionMiddlewares?.length) return FinalComponent;

    // 返回一个真正的 React 组件，而不是匿名函数，否则会导致hmr失效
    const EnhancedComponent: React.FC<P> = (props) => {
      const next: Info<P> = functionMiddlewares.reduce((prev, fn) => fn(prev), {
        Component: FinalComponent as React.ComponentType<P>,
        props,
        options: (options as unknown as ConfigOptions<P>) || {},
      });

      if (!next.isFunction) {
        return <next.Component {...next.props} />;
      }

      // 函数型中间件（直接执行函数）
      (next.Component as (p: P) => void)(next.props);
      return null;
    };

    EnhancedComponent.displayName = `Config(${Component.displayName || Component.name || 'Component'})`;

    return EnhancedComponent;
  };
}
