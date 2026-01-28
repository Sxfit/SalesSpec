/**
 * 渐变背景屏幕容器组件
 * 提供带有线性渐变背景和安全区域处理的容器
 */
import { useHeaderHeight } from '@react-navigation/elements';
import React, { useMemo } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface GradientScreenContainerProps {
  /**
   * 子组件
   */
  children: React.ReactNode;
  /**
   * 渐变颜色数组，默认为主题中的背景渐变色
   */
  colors?: string[];
  /**
   * SafeAreaView 的安全区域边缘，默认为 ['bottom']
   */
  edges?: Edge[];
}

function GradientScreenContainer({
  children,
  colors: gradientColors = colors.backgroundGradient,
  edges = ['bottom'],
}: GradientScreenContainerProps) {
  const headerHeight = useHeaderHeight();

  // 使用 useMemo 优化样式对象，避免不必要的重新渲染
  const safeAreaStyle = useMemo(
    () => ({ paddingTop: headerHeight, flex: 1 }),
    [headerHeight],
  );

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView
        className="flex-1"
        style={safeAreaStyle}
        edges={edges}
      >
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

export default GradientScreenContainer;