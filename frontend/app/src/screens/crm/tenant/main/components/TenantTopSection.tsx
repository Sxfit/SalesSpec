/**
 * 租户顶部信息区域组件
 * 显示租户的基本信息和状态
 * 优化后的UI设计，适配移动端
 */
import { Button, Icon } from '@rneui/themed';
import React from 'react';
import { Text, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { CorporationDetail } from '../../../../../api/tenant';
import { colors } from '../../../../../theme';
import { formatDateTime } from '../../../../../utils/date';

interface TenantTopSectionProps {
  corporationDetail: CorporationDetail | null;
  editable?: boolean;
  onEdit?: () => void;
  onTrialConversion?: () => void;
}

/**
 * 服务类型配置
 */
const SERVICE_TYPE_CONFIG: Record<number, { label: string; color: string; bgColor: string }> = {
  1: { label: '正式', color: colors.success, bgColor: '#E8F5E9' },
  2: { label: '试用', color: '#1890FF', bgColor: '#E6F7FF' },
  3: { label: '测试', color: colors.warning, bgColor: '#FFF7E6' },
};

/**
 * 启用状态配置
 */
const ENABLE_STATUS_CONFIG: Record<number, { label: string; color: string; bgColor: string }> = {
  1: { label: '正常', color: colors.success, bgColor: '#E8F5E9' },
  2: { label: '停用', color: colors.error, bgColor: '#FFEAEA' },
};

/**
 * 区域标签配置
 */
const REGION_CONFIG: Record<string, { label: string; color: string }> = {
  CN: { label: '中国', color: '#FF6B6B' },
  SEA: { label: '东南亚', color: '#4ECDC4' },
  EU: { label: '欧洲', color: '#45B7D1' },
  US: { label: '美国', color: '#96CEB4' },
};

/**
 * 租户类型映射
 */
const TENANT_TYPE_MAP: Record<number, string> = {
  1: '代理',
  2: '直营',
};

/**
 * 租户顶部信息区域组件
 */
export default function TenantTopSection({
  corporationDetail,
  editable = false,
  onEdit,
  onTrialConversion,
}: TenantTopSectionProps) {
  if (!corporationDetail) {
    return null;
  }

  const serviceTypeConfig = corporationDetail.serviceType
    ? SERVICE_TYPE_CONFIG[corporationDetail.serviceType]
    : null;

  const enableStatusConfig = corporationDetail.enableStatus
    ? ENABLE_STATUS_CONFIG[corporationDetail.enableStatus]
    : null;

  const regionConfig = corporationDetail.region ? REGION_CONFIG[corporationDetail.region] : null;

  const tenantType = (corporationDetail as any)?.groupCustomerType
    ? TENANT_TYPE_MAP[(corporationDetail as any).groupCustomerType] || ''
    : '';

  const isTrialTenant = corporationDetail.serviceType === 2;


  return (
    <View className="bg-white rounded-2xl mb-4 shadow-sm border border-gray-50 overflow-hidden">
      {/* 标题区域 */}
      <View className="p-4 pb-2">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-xl font-bold text-text leading-tight" numberOfLines={2}>
              {corporationDetail.corporationName || '未知租户'}
            </Text>
            {corporationDetail.corporationCode && (
              <View className="flex-row items-center mt-2">
                <Icon name="identifier" type="material-community" size={wp(3.5)} color={colors.textLight} />
                <Text className="text-sm text-textLight ml-1">
                  编码: {corporationDetail.corporationCode}
                </Text>
              </View>
            )}
          </View>

          {/* 操作按钮 */}
          <View className="flex-row items-center">
            {isTrialTenant && onTrialConversion && (
              <Button
                title="试用转正"
                onPress={onTrialConversion}
                buttonStyle={{
                  backgroundColor: colors.primary,
                  borderRadius: wp(2),
                  paddingHorizontal: wp(3),
                  paddingVertical: wp(2),
                }}
                titleStyle={{ fontSize: wp(3), fontWeight: '500' }}
                icon={{
                  name: 'swap-horiz',
                  type: 'material-community',
                  size: wp(4),
                  color: '#fff',
                }}
              />
            )}
          </View>
        </View>
      </View>

      {/* 状态标签行 */}
      <View className="flex-row items-center px-4 py-3 border-t border-gray-50">
        {enableStatusConfig && (
          <View
            style={{ backgroundColor: enableStatusConfig.bgColor }}
            className="px-3 py-1 rounded-full mr-2"
          >
            <Text
              style={{ color: enableStatusConfig.color }}
              className="text-xs font-semibold"
            >
              {enableStatusConfig.label}
            </Text>
          </View>
        )}
        {serviceTypeConfig && (
          <View
            style={{ backgroundColor: serviceTypeConfig.bgColor }}
            className="px-3 py-1 rounded-full mr-2"
          >
            <Text
              style={{ color: serviceTypeConfig.color }}
              className="text-xs font-semibold"
            >
              {serviceTypeConfig.label}
            </Text>
          </View>
        )}
        {regionConfig && (
          <View
            style={{ backgroundColor: `${regionConfig.color}15` }}
            className="px-3 py-1 rounded-full mr-2"
          >
            <Text style={{ color: regionConfig.color }} className="text-xs font-semibold">
              {regionConfig.label}
            </Text>
          </View>
        )}
        {tenantType && (
          <View className="px-3 py-1 rounded-full bg-gray-100">
            <Text className="text-xs font-semibold text-gray-600">{tenantType}</Text>
          </View>
        )}
      </View>

      {/* 基本信息区域 */}
      <View className="px-4 py-3 border-t border-gray-50">
        {/* 租户ID行 */}
        <View className="flex-row items-center justify-between py-2">
          <View className="flex-row items-center">
            <Icon name="identifier" type="material-community" size={wp(4)} color={colors.textLight} />
            <Text className="text-sm text-textLight ml-2">租户ID</Text>
          </View>
          <Text className="text-sm text-text font-medium">
            {(corporationDetail as any)?.omId && (corporationDetail as any).omId !== '0'
              ? (corporationDetail as any).omId
              : '—'}
          </Text>
        </View>

        {/* 销售组织和客户 */}
        {(corporationDetail as any)?.salerOrgName || (corporationDetail as any)?.customerName ? (
          <View className="flex-row items-center justify-between py-2 border-t border-gray-50">
            <View className="flex-row items-center flex-1">
              <Icon name="domain" type="material-community" size={wp(4)} color={colors.textLight} />
              <Text className="text-sm text-textLight ml-2 flex-1" numberOfLines={1}>
                销售组织 / 客户
              </Text>
            </View>
            <Text className="text-sm text-text font-medium text-right flex-1" numberOfLines={2}>
              {(corporationDetail as any)?.salerOrgName && (corporationDetail as any).customerName
                ? `${(corporationDetail as any).salerOrgName} · ${(corporationDetail as any).customerName}`
                : (corporationDetail as any)?.salerOrgName || (corporationDetail as any)?.customerName || '—'}
            </Text>
          </View>
        ) : null}

        {/* 销售人员 */}
        {(corporationDetail as any)?.salerName ? (
          <View className="flex-row items-center justify-between py-2 border-t border-gray-50">
            <View className="flex-row items-center">
              <Icon name="account" type="material-community" size={wp(4)} color={colors.textLight} />
              <Text className="text-sm text-textLight ml-2">销售人员</Text>
            </View>
            <Text className="text-sm text-text font-medium">
              {(corporationDetail as any).salerName}
            </Text>
          </View>
        ) : null}

        {/* 试用截止时间 */}
        {isTrialTenant && corporationDetail.expirationTime ? (
          <View className="flex-row items-center justify-between py-2 border-t border-gray-50">
            <View className="flex-row items-center">
              <Icon name="clock-alert" type="material-community" size={wp(4)} color={colors.warning} />
              <Text className="text-sm text-warning ml-2">试用截止</Text>
            </View>
            <Text className="text-sm text-warning font-medium">
              {formatDateTime(corporationDetail.expirationTime)}
            </Text>
          </View>
        ) : null}

        {/* 开户时间 */}
        {corporationDetail.accountOpeningTime ? (
          <View className="flex-row items-center justify-between py-2 border-t border-gray-50">
            <View className="flex-row items-center">
              <Icon name="calendar-plus" type="material-community" size={wp(4)} color={colors.textLight} />
              <Text className="text-sm text-textLight ml-2">开户时间</Text>
            </View>
            <Text className="text-sm text-text font-medium">
              {formatDateTime(corporationDetail.accountOpeningTime)}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
