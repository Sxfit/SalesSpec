/**
 * 审批卡片组件
 * 用于在列表中展示单个审批记录信息
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ApprovalListCO } from '../../../../../api/approval';
import { ApprovalType, ApprovalTypeMap } from '../../../../../constants/ApprovalTypeOption';
import { colors } from '../../../../../theme';

interface ApprovalCardProps {
  item: ApprovalListCO;
  onPress?: () => void;
}

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string | undefined): string => {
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
    return dateTime;
  }
};

/**
 * 获取审批类型标签
 */
const getApprovalTypeLabel = (type: string | undefined): string => {
  if (!type) return '—';
  const typeNum = parseInt(type, 10);
  if (!isNaN(typeNum) && ApprovalTypeMap[typeNum as ApprovalType]) {
    return ApprovalTypeMap[typeNum as ApprovalType];
  }
  return type;
};

/**
 * 获取审批状态标签
 */
const getApprovalStatusLabel = (status: string | undefined): string => {
  const statusMap: Record<string, string> = {
    '0': '待审核',
    '1': '已审核',
    '2': '已拒绝',
    'PENDING': '待审核',
    'APPROVED': '已审核',
    'REJECTED': '已拒绝',
  };
  return status ? statusMap[status] || status : '—';
};

/**
 * 获取审批状态颜色
 */
const getApprovalStatusColor = (status: string | undefined): string => {
  const colorMap: Record<string, string> = {
    '0': colors.warning,
    '1': colors.success,
    '2': colors.error,
    'PENDING': colors.warning,
    'APPROVED': colors.success,
    'REJECTED': colors.error,
  };
  return status ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 审批卡片组件
 */
export default function ApprovalCard({ item, onPress }: ApprovalCardProps) {
  const statusLabel = getApprovalStatusLabel(item.status);
  const statusColor = getApprovalStatusColor(item.status);
  const approvalTypeLabel = getApprovalTypeLabel(item.approvalType);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
      accessibilityRole="button"
      accessibilityLabel={`审批：${item.approvalNo || '未知'}`}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-base font-semibold text-text" numberOfLines={1}>
            {item.approvalNo || '—'}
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
        {/* 审批类型 */}
        {item.approvalType && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">审批类型：</Text>
            <Text className="text-sm text-text flex-1">{approvalTypeLabel}</Text>
          </View>
        )}

        {/* 创建人 */}
        {item.createdUser && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建人：</Text>
            <Text className="text-sm text-text flex-1">{item.createdUser}</Text>
          </View>
        )}

        {/* 当前执行人 */}
        {item.approvalEmp && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">执行人：</Text>
            <Text className="text-sm text-text flex-1">{item.approvalEmp}</Text>
          </View>
        )}

        {/* 业务NO */}
        {item.bizNo && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">业务NO：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.bizNo}</Text>
          </View>
        )}

        {/* 业务ID */}
        {item.bizId && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">业务ID：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.bizId}</Text>
          </View>
        )}

        {/* 创建时间 */}
        {item.createdTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.createdTime)}</Text>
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
