/**
 * Card - 卡片组件
 * 企业级卡片组件，用于展示内容块
 */

import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius, shadow } from '../../../theme';
import { cn } from '../../../utils/styles';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
const AnimatedPressable = Animated.createAnimatedComponent(TouchableOpacity);

/**
 * 卡片组件属性
 */
export interface CardProps {
  /** 卡片标题 */
  title?: string;
  /** 卡片副标题 */
  subtitle?: string;
  /** 卡片内容 */
  children?: React.ReactNode;
  /** 是否可点击 */
  onPress?: () => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否显示阴影 */
  showShadow?: boolean;
  /** 阴影级别 */
  shadowLevel?: 'sm' | 'md' | 'lg';
  /** 容器样式 */
  containerStyle?: ViewStyle | false | ViewStyle[];
  /** 标题样式 */
  titleStyle?: TextStyle;
  /** 副标题样式 */
  subtitleStyle?: TextStyle;
  /** 内容容器样式 */
  contentStyle?: ViewStyle;
  /** 右侧操作按钮 */
  rightAction?: React.ReactNode;
  /** 底部操作区域 */
  footer?: React.ReactNode;
  /** 测试 ID */
  testID?: string;
  /** 是否使用 Glassmorphism 效果 */
  glassmorphism?: boolean;
  /** 是否使用现代阴影 */
  modernShadow?: boolean;
  /** 是否可悬停（显示交互效果） */
  hoverable?: boolean;
}

/**
 * Card 组件
 */
export function Card({
  title,
  subtitle,
  children,
  onPress,
  disabled = false,
  showShadow = true,
  shadowLevel = 'md',
  containerStyle,
  titleStyle,
  subtitleStyle,
  contentStyle,
  rightAction,
  footer,
  testID,
  glassmorphism = false,
  modernShadow = false,
  hoverable = false,
}: CardProps) {
  const [isPressed, setIsPressed] = useState(false);
  const scale = useSharedValue(1);
  const elevation = useSharedValue(showShadow ? (modernShadow ? 12 : 4) : 0);

  const shadowStyle = showShadow && !modernShadow ? shadow[shadowLevel] : {};

  // Reanimated 不支持在 useAnimatedStyle 中直接使用字符串颜色值
  // 将 shadowColor 移到非动画样式中，因为颜色值不需要动画

  // 现代阴影动画（不包含 shadowColor，因为颜色值不需要动画）
  const animatedShadowStyle = useAnimatedStyle(() => {
    if (!modernShadow) return {};
    
    return {
      shadowOffset: { width: 0, height: interpolate(elevation.value, [0, 12], [0, 8]) },
      shadowOpacity: interpolate(elevation.value, [0, 12], [0, 0.15]),
      shadowRadius: interpolate(elevation.value, [0, 12], [0, 16]),
      elevation: elevation.value,
    };
  });
  
  // 将 shadowColor 作为非动画样式
  const modernShadowColorStyle = useMemo(() => {
    if (!modernShadow) return {};
    return {
      shadowColor: colors.primary,
    };
  }, [modernShadow]);

  const animatedCardStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    if (hoverable || onPress) {
      setIsPressed(true);
      scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
      if (modernShadow) {
        elevation.value = withTiming(8, { duration: 150 });
      }
    }
  };

  const handlePressOut = () => {
    setIsPressed(false);
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    if (modernShadow) {
      elevation.value = withTiming(showShadow ? 12 : 0, { duration: 150 });
    }
  };

  const cardContent = (
    <Animated.View
      className={cn(
        'rounded-xl p-4 overflow-hidden',
        !glassmorphism && 'bg-white',
        onPress && !disabled && 'active:opacity-80',
      )}
      style={[
        {
          borderRadius: borderRadius.lg,
          ...shadowStyle,
        },
        animatedCardStyle,
        modernShadow && animatedShadowStyle,
        modernShadow && modernShadowColorStyle,
        containerStyle,
      ]}
      testID={testID}
    >
      {/* Glassmorphism 背景效果 */}
      {glassmorphism && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.3)',
          }}
        />
      )}
      <View style={{ position: 'relative', zIndex: 1 }}>
      {/* 标题区域 */}
      {(title || subtitle || rightAction) && (
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-1">
            {title && (
              <Text
                className="text-base font-semibold text-text"
                style={titleStyle}
              >
                {title}
              </Text>
            )}
            {subtitle && (
              <Text
                className="text-sm text-textSecondary mt-1"
                style={subtitleStyle}
              >
                {subtitle}
              </Text>
            )}
          </View>
          {rightAction && <View className="ml-2">{rightAction}</View>}
        </View>
      )}

      {/* 内容区域 */}
      {children && (
        <View style={contentStyle}>
          {children}
        </View>
      )}

      {/* 底部操作区域 */}
      {footer && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          {footer}
        </View>
      )}
      </View>
    </Animated.View>
  );

  if (onPress) {
    return (
      <AnimatedTouchable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
      >
        {cardContent}
      </AnimatedTouchable>
    );
  }

  if (hoverable) {
    return (
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        {cardContent}
      </AnimatedPressable>
    );
  }

  return cardContent;
}

export default Card;
