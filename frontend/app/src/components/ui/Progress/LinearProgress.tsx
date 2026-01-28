/**
 * LinearProgress - 线性进度条组件
 * 用于显示进度
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, ViewStyle } from 'react-native';
import { colors, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 线性进度条组件属性
 */
export interface LinearProgressProps {
  /** 进度值（0-100） */
  value?: number;
  /** 是否显示动画 */
  animated?: boolean;
  /** 进度条颜色 */
  color?: string;
  /** 背景颜色 */
  trackColor?: string;
  /** 进度条高度 */
  height?: number;
  /** 是否显示文本 */
  showText?: boolean;
  /** 文本颜色 */
  textColor?: string;
  /** 容器样式 */
  style?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * LinearProgress 组件
 */
export function LinearProgress({
  value = 0,
  animated = true,
  color = colors.primary,
  trackColor = colors.backgroundLight,
  height = 4,
  showText = false,
  textColor = colors.text,
  style,
  testID,
}: LinearProgressProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const targetValue = Math.max(0, Math.min(100, value));
    
    if (animated) {
      Animated.timing(animatedValue, {
        toValue: targetValue,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      animatedValue.setValue(targetValue);
    }
  }, [value, animated, animatedValue]);

  const width = animated
    ? animatedValue.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
      })
    : `${Math.max(0, Math.min(100, value))}%`;

  return (
    <View
      className="w-full"
      style={[
        {
          height: showText ? height + 20 : height,
        },
        style,
      ]}
      testID={testID}
    >
      <View
        className="rounded-full overflow-hidden"
        style={{
          height,
          backgroundColor: trackColor,
          borderRadius: borderRadius.full,
        }}
      >
        <Animated.View
          style={[
            {
              height: '100%',
              backgroundColor: color,
              borderRadius: borderRadius.full,
            },
            { width } as any,
          ]}
        />
      </View>
      {showText && (
        <View className="mt-1">
          <Animated.Text
            style={{
              fontSize: 12,
              color: textColor,
            }}
          >
            {animated
              ? animatedValue.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                })
              : `${Math.round(value)}%`}
          </Animated.Text>
        </View>
      )}
    </View>
  );
}

export default LinearProgress;
