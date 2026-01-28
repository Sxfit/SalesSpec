/**
 * 导航系统统一导出文件
 * 方便其他模块导入使用
 */

// 从 index.tsx 导出
export {
  navigationRef,
  navigate,
  reset,
  dispatch,
  push,
  goBack,
  getCurrentRoute,
  getNavigationState,
  replace,
  popToTop,
} from './index';

export type { RootStackParamList } from './index';

// 从 helpers.ts 导出
export {
  navigateAndReset,
  navigateToLogin,
  navigateToHome,
  goBackMultiple,
  canGoBack,
  getCurrentRouteName,
  isCurrentRoute,
  navigateIfNotCurrent,
  navigateSafely,
  replaceAndGoBack,
  getStackDepth,
  navigateToBrandDetail,
  navigateToWebView,
  navigateToSetting,
  navigateToTodo,
  navigateToBrand,
  navigateBatch,
} from './helpers';

// 从 persistence.ts 导出
export {
  saveNavigationState,
  getNavigationState as getSavedNavigationState,
  clearNavigationState,
  useNavigationPersistence,
  useConditionalNavigationPersistence,
  cleanNavigationStateIfNeeded,
} from './persistence';
