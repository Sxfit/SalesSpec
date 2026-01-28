/**
 * 线索卡片组件
 * 用于在列表中展示单个线索信息
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { CluePersonal } from '../../../../../api/clue';
import { colors } from '../../../../../theme';

interface ClueCardProps {
  item: CluePersonal;
  onPress?: () => void;
}

/**
 * 格式化 ISO 8601 时间字符串
 */
const formatDateTime = (dateTime?: string): string => {
  if (!dateTime) return '—';
  try {
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

/**
 * 获取线索状态标签
 */
const getClueStatusLabel = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '未分配',
    1: '待处理',
    2: '跟进中',
    3: '已转化',
    4: '已作废',
    5: '无效',
  };
  return status !== undefined ? statusMap[status] || '未知' : '—';
};

/**
 * 获取线索状态颜色
 */
const getClueStatusColor = (status?: number): string => {
  const colorMap: Record<number, string> = {
    0: colors.textLight,
    1: colors.warning,
    2: colors.primary,
    3: colors.success,
    4: colors.textLight,
    5: colors.error,
  };
  return status !== undefined ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 线索卡片组件
 */
export default function ClueCard({ item, onPress }: ClueCardProps) {
  const statusLabel = getClueStatusLabel(item.status);
  const statusColor = getClueStatusColor(item.status);

  // 组合电话号码
  const fullPhone = item.phone
    ? `${item.phoneAreaCode || ''}${item.phone}`.replace(/^\+/, '')
    : undefined;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
      accessibilityRole="button"
      accessibilityLabel={`线索：${item.companyName || item.brandName || '未知'}`}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-base font-semibold text-text" numberOfLines={2}>
            {item.companyName || item.brandName || '—'}
          </Text>
        </View>
        <View
          className="px-2 py-1 rounded"
          style={{ backgroundColor: statusColor + '20' }}
        >
          <Text
            className="text-xs font-medium"
            style={{ color: statusColor }}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <View>
        {/* 品牌名称 */}
        {item.brandName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">品牌名称：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.brandName}</Text>
          </View>
        )}

        {/* 联系人 */}
        {item.contact && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">联系人：</Text>
            <Text className="text-sm text-text flex-1">{item.contact}</Text>
          </View>
        )}

        {/* 联系电话 */}
        {fullPhone && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">联系电话：</Text>
            <Text className="text-sm text-text flex-1">{fullPhone}</Text>
          </View>
        )}

        {/* 归属人 */}
        {item.belongEmployeeName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">归属人：</Text>
            <Text className="text-sm text-text flex-1">{item.belongEmployeeName}</Text>
          </View>
        )}

        {/* 归属部门 */}
        {item.belongEmployeeDept && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">归属部门：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.belongEmployeeDept}</Text>
          </View>
        )}

        {/* 开拓时间 */}
        {item.pioneeringTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">开拓时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.pioneeringTime)}</Text>
          </View>
        )}

        {/* 分配时间 */}
        {item.distributeTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">分配时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.distributeTime)}</Text>
          </View>
        )}

        {/* 更新时间 */}
        {item.updatedTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">更新时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.updatedTime)}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

