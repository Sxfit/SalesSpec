/**
 * 产品类型卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ProductType } from '../../../../../api/productType';

interface ProductTypeCardProps {
  item: ProductType;
  onPress: () => void;
}

function ProductTypeCard({ item, onPress }: ProductTypeCardProps) {
  const productTypeName = (item as any).productTypeName || '未命名类型';
  const productTypeCode = (item as any).productTypeCode;
  const productTypeDesc = (item as any).productTypeDesc;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`产品类型：${productTypeName}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {productTypeName}
          </Text>
          {productTypeCode && (
            <Text className="text-xs text-textLight mt-1">编码：{productTypeCode}</Text>
          )}
        </View>

        {productTypeDesc && (
          <View className="mb-2">
            <Text className="text-sm text-textLight" numberOfLines={2}>
              {productTypeDesc}
            </Text>
          </View>
        )}

        {(item as any).createTime && (
          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <Text className="text-xs text-textLight">
              创建时间：{(item as any).createTime}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(ProductTypeCard);
