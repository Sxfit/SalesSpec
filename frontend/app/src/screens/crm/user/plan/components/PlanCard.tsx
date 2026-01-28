/**
 * 套餐卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ProductInstance } from '../../../../../api/productInstance';

interface PlanCardProps {
  item: ProductInstance;
  onPress: () => void;
}

/**
 * 获取布尔值显示文本
 */
const getBooleanText = (value?: string | boolean): string => {
  if (value === undefined || value === null) return '—';
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (value === 'YES') return '是';
  if (value === 'NO') return '否';
  return String(value);
};

function PlanCard({ item, onPress }: PlanCardProps) {
  const planName = item.productInstanceName || item.productName || '未知套餐';
  const planCode = item.productInstanceCode || item.productCode || '';
  const onShelf = item.onShelf;
  const controlAuth = item.controlAuth;
  const sellingUnit = item.sellingUnit || '';
  const trial = item.trial;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`套餐：${planName}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {planName}
          </Text>
          {planCode && (
            <Text className="text-xs text-textLight mt-1">套餐编码：{planCode}</Text>
          )}
        </View>

        {/* 套餐信息 */}
        <View className="mb-2">
          {sellingUnit && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">售卖单位：</Text>
              <Text className="text-sm text-text flex-1">{sellingUnit}</Text>
            </View>
          )}
        </View>

        {/* 状态信息 */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          <View className="flex-row items-center flex-1 flex-wrap">
            {onShelf !== undefined && (
              <View className="bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                <Text className="text-xs text-text font-medium">
                  上架：{getBooleanText(onShelf)}
                </Text>
              </View>
            )}
            {controlAuth !== undefined && (
              <View className="bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                <Text className="text-xs text-text font-medium">
                  权限控制：{getBooleanText(controlAuth)}
                </Text>
              </View>
            )}
            {trial !== undefined && (
              <View className="bg-gray-100 px-2 py-1 rounded mb-1">
                <Text className="text-xs text-text font-medium">
                  试用：{getBooleanText(trial)}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(PlanCard);
