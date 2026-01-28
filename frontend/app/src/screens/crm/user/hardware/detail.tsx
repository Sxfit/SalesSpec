/**
 * 硬件发货详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { hardwareShipmentApi, type HardwareShipment, type ShipmentListItem } from '../../../../api/hardwareShipment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDate, formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface HardwareShipmentDetailRouteParams {
  shipmentId?: string;
  id?: string;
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
 * 获取发货状态颜色
 */
const getShipmentStatusColor = (status?: number): string => {
  if (status === undefined) return colors.textLight;
  const colorMap: Record<number, string> = {
    1: colors.warning,    // 待发货 - 橙色
    2: colors.primary,    // 已发货 - 主色
    3: colors.success,    // 已签收 - 绿色
    4: colors.error,      // 已取消 - 红色
  };
  return colorMap[status] || colors.textLight;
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
 * 商品类型映射
 */
const productTypeMap: Record<number, string> = {
  1: 'SaaS软件',
  2: '实物硬件',
  3: '服务',
};

/**
 * 解析收货地址
 */
const parseReceiverAddress = (address?: string | { type?: string; value?: string; null?: boolean }): string => {
  if (!address) return '—';
  
  // 如果是字符串，直接返回
  if (typeof address === 'string') {
    try {
      // 尝试解析JSON字符串
      const parsed = JSON.parse(address);
      if (parsed && typeof parsed === 'object') {
        return formatAddressFromObject(parsed);
      }
      return address;
    } catch {
      return address;
    }
  }
  
  // 如果是对象，提取value字段
  if (typeof address === 'object' && address.value) {
    try {
      const addressData = typeof address.value === 'string' ? JSON.parse(address.value) : address.value;
      if (addressData && typeof addressData === 'object') {
        return formatAddressFromObject(addressData);
      }
      return String(address.value);
    } catch {
      return String(address.value);
    }
  }
  
  return '—';
};

/**
 * 从地址对象格式化地址字符串
 */
const formatAddressFromObject = (addressData: any): string => {
  if (!addressData || typeof addressData !== 'object') return '—';
  
  const parts: string[] = [];
  
  // 处理地址格式数组
  if (addressData.addressFormat && Array.isArray(addressData.addressFormat)) {
    addressData.addressFormat.forEach((item: any) => {
      if (item && item.value && item.valid !== false) {
        parts.push(item.value);
      }
    });
  }
  
  // 如果没有从addressFormat获取到，尝试从其他字段获取
  if (parts.length === 0) {
    if (addressData.l1Label || addressData.adminDivL1) parts.push(addressData.l1Label || addressData.adminDivL1);
    if (addressData.l2Label || addressData.adminDivL2) parts.push(addressData.l2Label || addressData.adminDivL2);
    if (addressData.l3Label || addressData.adminDivL3) parts.push(addressData.l3Label || addressData.adminDivL3);
    if (addressData.street) parts.push(addressData.street);
    if (addressData.street2) parts.push(addressData.street2);
  }
  
  return parts.length > 0 ? parts.join(' ') : '—';
};

const HardwareShipmentDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">发货详情</Text>
  </View>
));

