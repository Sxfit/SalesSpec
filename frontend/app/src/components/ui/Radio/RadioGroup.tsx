/**
 * RadioGroup - 单选框组组件
 * 用于管理多个单选框
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Radio, RadioProps } from './Radio';
import { cn } from '../../../utils/styles';

/**
 * 单选框选项
 */
export interface RadioOption {
  /** 选项值 */
  value: string;
  /** 选项标签 */
  label: string;
  /** 是否禁用 */
  disabled?: boolean;
}

/**
 * 单选框组组件属性
 */
export interface RadioGroupProps {
  /** 选项列表 */
  options: RadioOption[];
  /** 当前选中的值 */
  value?: string;
  /** 默认选中的值 */
  defaultValue?: string;
  /** 值改变回调 */
  onChange?: (value: string) => void;
  /** 布局方向 */
  direction?: 'horizontal' | 'vertical';
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * RadioGroup 组件
 */
export function RadioGroup({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  direction = 'vertical',
  containerStyle,
  testID,
}: RadioGroupProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || '');
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const handleChange = (optionValue: string) => {
    if (!isControlled) {
      setInternalValue(optionValue);
    }
    onChange?.(optionValue);
  };

  return (
    <View
      className={cn(
        direction === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col',
      )}
      style={containerStyle}
      testID={testID}
    >
      {options.map((option) => (
        <Radio
          key={option.value}
          checked={currentValue === option.value}
          onPress={() => handleChange(option.value)}
          label={option.label}
          disabled={option.disabled}
        />
      ))}
    </View>
  );
}

export default RadioGroup;
