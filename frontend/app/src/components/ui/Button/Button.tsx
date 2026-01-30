/**
 * Button - 按钮组件
 * 企业级按钮组件，支持多种变体、尺寸和状态
 */

import { Icon } from '@rneui/themed';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, spacing } from '../../../theme';
import { cn, getButtonBaseStyles, getButtonSizeStyles, getButtonTextStyles } from '../../../utils/styles';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * 按钮变体类型
 */
export type ButtonVariant = 'solid' | 'outlined' | 'text' | 'ghost' | 'gradient';

/**
 * 按钮尺寸
 */
export type ButtonSize = 'small' | 'medium' | 'large';

/**
 * 按钮颜色类型
 */
export type ButtonColor = 'primary' | 'success' | 'warning' | 'error' | 'secondary';

/**
 * 按钮组件属性
 */
export interface ButtonProps {
  /** 按钮文本 */
  title?: string;
  /** 点击回调 */
  onPress?: () => void | Promise<void>;
  /** 按钮变体 */
  variant?: ButtonVariant;
  /** 按钮尺寸 */
  size?: ButtonSize;
  /** 按钮颜色 */
  color?: ButtonColor;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否加载中 */
  loading?: boolean;
  /** 是否全宽 */
  fullWidth?: boolean;
  /** 左侧图标 */
  leftIcon?: {
    name: string;
    type?: string;
    size?: number;
    color?: string;
  };
  /** 右侧图标 */
  rightIcon?: {
    name: string;
    type?: string;
    size?: number;
    color?: string;
  };
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 按钮样式 */
  buttonStyle?: ViewStyle;
  /** 文本样式 */
  titleStyle?: TextStyle;
  /** 加载指示器颜色 */
  loadingColor?: string;
  /** 子组件（替代 title） */
  children?: React.ReactNode;
  /** 测试 ID */
  testID?: string;
  /** 可访问性标签 */
  accessibilityLabel?: string;
  /** 是否使用渐变背景（仅 solid 变体） */
  useGradient?: boolean;
  /** 是否显示现代阴影效果 */
  modernShadow?: boolean;
}

/**
 * 获取按钮尺寸相关样式
 */
const getSizeStyles = (size: ButtonSize) => {
  const sizeMap = {
    small: {
      height: 32,
      paddingHorizontal: spacing.md,
      fontSize: 14,
      iconSize: 16,
    },
    medium: {
      height: 44,
      paddingHorizontal: spacing.lg,
      fontSize: 16,
      iconSize: 20,
    },
    large: {
      height: 52,
      paddingHorizontal: spacing.xl,
      fontSize: 18,
      iconSize: 24,
    },
  };
  return sizeMap[size];
};

/**
 * 获取颜色值
 */
