/**
 * Tooltip - 工具提示组件
 * 用于显示提示信息
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 工具提示位置
 */
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

/**
 * 工具提示组件属性
 */
export interface TooltipProps {
  /** 提示文本 */
  text: string;
  /** 触发元素 */
  children: React.ReactNode;
  /** 提示位置 */
  position?: TooltipPosition;
  /** 是否显示 */
  visible?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Tooltip 组件
 */
export function Tooltip({
  text,
  children,
  position = 'top',
  visible: controlledVisible,
  containerStyle,
  textStyle,
  testID,
}: TooltipProps) {
  const [internalVisible, setInternalVisible] = useState(false);
  const isControlled = controlledVisible !== undefined;
  const isVisible = isControlled ? controlledVisible : internalVisible;

  const handlePress = () => {
    if (!isControlled) {
      setInternalVisible(!internalVisible);
    }
  };

  // 获取箭头位置样式
  const getArrowStyle = () => {
    const arrowSize = 8;
    switch (position) {
      case 'top':
        return {
          bottom: -arrowSize,
          left: '50%',
          marginLeft: -arrowSize,
          borderTopColor: colors.grayDark,
          borderTopWidth: arrowSize,
          borderLeftColor: 'transparent',
          borderLeftWidth: arrowSize,
          borderRightColor: 'transparent',
          borderRightWidth: arrowSize,
        };
      case 'bottom':
        return {
          top: -arrowSize,
          left: '50%',
          marginLeft: -arrowSize,
          borderBottomColor: colors.grayDark,
          borderBottomWidth: arrowSize,
          borderLeftColor: 'transparent',
          borderLeftWidth: arrowSize,
          borderRightColor: 'transparent',
          borderRightWidth: arrowSize,
        };
      case 'left':
        return {
          right: -arrowSize,
          top: '50%',
          marginTop: -arrowSize,
          borderLeftColor: colors.grayDark,
          borderLeftWidth: arrowSize,
          borderTopColor: 'transparent',
          borderTopWidth: arrowSize,
          borderBottomColor: 'transparent',
          borderBottomWidth: arrowSize,
        };
      case 'right':
        return {
          left: -arrowSize,
          top: '50%',
          marginTop: -arrowSize,
          borderRightColor: colors.grayDark,
          borderRightWidth: arrowSize,
          borderTopColor: 'transparent',
          borderTopWidth: arrowSize,
          borderBottomColor: 'transparent',
          borderBottomWidth: arrowSize,
        };
      default:
        return {};
    }
  };

  // 获取容器位置样式
  const getContainerPositionStyle = (): ViewStyle => {
    switch (position) {
      case 'top':
        return { bottom: '100%', marginBottom: spacing.md };
      case 'bottom':
        return { top: '100%', marginTop: spacing.md };
      case 'left':
        return { right: '100%', marginRight: spacing.md };
      case 'right':
        return { left: '100%', marginLeft: spacing.md };
      default:
        return {};
    }
  };

  return (
    <View className="relative" style={containerStyle} testID={testID}>
      <TouchableOpacity onPress={handlePress} activeOpacity={1}>
        {children}
      </TouchableOpacity>
      {isVisible && (
        <View
          className="absolute bg-gray-800 rounded px-3 py-2 z-50"
          style={[
            {
              borderRadius: borderRadius.md,
            },
            getContainerPositionStyle(),
          ]}
        >
          <Text
            className="text-white text-sm"
            style={textStyle}
          >
            {text}
          </Text>
          {/* 箭头 */}
          <View
            className="absolute"
            style={getArrowStyle() as any}
          />
        </View>
      )}
    </View>
  );
}

export default Tooltip;
