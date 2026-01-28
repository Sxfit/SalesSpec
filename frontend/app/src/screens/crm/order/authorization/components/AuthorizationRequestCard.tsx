/**
 * 授权申请卡片组件
 * 用于展示授权申请列表中的单个申请记录
 */
import { Text, TouchableOpacity, View } from 'react-native';
import type { AuthorizationRequest } from '../../../../../api/authorization';
import { colors } from '../../../../../theme';

/**
 * 授权申请卡片属性
 */
interface AuthorizationRequestCardProps {
  item: AuthorizationRequest;
  onPress?: (item: AuthorizationRequest) => void;
}

/**
 * 格式化日期时间
 */
function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

/**
 * 获取审核状态标签
 */
function getReviewStatusLabel(status?: string): string {
  const statusMap: Record<string, string> = {
    '00': '待审核',
    '01': '已完成',
  };
  return statusMap[status || ''] || status || '—';
}

/**
 * 获取审核状态颜色
 */
function getReviewStatusColor(status?: string): string {
  const colorMap: Record<string, string> = {
    '00': colors.warning,    // 待审核 - 橙色
    '01': colors.success,    // 已完成 - 绿色
  };
  return colorMap[status || ''] || colors.textLight;
}

/**
 * 获取审批流状态标签
 */
function getDataStatusLabel(status?: string): string {
  const statusMap: Record<string, string> = {
    APPROVE_FAILURE_SUBMIT: '审批流提交失败',
    APPROVING: '审批中',
    APPROVE_SUCCESS: '审批通过',
    APPROVE_FAILURE: '审批拒绝',
    REQUEST_FAILURE_SUBMIT: '订单发送请求失败',
    RUNNING: '订单处理中',
    SUCCESS: '订单处理成功',
    FAILURE: '订单处理失败',
  };
  return statusMap[status || ''] || status || '—';
}

/**
 * 获取审批流状态颜色
 */
function getDataStatusColor(status?: string): string {
  const colorMap: Record<string, string> = {
    APPROVE_FAILURE_SUBMIT: colors.error,
    APPROVING: colors.warning,
    APPROVE_SUCCESS: colors.success,
    APPROVE_FAILURE: colors.error,
    REQUEST_FAILURE_SUBMIT: colors.error,
    RUNNING: colors.warning,
    SUCCESS: colors.success,
    FAILURE: colors.error,
  };
  return colorMap[status || ''] || colors.textLight;
}

/**
 * 授权申请卡片组件
 */
export default function AuthorizationRequestCard({
  item,
  onPress,
}: AuthorizationRequestCardProps) {
  const reviewStatusLabel = getReviewStatusLabel(item.reviewStatus);
  const reviewStatusColor = getReviewStatusColor(item.reviewStatus);
  const dataStatusLabel = getDataStatusLabel(item.dataStatus);
  const dataStatusColor = getDataStatusColor(item.dataStatus);

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-base font-semibold text-text" numberOfLines={1}>
            {item.authorizationRequestNo || '—'}
          </Text>
          {item.customerName && (
            <Text className="text-sm text-textLight mt-1" numberOfLines={1}>
              {item.customerName}
            </Text>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          {item.reviewStatus && (
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: reviewStatusColor + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: reviewStatusColor }}
              >
                {reviewStatusLabel}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View className="space-y-2">
        {item.applicant && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              申请人：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.applicant}
            </Text>
          </View>
        )}

        {item.associatedSalesOrders && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              关联订单：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={2}>
              {item.associatedSalesOrders}
            </Text>
          </View>
        )}

        {item.groupId && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              集团：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.groupId}
            </Text>
          </View>
        )}

        {item.authorizationContent && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              授权内容：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={3}>
              {item.authorizationContent}
            </Text>
          </View>
        )}

        {item.applyDate && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              申请日期：
            </Text>
            <Text className="text-sm text-text flex-1">
              {formatDateTime(item.applyDate)}
            </Text>
          </View>
        )}

        {item.authorizationDate && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              授权日期：
            </Text>
            <Text className="text-sm text-text flex-1">
              {formatDateTime(item.authorizationDate)}
            </Text>
          </View>
        )}

        {item.dataStatus && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              审批流状态：
            </Text>
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: dataStatusColor + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: dataStatusColor }}
              >
                {dataStatusLabel}
              </Text>
            </View>
          </View>
        )}

        {item.errorMessage && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              错误信息：
            </Text>
            <Text
              className="text-sm flex-1"
              style={{ color: colors.error }}
              numberOfLines={2}
            >
              {item.errorMessage}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
