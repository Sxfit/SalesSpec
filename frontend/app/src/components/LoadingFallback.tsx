import React, { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '../theme';

/**
 * 加载占位组件
 * 用于 Suspense 的 fallback
 */
function LoadingFallback() {
  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

/**
 * 懒加载包装器
 * 为每个懒加载组件添加 Suspense 边界
 * @param Component - 要包装的组件
 * @returns 包装后的组件
 */
export function withSuspense<P extends object>(
  Component: React.ComponentType<P>,
): React.ComponentType<P> {
  return function SuspenseWrapper(props: P) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Component {...props} />
      </Suspense>
    );
  };
}

export default LoadingFallback;