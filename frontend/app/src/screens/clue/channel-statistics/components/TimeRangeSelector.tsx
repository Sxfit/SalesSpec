/**
 * 时间段选择器组件
 * 支持本月、上月、自定义时间段选择
 */

import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors, spacing } from '../../../../theme';
import type { TimeRange } from '../index';

interface TimeRangeSelectorProps {
  /** 当前选中的时间段 */
  value: TimeRange;
  /** 变化回调 */
  onChange: (range: TimeRange) => void;
}

/**
 * 时间段选项
 */
const TIME_RANGE_OPTIONS: Array<{ value: TimeRange; label: string }> = [
  { value: 'thisMonth', label: '本月' },
  { value: 'lastMonth', label: '上月' },
  { value: 'custom', label: '自定义' },
];

/**
 * 时间段选择器组件
 */
export default function TimeRangeSelector({
  value,
  onChange,
}: TimeRangeSelectorProps) {
  return (
    <View className="flex-row gap-2">
      {TIME_RANGE_OPTIONS.map((option) => {
        const isSelected = value === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onChange(option.value)}
            activeOpacity={0.7}
            className="flex-1 rounded-xl py-2.5 items-center justify-center"
            style={{
              backgroundColor: isSelected ? colors.white : colors.backgroundLight,
              shadowColor: isSelected ? '#000' : 'transparent',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isSelected ? 0.1 : 0,
              shadowRadius: isSelected ? 4 : 0,
              elevation: isSelected ? 3 : 0,
            }}
          >
            <Text
              className="text-sm font-medium"
              style={{
                color: isSelected ? colors.text : colors.textSecondary,
              }}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
