import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { BrandData } from '../../../../api/brand';
import { brandEcologyLabelMap } from '../state/list';


interface BrandCardProps {
  item: BrandData;
  onPress: () => void;
}

function BrandCard({ item, onPress }: BrandCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-lg px-4 py-4 mb-3 shadow-md relative overflow-hidden"
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`品牌：${item.brandName}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-xl font-bold text-text mb-1">{item.brandName}</Text>
          {!!item.remark && <Text className="text-base text-text">{item.remark}</Text>}
        </View>

        {!!item.brandEcology && (
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-textLight">品牌业态</Text>
            <Text className="text-sm text-text">
              {brandEcologyLabelMap.get(item.brandEcology) ?? item.brandEcology}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(BrandCard);
