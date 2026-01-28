/**
 * 订单详情详情页面
 * 由于API没有单独的详情接口，这里展示从列表传递过来的详情数据
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import React, { useLayoutEffect, useState } from 'react';
import { Alert, Clipboard, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { OrderDetail } from '../../../../api/orderDetail';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';

interface OrderDetailDetailRouteParams {
  orderId?: string;
  id?: string;
  orderDetail?: OrderDetail; // 从列表传递过来的详情数据
}

// 订单状态颜色映射
const getOrderStatusColor = (statusName?: string) => {
  if (!statusName) return { bg: '#F5F5F5', text: '#999999' };

  const status = statusName.toLowerCase();
  if (status.includes('完成') || status.includes('成功') || status.includes('已支付')) {
    return { bg: '#E8F5E9', text: '#1CC860' }; // 成功绿色
  } else if (status.includes('进行') || status.includes('处理') || status.includes('待确认')) {
    return { bg: '#FFF3E0', text: '#FE7E04' }; // 警告橙色
  } else if (status.includes('失败') || status.includes('取消') || status.includes('拒绝')) {
    return { bg: '#FFEBEE', text: '#FC5A5A' }; // 错误红色
  } else if (status.includes('待') || status.includes('未')) {
    return { bg: '#E3F2FD', text: '#2196F3' }; // 提示蓝色
  }
  return { bg: '#F5F5F5', text: '#999999' }; // 默认灰色
};

// 格式化时间
const formatTime = (timeString?: string) => {
  if (!timeString) return '';
  try {
    // 假设时间格式为 "2024-01-01 12:00:00"
    const date = new Date(timeString);
    if (isNaN(date.getTime())) return timeString;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hour}:${minute}`;
  } catch {
    return timeString;
  }
};

const OrderDetailDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">订单详情</Text>
  </View>
));

export default function OrderDetailDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderDetailDetailRouteParams | undefined;
  const orderDetail = params?.orderDetail;
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <OrderDetailDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  // 复制到剪贴板
  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await Clipboard.setString(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      Alert.alert('提示', '复制失败');
    }
  };

  if (!orderDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const orderId = orderDetail.orderId || '未知订单';
  const equityCurrencyCO = orderDetail.equityCurrencyCO;
  const currencyText = equityCurrencyCO
    ? `${equityCurrencyCO.text || ''}(${equityCurrencyCO.currencyCode || ''})`
    : '';

  // 获取状态颜色
  const statusColor = getOrderStatusColor(orderDetail.orderStatusName);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题和订单号 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-lg font-bold text-text">订单信息</Text>
              {copiedField === 'orderId' && (
                <Text className="text-xs text-success">已复制</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => copyToClipboard(orderId, 'orderId')}
              className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
              activeOpacity={0.7}
            >
              <View className="flex-1">
                <Text className="text-sm text-textLight mb-1">订单号</Text>
                <Text className="text-lg font-bold text-text">{orderId}</Text>
              </View>
              <Icon name="copy" type="antdesign" size={wp(5)} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {orderDetail.corporationName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">租户名称</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.corporationName}</Text>
              </View>
            )}

            {orderDetail.buyer && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">购买人</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.buyer}</Text>
              </View>
            )}

            {orderDetail.accountName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">权益账户</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.accountName}</Text>
              </View>
            )}

            {orderDetail.serviceGoodsName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">服务</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.serviceGoodsName}</Text>
              </View>
            )}

            {orderDetail.serviceTypeName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">服务类型</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.serviceTypeName}</Text>
              </View>
            )}

            {orderDetail.buyTypeName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">交易类型</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.buyTypeName}</Text>
              </View>
            )}

            {orderDetail.buyNum !== undefined && orderDetail.buyNum !== null && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">购买数量</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.buyNum}</Text>
              </View>
            )}

            {orderDetail.orderCompleteTime && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">订单完成时间</Text>
                <Text className="text-sm text-text font-medium">{orderDetail.orderCompleteTime}</Text>
              </View>
            )}
          </View>

          {/* 金额信息卡片 */}
          {(orderDetail.price || orderDetail.orderAmount || orderDetail.actualAmount) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">金额信息</Text>
              </View>

              {orderDetail.price !== undefined && orderDetail.price !== null && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">单价</Text>
                  <Text className="text-sm text-text font-medium">
                    {currencyText} {orderDetail.price.toFixed(2)}
                  </Text>
                </View>
              )}

              {orderDetail.orderAmount !== undefined && orderDetail.orderAmount !== null && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">总价</Text>
                  <Text className="text-sm text-text font-medium">
                    {currencyText} {orderDetail.orderAmount.toFixed(2)}
                  </Text>
                </View>
              )}

              {/* 实付金额突出显示 */}
              {orderDetail.actualAmount !== undefined && orderDetail.actualAmount !== null && (
                <View className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-4 mt-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-semibold text-text">实付金额</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {currencyText} {orderDetail.actualAmount.toFixed(2)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* 支付信息卡片 */}
          {(orderDetail.paymentWayName ||
            orderDetail.trdPaymentId ||
            orderDetail.paymentChannelName ||
            orderDetail.payee) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">支付信息</Text>
              </View>

              {orderDetail.paymentWayName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">支付方式</Text>
                  <Text className="text-sm text-text font-medium">{orderDetail.paymentWayName}</Text>
                </View>
              )}

              {orderDetail.trdPaymentId && (
                <TouchableOpacity
                  onPress={() => copyToClipboard(orderDetail.trdPaymentId || '', 'paymentId')}
                  className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-sm text-textLight">支付单号</Text>
                  <View className="flex-row items-center">
                    <Text className="text-sm text-text font-medium mr-2">{orderDetail.trdPaymentId}</Text>
                    {copiedField === 'paymentId' ? (
                      <Icon name="check" type="antdesign" size={wp(4)} color={colors.success} />
                    ) : (
                      <Icon name="copy" type="antdesign" size={wp(4)} color={colors.primary} />
                    )}
                  </View>
                </TouchableOpacity>
              )}

              {orderDetail.paymentChannelName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">支付通道</Text>
                  <Text className="text-sm text-text font-medium">{orderDetail.paymentChannelName}</Text>
                </View>
              )}

              {orderDetail.payee && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款人</Text>
                  <Text className="text-sm text-text font-medium">{orderDetail.payee}</Text>
                </View>
              )}
            </View>
          )}

          {/* 状态信息卡片 */}
          {orderDetail.orderStatusName && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">状态信息</Text>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">订单状态</Text>
                <View
                  className="px-3 py-2 rounded-lg"
                  style={{ backgroundColor: statusColor.bg }}
                >
                  <Text
                    className="text-sm font-semibold"
                    style={{ color: statusColor.text }}
                  >
                    {orderDetail.orderStatusName}
                  </Text>
                </View>
              </View>

              {/* 添加订单进度指示器 */}
              {orderDetail.orderCompleteTime && (
                <View className="mt-4 pt-4 border-t border-gray-100">
                  <View className="flex-row items-center">
                    <View
                      className="w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: statusColor.text }}
                    />
                    <Text className="text-sm text-textLight">
                      完成时间：{formatTime(orderDetail.orderCompleteTime)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* 备注信息 */}
          {orderDetail.collectNotes && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">备注</Text>
              </View>

              <Text className="text-sm text-text">{orderDetail.collectNotes}</Text>
            </View>
          )}

          {/* 购买内容 */}
          {orderDetail.buyEquity && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">购买内容</Text>
              </View>

              <Text className="text-sm text-text">{orderDetail.buyEquity}</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
