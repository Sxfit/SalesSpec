import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface BrandFilterActionsProps {
  onClear: () => void;
  onConfirm: () => void;
}

/**
 * 品牌筛选操作按钮组件
 */
function BrandFilterActions({ onClear, onConfirm }: BrandFilterActionsProps) {
  return (
    <View className="border-t border-borderLight bg-white pb-safe pt-2">
      <View className="flex-row px-4 pb-4">
        <TouchableOpacity
          className="flex-1 bg-white border border-border rounded-lg py-3 mr-2"
          onPress={onClear}
          activeOpacity={0.7}
        >
          <Text className="text-center text-base text-text">清除筛选值</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-primary rounded-lg py-3 ml-2"
          onPress={onConfirm}
          activeOpacity={0.7}
        >
          <Text className="text-center text-base text-white font-semibold">筛选</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default memo(BrandFilterActions);