const getColorValue = (color: ButtonColor): string => {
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
 * Button 组件
 */
export function Button({
  title,
  onPress,
  variant = 'solid',
  size = 'medium',
  color = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  containerStyle,
  buttonStyle,
  titleStyle,
  loadingColor,
  children,
  testID,
  accessibilityLabel,
  useGradient = false,
  modernShadow = true,
}: ButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const sizeStyles = getSizeStyles(size);
  const buttonColor = getColorValue(color);

  // 处理按下状态
  const handlePressIn = useCallback(() => {
    setIsPressed(true);
    scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
    opacity.value = withTiming(0.8, { duration: 100 });
  }, [scale, opacity]);

  const handlePressOut = useCallback(() => {
    setIsPressed(false);
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    opacity.value = withTiming(1, { duration: 100 });
  }, [scale, opacity]);

  // 处理点击
  const handlePress = useCallback(async () => {
    if (disabled || loading || !onPress) return;
    await onPress();
  }, [disabled, loading, onPress]);

  // 获取按钮 className
  const getButtonClassName = (): string => {
    const baseVariant = variant === 'gradient' ? 'solid' : variant;
    const baseClasses = cn(
      'flex-row items-center justify-center rounded-xl',
      getButtonSizeStyles(size),
      getButtonBaseStyles(baseVariant, color, disabled),
      fullWidth && 'w-full',
      disabled && 'opacity-50',
      isPressed && variant !== 'ghost' && 'opacity-80',
    );

    if (variant === 'text') {
      return cn(baseClasses, 'px-2');
    }

    return baseClasses;
  };

  // 动画样式
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  // 获取渐变颜色
  const getGradientColors = (): string[] => {
    const gradientMap: Record<ButtonColor, string[]> = {
      primary: ['#3B82F6', '#2563EB', '#1D4ED8'],
      success: ['#10B981', '#059669', '#047857'],
      warning: ['#F59E0B', '#D97706', '#B45309'],
      error: ['#EF4444', '#DC2626', '#B91C1C'],
      secondary: ['#6B7280', '#4B5563', '#374151'],
    };
    return gradientMap[color] || gradientMap.primary;
  };

  // 获取按钮内联样式（用于动态颜色和尺寸）
  const getButtonInlineStyle = (): ViewStyle => {
    const style: ViewStyle = {
      height: sizeStyles.height,
      paddingHorizontal: variant === 'text' ? spacing.sm : sizeStyles.paddingHorizontal,
    };

    if (variant === 'ghost' && isPressed) {
      style.backgroundColor = `${buttonColor}15`;
    }

    // 现代阴影效果 - 跨平台统一
    if (modernShadow && variant === 'solid' && !disabled && !loading) {
      if (Platform.OS === 'ios') {
        style.shadowColor = buttonColor;
        style.shadowOffset = { width: 0, height: 4 };
        style.shadowOpacity = 0.25;
        style.shadowRadius = 8;
      } else {
        // Android 使用 elevation 和 shadowColor
        style.elevation = 8;
        style.shadowColor = buttonColor;
        style.shadowOffset = { width: 0, height: 4 };
        style.shadowOpacity = 0.3;
        style.shadowRadius = 8;
      }
    }

    return style;
  };

  // 获取文本颜色
  const getTextColor = (): string => {
    if (disabled) {
      return colors.textDisabled;
    }

    switch (variant) {
      case 'solid':
        return colors.white;
      case 'outlined':
      case 'text':
      case 'ghost':
        return buttonColor;
      default:
        return colors.text;
    }
  };

  // 获取文本 className
  const getTextClassName = (): string => {
    const baseVariant = variant === 'gradient' ? 'solid' : variant;
    return cn(
      'font-semibold',
      getButtonTextStyles(baseVariant, color),
      size === 'small' && 'text-sm',
      size === 'medium' && 'text-base',
      size === 'large' && 'text-lg',
    );
  };

  // 获取图标颜色
  const getIconColor = (): string => {
    return getTextColor();
  };

  // 渲染左侧图标
  const renderLeftIcon = () => {
    if (!leftIcon || loading) return null;

    return (
      <Icon
        name={leftIcon.name}
        type={leftIcon.type || 'material-community'}
        size={leftIcon.size || sizeStyles.iconSize}
        color={leftIcon.color || getIconColor()}
        containerStyle={{ marginRight: spacing.xs }}
      />
    );
  };

  // 渲染右侧图标
  const renderRightIcon = () => {
    if (!rightIcon || loading) return null;

    return (
      <Icon
        name={rightIcon.name}
        type={rightIcon.type || 'material-community'}
        size={rightIcon.size || sizeStyles.iconSize}
        color={rightIcon.color || getIconColor()}
        containerStyle={{ marginLeft: spacing.xs }}
      />
    );
  };

  const buttonContent = (
    <>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={loadingColor || getTextColor()}
        />
      ) : (
        <>
          {renderLeftIcon()}
          {children || (
            <Text
              className={getTextClassName()}
              style={[
                {
                  color: getTextColor(),
                  fontSize: sizeStyles.fontSize,
                },
                titleStyle,
              ]}
            >
              {title}
            </Text>
          )}
          {renderRightIcon()}
        </>
      )}
    </>
  );

  // 渐变按钮 - 跨平台统一实现
  if (variant === 'solid' && useGradient && !disabled && !loading) {
    // 获取渐变方向
    const getGradientPoints = () => {
      // 默认水平渐变，可以根据需要扩展
      return {
        start: { x: 0, y: 0 },
        end: { x: 1, y: 0 },
      };
    };

    const gradientPoints = getGradientPoints();
    const borderRadiusValue = 12; // 统一圆角值

    return (
      <View className={cn(fullWidth && 'w-full')} style={containerStyle}>
        <AnimatedPressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          style={[
            animatedStyle,
            {
              borderRadius: borderRadiusValue,
              overflow: 'hidden',
              width: fullWidth ? '100%' : undefined,
            },
            modernShadow && {
              // 跨平台阴影统一
              ...(Platform.OS === 'ios'
                ? {
                    shadowColor: buttonColor,
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                  }
                : {
                    elevation: 8,
                    shadowColor: buttonColor,
                  }),
            },
            buttonStyle,
          ]}
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || title}
          accessibilityState={{ disabled: disabled || loading }}
          // Android Ripple 效果 - 渐变按钮也需要
          android_ripple={{
            color: 'rgba(255, 255, 255, 0.2)',
            borderless: false,
            radius: borderRadiusValue,
          }}
        >
          <LinearGradient
            colors={getGradientColors()}
            start={gradientPoints.start}
            end={gradientPoints.end}
            style={{
              height: sizeStyles.height,
              paddingHorizontal: sizeStyles.paddingHorizontal,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: borderRadiusValue,
              // 确保内容正确对齐
              ...Platform.select({
                ios: {
                  // iOS 可能需要额外的 padding 调整
                },
                android: {
                  // Android 确保内容居中
                  paddingVertical: 0,
                },
              }),
            }}
            // 确保渐变在 Android 上正确渲染
            useAngle={false}
            angle={0}
          >
            {buttonContent}
          </LinearGradient>
        </AnimatedPressable>
      </View>
    );
  }

  return (
    <View className={cn(fullWidth && 'w-full')} style={containerStyle}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        className={getButtonClassName()}
        style={[animatedStyle, getButtonInlineStyle(), buttonStyle]}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityState={{ disabled: disabled || loading }}
        // Android Ripple 效果
        android_ripple={{
          color: `${buttonColor}30`,
          borderless: false,
        }}
      >
        {buttonContent}
      </AnimatedPressable>
    </View>
  );
}

export default Button;
