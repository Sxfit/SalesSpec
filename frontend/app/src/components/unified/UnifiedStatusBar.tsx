/**
 * UnifiedStatusBar - 统一的状态栏组件
 * 解决 iOS 和 Android 平台之间 StatusBar 样式和行为差异
 * 
 * 主要解决的问题：
 * 1. Android 和 iOS 状态栏高度差异
 * 2. 透明状态栏处理不统一
 * 3. 状态栏样式设置方式不同
 * 4. 刘海屏适配差异
 */

import React from 'react';
import { StatusBar, Platform, View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * 状态栏样式类型
 */
export type StatusBarStyle = 'light-content' | 'dark-content' | 'default';

/**
 * 统一状态栏组件属性
 */
export interface UnifiedStatusBarProps {
  /** 状态栏样式 */
  barStyle?: StatusBarStyle;
  /** 背景颜色 */
  backgroundColor?: string;
  /** 是否半透明 (Android) */
  translucent?: boolean;
  /** 是否隐藏状态栏 */
  hidden?: boolean;
  /** 是否显示状态栏占位区域 */
  showPlaceholder?: boolean;
  /** 占位区域背景色 */
  placeholderBackgroundColor?: string;
  /** 动画类型 (仅 iOS) */
  animated?: boolean;
}

/**
 * 获取状态栏高度
 */
export const getStatusBarHeight = (): number => {
  if (Platform.OS === 'ios') {
    // iOS 由 SafeAreaInsets 提供准确高度
    return 0; // 在组件内部使用 useSafeAreaInsets 获取
  }
  // Android
  return StatusBar.currentHeight || 0;
};

/**
 * UnifiedStatusBar 组件
 */
export const UnifiedStatusBar: React.FC<UnifiedStatusBarProps> = ({
  barStyle = 'dark-content',
  backgroundColor = 'transparent',
  translucent = true,
  hidden = false,
  showPlaceholder = false,
  placeholderBackgroundColor,
  animated = true,
}) => {
  const insets = useSafeAreaInsets();

  // 计算占位区域高度
  const statusBarHeight = Platform.select({
    ios: insets.top,
    android: StatusBar.currentHeight || 0,
    default: 0,
  });

  // 占位区域样式
  const placeholderStyle: ViewStyle = {
    height: statusBarHeight,
    backgroundColor: placeholderBackgroundColor || backgroundColor,
  };

  return (
    <>
      <StatusBar
        barStyle={barStyle}
        backgroundColor={backgroundColor}
        translucent={translucent}
        hidden={hidden}
        animated={animated}
        // Android 特定属性
        {...Platform.select({
          android: {
            networkActivityIndicatorVisible: false,
          },
        })}
      />
      {/* 状态栏占位区域 */}
      {showPlaceholder && !hidden && <View style={placeholderStyle} />}
    </>
  );
};

/**
 * 状态栏占位组件
 * 用于需要固定高度占位的场景
 */
export const StatusBarPlaceholder: React.FC<{
  backgroundColor?: string;
}> = ({ backgroundColor = 'transparent' }) => {
  const insets = useSafeAreaInsets();

  const statusBarHeight = Platform.select({
    ios: insets.top,
    android: StatusBar.currentHeight || 0,
    default: 0,
  });

  return (
    <View
      style={[
        styles.placeholder,
        {
          height: statusBarHeight,
          backgroundColor,
        },
      ]}
    />
  );
};

/**
 * 样式定义
 */
const styles = StyleSheet.create({
  placeholder: {
    width: '100%',
  },
});

export default UnifiedStatusBar;
