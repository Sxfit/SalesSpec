/**
 * 门店详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import React, { useLayoutEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { Shop } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { getCountryName } from '../../../../utils/enumCache';

interface ShopDetailRouteParams {
  shopId?: string;
  id?: string;
  shop?: Shop; // 从列表传递过来的详情数据（必填）
}

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string | undefined): string => {
  if (!dateTime) return '—';
  try {
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateTime;
  }
};

/**
 * 获取店铺状态标签
 */
const getStoreStatusLabel = (status: string | undefined): string => {
  const statusMap: Record<string, string> = {
    ACTIVE: '营业中',
    INACTIVE: '停业',
    CLOSED: '已关闭',
  };
  return status ? statusMap[status] || status : '—';
};

/**
 * 获取店铺状态颜色
 */
const getStoreStatusColor = (status: string | undefined): string => {
  const colorMap: Record<string, string> = {
    ACTIVE: colors.success,
    INACTIVE: colors.warning,
    CLOSED: colors.error,
  };
  return status ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 获取经营模式标签
 */
const getOperationModeLabel = (mode: string | undefined): string => {
  const modeMap: Record<string, string> = {
    DIRECT: '直营',
    FRANCHISE: '加盟',
    PARTNER: '合作',
  };
  return mode ? modeMap[mode] || mode : '—';
};

const ShopDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">门店详情</Text>
  </View>
));

/**
 * 信息行组件
 */
interface InfoRowProps {
  label: string;
  value: string | number | undefined;
  valueColor?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value, valueColor }) => (
  <View className="flex-row items-start mb-3">
    <Text className="text-sm text-textLight w-24 flex-shrink-0">{label}</Text>
    <Text className={`text-sm flex-1 ${valueColor ? '' : 'text-text'}`} style={valueColor ? { color: valueColor } : undefined}>
      {value !== undefined && value !== null ? String(value) : '—'}
    </Text>
  </View>
);

export default function ShopDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ShopDetailRouteParams | undefined;
  const shop = params?.shop;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ShopDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  // 无数据状态
  if (!shop) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const statusLabel = getStoreStatusLabel(shop.storeStatus);
  const statusColor = getStoreStatusColor(shop.storeStatus);
  const operationModeLabel = getOperationModeLabel(shop.operationMode);

  // 国家/地区（从缓存获取国家名称）
  const countryName = shop.country ? getCountryName(shop.country, undefined) : undefined;

  // 构建地址信息
  const addressParts = [countryName, shop.city, shop.address1].filter(Boolean);
  const fullAddress = addressParts.length > 0 ? addressParts.join(' ') : undefined;

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: wp(4), paddingBottom: wp(8) }}
        showsVerticalScrollIndicator={false}
      >
        {/* 基本信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>
          
          <InfoRow label="门店名称" value={shop.name} />
          {shop.shopId && (
            <InfoRow label="门店ID" value={shop.shopId} />
          )}
          <InfoRow label="门店状态" value={statusLabel} valueColor={statusColor} />
          {shop.brandName && (
            <InfoRow label="品牌名称" value={shop.brandName} />
          )}
          {shop.operationMode && (
            <InfoRow label="经营模式" value={operationModeLabel} />
          )}
          {countryName && (
            <InfoRow label="国家/地区" value={countryName} />
          )}
          {shop.city && (
            <InfoRow label="城市/省份" value={shop.city} />
          )}
          {fullAddress && (
            <InfoRow label="详细地址" value={fullAddress} />
          )}
          {shop.timeZone && (
            <InfoRow label="时区" value={shop.timeZone} />
          )}
          {shop.onlineDate && (
            <InfoRow label="上线时间" value={formatDateTime(shop.onlineDate)} />
          )}
          {shop.lossState && (
            <InfoRow label="当前状态" value={shop.lossState} />
          )}
          {shop.lastActiveDate && (
            <InfoRow label="最后活跃" value={formatDateTime(shop.lastActiveDate)} />
          )}
        </View>
      </ScrollView>
    </GradientScreenContainer>
  );
}
