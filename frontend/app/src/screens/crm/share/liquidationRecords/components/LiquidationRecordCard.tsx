/**
 * 清算记录卡片组件
 */
import { Icon } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { ExecuteTask } from '../../../../../api/liquidationRecords';
import { colors } from '../../../../../theme';

interface LiquidationRecordCardProps {
  item: ExecuteTask;
  onPress: () => void;
  onApprove?: () => void;
  onDownload?: () => void;
}

/**
 * 任务状态映射
 */
const taskStatusMap: Record<string, string> = {
  RUNNING: '执行中',
  RUNNING_FAILURE: '执行失败',
  RUNNING_SUCCESS: '执行成功',
  SUCCESS: '成功',
  PENDING: '待审核',
  APPROVAL_WAITING: '审批中',
  APPROVAL_SUCCESS: '审批成功',
  APPROVAL_FAILURE: '审批拒绝',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
};

/**
 * 获取任务状态标签
 */
const getTaskStatusLabel = (status?: string): string => {
  if (!status) return '—';
  return taskStatusMap[status] || status;
};

/**
 * 获取任务状态颜色
 */
const getTaskStatusColor = (status?: string): string => {
  switch (status) {
    case 'RUNNING':
      return colors.primary;
    case 'RUNNING_FAILURE':
    case 'REJECTED':
      return colors.error;
    case 'SUCCESS':
    case 'APPROVED':
      return colors.success;
    case 'PENDING':
      return colors.warning;
    default:
      return colors.textLight;
  }
};

function LiquidationRecordCard({ item, onPress, onApprove, onDownload }: LiquidationRecordCardProps) {
  const taskId = item.taskId || '';
  const taskStatus = (item as any).taskStatus || '';
  const settlementDate = (item as any).settlementDate || '';
  const createTime = (item as any).createTime || '';
  const updateTime = (item as any).updateTime || '';

  const statusLabel = getTaskStatusLabel(taskStatus);
  const statusColor = getTaskStatusColor(taskStatus);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`清算记录：${taskId}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {taskId ? `任务ID：${taskId}` : '任务ID：—'}
          </Text>
        </View>

        {/* 任务信息 */}
        <View className="mb-2">
          {settlementDate && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">结算日期：</Text>
              <Text className="text-sm text-text flex-1">{settlementDate}</Text>
            </View>
          )}
          {createTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{createTime}</Text>
            </View>
          )}
          {updateTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">更新时间：</Text>
              <Text className="text-sm text-text flex-1">{updateTime}</Text>
            </View>
          )}
        </View>

        {/* 状态信息和操作按钮 */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          {taskStatus && (
            <View className="px-2 py-1 rounded">
              <Text className="text-xs font-medium" style={{ color: statusColor }}>
                {statusLabel}
              </Text>
            </View>
          )}
          
          {/* 操作按钮 */}
          <View className="flex-row items-center">
            {/* 审核按钮（RUNNING_SUCCESS 或 APPROVAL_WAITING 状态） */}
            {onApprove && (taskStatus === 'RUNNING_SUCCESS' || taskStatus === 'APPROVAL_WAITING') && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onApprove();
                }}
                className="px-3 py-1.5 bg-primary rounded-lg mr-2"
                activeOpacity={0.7}
              >
                <Text className="text-xs text-white font-medium">审核</Text>
              </TouchableOpacity>
            )}
            
            {/* 下载按钮（APPROVAL_SUCCESS 状态，且不在 RUNNING_FAILURE 状态） */}
            {onDownload && taskStatus === 'APPROVAL_SUCCESS' && taskStatus !== 'RUNNING_FAILURE' && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  onDownload();
                }}
                className="px-3 py-1.5 bg-success rounded-lg"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Icon name="download" type="material-community" size={wp(3.5)} color={colors.white} />
                  <Text className="text-xs text-white font-medium ml-1">下载</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(LiquidationRecordCard);

