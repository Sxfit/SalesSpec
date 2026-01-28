/**
 * UnifiedButton - 统一的按钮组件
 * 解决 iOS 和 Android 平台之间按钮反馈效果差异
 * 
 * 主要解决的问题：
 * 1. TouchableOpacity 在不同平台上的透明度变化不一致
 * 2. Ripple 效果仅在 Android 上可用
 * 3. 按下状态的视觉反馈差异
 * 4. 禁用状态的样式不统一
 */

import React, { useCallback, useState } from 'react';
import {
  Pressable,
  View,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing } from '../../theme';
import { cn, getButtonBaseStyles, getButtonTextStyles, getButtonSizeStyles } from '../../utils/styles';

/**
 * 按钮变体类型
 */
export type ButtonVariant = 'solid' | 'outlined' | 'text' | 'ghost';

/**
 * 按钮尺寸
 */
export type ButtonSize = 'small' | 'medium' | 'large';

/**
 * 按钮颜色类型
 */
export type ButtonColor = 'primary' | 'success' | 'warning' | 'error' | 'secondary';

/**
 * 统一按钮组件属性
 */
export interface UnifiedButtonProps {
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
 * UnifiedButton 组件
 */
export const UnifiedButton: React.FC<UnifiedButtonProps> = ({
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
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const sizeStyles = getSizeStyles(size);
  const buttonColor = getColorValue(color);

  // 处理按下状态
  const handlePressIn = useCallback(() => {
    setIsPressed(true);
  }, []);

  const handlePressOut = useCallback(() => {
    setIsPressed(false);
  }, []);

  // 处理点击
  const handlePress = useCallback(async () => {
    if (disabled || loading || !onPress) return;
    await onPress();
  }, [disabled, loading, onPress]);

  // 获取按钮 className
  const getButtonClassName = (): string => {
    const baseClasses = cn(
      'flex-row items-center justify-center rounded-xl',
      getButtonSizeStyles(size),
      getButtonBaseStyles(variant, color, disabled),
      fullWidth && 'w-full',
      disabled && 'opacity-50',
      isPressed && variant !== 'ghost' && 'opacity-80',
    );

    if (variant === 'text') {
      return cn(baseClasses, 'px-2');
    }

    return baseClasses;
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
    return cn(
      'font-semibold',
      getButtonTextStyles(variant, color),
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

  return (
    <View className={cn(fullWidth && 'w-full')} style={containerStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        className={getButtonClassName()}
        style={[getButtonInlineStyle(), buttonStyle]}
        testID={testID}
        // Android Ripple 效果
        android_ripple={{
          color: `${buttonColor}30`,
          borderless: false,
        }}
      >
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
      </Pressable>
    </View>
  );
};

export default UnifiedButton;
