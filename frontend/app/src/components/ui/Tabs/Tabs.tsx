/**
 * Tabs - 标签页组件
 * 用于切换不同的内容视图
 */

import React, { useState } from 'react';
import { ScrollView, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { colors } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 标签项配置
 */
export interface TabItem {
  /** 标签键值 */
  key: string;
  /** 标签文本 */
  label: string;
  /** 是否禁用 */
  disabled?: boolean;
}

/**
 * 标签页组件属性
 */
export interface TabsProps {
  /** 标签项列表 */
  items: TabItem[];
  /** 当前选中的标签键值 */
  value?: string;
  /** 默认选中的标签键值 */
  defaultValue?: string;
  /** 标签改变回调 */
  onChange?: (key: string) => void;
  /** 是否可滚动 */
  scrollable?: boolean;
  /** 指示器样式 */
  indicatorStyle?: 'line' | 'dot';
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标签样式 */
  tabStyle?: ViewStyle;
  /** 标签文本样式 */
  tabTextStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Tabs 组件
 */
export function Tabs({
  items,
  value: controlledValue,
  defaultValue,
  onChange,
  scrollable = false,
  indicatorStyle = 'line',
  containerStyle,
  tabStyle,
  tabTextStyle,
  testID,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue || items[0]?.key || '');
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const handleTabPress = (key: string) => {
    if (!isControlled) {
      setInternalValue(key);
    }
    onChange?.(key);
  };

  const activeIndex = items.findIndex((item) => item.key === currentValue);

  const tabsContent = (
    <View
      className="flex-row bg-white border-b border-gray-200"
      style={containerStyle}
      testID={testID}
    >
      {items.map((item, index) => {
        const isActive = item.key === currentValue;
        const isDisabled = item.disabled;

        return (
          <TouchableOpacity
            key={item.key}
            onPress={() => !isDisabled && handleTabPress(item.key)}
            disabled={isDisabled}
            className={cn(
              'flex-1 items-center justify-center py-3 px-4',
              isActive && 'border-b-2 border-primary',
              isDisabled && 'opacity-50',
            )}
            style={[
              {
                borderBottomWidth: isActive && indicatorStyle === 'line' ? 2 : 0,
                borderBottomColor: isActive ? colors.primary : 'transparent',
              },
              tabStyle,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive, disabled: isDisabled }}
          >
            {indicatorStyle === 'dot' && isActive && (
              <View className="mb-1">
                <View className="w-1.5 h-1.5 rounded-full bg-primary" />
              </View>
            )}
            <Text
              className={cn(
                'text-sm font-medium',
                isActive ? 'text-primary' : 'text-textSecondary',
                isDisabled && 'opacity-50',
              )}
              style={tabTextStyle}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {tabsContent}
      </ScrollView>
    );
  }

  return tabsContent;
}

export default Tabs;
