/**
 * UnifiedTextInput - 统一的文本输入组件
 * 解决 Android 和 iOS 平台之间的样式和行为差异
 * 
 * 主要解决的问题：
 * 1. 文字垂直对齐不一致
 * 2. padding 和 margin 默认值差异
 * 3. placeholder 颜色显示差异
 * 4. 边框和阴影效果差异
 * 5. 聚焦和失焦动画效果
 * 6. 键盘行为差异
 */

import React, { forwardRef, useCallback, useMemo, useRef, useState } from 'react';
import {
  TextInput as RNTextInput,
  View,
  Text,
  TouchableOpacity,
  Platform,
  TextInputProps as RNTextInputProps,
  ViewStyle,
  TextStyle,
  Animated,
} from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius } from '../../theme';
import { cn, getFormLabelStyles, getFormHelperTextStyles } from '../../utils/styles';

/**
 * 输入框变体类型
 */
export type InputVariant = 'outlined' | 'filled' | 'underlined' | 'standard';

/**
 * 输入框大小
 */
export type InputSize = 'small' | 'medium' | 'large';

/**
 * 统一文本输入组件属性
 */
export interface UnifiedTextInputProps extends Omit<RNTextInputProps, 'style'> {
  /** 输入框变体样式 */
  variant?: InputVariant;
  /** 输入框大小 */
  size?: InputSize;
  /** 标签文本 */
  label?: string;
  /** 是否必填（在标签后显示 * 号） */
  required?: boolean;
  /** 错误提示文本 */
  error?: string;
  /** 帮助文本 */
  helperText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 左侧图标 */
  leftIcon?: {
    name: string;
    type?: string;
    color?: string;
    size?: number;
    onPress?: () => void;
  };
  /** 右侧图标 */
  rightIcon?: {
    name: string;
    type?: string;
    color?: string;
    size?: number;
    onPress?: () => void;
  };
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 输入框样式 */
  inputStyle?: TextStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
  /** 错误文本样式 */
  errorStyle?: TextStyle;
  /** 帮助文本样式 */
  helperTextStyle?: TextStyle;
  /** 聚焦时的回调 */
  onFocus?: (e: any) => void;
  /** 失焦时的回调 */
  onBlur?: (e: any) => void;
  /** 是否显示字符计数 */
  showCharacterCount?: boolean;
  /** 最大字符数 */
  maxLength?: number;
  /** 是否自动获取焦点 */
  autoFocus?: boolean;
  /** 清除按钮点击回调 */
  onClear?: () => void;
  /** 是否显示清除按钮 */
  showClearButton?: boolean;
}

/**
 * 获取输入框大小相关的样式
 */
const getSizeStyles = (size: InputSize) => {
  const sizeMap = {
    small: {
      height: 36,
      fontSize: 14,
      paddingHorizontal: spacing.sm,
      iconSize: 18,
    },
    medium: {
      height: 44,
      fontSize: 16,
      paddingHorizontal: spacing.md,
      iconSize: 20,
    },
    large: {
      height: 52,
      fontSize: 18,
      paddingHorizontal: spacing.md,
      iconSize: 24,
    },
  };
  return sizeMap[size];
};

/**
 * UnifiedTextInput 组件
 */
