/**
 * UnifiedShadow - 统一的阴影组件
 * 解决 iOS 和 Android 平台之间阴影效果差异
 * 
 * 主要解决的问题：
 * 1. iOS 使用 shadow 属性，Android 使用 elevation
 * 2. 阴影效果表现不一致
 * 3. 提供统一的阴影配置接口
 */

import React from 'react';
import { Platform, StyleProp, View, ViewStyle } from 'react-native';
import { colors } from '../../theme';

/**
 * 阴影级别
 */
export type ShadowLevel = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * 阴影配置
 */
export interface ShadowConfig {
  /** 阴影颜色 */
  shadowColor?: string;
  /** 阴影不透明度 (iOS) */
  shadowOpacity?: number;
  /** 阴影偏移 (iOS) */
  shadowOffset?: {
    width: number;
    height: number;
  };
  /** 阴影半径 (iOS) */
  shadowRadius?: number;
  /** 提升高度 (Android) */
  elevation?: number;
}

/**
 * 统一阴影组件属性
 */
export interface UnifiedShadowProps {
  /** 子组件 */
  children: React.ReactNode;
  /** 阴影级别 (0-5) */
  level?: ShadowLevel;
  /** 自定义阴影配置 */
  customShadow?: ShadowConfig;
  /** 容器样式 */
  style?: StyleProp<ViewStyle>;
  /** 是否禁用阴影 */
  disabled?: boolean;
}

/**
 * 预设阴影配置
 */
const shadowPresets: Record<ShadowLevel, ShadowConfig> = {
  0: {
    shadowColor: '#000',
    shadowOpacity: 0,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 0,
    elevation: 0,
  },
  1: {
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  2: {
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  3: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 6,
  },
  4: {
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
  },
  5: {
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 12,
  },
};

/**
 * 获取阴影样式
 */
export const getShadowStyle = (
  level: ShadowLevel,
  customShadow?: ShadowConfig,
): ViewStyle => {
  const shadowConfig = customShadow || shadowPresets[level];

  if (Platform.OS === 'ios') {
    return {
      shadowColor: shadowConfig.shadowColor,
      shadowOpacity: shadowConfig.shadowOpacity,
      shadowOffset: shadowConfig.shadowOffset,
      shadowRadius: shadowConfig.shadowRadius,
    };
  }

  // Android
  return {
    elevation: shadowConfig.elevation,
  };
};

/**
 * UnifiedShadow 组件
 */
export const UnifiedShadow: React.FC<UnifiedShadowProps> = ({
  children,
  level = 2,
  customShadow,
  style,
  disabled = false,
}) => {
  const shadowStyle = disabled ? {} : getShadowStyle(level, customShadow);

  return <View style={[shadowStyle, style]}>{children}</View>;
};

/**
 * 阴影卡片组件
 * 常用的带阴影的卡片容器
 */
export const ShadowCard: React.FC<{
  children: React.ReactNode;
  level?: ShadowLevel;
  style?: StyleProp<ViewStyle>;
}> = ({ children, level = 2, style }) => {
  return (
    <UnifiedShadow level={level} style={style}>
      <View className="bg-white rounded-lg p-4">
      {children}
      </View>
    </UnifiedShadow>
  );
};

export default UnifiedShadow;
