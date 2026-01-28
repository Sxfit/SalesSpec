/**
 * Radio - 单选框组件
 * 用于单选场景
 */

import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 单选框组件属性
 */
export interface RadioProps {
  /** 是否选中 */
  checked?: boolean;
  /** 状态改变回调 */
  onPress?: () => void;
  /** 标签文本 */
  label?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 单选框颜色 */
  color?: string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Radio 组件
 */
export function Radio({
  checked = false,
  onPress,
  label,
  disabled = false,
  color = colors.primary,
  containerStyle,
  labelStyle,
  testID,
}: RadioProps) {
  const handlePress = () => {
    if (disabled || checked) return;
    onPress?.();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      className={cn(
        'flex-row items-center',
        disabled && 'opacity-50',
      )}
      style={containerStyle}
      activeOpacity={0.7}
      accessibilityRole="radio"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      testID={testID}
    >
      {/* 单选框 */}
      <View
        className="items-center justify-center border-2 rounded-full"
        style={{
          width: 20,
          height: 20,
          borderColor: checked ? color : colors.border,
        }}
      >
        {checked && (
          <View
            className="rounded-full"
            style={{
              width: 10,
              height: 10,
              backgroundColor: color,
            }}
          />
        )}
      </View>

      {/* 标签 */}
      {label && (
        <Text
          className={cn(
            'ml-2 text-base',
            disabled ? 'text-textDisabled' : 'text-text',
          )}
          style={labelStyle}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export default Radio;
