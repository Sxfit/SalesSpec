/**
 * Tab - Tab导航组件
 * 支持水平滚动、徽章显示、自定义样式
 */

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { cn } from '../../../utils/styles';

export interface TabItem {
  /** Tab的唯一标识 */
  key: string;
  /** Tab显示文本 */
  label: string;
  /** 徽章数量（可选） */
  badge?: number;
  /** 是否禁用 */
  disabled?: boolean;
}

export interface TabProps {
  /** Tab项列表 */
  items: TabItem[];
  /** 当前激活的Tab key */
  activeKey: string;
  /** Tab切换回调 */
  onChange: (key: string) => void;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 是否显示底部边框 */
  showBorder?: boolean;
}

/**
 * Tab组件
 */
export function Tab({
  items,
  activeKey,
  onChange,
  containerStyle,
  showBorder = true,
}: TabProps) {
  return (
    <View
      className={cn('bg-white', showBorder && 'border-b border-gray-100')}
      style={containerStyle}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: wp(4), paddingVertical: wp(3) }}
      >
        <View className="flex-row">
          {items.map((item) => {
            const isActive = activeKey === item.key;
            const isDisabled = item.disabled;

            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => !isDisabled && onChange(item.key)}
                disabled={isDisabled}
                className={cn(
                  'px-4 py-2 mr-2 rounded-full',
                  isActive ? 'bg-primary' : 'bg-backgroundLight',
                  isDisabled && 'opacity-50',
                )}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: isActive, disabled: isDisabled }}
              >
                <View className="flex-row items-center">
                  {/* 指示点 */}
                  <View
                    className={cn(
                      'w-2 h-2 rounded-full mr-2',
                      isActive ? 'bg-white' : 'bg-textLight',
                    )}
                  />
                  {/* 标签文本 */}
                  <Text
                    className={cn(
                      'text-sm font-medium',
                      isActive ? 'text-white' : 'text-text',
                    )}
                  >
                    {item.label}
                  </Text>
                  {/* 徽章 */}
                  {item.badge !== undefined && item.badge > 0 && (
                    <View
                      className={cn(
                        'ml-2 px-1.5 py-0.5 rounded-full',
                        isActive ? 'bg-white/30' : 'bg-primary/20',
                      )}
                    >
                      <Text
                        className={cn(
                          'text-xs font-medium',
                          isActive ? 'text-white' : 'text-primary',
                        )}
                      >
                        {item.badge}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

