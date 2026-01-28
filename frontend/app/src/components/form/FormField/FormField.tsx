/**
 * FormField - 表单字段包装组件
 * 统一管理表单字段的 label、required、error、helperText 显示
 */

import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import { cn, getFormFieldContainerStyles, getFormLabelStyles, getFormHelperTextStyles } from '../../../utils/styles';

export interface FormFieldProps {
  /** 标签文本 */
  label?: string;
  /** 是否必填 */
  required?: boolean;
  /** 错误提示文本 */
  error?: string;
  /** 帮助文本 */
  helperText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: ViewStyle;
  /** 子元素 */
  children: React.ReactNode;
}

/**
 * FormField 组件
 */
export function FormField({
  label,
  required = false,
  error,
  helperText,
  disabled = false,
  containerStyle,
  labelStyle,
  children,
}: FormFieldProps) {
  return (
    <View style={containerStyle} className={getFormFieldContainerStyles(disabled)}>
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

      {/* 输入控件 */}
      {children}

      {/* 帮助文本或错误提示 */}
      {(error || helperText) && (
        <Text className={getFormHelperTextStyles(error)}>
          {error || helperText}
        </Text>
      )}
    </View>
  );
}

