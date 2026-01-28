/**
 * 任务卡片组件
 */

import { Card } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { TaskItem } from '../../../../api/task';
import { colors } from '../../../../theme';
import { formatDate } from '../../../../utils/date';

/**
 * 任务卡片属性
 */
interface TaskCardProps {
  item: TaskItem;
  onPress?: (item: TaskItem) => void;
}

/**
 * 获取优先级标签
 */
const getPriorityLabel = (priority?: number): string => {
  const priorityMap: Record<number, string> = {
    1: '低',
    2: '中',
    3: '高',
  };
  return priorityMap[priority || 0] || '—';
};

/**
 * 获取优先级颜色
 */
const getPriorityColor = (priority?: number): string => {
  const colorMap: Record<number, string> = {
    1: colors.success,
    2: colors.warning,
    3: colors.error,
  };
  return colorMap[priority || 0] || colors.textLight;
};

/**
 * 获取工作流状态标签
 */
const getWorkflowStatusLabel = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '未开始',
    1: '进行中',
    2: '已完成',
    3: '已暂停',
    4: '已取消',
  };
  return statusMap[status || 0] || '未知';
};

/**
 * 获取工作流状态颜色
 */
const getWorkflowStatusColor = (status?: number): string => {
  const colorMap: Record<number, string> = {
    0: colors.textLight,
    1: colors.info,
    2: colors.success,
    3: colors.warning,
    4: colors.error,
  };
  return colorMap[status || 0] || colors.textLight;
};

/**
 * 任务卡片组件
 */
export const TaskCard: React.FC<TaskCardProps> = React.memo(({ item, onPress }) => {
  const startDate = formatDate(item.estimatedStartDate);
  const endDate = formatDate(item.estimatedEndDate);
  const priorityLabel = getPriorityLabel(item.priority);
  const priorityColor = getPriorityColor(item.priority);
  const statusLabel = getWorkflowStatusLabel(item.workflowStatus);
  const statusColor = getWorkflowStatusColor(item.workflowStatus);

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
        accessibilityLabel={`任务：${item.taskName || ''}`}
      >
        {/* 头部：任务名称和状态 */}
        <View className="flex-row items-center justify-between mb-3">
          {/* 任务名称 */}
          <Text
            className="text-base font-semibold text-text flex-1 mr-2"
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.taskName || '—'}
          </Text>

          {/* 工作流状态 */}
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
        </View>

        {/* 任务编码 */}
        {item.taskCode && (
          <View className="flex-row items-center mb-2">
            <Text className="text-xs text-textLight">任务编码：</Text>
            <Text className="text-xs text-text font-medium">{item.taskCode}</Text>
          </View>
        )}

        {/* 日期信息 */}
        <View className="flex-row items-center mb-2">
          <View className="flex-1">
            <Text className="text-xs text-textLight mb-1">预计开始：</Text>
            <Text className="text-xs text-text">{startDate}</Text>
          </View>
          {endDate !== '—' && (
            <View className="flex-1">
              <Text className="text-xs text-textLight mb-1">预计结束：</Text>
              <Text className="text-xs text-text">{endDate}</Text>
            </View>
          )}
        </View>

        {/* 底部信息：优先级和创建人 */}
        <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-border">
          <View className="flex-row items-center">
            <Text className="text-xs text-textLight mr-2">优先级：</Text>
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: priorityColor + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: priorityColor }}
              >
                {priorityLabel}
              </Text>
            </View>
          </View>
          {item.createUser && (
            <Text className="text-xs text-textLight">创建人：{item.createUser}</Text>
          )}
        </View>
      </TouchableOpacity>
    </Card>
  );
});

TaskCard.displayName = 'TaskCard';

