/**
 * Divider - 分割线组件
 * 用于分隔内容区域
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 分割线方向
 */
export type DividerOrientation = 'horizontal' | 'vertical';

/**
 * 分割线组件属性
 */
export interface DividerProps {
  /** 分割线方向 */
  orientation?: DividerOrientation;
  /** 分割线颜色 */
  color?: string;
  /** 分割线宽度（水平方向）或高度（垂直方向） */
  width?: number;
  /** 分割线厚度 */
  thickness?: number;
  /** 是否显示文本标签（仅水平方向） */
  text?: string;
  /** 文本位置（仅水平方向） */
  textPosition?: 'left' | 'center' | 'right';
  /** 容器样式 */
  style?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Divider 组件
 */
export function Divider({
  orientation = 'horizontal',
  color = colors.divider,
  width,
  thickness = 0.5,
  text,
  textPosition = 'center',
  style,
  textStyle,
  testID,
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <View
        style={[
          {
            width: thickness,
            height: width || '100%',
            backgroundColor: color,
          },
          style,
        ]}
        testID={testID}
      />
    );
  }

  // 水平方向
  if (text) {
    return (
      <View
        className="flex-row items-center"
        style={[
          {
            width: width || '100%',
            marginVertical: spacing.md,
          },
          style,
        ]}
        testID={testID}
      >
        {/* 左侧分割线 */}
        <View
          style={{
            flex: textPosition === 'left' ? 0 : 1,
            height: thickness,
            backgroundColor: color,
            marginRight: textPosition === 'left' ? spacing.sm : spacing.md,
          }}
        />
        {/* 文本 */}
        <Text
          className="text-sm text-textSecondary px-2"
          style={textStyle}
        >
          {text}
        </Text>
        {/* 右侧分割线 */}
        <View
          style={{
            flex: textPosition === 'right' ? 0 : 1,
            height: thickness,
            backgroundColor: color,
            marginLeft: textPosition === 'right' ? spacing.sm : spacing.md,
          }}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        {
          width: width || '100%',
          height: thickness,
          backgroundColor: color,
          marginVertical: spacing.sm,
        },
        style,
      ]}
      testID={testID}
    />
  );
}

export default Divider;
