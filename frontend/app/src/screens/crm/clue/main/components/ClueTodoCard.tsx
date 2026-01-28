/**
 * 线索待办卡片组件
 * 用于在列表中展示单个线索待办信息
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ClueTodoCO } from '../../../../../api/todo';
import { colors } from '../../../../../theme';

interface ClueTodoCardProps {
  item: ClueTodoCO;
  onPress?: () => void;
}

/**
 * 格式化Instant时间
 */
const formatInstant = (instant: { seconds?: number; nanos?: number } | undefined): string => {
  if (!instant || instant.seconds === undefined) return '—';
  try {
    const date = new Date(instant.seconds * 1000);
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
 * 获取待办状态标签
 */
const getTodoStatusLabel = (status: number | undefined): string => {
  const statusMap: Record<number, string> = {
    0: '未完成',
    1: '已完成',
  };
  return status !== undefined ? statusMap[status] || '未知' : '—';
};

/**
 * 获取待办状态颜色
 */
const getTodoStatusColor = (status: number | undefined): string => {
  const colorMap: Record<number, string> = {
    0: colors.warning,
    1: colors.success,
  };
  return status !== undefined ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 获取待办进度标签
 */
const getTodoProgressLabel = (progress: number | undefined): string => {
  const progressMap: Record<number, string> = {
    1: '即将开始',
    2: '进行中',
    3: '已过期',
  };
  return progress !== undefined ? progressMap[progress] || '未知' : '—';
};

/**
 * 获取拜访形式标签
 */
const getVisitMethodLabel = (method: number | undefined): string => {
  const methodMap: Record<number, string> = {
    1: '电话沟通',
    2: '发邮件',
    3: '实地拜访',
    4: '微信沟通',
    99: '其他',
  };
  return method !== undefined ? methodMap[method] || '未知' : '—';
};

/**
 * 线索待办卡片组件
 */
export default function ClueTodoCard({ item, onPress }: ClueTodoCardProps) {
  const statusLabel = getTodoStatusLabel(item.todoStatus);
  const statusColor = getTodoStatusColor(item.todoStatus);
  const progressLabel = getTodoProgressLabel(item.todoProgress);
  const visitMethodLabel = getVisitMethodLabel(item.visitMethod);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
      accessibilityRole="button"
      accessibilityLabel={`线索待办：${item.todoContent || '未知'}`}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-base font-semibold text-text" numberOfLines={2}>
            {item.todoContent || '—'}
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
        {/* 公司名称 */}
        {item.companyName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">公司名称：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.companyName}</Text>
          </View>
        )}

        {/* 联系人 */}
        {item.contactName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">联系人：</Text>
            <Text className="text-sm text-text flex-1">{item.contactName}</Text>
          </View>
        )}

        {/* 联系电话 */}
        {item.contactPhone && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">联系电话：</Text>
            <Text className="text-sm text-text flex-1">{item.contactPhone}</Text>
          </View>
        )}

        {/* 线索品牌 */}
        {item.clueBrandName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">线索品牌：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.clueBrandName}</Text>
          </View>
        )}

        {/* 待办进度 */}
        {item.todoProgress !== undefined && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">待办进度：</Text>
            <Text className="text-sm text-text flex-1">{progressLabel}</Text>
          </View>
        )}

        {/* 拜访形式 */}
        {item.visitMethod !== undefined && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">拜访形式：</Text>
            <Text className="text-sm text-text flex-1">{visitMethodLabel}</Text>
          </View>
        )}

        {/* 开始时间 */}
        {item.startTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">开始时间：</Text>
            <Text className="text-sm text-text flex-1">{formatInstant(item.startTime)}</Text>
          </View>
        )}

        {/* 结束时间 */}
        {item.endTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">结束时间：</Text>
            <Text className="text-sm text-text flex-1">{formatInstant(item.endTime)}</Text>
          </View>
        )}

        {/* 创建人 */}
        {item.createdUser && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建人：</Text>
            <Text className="text-sm text-text flex-1">{item.createdUser}</Text>
          </View>
        )}

        {/* 创建时间 */}
        {item.createdTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建时间：</Text>
            <Text className="text-sm text-text flex-1">{formatInstant(item.createdTime)}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
