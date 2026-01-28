import React, { memo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { colors } from '../../theme';

interface ListFooterProps {
  hasData: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  noMoreText?: string;
}

/**
 * 列表底部组件
 * 显示加载更多状态或无更多数据提示
 */
function ListFooter({
  hasData,
  hasMore,
  loadingMore,
  noMoreText = '没有更多数据了',
}: ListFooterProps) {
  if (!hasData) return null;

  if (!hasMore) {
    return (
      <View className="items-center justify-center p-5">
        <Text className="text-sm text-textLight">{noMoreText}</Text>
      </View>
    );
  }

  return loadingMore ? (
    <View className="items-center justify-center p-5">
      <ActivityIndicator size="small" color={colors.primary} />
    </View>
  ) : null;
}

export default memo(ListFooter);
