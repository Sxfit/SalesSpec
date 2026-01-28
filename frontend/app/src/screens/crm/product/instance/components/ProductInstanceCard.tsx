/**
 * 产品实例卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ProductInstance } from '../../../../../api/productInstance';

interface ProductInstanceCardProps {
  item: ProductInstance;
  onPress: () => void;
}

function ProductInstanceCard({ item, onPress }: ProductInstanceCardProps) {
  const detail = item as any;
  const productName = detail.productInstanceName || detail.productName || '未命名产品';
  const productCode = detail.productInstanceCode || detail.productCode;
  const productAlias = detail.productInstanceAlias;
  const shortDesc = detail.shortDesc;
  const status = detail.status;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`产品：${productName}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {productName}
          </Text>
          {productAlias && (
            <Text className="text-xs text-textLight mt-1">别名：{productAlias}</Text>
          )}
          {productCode && (
            <Text className="text-xs text-textLight mt-1">编码：{productCode}</Text>
          )}
        </View>

        {shortDesc && (
          <View className="mb-2">
            <Text className="text-sm text-textLight" numberOfLines={2}>
              {shortDesc}
            </Text>
          </View>
        )}

        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          {status && (
            <View className="bg-gray-100 px-2 py-1 rounded">
              <Text className="text-xs text-text font-medium">{status}</Text>
            </View>
          )}
          {detail.productTypeCode && (
            <Text className="text-xs text-textLight">类型：{detail.productTypeCode}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(ProductInstanceCard);
