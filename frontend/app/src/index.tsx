import React, { Component, ReactNode } from 'react';
import AppNavigation from './navigation';
import { logger } from './utils/logger';

interface AppState {
  hasError: boolean;
  error?: Error;
}

/**
 * 错误边界组件 - 捕获子组件树中的错误
 * 使用类组件是因为 React 错误边界必须使用类组件实现
 */
class ErrorBoundary extends Component<
  { children: ReactNode },
  AppState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  // 静态方法：捕获错误并更新状态
  static getDerivedStateFromError(error: Error): AppState {
    return { hasError: true, error };
  }

  // 实例方法：记录错误信息
  componentDidCatch(error: Error, info: { componentStack: string }): void {
    logger.error('Error caught by boundary:', error);
    logger.error('Component stack:', info.componentStack);
    
    // TODO: 生产环境可上报到错误监控服务
    // 例如：Sentry, Bugsnag 等
  }

  render(): ReactNode {
    if (this.state.hasError) {
      // 错误状态下可以渲染自定义错误 UI
      // 目前直接返回 null，让应用继续运行
      return null;
    }

    return this.props.children;
  }
}

/**
 * 根组件 - 提供错误边界处理
 * 开发环境直接使用 AppNavigation
 * 生产环境使用错误边界包裹
 */
function App() {
  if (__DEV__) {
    return <AppNavigation />;
  }

  return (
    <ErrorBoundary>
      <AppNavigation />
    </ErrorBoundary>
  );
}

export default App;
