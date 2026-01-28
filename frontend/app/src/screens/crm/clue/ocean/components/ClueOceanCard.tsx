/**
 * 线索公海卡片组件
 * 用于在列表中展示单个线索公海信息
 */
import { Card } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { ClueOcean } from '../../../../../api/clue';
import { colors } from '../../../../../theme';
import { formatDate } from '../../../../../utils/date';

interface ClueOceanCardProps {
  item: ClueOcean;
  onPress?: () => void;
}

/**
 * 获取线索状态标签（状态为数字）
 */
const getClueStatusLabel = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '无效',
    1: '有效',
    2: '已转化',
    3: '已作废',
  };
  return status !== undefined ? statusMap[status] || `状态${status}` : '—';
};

/**
 * 获取线索状态颜色
 */
const getClueStatusColor = (status?: number): string => {
  const colorMap: Record<number, string> = {
    0: colors.error,
    1: colors.success,
    2: colors.primary,
    3: colors.textLight,
  };
  return status !== undefined ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 线索公海卡片组件
 */
export default function ClueOceanCard({ item, onPress }: ClueOceanCardProps) {
  const statusLabel = getClueStatusLabel(item.status);
  const statusColor = getClueStatusColor(item.status);

  return (
    <Card
      containerStyle={{
        // marginHorizontal: wp(4),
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
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`线索：${item.companyName || '未知'}`}
      >
        {/* 头部：公司名称和状态 */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-1 mr-2">
            <Text className="text-base font-semibold text-text" numberOfLines={1}>
              {item.companyName || '—'}
            </Text>
          </View>
          {item.status !== undefined && (
            <View
              className="px-3 py-1 rounded-lg"
              style={{ backgroundColor: statusColor + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: statusColor }}
              >
                {statusLabel}
              </Text>
            </View>
          )}
        </View>

        {/* 品牌名称 */}
        {item.brandName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-20 flex-shrink-0">品牌：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.brandName}</Text>
          </View>
        )}

        {/* 联系人 */}
        {item.contact && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-20 flex-shrink-0">联系人：</Text>
            <Text className="text-sm text-text flex-1">{item.contact}</Text>
          </View>
        )}

        {/* 联系电话 */}
        {(item.phone || item.telphone) && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-20 flex-shrink-0">电话：</Text>
            <Text className="text-sm text-text flex-1">{item.phone || item.telphone}</Text>
          </View>
        )}

        {/* 联系邮箱 */}
        {item.email && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-20 flex-shrink-0">邮箱：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.email}</Text>
          </View>
        )}

        {/* 归属人 */}
        {item.belongEmployeeName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-20 flex-shrink-0">归属人：</Text>
            <Text className="text-sm text-text flex-1">{item.belongEmployeeName}</Text>
          </View>
        )}

        {/* 底部信息：时间和部门 */}
        <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-border">
          {item.createdTime && (
            <View className="flex-1">
              <Text className="text-xs text-textLight">创建：</Text>
              <Text className="text-xs text-text">{formatDate(item.createdTime)}</Text>
            </View>
          )}
          {item.updatedTime && (
            <View className="flex-1">
              <Text className="text-xs text-textLight">更新：</Text>
              <Text className="text-xs text-text">{formatDate(item.updatedTime)}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Card>
  );
}
