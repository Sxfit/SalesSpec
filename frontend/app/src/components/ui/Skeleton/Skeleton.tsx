/**
 * Skeleton - 骨架屏组件
 * 用于内容加载时的占位显示
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, ViewStyle } from 'react-native';
import { colors, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 骨架屏类型
 */
export type SkeletonType = 'text' | 'circular' | 'rectangular';

/**
 * 骨架屏组件属性
 */
export interface SkeletonProps {
  /** 骨架屏类型 */
  type?: SkeletonType;
  /** 宽度 */
  width?: number | string;
  /** 高度 */
  height?: number | string;
  /** 是否显示动画 */
  animated?: boolean;
  /** 圆角半径 */
  borderRadius?: number;
  /** 容器样式 */
  style?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Skeleton 组件
 */
export function Skeleton({
  type = 'rectangular',
  width,
  height,
  animated = true,
  borderRadius: customBorderRadius,
  style,
  testID,
}: SkeletonProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [animated, animatedValue]);

  // 获取默认尺寸
  const getDefaultSize = () => {
    switch (type) {
      case 'text':
        return {
          width: width || '100%',
          height: height || 16,
        };
      case 'circular':
        const size = typeof width === 'number' ? width : typeof height === 'number' ? height : 40;
        return {
          width: size,
          height: size,
        };
      case 'rectangular':
        return {
          width: width || '100%',
          height: height || 100,
        };
      default:
        return {
          width: width || '100%',
          height: height || 16,
        };
    }
  };

  // 获取圆角
  const getBorderRadius = () => {
    if (customBorderRadius !== undefined) {
      return customBorderRadius;
    }
    switch (type) {
      case 'circular':
        const size = typeof width === 'number' ? width : typeof height === 'number' ? height : 40;
        return size / 2;
      case 'text':
        return borderRadius.sm;
      case 'rectangular':
        return borderRadius.md;
      default:
        return borderRadius.md;
    }
  };

  const defaultSize = getDefaultSize();
  const borderRadiusValue = getBorderRadius();

  // 动画透明度
  const opacity = animated
    ? animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
      })
    : 0.5;

  return (
    <Animated.View
      className="bg-gray-200"
      style={[
        {
          width: defaultSize.width as any,
          height: defaultSize.height as any,
          borderRadius: borderRadiusValue,
          backgroundColor: colors.backgroundLight,
          opacity: animated ? opacity : 0.5,
        },
        style,
      ]}
      testID={testID}
    />
  );
}

export default Skeleton;
