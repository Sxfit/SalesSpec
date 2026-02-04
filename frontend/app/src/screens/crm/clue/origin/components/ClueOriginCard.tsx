/**
 * 线索来源卡片组件
 * 用于在列表中展示单个线索来源信息，支持状态切换
 */
import { Badge, Icon } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { ClueOrigin } from '../../../../../api/clue';
import { colors } from '../../../../../theme';
import { formatDateTime } from '../../../../../utils/date';

interface ClueOriginCardProps {
  item: ClueOrigin;
  onPress?: (item: ClueOrigin) => void;
  onToggleStatus?: (item: ClueOrigin) => void;
}

/**
 * 状态映射
 */
const statusMap: Record<number, { label: string; color: string }> = {
  1: { label: '启用', color: colors.success },
  0: { label: '禁用', color: colors.textLight },
};

/**
 * 线索来源卡片组件
 */
export default function ClueOriginCard({ item, onPress, onToggleStatus }: ClueOriginCardProps) {
  const statusInfo = item.status !== undefined ? statusMap[item.status] : null;

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-lg p-4 mb-3 shadow-sm"
      style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}
      accessibilityRole="button"
      accessibilityLabel={`线索来源：${item.sourceName || '未知'}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          {/* 线索来源名称和状态 */}
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-base font-semibold text-gray-800 flex-1" numberOfLines={1}>
              {item.sourceName || '未知线索来源'}
            </Text>
            {statusInfo && (
              <Badge
                value={statusInfo.label}
                badgeStyle={{
                  backgroundColor: statusInfo.color,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
            )}
          </View>

          {/* 线索来源编号 */}
          {item.sourceNo && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">编号：</Text>
              <Text className="text-sm text-gray-700">{item.sourceNo}</Text>
            </View>
          )}

          {/* 创建来源 */}
          {item.channel && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">渠道：</Text>
              <Text className="text-sm text-gray-700">{item.channel}</Text>
            </View>
          )}

          {/* 创建信息 */}
          {(item.createdUser || item.createdTime) && (
            <View className="flex-row items-center mt-2">
              <Text className="text-xs text-gray-400">
                {item.createdUser && `创建人：${item.createdUser}`}
                {item.createdUser && item.createdTime && ' · '}
                {item.createdTime && formatDateTime(item.createdTime)}
              </Text>
            </View>
          )}
        </View>

        {/* 状态切换按钮 */}
        {onToggleStatus && (
          <TouchableOpacity
            onPress={() => onToggleStatus?.(item)}
            className="p-2"
            accessibilityRole="button"
            accessibilityLabel={item.status === 1 ? '停用' : '启用'}
          >
            <Icon
              name={item.status === 1 ? 'toggle-on' : 'toggle-off'}
              type="material-community"
              size={wp(7)}
              color={item.status === 1 ? colors.success : colors.textLight}
            />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}
