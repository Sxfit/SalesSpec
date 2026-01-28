/**
 * Checkbox - 复选框组件
 * 用于多选场景
 */

import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 复选框组件属性
 */
export interface CheckboxProps {
  /** 是否选中 */
  checked?: boolean;
  /** 默认选中状态 */
  defaultChecked?: boolean;
  /** 状态改变回调 */
  onPress?: (checked: boolean) => void;
  /** 标签文本 */
  label?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 复选框颜色 */
  color?: string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Checkbox 组件
 */
export function Checkbox({
  checked: controlledChecked,
  defaultChecked = false,
  onPress,
  label,
  disabled = false,
  color = colors.primary,
  containerStyle,
  labelStyle,
  testID,
}: CheckboxProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const isChecked = isControlled ? controlledChecked : internalChecked;

  const handlePress = () => {
    if (disabled) return;
    const newChecked = !isChecked;
    if (!isControlled) {
      setInternalChecked(newChecked);
    }
    onPress?.(newChecked);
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
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked, disabled }}
      accessibilityLabel={label}
      testID={testID}
    >
      {/* 复选框 */}
      <View
        className={cn(
          'items-center justify-center border-2 rounded',
          isChecked ? 'bg-primary border-primary' : 'bg-white border-gray-300',
        )}
        style={{
          width: 20,
          height: 20,
          borderRadius: borderRadius.sm,
          borderColor: isChecked ? color : colors.border,
          backgroundColor: isChecked ? color : colors.white,
        }}
      >
        {isChecked && (
          <Icon
            name="check"
            type="material-community"
            size={14}
            color={colors.white}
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

export default Checkbox;
