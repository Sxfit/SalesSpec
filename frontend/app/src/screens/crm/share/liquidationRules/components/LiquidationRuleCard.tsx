/**
 * 清算规则卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { Profit } from '../../../../../api/liquidationRules';

interface LiquidationRuleCardProps {
  item: Profit;
  onPress: () => void;
}

function LiquidationRuleCard({ item, onPress }: LiquidationRuleCardProps) {
  const ruleName = item.ruleName || '未知规则';
  const id = item.id || '';
  const createTime = (item as any).createTime || '';
  const updateTime = (item as any).updateTime || '';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`清算规则：${ruleName}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {ruleName}
          </Text>
          {id && (
            <Text className="text-xs text-textLight mt-1">规则ID：{id}</Text>
          )}
        </View>

        {/* 规则信息 */}
        <View className="mb-2">
          {createTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{createTime}</Text>
            </View>
          )}
          {updateTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">更新时间：</Text>
              <Text className="text-sm text-text flex-1">{updateTime}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(LiquidationRuleCard);

