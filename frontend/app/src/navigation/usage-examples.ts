/**
 * 导航系统使用示例
 * 展示如何使用优化后的导航功能
 */

import {
  navigate,
  goBack,
  push,
  replace,
  popToTop,
  getCurrentRoute,
  getNavigationState,
} from './index';

import {
  navigateAndReset,
  navigateToLogin,
  navigateToHome,
  navigateIfNotCurrent,
  navigateSafely,
  navigateToBrandDetail,
  navigateToWebView,
  goBackMultiple,
  canGoBack,
  isCurrentRoute,
} from './helpers';

import {
  saveNavigationState,
  clearNavigationState,
  cleanNavigationStateIfNeeded,
  useNavigationPersistence,
} from './persistence';

// ==================== 基础导航示例 ====================

/**
 * 示例1: 基本的屏幕跳转
 */
export function exampleBasicNavigation() {
  // 导航到品牌列表
  navigate('Brand');

  // 导航到品牌详情并传递参数
  navigate('BrandDetail', { brandId: '123' });

  // 返回上一页
  goBack();
}

/**
 * 示例2: 堆栈操作
 */
export function exampleStackOperations() {
  // 推入新屏幕（创建新的堆栈项）
  push('BrandDetail', { brandId: '456' });

  // 替换当前屏幕
  replace('Login');

  // 返回到根屏幕
  popToTop();
}

/**
 * 示例3: 获取导航状态
 */
export function exampleGetNavigationState() {
  // 获取当前路由
  const currentRoute = getCurrentRoute();
  console.log('当前路由:', currentRoute?.name);

  // 获取完整的导航状态
  const state = getNavigationState();
  console.log('导航堆栈深度:', state?.routes?.length);
}

// ==================== 高级导航示例 ====================

/**
 * 示例4: 认证流程
 */
export function exampleAuthFlow() {
  // 用户登出 - 跳转到登录页并清空历史
  function logout() {
    // 清除导航状态
    clearNavigationState();
    // 跳转到登录页
    navigateToLogin();
  }

  // 用户登录成功 - 跳转到主页并清空历史
  function loginSuccess() {
    navigateToHome();
  }

  return { logout, loginSuccess };
}

/**
 * 示例5: 条件导航
 */
export function exampleConditionalNavigation() {
  // 只在不是当前路由时才导航
  function openSettings() {
    navigateIfNotCurrent('Setting');
  }

  // 检查是否可以返回
  function handleBackPress() {
    if (canGoBack()) {
      goBack();
    } else {
      // 如果不能返回，跳转到主页
      navigateToHome();
    }
  }

  // 检查是否在登录页
  function checkIfOnLoginPage() {
    return isCurrentRoute('Login');
  }

  return { openSettings, handleBackPress, checkIfOnLoginPage };
}

/**
 * 示例6: 安全导航
 */
export function exampleSafeNavigation() {
  // 在组件卸载或过渡动画期间安全导航
  function handleAsyncOperation() {
    // 执行异步操作
    setTimeout(() => {
      // 延迟导航以避免在动画期间导航
      navigateSafely('BrandDetail', { brandId: '789' }, 300);
    }, 1000);
  }

  return { handleAsyncOperation };
}

/**
 * 示例7: 多层返回
 */
export function exampleMultipleGoBack() {
  // 返回多个层级
  function goBackToList() {
    // 例如：详情页 -> 编辑页 -> 列表页，直接返回到列表页
    goBackMultiple(2);
  }

  return { goBackToList };
}

// ==================== 快捷导航示例 ====================

/**
 * 示例8: 使用快捷导航函数
 */
export function exampleShortcutNavigations() {
  // 跳转到品牌详情
  function openBrandDetail(brandId: string) {
    navigateToBrandDetail(brandId);
  }

  // 打开WebView
  function openWebPage(url: string, title?: string) {
    navigateToWebView(url, title);
  }

  return { openBrandDetail, openWebPage };
}

// ==================== 状态持久化示例 ====================

/**
 * 示例9: 导航状态持久化
 */
export function exampleNavigationPersistence() {
  // 在应用启动时使用
  function AppNavigationWithPersistence() {
    const { isReady, initialState } = useNavigationPersistence();

    if (!isReady) {
      return null; // 或返回加载组件
    }

    // 使用 initialState 初始化导航容器
    // 注意：在 React Navigation 7 的静态配置中，
    // 状态持久化需要在 NavigationContainer 上配置
    console.log('导航就绪，初始状态:', initialState);
  }

  return { AppNavigationWithPersistence };
}

/**
 * 示例10: 版本更新时清理状态
 */
