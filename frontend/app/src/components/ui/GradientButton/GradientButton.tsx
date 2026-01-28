/**
 * GradientButton - 渐变按钮组件
 * 现代科技感的渐变按钮，跨平台一致性实现
 */

import React from 'react';
import { Button, ButtonProps } from '../Button';

/**
 * 渐变方向
 */
export type GradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

/**
 * 渐变按钮组件属性
 */
export interface GradientButtonProps extends Omit<ButtonProps, 'useGradient'> {
  /** 渐变方向 */
  gradientDirection?: GradientDirection;
}

/**
 * GradientButton 组件
 * 
 * 跨平台一致性保证：
 * - 统一的圆角处理
 * - 统一的阴影效果（iOS shadowColor + Android elevation）
 * - 统一的触摸反馈（iOS scale + Android ripple）
 * - 统一的渐变渲染
 */
export function GradientButton({
  variant = 'solid',
  gradientDirection = 'horizontal',
  modernShadow = true,
  ...buttonProps
}: GradientButtonProps) {
  return (
    <Button
      {...buttonProps}
      variant={variant}
      useGradient
      modernShadow={modernShadow}
    />
  );
}

export default GradientButton;
