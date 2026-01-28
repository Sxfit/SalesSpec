import React, { memo } from 'react';
import { Text, View } from 'react-native';

interface ListHeaderProps {
  total: number;
  label?: string;
}

/**
 * 列表头部组件
 * 显示数据总数
 */
function ListHeader({ total, label = '条' }: ListHeaderProps) {
  return (
    <View className="mb-2 ml-4">
      <Text className="text-base text-text">共 {total} {label}</Text>
    </View>
  );
}

export default memo(ListHeader);
