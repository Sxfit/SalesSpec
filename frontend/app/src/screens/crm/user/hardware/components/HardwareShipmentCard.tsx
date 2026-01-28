/**
 * 硬件发货卡片组件
 */
import { Badge } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { HardwareShipment } from '../../../../../api/hardwareShipment';
import { colors } from '../../../../../theme';
import { formatDateTime } from '../../../../../utils/date';

interface HardwareShipmentCardProps {
  item: HardwareShipment;
  onPress: () => void;
}

/**
 * 发货状态映射（数字类型）
 */
const shipmentStatusMap: Record<number, string> = {
  1: '待发货',
  2: '已发货',
  3: '已签收',
  4: '已取消',
};

/**
 * 发货方式映射（数字类型）
 */
const shipmentMethodMap: Record<number, string> = {
  1: '快递',
  2: '物流',
  3: '自提',
};

/**
 * 获取状态颜色
 */
const getStatusColor = (status?: number): string => {
  switch (status) {
    case 1: // 待发货
      return colors.warning;
    case 2: // 已发货
      return colors.info;
    case 3: // 已签收
      return colors.success;
    case 4: // 已取消
      return colors.textLight;
    default:
      return colors.textLight;
  }
};

/**
 * 获取状态文本
 */
const getStatusText = (status?: number | string): string => {
  if (status === undefined || status === null) return '—';
  const numStatus = typeof status === 'string' ? parseInt(status, 10) : status;
  if (isNaN(numStatus)) return String(status);
  return shipmentStatusMap[numStatus] || `状态${numStatus}`;
};

/**
 * 获取发货方式文本
 */
const getMethodText = (method?: number | string): string => {
  if (method === undefined || method === null) return '—';
  const numMethod = typeof method === 'string' ? parseInt(method, 10) : method;
  if (isNaN(numMethod)) return String(method);
  return shipmentMethodMap[numMethod] || `方式${numMethod}`;
};

/**
 * 组合电话号码（区号 + 号码）
 */
const formatPhone = (area?: string, phone?: string): string => {
  if (!phone) return '—';
  if (area && area !== '86') {
    return `+${area} ${phone}`;
  }
  return phone;
};

function HardwareShipmentCard({ item, onPress }: HardwareShipmentCardProps) {
  const shipmentNo = item.shipmentNo || '未知发货单号';
  const orderNo = item.orderNo || '';
  const status = typeof item.status === 'number' ? item.status : undefined;
  const shipmentMethod = typeof item.shipmentMethod === 'number' ? item.shipmentMethod : undefined;
  const receiverName = item.receiverName || '';
  const receiverPhone = formatPhone(item.receiverPhoneArea, item.receiverPhone);
  const partyAName = item.partyAName || '';
  const createdUser = item.createdUser || '';
  const handlerUser = item.handlerUser || '';
  const logisticsCompany = item.logisticsCompany ? String(item.logisticsCompany) : '';
  const logisticsNo = item.logisticsNo || '';
  const createdTime = item.createdTime ? formatDateTime(item.createdTime) : '';
  const shipmentTime = item.shipmentTime ? formatDateTime(item.shipmentTime) : '';
  const receiveDate = item.receiveDate ? formatDateTime(item.receiveDate) : '';

  const statusText = getStatusText(status);
  const methodText = getMethodText(shipmentMethod);
  const statusColor = getStatusColor(status);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`发货单：${shipmentNo}`}
    >
      <View className="relative z-10">
        {/* 标题和状态 */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
              {shipmentNo}
            </Text>
            {orderNo && <Text className="text-xs text-textLight mt-1">订单号：{orderNo}</Text>}
          </View>
          {status !== undefined && (
            <Badge
              value={statusText}
              badgeStyle={{
                backgroundColor: statusColor,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
              textStyle={{
                fontSize: 11,
                fontWeight: '600',
                color: colors.white,
              }}
            />
          )}
        </View>

        {/* 基本信息 */}
        <View className="mb-2">
          {partyAName && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">采购方名称：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {partyAName}
              </Text>
            </View>
          )}
          {receiverName && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">收货人：</Text>
              <Text className="text-sm text-text flex-1">{receiverName}</Text>
            </View>
          )}
          {receiverPhone && receiverPhone !== '—' && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">收货电话：</Text>
              <Text className="text-sm text-text flex-1">{receiverPhone}</Text>
            </View>
          )}
          {methodText && methodText !== '—' && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">发货方式：</Text>
              <Text className="text-sm text-text flex-1">{methodText}</Text>
            </View>
          )}
        </View>

        {/* 物流信息 */}
        {(logisticsCompany || logisticsNo) && (
          <View className="mb-2 pt-2 border-t border-gray-100">
            {logisticsCompany && (
              <View className="flex-row items-center mb-1.5">
                <Text className="text-xs text-textLight w-20">物流公司：</Text>
                <Text className="text-sm text-text flex-1" numberOfLines={1}>
                  {logisticsCompany}
                </Text>
              </View>
            )}
            {logisticsNo && (
              <View className="flex-row items-center mb-1.5">
                <Text className="text-xs text-textLight w-20">物流单号：</Text>
                <Text className="text-sm text-text flex-1" numberOfLines={1}>
                  {logisticsNo}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 时间信息 */}
        <View className="mb-2 pt-2 border-t border-gray-100">
          {createdTime && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{createdTime}</Text>
            </View>
          )}
          {createdUser && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">创建人：</Text>
              <Text className="text-sm text-text flex-1">{createdUser}</Text>
            </View>
          )}
          {handlerUser && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">经办人：</Text>
              <Text className="text-sm text-text flex-1">{handlerUser}</Text>
            </View>
          )}
          {shipmentTime && (
            <View className="flex-row items-center mb-1.5">
              <Text className="text-xs text-textLight w-20">发货时间：</Text>
              <Text className="text-sm text-text flex-1">{shipmentTime}</Text>
            </View>
          )}
          {receiveDate && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-20">签收时间：</Text>
              <Text className="text-sm text-text flex-1">{receiveDate}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(HardwareShipmentCard);
