/**
 * 订单卡片组件
 * 用于订单列表中展示单个订单信息
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { type OrderManagementItem } from '../../../../../api/order';
import { colors } from '../../../../../theme';

interface OrderCardProps {
  item: OrderManagementItem;
  onPress: () => void;
}

/**
 * 订单类型映射
 */
const orderTypeMap: Record<string | number, { label: string; color: string }> = {
  '1': { label: '客户采购', color: '#1890ff' },
  '2': { label: '销售组织采购', color: '#722ed1' },
  '3': { label: '权益充值', color: '#fa8c16' },
};

/**
 * 订单状态映射
 */
const orderStatusMap: Record<string | number, { label: string; color: string }> = {
  '0': { label: '待提交', color: colors.warning },
  '1': { label: '待审核', color: '#1890ff' },
  '2': { label: '执行中', color: colors.success },
  '3': { label: '已交付', color: '#52c41a' },
  '4': { label: '已取消', color: colors.textLight },
};

/**
 * 支付状态映射
 */
const payStatusMap: Record<string | number, { label: string; color: string }> = {
  '1': { label: '待支付', color: colors.warning },
  '2': { label: '部分支付', color: '#1890ff' },
  '3': { label: '全部支付', color: colors.success },
};

/**
 * 开票状态映射
 */
const invoiceStatusMap: Record<string | number, { label: string; color: string }> = {
  '1': { label: '未开票', color: colors.textLight },
  '2': { label: '已部分开票', color: '#1890ff' },
  '3': { label: '已全部开票', color: colors.success },
};

/**
 * 授权状态映射
 */
const authStatusMap: Record<string | number, { label: string; color: string }> = {
  '1': { label: '未授权', color: colors.textLight },
  '2': { label: '已部分授权', color: '#1890ff' },
  '3': { label: '已全部授权', color: colors.success },
};

/**
 * 发货状态映射
 */
const deliveryStatusMap: Record<string | number, { label: string; color: string }> = {
  '0': { label: '待发货', color: colors.warning },
  '1': { label: '无需发货', color: colors.textLight },
  '2': { label: '已部分发货', color: '#1890ff' },
  '3': { label: '已全部发货', color: colors.success },
};

/**
 * 订单来源映射
 */
const channelMap: Record<string | number, { label: string; color: string }> = {
  '1': { label: '纷享销客', color: '#1890ff' },
  '2': { label: 'Hubspot', color: '#ff7a45' },
  '3': { label: '合同导入', color: '#722ed1' },
  '4': { label: '本平台手动创建', color: colors.success },
  '5': { label: '报价单', color: '#fa8c16' },
};

/**
 * 渲染状态标签
 */
const StatusBadge: React.FC<{ status?: string | number; statusMap: Record<string | number, { label: string; color: string }> }> = ({
  status,
  statusMap,
}) => {
  const statusInfo = statusMap[status ?? ''] || statusMap[String(status)] || { label: '—', color: colors.textLight };

  return (
    <View className="rounded px-2 py-0.5" style={{ backgroundColor: `${statusInfo.color}20` }}>
      <Text className="text-xs font-medium" style={{ color: statusInfo.color }} numberOfLines={1}>
        {statusInfo.label}
      </Text>
    </View>
  );
};

/**
 * 订单卡片
 * 展示订单完整信息，包括订单号、客户、金额、状态等
 */
const OrderCard: React.FC<OrderCardProps> = ({ item, onPress }) => {
  // 格式化金额
  const formatAmount = (amount?: number | string, currency?: string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (num === undefined || num === null || isNaN(num)) return '¥0.00';
    const currencySymbol = currency === 'USD' ? '$' : '¥';
    return `${currencySymbol}${num.toFixed(2)}`;
  };

  // 格式化日期
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    // 处理 ISO 格式时间
    const normalized = dateStr.replace(' ', 'T').split('.')[0];
    const date = new Date(normalized);
    if (isNaN(date.getTime())) return dateStr;
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <TouchableOpacity
      className="bg-white rounded-xl px-4 py-3 mb-3 shadow-sm border border-gray-100"
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* 头部：订单号、订单类型、订单状态 */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1 flex-row items-center gap-2 mr-2">
          <Text className="text-base font-bold text-text" numberOfLines={1}>
            {String(item.orderNo || '—')}
          </Text>
          <StatusBadge status={item.orderType} statusMap={orderTypeMap} />
        </View>
        <StatusBadge status={item.status} statusMap={orderStatusMap} />
      </View>

      {/* 客户信息行 */}
      <View className="flex-row items-center mb-2">
        <Text className="text-sm text-textLight flex-1" numberOfLines={1}>
          {String(item.customerName || '—')}
        </Text>
        {item.salerName && (
          <Text className="text-xs text-textLight" numberOfLines={1}>
            销售: {String(item.salerName)}
          </Text>
        )}
      </View>

      {/* 金额、币种、产品数量 */}
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-lg font-bold text-primary" numberOfLines={1}>
          {formatAmount(item.reallyAmount, item.currency)}
        </Text>
        <View className="flex-row items-center gap-3">
          {item.currency && (
            <Text className="text-xs text-textLight">
              {String(item.currency)}
            </Text>
          )}
          {item.quantity !== undefined && item.quantity !== null && (
            <Text className="text-xs text-textLight">
              产品数: {Number(item.quantity)}
            </Text>
          )}
        </View>
      </View>

      {/* 关联合同编号 */}
      {item.contractCode && (
        <View className="flex-row items-center mb-2">
          <Text className="text-xs text-textLight" numberOfLines={1}>
            合同编号: {String(item.contractCode)}
          </Text>
        </View>
      )}

      {/* 多状态行：支付状态、开票状态、授权状态、发货状态 */}
      <View className="flex-row flex-wrap gap-1.5 mt-2 pt-2 border-t border-gray-100">
        <StatusBadge status={item.payStatus} statusMap={payStatusMap} />
        <StatusBadge status={item.invoiceStatus} statusMap={invoiceStatusMap} />
        <StatusBadge status={item.authStatus} statusMap={authStatusMap} />
        <StatusBadge status={item.deliveryStatus} statusMap={deliveryStatusMap} />
      </View>

      {/* 底部：创建时间、订单来源 */}
      <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-gray-100">
        <Text className="text-xs text-textLight">
          {formatDate(item.createTime)}
        </Text>
        <View className="flex-row items-center gap-2">
          {item.channel !== undefined && item.channel !== null && (
            <StatusBadge status={item.channel} statusMap={channelMap} />
          )}
        </View>
      </View>

      {/* 来源方ID（如果有） */}
      {item.externalOrderId && (
        <View className="flex-row items-center mt-1">
          <Text className="text-xs text-textLight" numberOfLines={1}>
            来源ID: {String(item.externalOrderId)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default OrderCard;