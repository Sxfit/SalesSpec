/**
 * 授权管理详情页面（订购管理模块）
 * 提供授权申请的详情展示、审核、记录查看功能
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  type AuthorizationRequest,
} from '../../../../api/authorization';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ApprovalModal from './components/ApprovalModal';
import RecordModal from './components/RecordModal';

/**
 * 路由参数
 */
interface AuthorizationDetailRouteParams {
  authorizationRequestId?: string;
  id?: string;
  authorizationRequest?: AuthorizationRequest;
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
 * 详情页头部组件
 */
const AuthorizationDetailHeaderLeft = React.memo(() => (
  <View className="flex-row items-center">
    <TouchableOpacity
      onPress={goBack}
      style={{ marginLeft: wp(-1) }}
      accessibilityRole="button"
      accessibilityLabel="返回"
    >
      <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
    </TouchableOpacity>
    <Divider
      width={1}
      style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
      color="#999999"
      orientation="vertical"
    />
    <Text className="text-xl font-semibold text-text ml-2">授权申请详情</Text>
  </View>
));

/**
 * 信息行组件
 */
interface InfoRowProps {
  label: string;
  value?: string | number | null;
  valueColor?: string;
  numberOfLines?: number;
}

const InfoRow = React.memo(({ label, value, valueColor, numberOfLines }: InfoRowProps) => (
  <View className="flex-row items-start mb-3">
    <Text className="text-sm text-textLight w-24 flex-shrink-0">{label}：</Text>
    <Text
      className="text-sm text-text flex-1"
      style={valueColor ? { color: valueColor } : undefined}
      numberOfLines={numberOfLines}
    >
      {value !== null && value !== undefined ? String(value) : '—'}
    </Text>
  </View>
));

InfoRow.displayName = 'InfoRow';

/**
 * 授权管理详情页面
 */
export default function OrderAuthorizationDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as AuthorizationDetailRouteParams | undefined;
  const authorizationRequestId = params?.authorizationRequestId || params?.id;
  const authorizationRequestFromParams = params?.authorizationRequest;

  // 授权申请详情数据
  const [authorizationRequest, setAuthorizationRequest] = useState<AuthorizationRequest | null>(
    authorizationRequestFromParams || null,
  );
  const [loading, setLoading] = useState(false);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);

  /**
   * 获取授权申请详情
   * 注意：由于API可能没有单独的详情接口，这里可能需要从列表数据中获取
   */
  const fetchAuthorizationRequestDetail = useCallback(async () => {
    // 如果已经有详情数据，不需要重新获取
    if (authorizationRequestFromParams) {
      return;
    }

    // 目前可能需要在列表页传递完整数据
    if (!authorizationRequestId) {
      showToast('授权申请ID不存在');
      goBack();
      return;
    }

    // 如果没有详情接口，可能需要通过列表查询获取
    // 这里先显示提示
    logger.debug('获取授权申请详情', { authorizationRequestId });
  }, [authorizationRequestId, authorizationRequestFromParams]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <AuthorizationDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchAuthorizationRequestDetail();
  });

  /**
   * 处理审核
   */
  const handleApproval = useCallback(() => {
    if (!authorizationRequest) {
      showToast('授权申请数据不存在');
      return;
    }
    if (authorizationRequest.reviewStatus !== '00') {
      showToast('只有待审核状态的申请才能审核');
      return;
    }
    setApprovalModalVisible(true);
  }, [authorizationRequest]);

  /**
   * 处理查看记录
   */
  const handleViewRecord = useCallback(() => {
    if (!authorizationRequest) {
      showToast('授权申请数据不存在');
      return;
    }
    setRecordModalVisible(true);
  }, [authorizationRequest]);

  /**
   * 审核成功回调
   */
  const handleApprovalSuccess = useCallback(() => {
    setApprovalModalVisible(false);
    // 刷新详情数据
    fetchAuthorizationRequestDetail();
    showToast('审核成功');
  }, [fetchAuthorizationRequestDetail]);

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据状态
  if (!authorizationRequest) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const reviewStatusLabel = getReviewStatusLabel(authorizationRequest.reviewStatus);
  const reviewStatusColor = getReviewStatusColor(authorizationRequest.reviewStatus);
  const dataStatusLabel = getDataStatusLabel(authorizationRequest.dataStatus);
  const dataStatusColor = getDataStatusColor(authorizationRequest.dataStatus);
  const canApprove = authorizationRequest.reviewStatus === '00';

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: wp(4), paddingBottom: wp(8) }}
        showsVerticalScrollIndicator={false}
      >
        {/* 基本信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>

          <InfoRow label="申请单号" value={authorizationRequest.authorizationRequestNo} />
          <InfoRow label="申请人" value={authorizationRequest.applicant} />
          <InfoRow label="客户名称" value={authorizationRequest.customerName} />
          <InfoRow label="关联订单" value={authorizationRequest.associatedSalesOrders} numberOfLines={3} />
          <InfoRow label="集团" value={authorizationRequest.groupId} />
          <InfoRow label="授权内容" value={authorizationRequest.authorizationContent} numberOfLines={5} />
          <InfoRow label="申请日期" value={formatDateTime(authorizationRequest.applyDate)} />
          <InfoRow label="授权日期" value={formatDateTime(authorizationRequest.authorizationDate)} />
        </View>

        {/* 状态信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">状态信息</Text>

          <View className="flex-row items-center mb-3">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">审核状态：</Text>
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
          </View>

          {authorizationRequest.dataStatus && (
            <View className="flex-row items-center mb-3">
              <Text className="text-sm text-textLight w-24 flex-shrink-0">审批流状态：</Text>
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

          {authorizationRequest.errorMessage && (
            <InfoRow
              label="错误信息"
              value={authorizationRequest.errorMessage}
              valueColor={colors.error}
              numberOfLines={5}
            />
          )}
        </View>

        {/* 操作按钮 */}
        <View className="flex-row gap-3 mt-4">
          {canApprove && (
            <View className="flex-1">
              <UnifiedButton
                title="审核"
                onPress={handleApproval}
                variant="solid"
                color="primary"
              />
            </View>
          )}
          <View className="flex-1">
            <UnifiedButton
              title="记录"
              onPress={handleViewRecord}
              variant="outlined"
            />
          </View>
        </View>
      </ScrollView>

      {/* 审核模态框 */}
      <ApprovalModal
        visible={approvalModalVisible}
        authorizationRequest={authorizationRequest}
        onClose={() => setApprovalModalVisible(false)}
        onSuccess={handleApprovalSuccess}
      />

      {/* 记录模态框 */}
      <RecordModal
        visible={recordModalVisible}
        authorizationRequest={authorizationRequest}
        onClose={() => setRecordModalVisible(false)}
      />
    </GradientScreenContainer>
  );
}
