/**
 * Badge - 徽章组件
 * 用于显示状态、数量等信息的徽章
 */

import React, { useEffect } from 'react';
import { View, Text, ViewStyle, TextStyle, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { colors, borderRadius, shadow } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 徽章尺寸
 */
export type BadgeSize = 'small' | 'medium' | 'large';

/**
 * 徽章颜色类型
 */
export type BadgeColor = 'primary' | 'success' | 'warning' | 'error' | 'secondary';

/**
 * 徽章组件属性
 */
export interface BadgeProps {
  /** 徽章文本或数字 */
  value?: string | number;
  /** 徽章尺寸 */
  size?: BadgeSize;
  /** 徽章颜色 */
  color?: BadgeColor;
  /** 是否显示为点状（不显示文本） */
  dot?: boolean;
  /** 最大显示数字（超过显示 99+） */
  max?: number;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
  /** 是否使用现代样式（带阴影和动画） */
  modernStyle?: boolean;
  /** 是否显示脉冲动画 */
  pulse?: boolean;
}

/**
 * 获取徽章尺寸样式
 */
const getSizeStyles = (size: BadgeSize) => {
  const sizeMap = {
    small: {
      minWidth: 16,
      height: 16,
      fontSize: 10,
      paddingHorizontal: 4,
    },
    medium: {
      minWidth: 20,
      height: 20,
      fontSize: 12,
      paddingHorizontal: 6,
    },
    large: {
      minWidth: 24,
      height: 24,
      fontSize: 14,
      paddingHorizontal: 8,
    },
  };
  return sizeMap[size];
};

/**
 * 获取颜色值
 */
const getColorValue = (color: BadgeColor): string => {
  const colorMap = {
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    secondary: colors.textSecondary,
  };
  return colorMap[color];
};

/**
 * Badge 组件
 */
export function Badge({
  value,
  size = 'medium',
  color = 'primary',
  dot = false,
  max,
  containerStyle,
  textStyle,
  testID,
  modernStyle = false,
  pulse = false,
}: BadgeProps) {
  const sizeStyles = getSizeStyles(size);
  const badgeColor = getColorValue(color);
  
  // 动画值
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  
  // 脉冲动画
  useEffect(() => {
    if (pulse) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 800 }),
          withTiming(1, { duration: 800 }),
        ),
        -1,
        true,
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 800 }),
          withTiming(1, { duration: 800 }),
        ),
        -1,
        true,
      );
    }
  }, [pulse, scale, opacity]);
  
  // 动画样式
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  // 格式化显示值
  const displayValue = React.useMemo(() => {
    if (dot) return '';
    if (typeof value === 'number') {
      if (max && value > max) {
        return `${max}+`;
      }
      return value.toString();
    }
    return value || '';
  }, [value, max, dot]);

  // 现代样式阴影
  const modernShadowStyle = modernStyle
    ? Platform.select({
        ios: {
          shadowColor: badgeColor,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
          shadowColor: badgeColor,
        },
      })
    : {};

  // 如果是点状，只显示圆点
  if (dot) {
    return (
      <Animated.View
        className="rounded-full bg-primary"
        style={[
          animatedStyle,
          {
            width: sizeStyles.height,
            height: sizeStyles.height,
            backgroundColor: badgeColor,
            borderRadius: borderRadius.full,
            ...modernShadowStyle,
          },
          containerStyle,
        ]}
        testID={testID}
      />
    );
  }

  return (
    <Animated.View
      className={cn(
        'rounded-full items-center justify-center',
        `bg-${color}`,
      )}
      style={[
        animatedStyle,
        {
          minWidth: sizeStyles.minWidth,
          height: sizeStyles.height,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          backgroundColor: badgeColor,
          borderRadius: borderRadius.full,
          ...modernShadowStyle,
        },
        containerStyle,
      ]}
      testID={testID}
    >
      <Text
        className="text-white font-semibold text-center"
        style={[
          {
            fontSize: sizeStyles.fontSize,
            color: colors.white,
          },
          textStyle,
        ]}
      >
        {displayValue}
      </Text>
    </Animated.View>
  );
}

export default Badge;
