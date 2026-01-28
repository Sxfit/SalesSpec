/**
 * 收款明细详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentOperationApi, type PaymentInfoType } from '../../../api/payment';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { UnifiedButton } from '../../../components/unified';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

interface PaymentDetailRouteParams {
  paymentId?: string;
  id?: string;
  payment?: PaymentInfoType; // 从列表传递过来的详情数据（可选，优先使用）
}

/**
 * 格式化金额
 */
const formatAmount = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '—';
  return `¥${amount.toFixed(2)}`;
};

/**
 * 获取支付状态标签
 */
const getPaymentStatusLabel = (status: number | undefined): string => {
  const statusMap: Record<number, string> = {
    0: '待支付',
    1: '部分支付完成',
    2: '支付完成',
    3: '核款完成',
    4: '已取消',
    5: '支付超时',
  };
  return status !== undefined ? statusMap[status] || '未知' : '—';
};

/**
 * 获取支付状态颜色
 */
const getPaymentStatusColor = (status: number | undefined): string => {
  const colorMap: Record<number, string> = {
    0: colors.warning,
    1: colors.info,
    2: colors.success,
    3: colors.success,
    4: colors.error,
    5: colors.error,
  };
  return status !== undefined ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 获取支付方式标签
 */
const getPaymentMethodLabel = (method: string | undefined): string => {
  const methodMap: Record<string, string> = {
    suixingpay: '随行支付',
    adyen: 'ADYEN支付',
    alipay: '支付宝',
    wechatpay: '微信支付',
    transfer: '银行转账',
  };
  return method ? methodMap[method] || method : '—';
};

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

const PaymentDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">收款明细详情</Text>
  </View>
));

/**
 * 信息行组件
 */
interface InfoRowProps {
  label: string;
  value: string | number | undefined;
  valueColor?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value, valueColor }) => (
  <View className="flex-row items-start mb-3">
    <Text className="text-sm text-textLight w-24 flex-shrink-0">{label}</Text>
    <Text className={`text-sm flex-1 ${valueColor ? '' : 'text-text'}`} style={valueColor ? { color: valueColor } : undefined}>
      {value !== undefined && value !== null ? String(value) : '—'}
    </Text>
  </View>
);

export default function PaymentDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as PaymentDetailRouteParams | undefined;
  const paymentId = params?.paymentId || params?.id;
  const paymentFromParams = params?.payment;

  // 收款明细详情数据
  const [payment, setPayment] = useState<PaymentInfoType | null>(paymentFromParams || null);
  const [loading, setLoading] = useState(false);

  /**
   * 获取收款明细详情
   */
  const fetchPaymentDetail = useCallback(async () => {
    // 如果已经有详情数据，不需要重新获取
    if (paymentFromParams) {
      return;
    }

    if (!paymentId) {
      showToast('收款ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await paymentOperationApi.getPaymentInfoById(paymentId);
      setPayment(res);
    } catch (error) {
      logger.error('获取收款明细详情失败:', error);
      showToast('获取收款明细详情失败');
    } finally {
      setLoading(false);
    }
  }, [paymentId, paymentFromParams]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <PaymentDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchPaymentDetail();
  });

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
  if (!payment) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const statusLabel = getPaymentStatusLabel(payment.status);
  const statusColor = getPaymentStatusColor(payment.status);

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
          
          <InfoRow label="收款编号" value={payment.paymentNo} />
          <InfoRow label="关联订单" value={payment.orderNo} />
          <InfoRow label="收款状态" value={statusLabel} valueColor={statusColor} />
          <InfoRow label="收款金额" value={formatAmount(payment.paymentAmount)} />
          <InfoRow label="收款币种" value={payment.currency} />
          <InfoRow label="收款方式" value={getPaymentMethodLabel(payment.paymentMethod)} />
          <InfoRow label="收款类型" value={payment.paymentType === 'ONLINE_PAY' ? '线上支付' : payment.paymentType === 'OFFLINE_TRANSFER' ? '线下转账' : payment.paymentType} />
          <InfoRow label="收款比例" value={payment.paymentRatio} />
          <InfoRow label="收款主体" value={payment.merchantEntity} />
          <InfoRow label="收款账号" value={payment.merchantAccount} />
          {payment.bankOrPlatform && (
            <InfoRow label="开户银行/平台" value={payment.bankOrPlatform} />
          )}
          {payment.createdUser && (
            <InfoRow label="收款发起人" value={payment.createdUser} />
          )}
          <InfoRow label="创建时间" value={formatDateTime(payment.createdTime)} />
          {payment.paymentDate && (
            <InfoRow label="支付日期" value={formatDateTime(payment.paymentDate)} />
          )}
          {payment.paymentTime && (
            <InfoRow label="支付时间" value={formatDateTime(payment.paymentTime)} />
          )}
          {payment.reviewDate && (
            <InfoRow label="核款完成时间" value={formatDateTime(payment.reviewDate)} />
          )}
          {payment.reviewEmp && (
            <InfoRow label="核款人" value={payment.reviewEmp} />
          )}
        </View>

        {/* 支付明细卡片 */}
        {payment.paymentDetails && payment.paymentDetails.length > 0 && (
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-text mb-4">支付明细</Text>
            {payment.paymentDetails.map((detail, index) => (
              <View key={detail.id || index} className="mb-3 pb-3 border-b border-gray-200 last:border-0">
                <InfoRow label="商品名称" value={detail.productName} />
                <InfoRow label="支付金额" value={formatAmount(detail.paymentAmount)} />
              </View>
            ))}
          </View>
        )}

        {/* 线下转账信息卡片 */}
        {payment.paymentType === 'OFFLINE_TRANSFER' && (
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-text mb-4">转账信息</Text>
            {payment.paymentAccountNo && (
              <InfoRow label="付款方账户" value={payment.paymentAccountNo} />
            )}
            {payment.paymentBank && (
              <InfoRow label="付款方银行" value={payment.paymentBank} />
            )}
            {payment.paymentName && (
              <InfoRow label="付款方名称" value={payment.paymentName} />
            )}
            {payment.channelTransactionNo && (
              <InfoRow label="支付通道流水号" value={payment.channelTransactionNo} />
            )}
            {payment.platformTransactionNo && (
              <InfoRow label="平台支付流水号" value={payment.platformTransactionNo} />
            )}
          </View>
        )}

        {/* 备注信息 */}
        {payment.paymentRemark && (
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-text mb-4">备注</Text>
            <Text className="text-sm text-text">{payment.paymentRemark}</Text>
          </View>
        )}

        {/* 操作按钮 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">操作</Text>
          
          {/* 继续支付按钮（status === 0 待支付） */}
          {payment.status === 0 && payment.orderId && (
            <View className="mb-3">
              <UnifiedButton
                title="继续支付"
                onPress={() => {
                  navigation.navigate('OrderPayment', {
                    orderId: payment.orderId,
                    id: payment.orderId,
                    payId: payment.id,
                  } as any);
                }}
                variant="solid"
                color="primary"
              />
            </View>
          )}

          {/* 核款按钮（status === 2 支付完成） */}
          {payment.status === 2 && payment.orderId && (
            <View className="mb-3">
              <UnifiedButton
                title="核款"
                onPress={() => {
                  navigation.navigate('OrderPayment', {
                    orderId: payment.orderId,
                    id: payment.orderId,
                    payId: payment.id,
                  } as any);
                }}
                variant="solid"
                color="success"
              />
            </View>
          )}
        </View>
      </ScrollView>
    </GradientScreenContainer>
  );
}