export function exampleVersionManagement() {
  // 在应用启动时调用
  function initializeApp() {
    // 当前应用版本
    const APP_VERSION = '1.0.0';
    
    // 如果版本变化，清除导航状态
    cleanNavigationStateIfNeeded(APP_VERSION);
  }

  return { initializeApp };
}

/**
 * 示例11: 手动管理导航状态
 */
export function exampleManualStatePersistence() {
  // 保存当前导航状态
  function saveCurrentState() {
    const state = getNavigationState();
    if (state) {
      saveNavigationState(state);
    }
  }

  // 清除保存的状态（例如用户登出时）
  function clearSavedState() {
    clearNavigationState();
  }

  return { saveCurrentState, clearSavedState };
}

// ==================== 实际业务场景示例 ====================

/**
 * 示例12: 品牌管理流程
 */
export function exampleBrandManagementFlow() {
  // 从品牌列表进入详情
  function viewBrandDetail(brandId: string) {
    navigate('BrandDetail', { brandId });
  }

  // 在详情页编辑后保存并返回
  function saveBrandAndGoBack() {
    // 保存品牌信息
    // ... 保存逻辑
    
    // 返回列表页
    goBack();
  }

  // 从详情页创建新品牌
  function createNewBrandFromDetail() {
    // 推入新的详情页
    push('BrandDetail', { brandId: undefined });
  }

  return {
    viewBrandDetail,
    saveBrandAndGoBack,
    createNewBrandFromDetail,
  };
}

/**
 * 示例13: 复杂的导航流程
 */
export function exampleComplexNavigationFlow() {
  // 场景：用户在深层页面，需要返回到主页后跳转到其他标签
  function resetAndNavigateToTab() {
    // 1. 先返回到主页
    navigateAndReset('HomeTabs');
    
    // 2. 延迟一下再导航到具体标签（让主页先加载）
    setTimeout(() => {
      // 导航到特定标签的方式取决于 TabNavigator 的实现
      // 这里只是示意
      navigate('HomeTabs');
    }, 100);
  }

  return { resetAndNavigateToTab };
}

/**
 * 示例14: 错误处理
 */
export function exampleErrorHandling() {
  // 导航时的错误处理
  function safeNavigate(screenName: string) {
    try {
      // 检查导航是否就绪
      const state = getNavigationState();
      if (!state) {
        console.warn('导航未就绪');
        return;
      }

      // 执行导航
      // 当 screenName 为动态字符串时，类型系统无法推断 params 形状
      // 示例代码中用断言绕过类型限制（真实业务请尽量使用强类型路由名）
      navigate(screenName as never, undefined as never);
    } catch (error) {
      console.error('导航错误:', error);
      // 回退到安全页面
      navigateToHome();
    }
  }

  return { safeNavigate };
}

/**
 * 示例15: 监听导航变化
 */
export function exampleNavigationListening() {
  // 在组件中监听导航变化
  function useNavigationListener() {
    // 可以使用 React Navigation 的 hooks
    // 例如: useNavigationState, useFocusEffect 等
    
    // 示例：检测路由变化
    const checkRouteChange = () => {
      const currentRoute = getCurrentRoute();
      console.log('当前路由变化:', currentRoute?.name);
    };

    return { checkRouteChange };
  }

  return { useNavigationListener };
}

// ==================== 性能优化建议 ====================

/**
 * 性能优化建议示例
 */
export const performanceOptimizationTips = {
  // 1. 避免在导航时传递大对象
  badExample: () => {
    const largeData = { /* 大量数据 */ };
    navigate('Detail', { data: largeData }); // ❌ 不推荐
  },
  
  goodExample: () => {
    const dataId = '123';
    navigate('Detail', { id: dataId }); // ✅ 推荐
  },

  // 2. 使用懒加载减少初始包大小
  // 已在 navigation/index.tsx 中实现

  // 3. 合理使用 freezeOnBlur
  // 已在屏幕配置中实现

  // 4. 预加载关键数据
  preloadCriticalData: () => {
    // 在导航之前预加载数据
    // 例如：在品牌列表页预加载第一个品牌的详情
  },
};

// ==================== 导出供文档使用 ====================

export default {
  exampleBasicNavigation,
  exampleStackOperations,
  exampleGetNavigationState,
  exampleAuthFlow,
  exampleConditionalNavigation,
  exampleSafeNavigation,
  exampleMultipleGoBack,
  exampleShortcutNavigations,
  exampleNavigationPersistence,
  exampleVersionManagement,
  exampleManualStatePersistence,
  exampleBrandManagementFlow,
  exampleComplexNavigationFlow,
  exampleErrorHandling,
  exampleNavigationListening,
  performanceOptimizationTips,
};
