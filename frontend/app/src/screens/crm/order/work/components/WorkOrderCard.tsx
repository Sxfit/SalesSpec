/**
 * 工单卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { WorkOrder } from '../../../../../api/orderWork';

interface WorkOrderCardProps {
  item: WorkOrder;
  onPress: () => void;
}

function WorkOrderCard({ item, onPress }: WorkOrderCardProps) {
  const workOrderCode = (item as any).workOrderCode || (item as any).id || '未知申请单号';
  const corporationId = (item as any).corporationId || '';
  const buyer = (item as any).buyer || '';
  const accountName = (item as any).accountName || '';
  const serviceTypeName = (item as any).serviceTypeName || '';
  const serviceGoodsName = (item as any).serviceGoodsName || '';
  const buyNum = (item as any).buyNum || 0;
  const orderAmount = (item as any).orderAmount || 0;
  const actualAmount = (item as any).actualAmount || 0;
  const workOrderStatusName = (item as any).workOrderStatusName || '未知状态';
  const completeTime = (item as any).completeTime || '';
  const orderCode = (item as any).orderCode || '';

  // 格式化币种
  const equityCurrencyCO = (item as any).equityCurrencyCO;
  const currencyText = equityCurrencyCO
    ? `${equityCurrencyCO.text || ''}(${equityCurrencyCO.currencyCode || ''})`
    : '';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`工单：${workOrderCode}`}
    >
      <View className="relative z-10">
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            申请单号：{workOrderCode}
          </Text>
          {corporationId && (
            <Text className="text-xs text-textLight mt-1">租户ID：{corporationId}</Text>
          )}
        </View>

        {/* 工单信息 */}
        <View className="mb-2">
          {buyer && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">购买人：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{buyer}</Text>
            </View>
          )}
          {accountName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">权益账户：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{accountName}</Text>
            </View>
          )}
          {serviceTypeName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">服务类型：</Text>
              <Text className="text-sm text-text flex-1">{serviceTypeName}</Text>
            </View>
          )}
          {serviceGoodsName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">服务：</Text>
              <Text className="text-sm text-text flex-1">{serviceGoodsName}</Text>
            </View>
          )}
          {buyNum > 0 && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">购买数量：</Text>
              <Text className="text-sm text-text flex-1">{buyNum}</Text>
            </View>
          )}
          {completeTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">完成时间：</Text>
              <Text className="text-sm text-text flex-1">{completeTime}</Text>
            </View>
          )}
          {orderCode && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20">关联订单：</Text>
              <Text className="text-sm text-text flex-1">{orderCode}</Text>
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
        {workOrderStatusName && (
          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <Text className="text-xs text-textLight">工单状态</Text>
            <View className="bg-gray-100 px-2 py-1 rounded">
              <Text className="text-xs text-text font-medium">{workOrderStatusName}</Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(WorkOrderCard);
