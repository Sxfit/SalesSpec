/**
 * SearchBar - 搜索栏组件
 * 用于搜索输入
 */

import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 搜索栏组件属性
 */
export interface SearchBarProps {
  /** 搜索值 */
  value?: string;
  /** 默认值 */
  defaultValue?: string;
  /** 占位符 */
  placeholder?: string;
  /** 值改变回调 */
  onChangeText?: (text: string) => void;
  /** 搜索回调 */
  onSearch?: (text: string) => void;
  /** 清除回调 */
  onClear?: () => void;
  /** 是否显示清除按钮 */
  showClearButton?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 输入框样式 */
  inputStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * SearchBar 组件
 */
export function SearchBar({
  value: controlledValue,
  defaultValue,
  placeholder = '搜索',
  onChangeText,
  onSearch,
  onClear,
  showClearButton = true,
  disabled = false,
  containerStyle,
  inputStyle,
  testID,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const handleChangeText = (text: string) => {
    if (!isControlled) {
      setInternalValue(text);
    }
    onChangeText?.(text);
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    onClear?.();
    onChangeText?.('');
  };

  const handleSearch = () => {
    onSearch?.(currentValue);
  };

  return (
    <View
      className="flex-row items-center bg-backgroundLight rounded-lg px-3"
      style={[
        {
          height: 40,
          borderRadius: borderRadius.md,
        },
        containerStyle,
      ]}
      testID={testID}
    >
      {/* 搜索图标 */}
      <Icon
        name="magnify"
        type="material-community"
        size={20}
        color={colors.textSecondary}
        containerStyle={{ marginRight: spacing.xs }}
      />

      {/* 输入框 */}
      <TextInput
        value={currentValue}
        onChangeText={handleChangeText}
        onSubmitEditing={handleSearch}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        editable={!disabled}
        className="flex-1 text-base text-text"
        style={[
          {
            paddingVertical: 0,
            includeFontPadding: false,
          },
          inputStyle,
        ]}
        accessibilityLabel={placeholder}
        accessibilityState={{ disabled }}
      />

      {/* 清除按钮 */}
      {showClearButton && currentValue.length > 0 && !disabled && (
        <TouchableOpacity
          onPress={handleClear}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="清除搜索"
        >
          <Icon
            name="close-circle"
            type="material-community"
            size={20}
            color={colors.textSecondary}
            containerStyle={{ marginLeft: spacing.xs }}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default SearchBar;
