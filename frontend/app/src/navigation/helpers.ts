/**
 * 导航辅助函数
 * 提供类型安全的导航工具和常用导航模式
 */

import { CommonActions } from '@react-navigation/native';
import * as NavigationService from './index';
import { RootStackParamList } from './index';

/**
 * 导航到指定屏幕并清除历史记录
 * 常用于登出后跳转到登录页
 */
export function navigateAndReset<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName],
) {
  NavigationService.reset({
    index: 0,
    routes: [{ name, params }],
  });
}

/**
 * 导航到登录页并清除所有历史记录
 */
export function navigateToLogin() {
  navigateAndReset('Login');
}

/**
 * 导航到主页并清除所有历史记录
 */
export function navigateToHome() {
  navigateAndReset('HomeTabs');
}

/**
 * 返回到指定层级
 * @param count 返回的层级数，默认为1
 */
export function goBackMultiple(count: number = 1) {
  const { navigationRef } = NavigationService;
  if (!navigationRef.isReady()) {
    return;
  }

  try {
    navigationRef.dispatch((state) => {
      const routes = state.routes.slice(0, -count);
      return CommonActions.reset({
        ...state,
        routes,
        index: routes.length - 1,
      });
    });
  } catch (error) {
    if (__DEV__) {
      console.error('Go back multiple error:', error);
    }
  }
}

/**
 * 检查是否可以返回
 */
export function canGoBack(): boolean {
  const { navigationRef } = NavigationService;
  if (!navigationRef.isReady()) {
    return false;
  }
  return navigationRef.canGoBack();
}

/**
 * 获取当前路由名称
 */
export function getCurrentRouteName(): string | undefined {
  const route = NavigationService.getCurrentRoute();
  return route?.name;
}

/**
 * 检查当前是否在指定路由
 */
export function isCurrentRoute(routeName: keyof RootStackParamList): boolean {
  return getCurrentRouteName() === routeName;
}

/**
 * 导航到指定屏幕，如果已经在该屏幕则不做任何操作
 */
export function navigateIfNotCurrent<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName],
) {
  if (!isCurrentRoute(name)) {
    NavigationService.navigate(name, params);
  }
}

/**
 * 安全的导航函数 - 带延迟执行
 * 用于在组件卸载或过渡动画期间执行导航
 */
export function navigateSafely<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName],
  delay: number = 100,
) {
  setTimeout(() => {
    NavigationService.navigate(name, params);
  }, delay);
}

/**
 * 替换当前屏幕并返回
 * 常用于在详情页进行操作后跳转到另一个详情页
 */
export function replaceAndGoBack<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName],
) {
  NavigationService.replace(name, params);
  setTimeout(() => {
    NavigationService.goBack();
  }, 100);
}

/**
 * 获取导航堆栈深度
 */
export function getStackDepth(): number {
  const state = NavigationService.getNavigationState();
  return state?.routes?.length || 0;
}

/**
 * 导航到品牌详情页
 */
export function navigateToBrandDetail(brandId: string) {
  NavigationService.navigate('BrandDetail', { brandId });
}

/**
 * 导航到WebView页面
 */
export function navigateToWebView(url: string, title?: string) {
  NavigationService.navigate('WebView', { url, title });
}

/**
 * 导航到设置页
 */
export function navigateToSetting() {
  NavigationService.navigate('Setting');
}

/**
 * 导航到待办列表
 */
export function navigateToTodo() {
  NavigationService.navigate('Todo');
}

/**
 * 导航到品牌列表
 */
export function navigateToBrand() {
  NavigationService.navigate('Brand');
}

/**
 * 批量导航 - 先清空堆栈，然后按顺序添加多个路由
 */
export function navigateBatch(
  routes: Array<{
    name: keyof RootStackParamList;
    params?: RootStackParamList[keyof RootStackParamList];
  }>,
) {
  NavigationService.reset({
    index: routes.length - 1,
    routes,
  });
}
