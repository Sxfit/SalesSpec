/**
 * List - 列表容器组件
 * 用于包裹多个 ListItem
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { colors, borderRadius, shadow } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 列表组件属性
 */
export interface ListProps {
  /** 列表子元素 */
  children?: React.ReactNode;
  /** 是否显示为卡片样式 */
  card?: boolean;
  /** 是否显示阴影 */
  showShadow?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * List 组件
 */
export function List({
  children,
  card = false,
  showShadow = false,
  containerStyle,
  testID,
}: ListProps) {
  return (
    <View
      className={cn(
        'bg-white',
        card && 'rounded-xl',
      )}
      style={[
        card && {
          borderRadius: borderRadius.lg,
          ...(showShadow ? shadow.md : {}),
        },
        containerStyle,
      ]}
      testID={testID}
    >
      {children}
    </View>
  );
}

export default List;