export const UnifiedTextInput = forwardRef<RNTextInput, UnifiedTextInputProps>(
  (props, ref) => {
    const {
      variant = 'outlined',
      size = 'medium',
      label,
      required = false,
      error,
      helperText,
      disabled = false,
      leftIcon,
      rightIcon,
      containerStyle,
      inputStyle,
      labelStyle,
      errorStyle,
      helperTextStyle,
      onFocus,
      onBlur,
      showCharacterCount = false,
      maxLength,
      autoFocus = false,
      onClear,
      showClearButton = false,
      value,
      ...restProps
    } = props;

    const [isFocused, setIsFocused] = useState(false);
    const animatedBorderColorRef = useRef(new Animated.Value(0));
    const animatedBorderColor = animatedBorderColorRef.current;
    const isTestEnv = typeof globalThis !== 'undefined' && (globalThis as any).__TEST__ === true;

    // 获取大小相关样式
    const sizeStyles = useMemo(() => getSizeStyles(size), [size]);

    // 处理聚焦事件
    const handleFocus = useCallback(
      (e: any) => {
        setIsFocused(true);
        if (isTestEnv) {
          animatedBorderColor.setValue(1);
        } else {
          Animated.timing(animatedBorderColor, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false,
          }).start();
        }
        onFocus?.(e);
      },
      [animatedBorderColor, isTestEnv, onFocus],
    );

    // 处理失焦事件
    const handleBlur = useCallback(
      (e: any) => {
        setIsFocused(false);
        if (isTestEnv) {
          animatedBorderColor.setValue(0);
        } else {
          Animated.timing(animatedBorderColor, {
            toValue: 0,
            duration: 200,
            useNativeDriver: false,
          }).start();
        }
        onBlur?.(e);
      },
      [animatedBorderColor, isTestEnv, onBlur],
    );

    // 处理清除按钮点击
    const handleClear = useCallback(() => {
      onClear?.();
    }, [onClear]);

    // 动画边框颜色
    const borderColorInterpolation = useMemo(
      () =>
        animatedBorderColor.interpolate({
          inputRange: [0, 1],
          outputRange: [
            error ? colors.error : colors.border,
            error ? colors.error : colors.primary,
          ],
        }),
      [animatedBorderColor, error],
    );

    // 获取变体样式
    const variantContainerStyle: ViewStyle = useMemo(() => {
      const baseStyles: ViewStyle = {
        flexDirection: 'row',
        alignItems: 'center',
        height: sizeStyles.height,
        paddingHorizontal: sizeStyles.paddingHorizontal,
      };

      switch (variant) {
        case 'outlined':
          return {
            ...baseStyles,
            borderWidth: 1.5,
            borderRadius: borderRadius.md,
            backgroundColor: disabled ? colors.backgroundLight : colors.white,
          };
        case 'filled':
          return {
            ...baseStyles,
            borderWidth: 0,
            borderBottomWidth: 2,
            borderRadius: borderRadius.sm,
            backgroundColor: colors.backgroundLight,
          };
        case 'underlined':
          return {
            ...baseStyles,
            borderWidth: 0,
            borderBottomWidth: 1.5,
            paddingHorizontal: 0,
            backgroundColor: 'transparent',
          };
        case 'standard':
          return {
            ...baseStyles,
            borderWidth: 0,
            backgroundColor: 'transparent',
            paddingHorizontal: 0,
          };
        default:
          return baseStyles;
      }
    }, [disabled, sizeStyles.height, sizeStyles.paddingHorizontal, variant]);

    // 基础输入框样式
    const baseInputStyle: TextStyle = useMemo(
      () => ({
        flex: 1,
        fontSize: sizeStyles.fontSize,
        color: disabled ? colors.textDisabled : colors.text,
        // 解决 Android 文字垂直对齐问题
        textAlignVertical: 'center',
        // 统一 padding，消除平台差异
        paddingVertical: 0,
        paddingHorizontal: spacing.xs,
        // 解决 iOS 文字被截断问题
        includeFontPadding: false,
        // 统一行高
        lineHeight: Platform.select({
          ios: sizeStyles.fontSize * 1.2,
          android: sizeStyles.fontSize * 1.4,
        }),
      }),
      [disabled, sizeStyles.fontSize],
    );

    // 渲染左侧图标
    const leftIconElement = useMemo(() => {
      if (!leftIcon) return null;

      const iconColor =
        leftIcon.color ||
        (disabled
          ? colors.textDisabled
          : error
            ? colors.error
            : isFocused
              ? colors.primary
              : colors.textSecondary);

      const icon = (
        <Icon
          name={leftIcon.name}
          type={leftIcon.type || 'material-community'}
          size={leftIcon.size || sizeStyles.iconSize}
          color={iconColor}
          containerStyle={{ marginRight: spacing.xs }}
        />
      );

      if (leftIcon.onPress) {
        return (
          <TouchableOpacity
            onPress={leftIcon.onPress}
            disabled={disabled}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {icon}
          </TouchableOpacity>
        );
      }

      return icon;
    }, [disabled, error, isFocused, leftIcon, sizeStyles.iconSize]);

    // 渲染右侧图标
    const rightIconElement = useMemo(() => {
      // 如果显示清除按钮且有值
      if (showClearButton && value && !disabled) {
        return (
          <TouchableOpacity
            testID="clear-button"
            onPress={handleClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{ marginLeft: spacing.xs }}
            accessibilityRole="button"
            accessibilityLabel="清除输入"
          >
            <Icon
              name="close-circle"
              type="material-community"
              size={sizeStyles.iconSize}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        );
      }

      if (!rightIcon) return null;

      const iconColor =
        rightIcon.color ||
        (disabled
          ? colors.textDisabled
          : error
            ? colors.error
            : isFocused
              ? colors.primary
              : colors.textSecondary);

      const icon = (
        <Icon
          name={rightIcon.name}
          type={rightIcon.type || 'material-community'}
          size={rightIcon.size || sizeStyles.iconSize}
          color={iconColor}
          containerStyle={{ marginLeft: spacing.xs }}
        />
      );

      if (rightIcon.onPress) {
        return (
          <TouchableOpacity
            onPress={rightIcon.onPress}
            disabled={disabled}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {icon}
          </TouchableOpacity>
        );
      }

      return icon;
    }, [disabled, error, handleClear, isFocused, rightIcon, showClearButton, sizeStyles.iconSize, value]);

    // 获取变体的 className
    const variantClassName = useMemo(() => {
      switch (variant) {
        case 'outlined':
          return cn(
            'flex-row items-center rounded-xl border-1.5',
            disabled ? 'bg-backgroundLight' : 'bg-white',
          );
        case 'filled':
          return 'flex-row items-center rounded-sm border-b-2 bg-backgroundLight';
        case 'underlined':
          return 'flex-row items-center border-b-1.5 bg-transparent px-0';
        case 'standard':
          return 'flex-row items-center bg-transparent px-0';
        default:
          return 'flex-row items-center rounded-xl border-1.5 bg-white';
      }
    }, [variant, disabled]);

    return (
      <View className="mb-4" style={containerStyle}>
        {/* 标签 */}
        {label && (
          <View className="mb-2">
            <Text
              className={getFormLabelStyles(required, error, disabled)}
              style={labelStyle}
            >
              {label}
              {required && <Text className="text-error"> *</Text>}
            </Text>
          </View>
        )}

        {/* 输入框容器 */}
        <Animated.View
          className={cn(variantClassName, disabled && 'opacity-60')}
          style={[
            {
              height: sizeStyles.height,
              paddingHorizontal: variant === 'underlined' || variant === 'standard' ? 0 : sizeStyles.paddingHorizontal,
              borderColor: borderColorInterpolation,
            },
          ]}
        >
          {/* 左侧图标 */}
          {leftIconElement}

          {/* 文本输入框 */}
          <RNTextInput
            ref={ref}
            value={value}
            style={[baseInputStyle, inputStyle]}
            placeholderTextColor={colors.textSecondary}
            editable={!disabled}
            autoFocus={autoFocus}
            maxLength={maxLength}
            onFocus={handleFocus}
            onBlur={handleBlur}
            // 统一自动完成和自动纠正行为
            autoCapitalize={restProps.autoCapitalize || 'sentences'}
            autoCorrect={restProps.autoCorrect ?? true}
            // Android 特定优化
            underlineColorAndroid="transparent"
            // iOS 特定优化
            clearButtonMode="never" // 使用自定义清除按钮
            {...restProps}
          />

          {/* 右侧图标或清除按钮 */}
          {rightIconElement}
        </Animated.View>

        {/* 底部辅助信息 */}
        <View className="flex-row justify-between items-center mt-1 min-h-[18px]">
          {/* 错误或帮助文本 */}
          {(error || helperText) && (
            <Text
              className={cn('flex-1', getFormHelperTextStyles(error))}
              style={error ? errorStyle : helperTextStyle}
            >
              {error || helperText}
            </Text>
          )}

          {/* 字符计数 */}
          {showCharacterCount && maxLength && (
            <Text
              className={cn(
                'text-xs ml-1',
                (value?.length || 0) > maxLength ? 'text-error' : 'text-textSecondary',
              )}
            >
              {value?.length || 0}/{maxLength}
            </Text>
          )}
        </View>
      </View>
    );
  },
);

UnifiedTextInput.displayName = 'UnifiedTextInput';

export default UnifiedTextInput;
