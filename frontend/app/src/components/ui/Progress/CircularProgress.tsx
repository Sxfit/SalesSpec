/**
 * CircularProgress - 圆形进度条组件
 * 用于显示圆形进度
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 圆形进度条组件属性
 */
export interface CircularProgressProps {
  /** 进度值（0-100） */
  value?: number;
  /** 尺寸 */
  size?: number;
  /** 进度条颜色 */
  color?: string;
  /** 背景颜色 */
  trackColor?: string;
  /** 进度条宽度 */
  strokeWidth?: number;
  /** 是否显示文本 */
  showText?: boolean;
  /** 文本颜色 */
  textColor?: string;
  /** 容器样式 */
  style?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * CircularProgress 组件
 */
export function CircularProgress({
  value = 0,
  size = 40,
  color = colors.primary,
  trackColor = colors.backgroundLight,
  strokeWidth = 4,
  showText = true,
  textColor = colors.text,
  style,
  textStyle,
  testID,
}: CircularProgressProps) {
  const progress = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // 简化版本：使用 View 和 border 实现圆形进度
  // 完整版本需要 react-native-svg
  const borderWidth = strokeWidth;
  const innerSize = size - borderWidth * 2;
  
  return (
    <View
      className="items-center justify-center"
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
      testID={testID}
    >
      {/* 背景圆 */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: borderWidth,
          borderColor: trackColor,
        }}
      />
      {/* 进度圆（简化实现） */}
      <View
        style={{
          position: 'absolute',
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
          borderWidth: borderWidth,
          borderColor: color,
          borderTopColor: color,
          borderRightColor: progress > 25 ? color : trackColor,
          borderBottomColor: progress > 50 ? color : trackColor,
          borderLeftColor: progress > 75 ? color : trackColor,
          transform: [{ rotate: `${(progress / 100) * 360 - 90}deg` }],
        }}
      />
      {showText && (
        <View
          className="absolute items-center justify-center"
          style={{
            width: size,
            height: size,
          }}
        >
          <Text
            className="text-xs font-semibold"
            style={[
              {
                fontSize: size * 0.25,
                color: textColor,
              },
              textStyle,
            ]}
          >
            {Math.round(progress)}%
          </Text>
        </View>
      )}
    </View>
  );
}

export default CircularProgress;
