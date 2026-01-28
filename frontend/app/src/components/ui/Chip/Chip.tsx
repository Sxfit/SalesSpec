/**
 * Chip - 标签组件
 * 用于显示标签、分类等信息
 */

import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 标签变体
 */
export type ChipVariant = 'filled' | 'outlined';

/**
 * 标签组件属性
 */
export interface ChipProps {
  /** 标签文本 */
  label: string;
  /** 标签变体 */
  variant?: ChipVariant;
  /** 是否选中 */
  selected?: boolean;
  /** 是否显示删除按钮 */
  onDelete?: () => void;
  /** 点击回调 */
  onPress?: () => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 标签颜色 */
  color?: string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Chip 组件
 */
export function Chip({
  label,
  variant = 'filled',
  selected = false,
  onDelete,
  onPress,
  disabled = false,
  color = colors.primary,
  containerStyle,
  textStyle,
  testID,
}: ChipProps) {
  const isClickable = onPress !== undefined || onDelete !== undefined;

  const chipContent = (
    <View
      className={cn(
        'flex-row items-center px-3 py-1.5 rounded-full',
        variant === 'filled'
          ? selected
            ? 'bg-primary'
            : 'bg-backgroundLight'
          : selected
            ? 'border-2 border-primary bg-primary/10'
            : 'border border-gray-300 bg-white',
        disabled && 'opacity-50',
      )}
      style={[
        {
          borderRadius: borderRadius.full,
          borderColor: variant === 'outlined' ? (selected ? color : colors.border) : 'transparent',
          backgroundColor:
            variant === 'filled'
              ? selected
                ? color
                : colors.backgroundLight
              : selected
                ? `${color}15`
                : colors.white,
        },
        containerStyle,
      ]}
      testID={testID}
    >
      <Text
        className={cn(
          'text-sm font-medium',
          variant === 'filled'
            ? selected
              ? 'text-white'
              : 'text-text'
            : selected
              ? 'text-primary'
              : 'text-text',
        )}
        style={[
          {
            color:
              variant === 'filled'
                ? selected
                  ? colors.white
                  : colors.text
                : selected
                  ? color
                  : colors.text,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
      {onDelete && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
          className="ml-1"
          accessibilityRole="button"
          accessibilityLabel="删除标签"
        >
          <Icon
            name="close-circle"
            type="material-community"
            size={16}
            color={
              variant === 'filled'
                ? selected
                  ? colors.white
                  : colors.textSecondary
                : selected
                  ? color
                  : colors.textSecondary
            }
          />
        </TouchableOpacity>
      )}
    </View>
  );

  if (onPress && !disabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        accessibilityLabel={label}
      >
        {chipContent}
      </TouchableOpacity>
    );
  }

  return chipContent;
}

export default Chip;
