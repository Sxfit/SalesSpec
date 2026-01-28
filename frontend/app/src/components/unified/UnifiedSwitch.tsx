/**
 * UnifiedSwitch - 统一的开关组件
 * 解决 iOS 和 Android 平台之间 Switch 样式差异
 * 
 * 主要解决的问题：
 * 1. iOS 和 Android Switch 默认样式差异很大
 * 2. 颜色配置方式不同
 * 3. 尺寸大小不一致
 * 4. 动画效果差异
 */

import React, { useCallback } from 'react';
import {
  Switch as RNSwitch,
  Platform,
  View,
  Text,
  ViewStyle,
  TextStyle,
  SwitchProps as RNSwitchProps,
} from 'react-native';
import { colors } from '../../theme';
import { cn } from '../../utils/styles';

/**
 * Switch 尺寸类型
 */
export type SwitchSize = 'small' | 'medium' | 'large';

/**
 * 统一开关组件属性
 */
export interface UnifiedSwitchProps extends Omit<RNSwitchProps, 'style'> {
  /** 开关状态 */
  value: boolean;
  /** 状态改变回调 */
  onValueChange: (value: boolean) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 开关尺寸 */
  size?: SwitchSize;
  /** 激活时的颜色 */
  activeColor?: string;
  /** 未激活时的颜色 */
  inactiveColor?: string;
  /** 轨道颜色 */
  trackColor?: {
    false?: string;
    true?: string;
  };
  /** 标签文本 */
  label?: string;
  /** 标签位置 */
  labelPosition?: 'left' | 'right';
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
}

/**
 * 获取 Switch 尺寸相关的变换比例
 */
const getSizeScale = (size: SwitchSize): number => {
  const sizeMap = {
    small: 0.8,
    medium: 1.0,
    large: 1.2,
  };
  return sizeMap[size];
};

/**
 * UnifiedSwitch 组件
 */
export const UnifiedSwitch: React.FC<UnifiedSwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
  size = 'medium',
  activeColor = colors.primary,
  inactiveColor = colors.border,
  trackColor,
  label,
  labelPosition = 'left',
  containerStyle,
  labelStyle,
  ...restProps
}) => {
  const scale = getSizeScale(size);

  // 处理状态改变
  const handleValueChange = useCallback(
    (newValue: boolean) => {
      if (!disabled) {
        onValueChange(newValue);
      }
    },
    [disabled, onValueChange],
  );

  // 计算轨道颜色
  const finalTrackColor = trackColor || {
    false: inactiveColor,
    true: activeColor,
  };

  // iOS 和 Android 统一的 thumb 颜色
  const thumbColor = Platform.select({
    ios: undefined, // iOS 会自动处理
    android: value ? colors.white : colors.white,
  });

  // 渲染标签
  const renderLabel = () => {
    if (!label) return null;

    return (
      <Text
        className={cn(
          'text-base mx-2',
          disabled ? 'text-textDisabled' : 'text-text',
        )}
        style={labelStyle}
      >
        {label}
      </Text>
    );
  };

  // Switch 容器样式
  const switchContainerStyle: ViewStyle = {
    transform: [{ scale }],
    opacity: disabled ? 0.5 : 1,
  };

  return (
    <View className="flex-row items-center" style={containerStyle}>
      {labelPosition === 'left' && renderLabel()}
      
      <View style={switchContainerStyle}>
        <RNSwitch
          value={value}
          onValueChange={handleValueChange}
          disabled={disabled}
          trackColor={finalTrackColor}
          thumbColor={thumbColor}
          ios_backgroundColor={inactiveColor}
          {...restProps}
        />
      </View>

      {labelPosition === 'right' && renderLabel()}
    </View>
  );
};

export default UnifiedSwitch;