export default function HardwareShipmentDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as HardwareShipmentDetailRouteParams | undefined;
  const shipmentId = params?.shipmentId || params?.id;

  // 发货详情数据
  const [shipmentDetail, setShipmentDetail] = useState<HardwareShipment | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取发货详情
  const fetchShipmentDetail = useCallback(async () => {
    if (!shipmentId) {
      showToast('发货单ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await hardwareShipmentApi.getDetail({ shipmentId });
      logger.debug('获取发货详情成功:', res);
      setShipmentDetail(res);
    } catch (error) {
      logger.error('获取发货详情失败:', error);
      showToast('获取发货详情失败');
    } finally {
      setLoading(false);
    }
  }, [shipmentId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <HardwareShipmentDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchShipmentDetail();
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!shipmentDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = shipmentDetail;
  
  // 基本信息
  const shipmentNo = detail.shipmentNo || '未知发货单号';
  const orderNo = detail.orderNo || '';
  const orderId = detail.orderId || '';
  const partyAName = detail.partyAName || '';
  const salerOrgId = detail.salerOrgId || '';
  const salerOrgName = (detail as any).salerOrgName || ''; // API可能不返回，使用any访问
  const handlerUser = detail.handlerUser || '';
  const createdUser = detail.createdUser || '';
  const createdTime = detail.createdTime || '';
  
  // 状态信息
  const status = typeof detail.status === 'number' ? detail.status : undefined;
  const shipmentMethod = typeof detail.shipmentMethod === 'number' ? detail.shipmentMethod : undefined;
  const statusText = status !== undefined ? shipmentStatusMap[status] || `状态${status}` : '—';
  const methodText = shipmentMethod !== undefined ? shipmentMethodMap[shipmentMethod] || `方式${shipmentMethod}` : '—';
  
  // 收货信息
  const receiverName = detail.receiverName || '';
  const receiverPhone = detail.receiverPhone || '';
  const receiverPhoneArea = detail.receiverPhoneArea || '';
  const fullReceiverPhone = receiverPhoneArea && receiverPhone 
    ? `${receiverPhoneArea} ${receiverPhone}` 
    : receiverPhone || '';
  const receiverAddress = parseReceiverAddress(detail.receiverAddress);
  
  // 发货信息
  const logisticsCompany = detail.logisticsCompany 
    ? (typeof detail.logisticsCompany === 'number' ? `物流公司${detail.logisticsCompany}` : detail.logisticsCompany)
    : '';
  const logisticsNo = detail.logisticsNo || '';
  const shipmentTime = detail.shipmentTime || null;
  const expectedDeliveryDate = detail.expectedDeliveryDate || '';
  const receiveDate = detail.receiveDate || null;
  
  // 发货明细
  const details = detail.details || [];

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">{shipmentNo}</Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {orderNo && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">订单号</Text>
                <Text className="text-sm text-text font-medium">{orderNo}</Text>
              </View>
            )}

            {orderId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">订单ID</Text>
                <Text className="text-sm text-text font-medium">{orderId}</Text>
              </View>
            )}

            {partyAName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">采购方名称</Text>
                <Text className="text-sm text-text font-medium">{partyAName}</Text>
              </View>
            )}

            {salerOrgName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">归属销售组织</Text>
                <Text className="text-sm text-text font-medium">{salerOrgName}</Text>
              </View>
            )}

            {handlerUser && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">经办人</Text>
                <Text className="text-sm text-text font-medium">{handlerUser}</Text>
              </View>
            )}

            {createdUser && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">创建人</Text>
                <Text className="text-sm text-text font-medium">{createdUser}</Text>
              </View>
            )}

            {createdTime && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">创建时间</Text>
                <Text className="text-sm text-text font-medium">{formatDateTime(createdTime)}</Text>
              </View>
            )}
          </View>

          {/* 收货信息卡片 */}
          {(receiverName || receiverPhone || receiverAddress) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">收货信息</Text>
              </View>

              {receiverName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">收货人</Text>
                  <Text className="text-sm text-text font-medium">{receiverName}</Text>
                </View>
              )}

              {fullReceiverPhone && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">联系电话</Text>
                  <Text className="text-sm text-text font-medium">{fullReceiverPhone}</Text>
                </View>
              )}

              {receiverAddress && receiverAddress !== '—' && (
                <View className="flex-row items-start justify-between">
                  <Text className="text-sm text-textLight w-20">收货地址</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right">
                    {receiverAddress}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 发货信息卡片 */}
          {(shipmentMethod || logisticsCompany || logisticsNo || shipmentTime) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">发货信息</Text>
              </View>

              {methodText && methodText !== '—' && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">发货方式</Text>
                  <Text className="text-sm text-text font-medium">{methodText}</Text>
                </View>
              )}

              {logisticsCompany && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">物流公司</Text>
                  <Text className="text-sm text-text font-medium">{logisticsCompany}</Text>
                </View>
              )}

              {logisticsNo && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">物流单号</Text>
                  <Text className="text-sm text-text font-medium">{logisticsNo}</Text>
                </View>
              )}

              {shipmentTime && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">发货时间</Text>
                  <Text className="text-sm text-text font-medium">
                    {formatDateTime(shipmentTime)}
                  </Text>
                </View>
              )}

              {expectedDeliveryDate && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">预计送达日期</Text>
                  <Text className="text-sm text-text font-medium">
                    {formatDate(expectedDeliveryDate)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 状态信息卡片 */}
          {(status || receiveDate) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">状态信息</Text>
              </View>

              {status !== undefined && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">发货状态</Text>
                  <View
                    className="px-2 py-1 rounded"
                    style={{ backgroundColor: getShipmentStatusColor(status) + '20' }}
                  >
                    <Text
                      className="text-sm font-medium"
                      style={{ color: getShipmentStatusColor(status) }}
                    >
                      {statusText}
                    </Text>
                  </View>
                </View>
              )}

              {receiveDate && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">签收时间</Text>
                  <Text className="text-sm text-text font-medium">
                    {formatDateTime(receiveDate)}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 商品列表卡片 */}
          {details.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">商品列表</Text>
              </View>

              {details.map((item: ShipmentListItem, index: number) => (
                <View
                  key={`${item.id || item.orderDetailId || index}`}
                  className={index < details.length - 1 ? 'mb-4 pb-4 border-b border-gray-100' : ''}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-textLight">商品名称</Text>
                    <Text className="text-sm text-text font-medium">{item.productName || '—'}</Text>
                  </View>

                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-textLight">商品类型</Text>
                    <Text className="text-sm text-text font-medium">
                      {item.productType !== undefined
                        ? productTypeMap[item.productType] || `类型${item.productType}`
                        : '—'}
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-textLight">商品编号</Text>
                    <Text className="text-sm text-text font-medium">
                      {item.instanceCode || item.productCode || '—'}
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-textLight">发货数量</Text>
                    <Text className="text-sm text-text font-medium">{item.quantity || 0}</Text>
                  </View>

                  {item.receivedQuantity !== undefined && item.receivedQuantity > 0 && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">已签收数量</Text>
                      <Text className="text-sm text-text font-medium">{item.receivedQuantity}</Text>
                    </View>
                  )}

                  {item.returnQuantity !== undefined && item.returnQuantity > 0 && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">退货数量</Text>
                      <Text className="text-sm text-text font-medium">{item.returnQuantity}</Text>
                    </View>
                  )}

                  {item.deviceSns && (
                    <View className="flex-row items-start justify-between">
                      <Text className="text-sm text-textLight w-20">设备序列号</Text>
                      <Text className="text-sm text-text font-medium flex-1 text-right">
                        {item.deviceSns}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
