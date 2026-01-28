/**
 * Slider - 滑块组件
 * 用于选择数值范围
 */

import React, { useState, useCallback, useRef } from 'react';
import { View, Text, PanResponder, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 滑块组件属性
 */
export interface SliderProps {
  /** 当前值 */
  value?: number;
  /** 默认值 */
  defaultValue?: number;
  /** 最小值 */
  minimumValue?: number;
  /** 最大值 */
  maximumValue?: number;
  /** 步进值 */
  step?: number;
  /** 值改变回调 */
  onValueChange?: (value: number) => void;
  /** 值改变完成回调 */
  onSlidingComplete?: (value: number) => void;
  /** 滑块颜色 */
  minimumTrackTintColor?: string;
  /** 背景颜色 */
  maximumTrackTintColor?: string;
  /** 滑块按钮颜色 */
  thumbTintColor?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否显示值 */
  showValue?: boolean;
  /** 容器样式 */
  style?: ViewStyle;
  /** 值文本样式 */
  valueTextStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Slider 组件
 * 注意：这是一个简化版本，实际项目中建议使用 react-native-slider 或 @react-native-community/slider
 */
export function Slider({
  value: controlledValue,
  defaultValue = 0,
  minimumValue = 0,
  maximumValue = 100,
  step = 1,
  onValueChange,
  onSlidingComplete,
  minimumTrackTintColor = colors.primary,
  maximumTrackTintColor = colors.backgroundLight,
  thumbTintColor = colors.primary,
  disabled = false,
  showValue = false,
  style,
  valueTextStyle,
  testID,
}: SliderProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [trackWidth, setTrackWidth] = useState(0);
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const normalizedValue = Math.max(
    minimumValue,
    Math.min(maximumValue, currentValue),
  );

  const percentage = ((normalizedValue - minimumValue) / (maximumValue - minimumValue)) * 100;

  const handleLayout = useCallback((event: any) => {
    const { width } = event.nativeEvent.layout;
    setTrackWidth(width);
  }, []);

  const handleMove = useCallback(
    (gestureState: any) => {
      if (disabled || !trackWidth) return;

      const newX = Math.max(0, Math.min(trackWidth, gestureState.moveX - gestureState.x0));
      const newPercentage = (newX / trackWidth) * 100;
      const steppedValue =
        Math.round((newPercentage / 100) * (maximumValue - minimumValue) / step) * step +
        minimumValue;
      const clampedValue = Math.max(minimumValue, Math.min(maximumValue, steppedValue));

      if (!isControlled) {
        setInternalValue(clampedValue);
      }
      onValueChange?.(clampedValue);
    },
    [disabled, trackWidth, minimumValue, maximumValue, step, isControlled, onValueChange],
  );

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: () => {},
    onPanResponderMove: (_, gestureState) => {
      handleMove(gestureState);
    },
    onPanResponderRelease: () => {
      onSlidingComplete?.(normalizedValue);
    },
  });

  return (
    <View style={style} testID={testID}>
      {showValue && (
        <View className="mb-2">
          <Text
            className="text-sm text-textSecondary text-right"
            style={valueTextStyle}
          >
            {Math.round(normalizedValue)}
          </Text>
        </View>
      )}
      <View
        className="flex-row items-center"
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        {/* 背景轨道 */}
        <View
          className="flex-1 h-1 rounded-full"
          style={{
            backgroundColor: maximumTrackTintColor,
            borderRadius: borderRadius.full,
          }}
        >
          {/* 进度轨道 */}
          <View
            style={{
              width: `${percentage}%`,
              height: '100%',
              backgroundColor: minimumTrackTintColor,
              borderRadius: borderRadius.full,
            }}
          />
        </View>
        {/* 滑块按钮 */}
        <View
          className="absolute rounded-full"
          style={{
            width: 20,
            height: 20,
            backgroundColor: thumbTintColor,
            left: `${percentage}%`,
            marginLeft: -10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
            elevation: 3,
          }}
        />
      </View>
    </View>
  );
}

export default Slider;
