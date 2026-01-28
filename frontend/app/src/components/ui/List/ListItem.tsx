/**
 * ListItem - 列表项组件
 * 用于显示列表中的单个项目
 */

import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 列表项组件属性
 */
export interface ListItemProps {
  /** 左侧图标 */
  leftIcon?: {
    name: string;
    type?: string;
    color?: string;
    size?: number;
  };
  /** 右侧图标 */
  rightIcon?: {
    name: string;
    type?: string;
    color?: string;
    size?: number;
  };
  /** 标题 */
  title?: string;
  /** 副标题 */
  subtitle?: string;
  /** 描述文本 */
  description?: string;
  /** 右侧内容 */
  rightContent?: React.ReactNode;
  /** 是否可点击 */
  onPress?: () => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否显示底部分割线 */
  bottomDivider?: boolean;
  /** 是否显示顶部分割线 */
  topDivider?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标题样式 */
  titleStyle?: TextStyle;
  /** 副标题样式 */
  subtitleStyle?: TextStyle;
  /** 描述样式 */
  descriptionStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * ListItem 组件
 */
export function ListItem({
  leftIcon,
  rightIcon,
  title,
  subtitle,
  description,
  rightContent,
  onPress,
  disabled = false,
  bottomDivider = false,
  topDivider = false,
  containerStyle,
  titleStyle,
  subtitleStyle,
  descriptionStyle,
  testID,
}: ListItemProps) {
  const content = (
    <View
      className={cn(
        'flex-row items-center px-4 py-3',
        (topDivider || bottomDivider) && 'border-gray-200',
        topDivider && 'border-t',
        bottomDivider && 'border-b',
        onPress && !disabled && 'active:bg-gray-50',
      )}
      style={containerStyle}
      testID={testID}
    >
      {/* 左侧图标 */}
      {leftIcon && (
        <Icon
          name={leftIcon.name}
          type={leftIcon.type || 'material-community'}
          size={leftIcon.size || 24}
          color={leftIcon.color || colors.textSecondary}
          containerStyle={{ marginRight: spacing.md }}
        />
      )}

      {/* 中间内容区域 */}
      <View className="flex-1">
        {title && (
          <Text
            className="text-base text-text font-medium"
            style={titleStyle}
          >
            {title}
          </Text>
        )}
        {subtitle && (
          <Text
            className="text-sm text-textSecondary mt-1"
            style={subtitleStyle}
          >
            {subtitle}
          </Text>
        )}
        {description && (
          <Text
            className="text-xs text-textLight mt-1"
            style={descriptionStyle}
          >
            {description}
          </Text>
        )}
      </View>

      {/* 右侧内容 */}
      {rightContent && <View className="ml-2">{rightContent}</View>}
      {rightIcon && !rightContent && (
        <Icon
          name={rightIcon.name}
          type={rightIcon.type || 'material-community'}
          size={rightIcon.size || 24}
          color={rightIcon.color || colors.textSecondary}
          containerStyle={{ marginLeft: spacing.sm }}
        />
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

export default ListItem;
