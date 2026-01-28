/**
 * 通知卡片组件
 */

import { Card } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { NotifyItem } from '../../../../api/notify';
import { colors } from '../../../../theme';
import { formatRelativeTime } from '../../../../utils/date';

/**
 * 通知卡片属性
 */
interface NotifyCardProps {
  item: NotifyItem;
  onPress?: (item: NotifyItem) => void;
}

/**
 * 获取通知类型标签
 */
const getNotifyTypeLabel = (noteType?: string): string => {
  const typeMap: Record<string, string> = {
    IMPLEMENT_COMPLETE: '实施完成',
    // 可以根据实际需要添加更多类型
  };
  return typeMap[noteType || ''] || '通知';
};

/**
 * 通知卡片组件
 */
export const NotifyCard: React.FC<NotifyCardProps> = React.memo(({ item, onPress }) => {
  const relativeTime = formatRelativeTime(item.createTime);
  const typeLabel = getNotifyTypeLabel(item.noteType);

  return (
    <Card
      containerStyle={{
        marginHorizontal: wp(4),
        marginBottom: wp(3),
        borderRadius: wp(2),
        padding: wp(4),
        backgroundColor: colors.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onPress?.(item)}
        accessibilityRole="button"
        accessibilityLabel={`通知：${item.notifyContent || ''}`}
      >
        {/* 头部：类型和时间 */}
        <View className="flex-row items-center justify-between mb-3">
          {/* 通知类型标签 */}
          <View
            className="px-3 py-1 rounded-lg"
            style={{ backgroundColor: colors.primary + '20' }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: colors.primary }}
            >
              {typeLabel}
            </Text>
          </View>

          {/* 相对时间 */}
          <Text className="text-xs text-textLight">{relativeTime}</Text>
        </View>

        {/* 通知内容 */}
        <Text
          className="text-base text-text mb-2"
          numberOfLines={3}
          ellipsizeMode="tail"
        >
          {item.notifyContent || '—'}
        </Text>

        {/* 底部信息：业务ID */}
        {item.bizId && (
          <View className="flex-row items-center mt-2 pt-2 border-t border-border">
            <Text className="text-xs text-textLight">业务ID：</Text>
            <Text className="text-xs text-text font-medium">{item.bizId}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Card>
  );
});

NotifyCard.displayName = 'NotifyCard';

