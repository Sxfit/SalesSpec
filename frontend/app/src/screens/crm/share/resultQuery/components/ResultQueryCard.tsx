/**
 * 结果查询卡片组件
 * 用于展示执行任务列表中的单个任务记录
 */
import { Text, TouchableOpacity, View } from 'react-native';
import type { ExecuteTask } from '../../../../../api/liquidationRecords';
import { colors } from '../../../../../theme';

/**
 * 结果查询卡片属性
 */
interface ResultQueryCardProps {
  item: ExecuteTask;
  onPress?: (item: ExecuteTask) => void;
  onDownload?: (item: ExecuteTask) => void;
}

/**
 * 获取任务状态标签
 */
function getTaskStatusLabel(status?: string): string {
  const statusMap: Record<string, string> = {
    RUNNING: '运行中',
    RUNNING_FAILURE: '运行失败',
    RUNNING_SUCCESS: '运行成功',
    APPROVAL_WAITING: '审批中',
    APPROVAL_SUCCESS: '审批成功',
    APPROVAL_FAILURE: '审批拒绝',
  };
  return statusMap[status || ''] || status || '—';
}

/**
 * 获取任务状态颜色
 */
function getTaskStatusColor(status?: string): string {
  const colorMap: Record<string, string> = {
    RUNNING: colors.warning,           // 运行中 - 橙色
    RUNNING_FAILURE: colors.error,     // 运行失败 - 红色
    RUNNING_SUCCESS: colors.success,    // 运行成功 - 绿色
    APPROVAL_WAITING: colors.warning,  // 审批中 - 橙色
    APPROVAL_SUCCESS: colors.success,  // 审批成功 - 绿色
    APPROVAL_FAILURE: colors.error,     // 审批拒绝 - 红色
  };
  return colorMap[status || ''] || colors.textLight;
}

/**
 * 结果查询卡片组件
 */
export default function ResultQueryCard({
  item,
  onPress,
  onDownload,
}: ResultQueryCardProps) {
  const statusLabel = getTaskStatusLabel(item.taskStatus);
  const statusColor = getTaskStatusColor(item.taskStatus);
  const canDownload = item.taskStatus === 'APPROVAL_SUCCESS';

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-base font-semibold text-text" numberOfLines={1}>
            {item.ruleType || '—'}
          </Text>
          {item.paymentChannel && (
            <Text className="text-sm text-textLight mt-1" numberOfLines={1}>
              {item.paymentChannel}
            </Text>
          )}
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

      <View className="space-y-2">
        {item.settlementDate && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              清算账期：
            </Text>
            <Text className="text-sm text-text flex-1">
              {item.settlementDate}
            </Text>
          </View>
        )}

        {(item.taskId || item.id) && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              任务ID：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {String(item.taskId || item.id || '—')}
            </Text>
          </View>
        )}
      </View>

      {/* 操作按钮 */}
      <View className="flex-row items-center justify-end gap-3 mt-3 pt-3 border-t border-gray-200">
        {canDownload && onDownload && (
          <TouchableOpacity
            onPress={() => onDownload(item)}
            activeOpacity={0.7}
            className="px-4 py-2 rounded-lg"
            style={{ backgroundColor: colors.primary + '20' }}
          >
            <Text className="text-sm font-medium" style={{ color: colors.primary }}>
              下载
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onPress?.(item)}
          activeOpacity={0.7}
          className="px-4 py-2 rounded-lg"
          style={{ backgroundColor: colors.primary + '20' }}
        >
          <Text className="text-sm font-medium" style={{ color: colors.primary }}>
            详情
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
