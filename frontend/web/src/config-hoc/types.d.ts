import React from 'react';

export type ConfigOptions<T = any> = {
  /**
   * 配置化路由指定页面路径
   * */
  path?: string;
  /**
   * 是否使用页面布局 以及页面布局方式
   * */
  layout?: boolean | 'tabs' | 'simple' | 'default';
  /**
   * 页面是否需要登录，如果需要登录，未登录情况下会跳转到登录页面
   * */
  auth?: boolean;
  /**
   * 页面title，配置页面title以及菜单的title
   * */
  title?: string | ((props: T) => string);
  /**
   * 当前页面是否展示在菜单中
   * */
  menu?: boolean;
  /**
   * 父级菜单的title
   * */
  parentTitle?: string;
  /**
   * 菜单的排序
   * */
  order?: number;
  /**
   * 页面中是否注入ajax
   * */
  ajax?: boolean;
  /**
   * 页面的权限，如果用户无权限则显示403页面
   * */
  permission?: string | string[] | boolean;
  /**
   * 是否缓存页面
   * */
  keepAlive?: boolean;
  /**
   * 是否是函数式弹框
   * */
  modalFunction?: boolean;
  /**
   * 是否是弹框组件
   * */
  modal?: boolean;
  /**
   * 是否是函数式抽屉
   * */
  drawerFunction?: boolean;
  /**
   * 是否是抽屉组件
   * */
  drawer?: boolean;
  /**
   * 是否是单开Tab
   * 如果为true，则在单开Tab时只显示一个Tab，无论url有何参数
   * */
  singleTab?: boolean;
};

export type Info<T = any> = {
  /**
   * 最终渲染的组件
   * */
  Component: React.ComponentType<T> | ((props: T) => any);
  /**
   * 是否是函数
   * - modalFunction 返回的 Component 是个函数，不是组件
   * */
  isFunction?: boolean;
  /**
   * 组件的属性
   * */
  props: T;
  /**
   * config配置
   * */
  options: ConfigOptions<T>;
};
