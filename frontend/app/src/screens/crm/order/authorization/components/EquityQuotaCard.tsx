/**
 * 权益额度卡片组件
 * 用于展示授权管理列表中的单个权益额度记录
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { EquityQuota } from '../../../../../api/authorization';
import { colors } from '../../../../../theme';
import { formatDate, formatDateTime } from '../../../../../utils/date';
import { getCountryName } from '../../../../../utils/enumCache';

interface EquityQuotaCardProps {
  item: EquityQuota;
  onPress: () => void;
}

/**
 * 授权状态映射
 */
const statusMap: Record<number, { label: string; color: string }> = {
  1: { label: '已授权', color: colors.success },
  2: { label: '过期停用', color: colors.error },
  3: { label: '待续期', color: colors.warning },
  4: { label: '未授权', color: colors.textLight },
  5: { label: '过期缓冲期', color: colors.info },
};

/**
 * 实体类型映射
 */
const principalTypeMap: Record<string, string> = {
  SHOP: '店铺',
  CORPORATION: '租户',
  DC: '配送中心',
  MINI_PROGRAM: '小程序',
};

/**
 * 租户类型映射
 */
const tenantTypeMap: Record<number, string> = {
  1: '正式',
  2: '试用',
  3: '测试',
};

/**
 * 计费类型映射
 */
const billingTypeMap: Record<string, string> = {
  PACK_YEAR_MONTH: '包年/月',
  QUANTITY: '按量',
  ONCE: '一次性',
};

function EquityQuotaCard({ item, onPress }: EquityQuotaCardProps) {
  const tenantId = item.tenantId || '—';
  const tenantName = item.tenantName || '—';
  const principalType = item.principalType ? principalTypeMap[item.principalType] || item.principalType : '—';
  const principalUid = item.principalUid || '—';
  const principalName = item.principalName || '—';
  const salerOrgName = item.salerOrgName || '—';
  const productCategory = item.productCategory || '—';
  const productName = item.productName || '—';
  const productCode = item.productCode || '—';
  const statusInfo = item.status ? statusMap[item.status] : undefined;
  const activeDate = item.activeDate ? formatDate(item.activeDate) : '—';
  const expireDate = item.expireDate ? formatDate(item.expireDate) : '—';
  const remainingDays = item.remainingDays || '—';
  const region = item.region || '—';
  const tenantType = item.tenantType ? tenantTypeMap[item.tenantType] || '—' : '—';
  const tenantTypeName = item.tenantTypeName || tenantType;
  // 国家（从缓存获取国家名称）
  const country = getCountryName(item.country);
  const bindAmount = item.bindAmount;
  const billingType = item.billingType ? billingTypeMap[item.billingType] || item.billingType : '—';
  const createTime = item.createTime ? formatDateTime(item.createTime) : '—';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`权益额度：${tenantName}`}
    >
      <View className="relative z-10">
        {/* 标题区域 */}
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={1}>
            {tenantName}
          </Text>
          {tenantId !== '—' && (
            <Text className="text-xs text-textLight mt-1">租户ID：{tenantId}</Text>
          )}
        </View>

        {/* 详细信息 */}
        <View className="mb-2">
          {productName !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">产品名称：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{productName}</Text>
            </View>
          )}
          {productCategory !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">产品分类：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{productCategory}</Text>
            </View>
          )}
          {productCode !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">产品编号：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{productCode}</Text>
            </View>
          )}
          {principalType !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">实体类型：</Text>
              <Text className="text-sm text-text flex-1">{principalType}</Text>
            </View>
          )}
          {principalUid !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">实体ID：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{principalUid}</Text>
            </View>
          )}
          {principalName && principalName !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">实体名称：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{principalName}</Text>
            </View>
          )}
          {salerOrgName !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">销售组织：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>{salerOrgName}</Text>
            </View>
          )}
          {tenantTypeName !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">租户类型：</Text>
              <Text className="text-sm text-text flex-1">{tenantTypeName}</Text>
            </View>
          )}
          {region !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">区域：</Text>
              <Text className="text-sm text-text flex-1">{region}</Text>
            </View>
          )}
          {country !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">国家：</Text>
              <Text className="text-sm text-text flex-1">{country}</Text>
            </View>
          )}
          {activeDate !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">激活时间：</Text>
              <Text className="text-sm text-text flex-1">{activeDate}</Text>
            </View>
          )}
          {expireDate !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">到期时间：</Text>
              <Text className="text-sm text-text flex-1">{expireDate}</Text>
            </View>
          )}
          {remainingDays !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">剩余天数：</Text>
              <Text className="text-sm text-text flex-1">{remainingDays} 天</Text>
            </View>
          )}
          {bindAmount !== undefined && bindAmount !== null && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">绑定数量：</Text>
              <Text className="text-sm text-text flex-1">{bindAmount}</Text>
            </View>
          )}
          {billingType !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">计费类型：</Text>
              <Text className="text-sm text-text flex-1">{billingType}</Text>
            </View>
          )}
          {createTime !== '—' && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-24 flex-shrink-0">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{createTime}</Text>
            </View>
          )}
        </View>

        {/* 状态信息 */}
        {statusInfo && (
          <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
            <View className="flex-row items-center">
              <View
                className="px-2 py-1 rounded"
                style={{ backgroundColor: statusInfo.color + '20' }}
              >
                <Text className="text-xs font-medium" style={{ color: statusInfo.color }}>
                  {statusInfo.label}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(EquityQuotaCard);

