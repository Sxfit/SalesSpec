/**
 * 订单工作详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderWorkApi, type WorkOrderDetail } from '../../../../api/orderWork';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface OrderWorkDetailRouteParams {
  workOrderId?: string;
  id?: string;
}

const OrderWorkDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">工单详情</Text>
  </View>
));

export default function OrderWorkDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderWorkDetailRouteParams | undefined;
  const workOrderId = params?.workOrderId || params?.id;

  // 工单详情数据
  const [workOrderDetail, setWorkOrderDetail] = useState<WorkOrderDetail | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取工单详情
  const fetchWorkOrderDetail = useCallback(async () => {
    if (!workOrderId) {
      showToast('工单ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await orderWorkApi.getWorkOrderDetial({ workOrderId } as any);
      setWorkOrderDetail(res);
    } catch (error) {
      logger.error('获取工单详情失败:', error);
      showToast('获取工单详情失败');
    } finally {
      setLoading(false);
    }
  }, [workOrderId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <OrderWorkDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchWorkOrderDetail();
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

  if (!workOrderDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = workOrderDetail as any;
  const workOrderCode = detail.workOrderCode || detail.id || '未知申请单号';
  const equityCurrencyCO = detail.equityCurrencyCO;
  const currencyText = equityCurrencyCO
    ? `${equityCurrencyCO.text || ''}(${equityCurrencyCO.currencyCode || ''})`
    : '';

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">
            申请单号：{workOrderCode}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {detail.corporationId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">租户ID</Text>
                <Text className="text-sm text-text font-medium">{detail.corporationId}</Text>
              </View>
            )}

            {detail.buyer && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">购买人</Text>
                <Text className="text-sm text-text font-medium">{detail.buyer}</Text>
              </View>
            )}

            {detail.accountName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">权益账户</Text>
                <Text className="text-sm text-text font-medium">{detail.accountName}</Text>
              </View>
            )}

            {detail.serviceTypeName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">服务类型</Text>
                <Text className="text-sm text-text font-medium">{detail.serviceTypeName}</Text>
              </View>
            )}

            {detail.serviceGoodsName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">服务</Text>
                <Text className="text-sm text-text font-medium">{detail.serviceGoodsName}</Text>
              </View>
            )}

            {detail.buyNum !== undefined && detail.buyNum !== null && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">购买数量</Text>
                <Text className="text-sm text-text font-medium">{detail.buyNum}</Text>
              </View>
            )}

            {detail.buyEquity && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">购买内容</Text>
                <Text className="text-sm text-text font-medium">{detail.buyEquity}</Text>
              </View>
            )}

            {detail.orderCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">关联订单</Text>
                <Text className="text-sm text-text font-medium">{detail.orderCode}</Text>
              </View>
            )}

            {detail.completeTime && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">审批完成时间</Text>
                <Text className="text-sm text-text font-medium">{detail.completeTime}</Text>
              </View>
            )}
          </View>

          {/* 金额信息卡片 */}
          {(detail.orderAmount || detail.actualAmount || detail.price) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">金额信息</Text>
              </View>

              {detail.price !== undefined && detail.price !== null && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">单价</Text>
                  <Text className="text-sm text-text font-medium">
                    {currencyText} {detail.price.toFixed(2)}
                  </Text>
                </View>
              )}

              {detail.orderAmount !== undefined && detail.orderAmount !== null && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">总价</Text>
                  <Text className="text-sm text-text font-medium">
                    {currencyText} {detail.orderAmount.toFixed(2)}
                  </Text>
                </View>
              )}

              {detail.actualAmount !== undefined && detail.actualAmount !== null && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">实付金额</Text>
                  <Text className="text-sm font-semibold text-primary">
                    {currencyText} {detail.actualAmount.toFixed(2)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 支付信息卡片 */}
          {(detail.payee || detail.paymentWayName || detail.trdPaymentId || detail.paymentChannelName) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">支付信息</Text>
              </View>

              {detail.payee && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">收款人</Text>
                  <Text className="text-sm text-text font-medium">{detail.payee}</Text>
                </View>
              )}

              {detail.paymentWayName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">支付方式</Text>
                  <Text className="text-sm text-text font-medium">{detail.paymentWayName}</Text>
                </View>
              )}

              {detail.trdPaymentId && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">支付单号</Text>
                  <Text className="text-sm text-text font-medium">{detail.trdPaymentId}</Text>
                </View>
              )}

              {detail.paymentChannelName && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">支付通道</Text>
                  <Text className="text-sm text-text font-medium">{detail.paymentChannelName}</Text>
                </View>
              )}
            </View>
          )}

          {/* 状态信息卡片 */}
          {detail.workOrderStatusName && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">状态信息</Text>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">工单状态</Text>
                <View className="bg-gray-100 px-2 py-1 rounded">
                  <Text className="text-sm text-text font-medium">{detail.workOrderStatusName}</Text>
                </View>
              </View>
            </View>
          )}

          {/* 备注信息 */}
          {detail.notes && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">申请备注</Text>
              </View>

              <Text className="text-sm text-text">{detail.notes}</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
