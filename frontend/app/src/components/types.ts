/**
 * 组件通用类型定义
 */

import { ViewStyle, TextStyle } from 'react-native';

/**
 * 基础表单字段属性
 */
export interface BaseFormFieldProps {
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
  /** 输入框样式 */
  inputStyle?: ViewStyle | TextStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
}

/**
 * 选择器选项
 */
export interface PickerOption<T = any> {
  /** 选项值 */
  value: T;
  /** 显示标签 */
  label: string;
  /** 是否禁用 */
  disabled?: boolean;
}

