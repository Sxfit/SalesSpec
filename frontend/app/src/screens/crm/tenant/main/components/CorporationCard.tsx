/**
 * 租户卡片组件
 * 优化后的UI设计，提供更好的视觉效果和用户体验
 */
import { Icon } from '@rneui/themed';
import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { Corporation } from '../../../../../api/tenant';
import { colors } from '../../../../../theme';
import { formatDateTime } from '../../../../../utils/date';

interface CorporationCardProps {
  item: Corporation;
  onPress: () => void;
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
 * 同步状态配置
 */
const SYNC_STATUS_CONFIG: Record<number, { label: string; color: string; bgColor: string }> = {
  0: { label: '待同步', color: '#FAAD14', bgColor: '#FFFBE6' },
  1: { label: '已同步', color: colors.success, bgColor: '#E8F5E9' },
  2: { label: '同步失败', color: colors.error, bgColor: '#FFEAEA' },
};

/**
 * 审批状态配置
 */
const APPROVAL_STATUS_CONFIG: Record<number, { label: string; color: string; bgColor: string }> = {
  0: { label: '待审批', color: '#FAAD14', bgColor: '#FFFBE6' },
  1: { label: '已审批', color: colors.success, bgColor: '#E8F5E9' },
  2: { label: '已拒绝', color: colors.error, bgColor: '#FFEAEA' },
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
 * 解析地址 JSON 字符串
 */
const parseAddress = (addressStr?: string): string => {
  if (!addressStr) return '';
  try {
    const address = JSON.parse(addressStr) as Record<string, string>;
    const parts: string[] = [];
    if (address.l1Label) parts.push(address.l1Label);
    else if (address.adminDivL1) parts.push(address.adminDivL1);
    if (address.l2Label) parts.push(address.l2Label);
    else if (address.adminDivL2) parts.push(address.adminDivL2);
    if (address.street) parts.push(address.street);
    return parts.length > 0 ? parts.join(' · ') : addressStr;
  } catch {
    return addressStr;
  }
};

function CorporationCard({ item, onPress }: CorporationCardProps) {
  // 租户名称
  const corporationName = item.corporationName || item.name || '未知租户';
  // 租户编码
  const corporationCode = item.corporationCode || item.code || '';
  // OM ID
  const omId = item.omId || '';
  // 服务类型
  const serviceTypeConfig = item.serviceType ? SERVICE_TYPE_CONFIG[item.serviceType] : null;
  // 启用状态
  const enableStatusConfig = item.enableStatus ? ENABLE_STATUS_CONFIG[item.enableStatus] : null;
  // 同步状态
  const syncStatusConfig = item.syncStatus ? SYNC_STATUS_CONFIG[item.syncStatus] : null;
  // 审批状态
  const approvalStatusConfig = item.approvalStatus ? APPROVAL_STATUS_CONFIG[item.approvalStatus] : null;
  // 区域配置
  const regionConfig = item.region ? REGION_CONFIG[item.region] : null;
  // 主要国家
  const primaryCountry = item.primaryCountry || '';
  // 创建时间
  const createdTime = item.createdTime || '';
  // 客户名称
  const customerName = item.customerName || '';
  // 销售名称
  const salerName = item.salerName || '';
  // 销售组织
  const salerOrgName = item.salerOrgName || '';
  // 地址
  const address = item.address && typeof item.address === 'string' ? parseAddress(item.address) : '';

  // 是否显示徽章区域
  const showBadges = serviceTypeConfig || enableStatusConfig || syncStatusConfig || approvalStatusConfig;

  // 渲染状态徽章
  const renderBadge = useMemo(() => {
    const badges: React.ReactNode[] = [];

    if (serviceTypeConfig) {
      badges.push(
        <View
          key="serviceType"
          style={{ backgroundColor: serviceTypeConfig.bgColor }}
          className="px-2 py-0.5 rounded-md mr-2"
        >
          <Text style={{ color: serviceTypeConfig.color }} className="text-xs font-medium">
            {serviceTypeConfig.label}
          </Text>
        </View>,
      );
    }

    if (enableStatusConfig) {
      badges.push(
        <View
          key="enableStatus"
          style={{ backgroundColor: enableStatusConfig.bgColor }}
          className="px-2 py-0.5 rounded-md mr-2"
        >
          <Text style={{ color: enableStatusConfig.color }} className="text-xs font-medium">
            {enableStatusConfig.label}
          </Text>
        </View>,
      );
    }

    if (syncStatusConfig) {
      badges.push(
        <View
          key="syncStatus"
          style={{ backgroundColor: syncStatusConfig.bgColor }}
          className="px-2 py-0.5 rounded-md mr-2"
        >
          <Text style={{ color: syncStatusConfig.color }} className="text-xs font-medium">
            {syncStatusConfig.label}
          </Text>
        </View>,
      );
    }

    if (approvalStatusConfig) {
      badges.push(
        <View
          key="approvalStatus"
          style={{ backgroundColor: approvalStatusConfig.bgColor }}
          className="px-2 py-0.5 rounded-md"
        >
          <Text style={{ color: approvalStatusConfig.color }} className="text-xs font-medium">
            {approvalStatusConfig.label}
          </Text>
        </View>,
      );
    }

    return badges;
  }, [serviceTypeConfig, enableStatusConfig, syncStatusConfig, approvalStatusConfig]);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-2xl mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`租户：${corporationName}`}
    >
      {/* 顶部区域 - 租户名称和操作箭头 */}
      <View className="flex-row items-center justify-between p-4 pb-2">
        <View className="flex-1 pr-2">
          <Text className="text-base font-bold text-text leading-tight" numberOfLines={2}>
            {corporationName}
          </Text>
          {(corporationCode || omId) && (
            <View className="flex-row items-center mt-1.5">
              {omId && (
                <View className="flex-row items-center bg-gray-100 rounded px-1.5 py-0.5 mr-2">
                  <Text className="text-xs text-textLight">ID: {omId}</Text>
                </View>
              )}
              {corporationCode && (
                <Text className="text-xs text-textLight" numberOfLines={1}>
                  编码: {corporationCode}
                </Text>
              )}
            </View>
          )}
        </View>
        <Icon name="chevron-right" type="entypo" size={wp(5)} color="#CCCCCC" />
      </View>

      {/* 标签区域 */}
      {showBadges && <View className="flex-row items-center px-4 pb-2">{renderBadge}</View>}

      {/* 分割线 */}
      <View className="border-t border-gray-100 mx-4" />

      {/* 信息区域 */}
      <View className="p-4 pt-3">
        {/* 第一行：区域+国家 */}
        {(regionConfig || primaryCountry) && (
          <View className="flex-row items-center mb-2">
            {regionConfig && (
              <View
                style={{ backgroundColor: `${regionConfig.color}15` }}
                className="px-2 py-0.5 rounded"
              >
                <Text style={{ color: regionConfig.color }} className="text-xs font-medium">
                  {regionConfig.label}
                </Text>
              </View>
            )}
            {primaryCountry && regionConfig && <Text className="text-gray-300 mx-1">|</Text>}
            {primaryCountry && (
              <Text className="text-sm text-textLight" numberOfLines={1}>
                {primaryCountry}
              </Text>
            )}
          </View>
        )}

        {/* 客户和销售人员 */}
        {(customerName || salerName) && (
          <View className="flex-row items-center mb-2">
            {customerName && (
              <View className="flex-row items-center flex-1">
                <Icon
                  name="account-box-multiple"
                  type="material-community"
                  size={wp(3.5)}
                  color={colors.textLight}
                />
                <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
                  {customerName}
                </Text>
              </View>
            )}
            {salerName && (
              <View className="flex-row items-center flex-1 ml-4">
                <Icon
                  name="account-tie"
                  type="material-community"
                  size={wp(3.5)}
                  color={colors.textLight}
                />
                <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
                  {salerName}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 销售组织 */}
        {salerOrgName && (
          <View className="flex-row items-center mb-2">
            <Icon name="domain" type="material-community" size={wp(3.5)} color={colors.textLight} />
            <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
              {salerOrgName}
            </Text>
          </View>
        )}

        {/* 地址 */}
        {address && (
          <View className="flex-row items-start mb-2">
            <Icon
              name="map-marker"
              type="material-community"
              size={wp(3.5)}
              color={colors.textLight}
            />
            <Text className="text-sm text-textLight ml-1.5 flex-1" numberOfLines={2}>
              {address}
            </Text>
          </View>
        )}

        {/* 创建时间 */}
        {createdTime && (
          <View className="flex-row items-center mt-1">
            <Icon
              name="clock-outline"
              type="material-community"
              size={wp(3.5)}
              color={colors.textLight}
            />
            <Text className="text-xs text-textLight ml-1.5">
              创建于 {formatDateTime(createdTime)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default memo(CorporationCard);
