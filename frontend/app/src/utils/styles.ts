/**
 * 样式工具函数
 * 提供 className 合并和样式生成工具
 */

/**
 * 合并 className 字符串
 * 类似 clsx 的功能，支持条件类名
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * 表单字段容器样式
 */
export function getFormFieldContainerStyles(disabled?: boolean): string {
  return cn(
    'mb-4',
    disabled && 'opacity-60',
  );
}

/**
 * 表单标签样式
 */
export function getFormLabelStyles(
  required?: boolean,
  error?: string,
  disabled?: boolean,
): string {
  return cn(
    'text-sm font-medium mb-2',
    disabled ? 'text-textDisabled' : error ? 'text-error' : 'text-text',
  );
}

/**
 * 表单输入框基础样式
 */
export function getFormInputBaseStyles(
  error?: string,
  disabled?: boolean,
): string {
  return cn(
    'bg-white rounded-xl px-4 py-3 text-base border',
    error
      ? 'border-error'
      : disabled
        ? 'border-gray-200 bg-backgroundLight'
        : 'border-gray-200',
    disabled && 'opacity-60',
  );
}

/**
 * 表单帮助文本样式
 */
export function getFormHelperTextStyles(error?: string): string {
  return cn(
    'text-xs mt-1',
    error ? 'text-error' : 'text-textLight',
  );
}

/**
 * 按钮基础样式
 */
export function getButtonBaseStyles(
  variant: 'solid' | 'outlined' | 'text' | 'ghost' = 'solid',
  color: 'primary' | 'success' | 'warning' | 'error' | 'secondary' = 'primary',
  disabled?: boolean,
): string {
  if (disabled) {
    return 'opacity-60';
  }

  const colorMap = {
    primary: {
      solid: 'bg-primary',
      outlined: 'border-primary border-2',
      text: '',
      ghost: 'bg-primary/10',
    },
    success: {
      solid: 'bg-success',
      outlined: 'border-success border-2',
      text: '',
      ghost: 'bg-success/10',
    },
    warning: {
      solid: 'bg-warning',
      outlined: 'border-warning border-2',
      text: '',
      ghost: 'bg-warning/10',
    },
    error: {
      solid: 'bg-error',
      outlined: 'border-error border-2',
      text: '',
      ghost: 'bg-error/10',
    },
    secondary: {
      solid: 'bg-gray-500',
      outlined: 'border-gray-500 border-2',
      text: '',
      ghost: 'bg-gray-500/10',
    },
  };

  return colorMap[color][variant];
}

/**
 * 按钮文本样式
 */
export function getButtonTextStyles(
  variant: 'solid' | 'outlined' | 'text' | 'ghost' = 'solid',
  color: 'primary' | 'success' | 'warning' | 'error' | 'secondary' = 'primary',
): string {
  const textColorMap = {
    primary: {
      solid: 'text-white',
      outlined: 'text-primary',
      text: 'text-primary',
      ghost: 'text-primary',
    },
    success: {
      solid: 'text-white',
      outlined: 'text-success',
      text: 'text-success',
      ghost: 'text-success',
    },
    warning: {
      solid: 'text-white',
      outlined: 'text-warning',
      text: 'text-warning',
      ghost: 'text-warning',
    },
    error: {
      solid: 'text-white',
      outlined: 'text-error',
      text: 'text-error',
      ghost: 'text-error',
    },
    secondary: {
      solid: 'text-white',
      outlined: 'text-gray-500',
      text: 'text-gray-500',
      ghost: 'text-gray-500',
    },
  };

  return textColorMap[color][variant];
}

/**
 * 按钮尺寸样式
 */
export function getButtonSizeStyles(
  size: 'small' | 'medium' | 'large' = 'medium',
): string {
  const sizeMap = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg',
  };

  return sizeMap[size];
}

