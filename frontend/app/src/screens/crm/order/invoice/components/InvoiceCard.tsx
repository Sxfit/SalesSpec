/**
 * 发票卡片组件（开票记录）
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { Invoice } from '../../../../../api/invoice';
import { colors } from '../../../../../theme';
import { formatAmount } from '../../../../../utils/enumCache';
import { formatDateTime } from '../../../../../utils/date';

interface InvoiceCardProps {
  item: Invoice;
  onPress: () => void;
}

/**
 * 开票状态映射
 */
const invoiceStatusMap: Record<number, { label: string; color: string }> = {
  1: { label: '待审核', color: colors.warning },
  2: { label: '开票中', color: colors.info },
  3: { label: '开票完成', color: colors.success },
  4: { label: '已红冲', color: colors.textLight },
  5: { label: '开票失败', color: colors.error },
};

/**
 * 开票方式映射
 */
const invoiceMethodMap: Record<string, string> = {
  system: '系统开具',
  external: '外部开具',
};

/**
 * 开票类型映射
 */
const invoiceTypeMap: Record<string, string> = {
  domestic: '国内发票',
  overseas: '海外发票',
};

function InvoiceCard({ item, onPress }: InvoiceCardProps) {
  const invoiceNo = item.invoiceNo || '—';
  const orderNo = item.orderNo || '—';
  const invoiceMethod = item.invoiceMethod ? invoiceMethodMap[item.invoiceMethod] || item.invoiceMethod : '—';
  const invoiceType = item.invoiceType ? invoiceTypeMap[item.invoiceType] || item.invoiceType : '—';
  const statusInfo = item.status ? invoiceStatusMap[item.status] : undefined;
  const invoiceAmount = item.invoiceAmount;
  const currency = item.currency || 'CNY';
  const createdTime = item.createdTime ? formatDateTime(item.createdTime) : '—';
  const completeTime = item.completeTime ? formatDateTime(item.completeTime) : null;
  const buyerTitle = item.buyerTitle || '—';
  const failureMessage = item.failureMessage;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`开票记录：${invoiceNo}`}
    >
      <View className="relative z-10">
        {/* 标题区域 */}
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {invoiceNo}
          </Text>
          {orderNo !== '—' && (
            <Text className="text-xs text-textLight mt-1">关联订单：{orderNo}</Text>
          )}
        </View>

        {/* 详细信息 */}
        <View className="mb-2">
          {buyerTitle !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">购买方：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{buyerTitle}</Text>
            </View>
          )}
          {invoiceMethod !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">开票方式：</Text>
              <Text className="text-sm text-text flex-1">{invoiceMethod}</Text>
            </View>
          )}
          {invoiceType !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">开票类型：</Text>
              <Text className="text-sm text-text flex-1">{invoiceType}</Text>
            </View>
          )}
          {createdTime !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{createdTime}</Text>
            </View>
          )}
          {completeTime && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">完成时间：</Text>
              <Text className="text-sm text-text flex-1">{completeTime}</Text>
            </View>
          )}
        </View>

        {/* 金额信息 */}
        {invoiceAmount !== undefined && invoiceAmount !== null && (
          <View className="mb-2 pt-2 border-t border-gray-100">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs text-textLight">开票金额：</Text>
              <Text className="text-sm font-semibold text-primary">
                {currency} {formatAmount(invoiceAmount)}
              </Text>
            </View>
          </View>
        )}

        {/* 状态和失败消息 */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          <View className="flex-row items-center flex-wrap flex-1">
            {statusInfo && (
              <View
                className="px-2 py-1 rounded mr-2 mb-1"
                style={{ backgroundColor: statusInfo.color + '20' }}
              >
                <Text className="text-xs font-medium" style={{ color: statusInfo.color }}>
                  {statusInfo.label}
                </Text>
              </View>
            )}
            {failureMessage && (
              <View className="flex-1">
                <Text className="text-xs text-error" numberOfLines={2}>
                  {failureMessage}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(InvoiceCard);
