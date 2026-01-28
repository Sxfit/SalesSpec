/**
 * 订单详情卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { OrderDetail } from '../../../../../api/orderDetail';

interface OrderDetailCardProps {
  item: OrderDetail;
  onPress: () => void;
}

function OrderDetailCard({ item, onPress }: OrderDetailCardProps) {
  const orderId = item.orderId || '未知订单';
  const corporationName = item.corporationName || '未知租户';
  const orderStatusName = item.orderStatusName || '未知状态';
  const orderAmount = item.orderAmount || 0;
  const actualAmount = item.actualAmount || 0;
  const orderCompleteTime = item.orderCompleteTime || '';
  const serviceGoodsName = item.serviceGoodsName || '';
  const buyTypeName = item.buyTypeName || '';

  // 格式化币种
  const currencyText = item.equityCurrencyCO
    ? `${item.equityCurrencyCO.text || ''}(${item.equityCurrencyCO.currencyCode || ''})`
    : '';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`订单：${orderId}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            订单号：{orderId}
          </Text>
          {corporationName && (
            <Text className="text-xs text-textLight mt-1">租户：{corporationName}</Text>
          )}
        </View>

        {/* 订单信息 */}
        <View className="mb-2">
          {serviceGoodsName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">服务：</Text>
              <Text className="text-sm text-text flex-1">{serviceGoodsName}</Text>
            </View>
          )}
          {buyTypeName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">交易类型：</Text>
              <Text className="text-sm text-text flex-1">{buyTypeName}</Text>
            </View>
          )}
          {orderCompleteTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">完成时间：</Text>
              <Text className="text-sm text-text flex-1">{orderCompleteTime}</Text>
            </View>
          )}
        </View>

        {/* 金额信息 */}
        {(orderAmount > 0 || actualAmount > 0) && (
          <View className="mb-2 pt-2 border-t border-gray-100">
            {orderAmount > 0 && (
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-xs text-textLight">总价：</Text>
                <Text className="text-sm font-semibold text-text">
                  {currencyText} {orderAmount.toFixed(2)}
                </Text>
              </View>
            )}
            {actualAmount > 0 && (
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-textLight">实付金额：</Text>
                <Text className="text-sm font-semibold text-primary">
                  {currencyText} {actualAmount.toFixed(2)}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 状态 */}
        {orderStatusName && (
          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <Text className="text-xs text-textLight">订单状态</Text>
            <View className="bg-gray-100 px-2 py-1 rounded">
              <Text className="text-xs text-text font-medium">{orderStatusName}</Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(OrderDetailCard);
