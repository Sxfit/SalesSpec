/**
 * 订单管理详情页面
 */
import Clipboard from '@react-native-clipboard/clipboard';
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderApi, OrderDetail, OrderProduct } from '../../../../api/order';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface OrderManagementDetailRouteParams {
  orderId?: string;
  id?: string;
}

/**
 * 订单状态映射
 */
const orderStatusMap: Record<string, string> = {
  '0': '待提交',
  '1': '待审核',
  '2': '执行中',
  '3': '已交付',
  '4': '已取消',
  DRAFT: '草稿',
  PENDING: '待审核',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
  EXECUTING: '执行中',
  DELIVERED: '已交付',
  CANCELLED: '已取消',
};

/**
 * 审核状态映射
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const auditStatusMap: Record<string, string> = {
  '0': '待审核',
  '1': '已审核',
  '2': '已拒绝',
  PENDING: '待审核',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
};

/**
 * 订单来源映射
 */
const orderSourceMap: Record<number, string> = {
  1: '纷享销客',
  2: 'Hubspot',
  3: '合同导入',
  4: '本平台手动创建',
  5: '报价单',
};

/**
 * 支付状态映射
 */
const payStatusMap: Record<number, string> = {
  1: '未支付',
  2: '部分支付',
  3: '已支付',
};

/**
 * 发票状态映射
 */
const invoiceStatusMap: Record<number, string> = {
  1: '未开票',
  2: '部分开票',
  3: '已开票',
};

/**
 * 授权状态映射
 */
const authStatusMap: Record<number, string> = {
  1: '未授权',
  2: '部分授权',
  3: '已授权',
};

/**
 * 交付状态映射
 */
const deliveryStatusMap: Record<number, string> = {
  1: '未交付',
  2: '部分交付',
  3: '已交付',
};

/**
 * 获取状态颜色
 */
const getStatusColor = (status: string | number | undefined) => {
  if (status === undefined || status === null) return { bg: '#F5F5F5', text: '#999999' };

  const statusStr = String(status);
  if (
    statusStr.includes('完成') ||
    statusStr.includes('已交付') ||
    statusStr.includes('已支付') ||
    status === 3
  ) {
    return { bg: '#E8F5E9', text: '#1CC860' }; // 成功绿色
  } else if (
    statusStr.includes('进行') ||
    statusStr.includes('执行') ||
    statusStr.includes('部分') ||
    status === 2
  ) {
    return { bg: '#FFF3E0', text: '#FE7E04' }; // 警告橙色
  } else if (
    statusStr.includes('失败') ||
    statusStr.includes('取消') ||
    statusStr.includes('拒绝') ||
    status === 4
  ) {
    return { bg: '#FFEBEE', text: '#FC5A5A' }; // 错误红色
  } else if (statusStr.includes('待') || statusStr.includes('未') || status === 1 || status === 0) {
    return { bg: '#E3F2FD', text: '#2196F3' }; // 提示蓝色
  }
  return { bg: '#F5F5F5', text: '#999999' }; // 默认灰色
};

/**
 * 格式化金额
 */
const formatAmount = (amount?: number) => {
  if (amount === undefined || amount === null) return '0.00';
  return amount.toFixed(2);
};

/**
 * 复制到剪贴板
 */
const copyToClipboard = async (
  text: string,
  fieldName: string,
  setCopiedField: (field: string | null) => void,
) => {
  try {
    await Clipboard.setString(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  } catch {
    Alert.alert('提示', '复制失败');
  }
};

const OrderManagementDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">订单详情</Text>
  </View>
));

export default function OrderManagementDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderManagementDetailRouteParams | undefined;
  const orderId = params?.orderId || params?.id;

  // 订单详情数据
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // 获取订单详情
  const fetchOrderDetail = useCallback(async () => {
    if (!orderId) {
      showToast('订单ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await orderApi.getOrderDetailV2(orderId);
      setOrderDetail(res);
      logger.debug('订单详情数据:', res);
    } catch (error) {
      logger.error('获取订单详情失败:', error);
      showToast('获取订单详情失败');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <OrderManagementDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
      // headerRight: () => (
      //   <TouchableOpacity
      //     onPress={() => {
      //       logger.debug('编辑订单');
      //       navigation.navigate('OrderManagementEdit', {
      //         orderId: orderId,
      //         id: orderId,
      //         onSuccess: () => {
      //           fetchOrderDetail();
      //         },
      //       });
      //     }}
      //   >
      //     <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
      //   </TouchableOpacity>
      // ),
    });
  }, [navigation, orderId, fetchOrderDetail]);

  useMount(() => {
    fetchOrderDetail();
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

  if (!orderDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 提取订单详情数据
  const detail = orderDetail;
  const orderNo = detail.orderNo || detail.orderId || '未知订单';
  const customerName = detail.customerName || '';
  const salerName = detail.salerName || '';
  const salerOrgName = detail.salerOrgName || '';
  const contact = detail.contact || '';
  const contactEmail = detail.contactEmail || '';
  const contactPhone = detail.contactPhone || '';
  const partyAName = detail.partyAName || '';
  const partyBName = detail.partyBName || '';
  const partyCName = detail.partyCName || '';
  const currency = detail.currency || 'CNY';
  const orderAmount = detail.orderAmount || 0;
  const reallyAmount = detail.reallyAmount || 0;
  const discountAmount = detail.discountAmount || 0;
  const taxAmount = detail.taxAmount || 0;
  const paymentMethod = detail.paymentMethod || '';
  const paymentRemark = detail.paymentRemark || '';
  const channel = detail.channel || detail.orderSource;
  const externalOrderId = detail.externalOrderId || '';
  const status = detail.status || '';
  const payStatus = detail.payStatus || 1;
  const invoiceStatus = detail.invoiceStatus || 1;
  const authStatus = detail.authStatus || 1;
  const deliveryStatus = detail.deliveryStatus || 1;
  const createTime = detail.createTime || '';
  const products = detail.products || [];
  const packageProducts = detail.packageProducts || [];
  const receive = detail.receive;

  const statusText = status ? orderStatusMap[String(status)] || String(status) : '—';
  const sourceText = channel ? orderSourceMap[channel as number] || String(channel) : '—';
  const payStatusText = payStatusMap[payStatus as number] || String(payStatus);
  const invoiceStatusText = invoiceStatusMap[invoiceStatus as number] || String(invoiceStatus);
  const authStatusText = authStatusMap[authStatus as number] || String(authStatus);
  const deliveryStatusText = deliveryStatusMap[deliveryStatus as number] || String(deliveryStatus);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 订单号和状态 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-bold text-text">订单信息</Text>
              {copiedField === 'orderNo' && <Text className="text-xs text-success">已复制</Text>}
            </View>
            <TouchableOpacity
              onPress={() => copyToClipboard('' + orderNo, 'orderNo', setCopiedField)}
              className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
              activeOpacity={0.7}
            >
              <View className="flex-1">
                <Text className="text-sm text-textLight mb-1">订单号</Text>
                <Text className="text-lg font-bold text-text">{'' + orderNo}</Text>
              </View>
              <Icon
                name="content-copy"
                type="material-community"
                size={wp(5)}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          {/* 基本信息卡片 */}
          {(customerName || salerName || salerOrgName || createTime) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">基本信息</Text>
              </View>

              {customerName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">客户名称</Text>
                  <Text className="text-sm text-text font-medium">{customerName}</Text>
                </View>
              )}

              {salerName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">销售</Text>
                  <Text className="text-sm text-text font-medium">{salerName}</Text>
                </View>
              )}

              {salerOrgName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">归属销售组织</Text>
                  <Text className="text-sm text-text font-medium">{salerOrgName}</Text>
                </View>
              )}

              {createTime && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">创建时间</Text>
                  <Text className="text-sm text-text font-medium">{'' + createTime}</Text>
                </View>
              )}
            </View>
          )}

          {/* 联系信息卡片 */}
          {(contact || contactEmail || contactPhone) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">联系信息</Text>
              </View>

              {contact && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">客户联系人</Text>
                  <Text className="text-sm text-text font-medium">{contact}</Text>
                </View>
              )}

              {contactEmail && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">联系人邮箱</Text>
                  <Text className="text-sm text-text font-medium">{contactEmail}</Text>
                </View>
              )}

              {contactPhone && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">联系人手机</Text>
                  <Text className="text-sm text-text font-medium">{contactPhone}</Text>
                </View>
              )}
            </View>
          )}

          {/* 合同信息卡片 */}
          {(partyAName || partyBName || partyCName) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">合同信息</Text>
              </View>

              {partyAName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">甲方（客户）</Text>
                  <Text className="text-sm text-text font-medium">{partyAName}</Text>
                </View>
              )}

              {partyBName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">乙方（产品提供方）</Text>
                  <Text className="text-sm text-text font-medium">{partyBName}</Text>
                </View>
              )}

              {partyCName && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">丙方（服务商）</Text>
                  <Text className="text-sm text-text font-medium">{partyCName}</Text>
                </View>
              )}
            </View>
          )}

          {/* 金额信息卡片 */}
          {(orderAmount > 0 || reallyAmount > 0 || discountAmount > 0 || taxAmount > 0) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">金额信息</Text>
              </View>

              {currency && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">订单币种</Text>
                  <Text className="text-sm text-text font-medium">{currency}</Text>
                </View>
              )}

              {orderAmount > 0 && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">订单金额</Text>
                  <Text className="text-sm text-text font-medium">
                    {currency} {formatAmount(orderAmount)}
                  </Text>
                </View>
              )}

              {discountAmount > 0 && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">优惠金额</Text>
                  <Text className="text-sm text-text font-medium">
                    {currency} -{formatAmount(discountAmount)}
                  </Text>
                </View>
              )}

              {taxAmount > 0 && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">税费金额</Text>
                  <Text className="text-sm text-text font-medium">
                    {currency} {formatAmount(taxAmount)}
                  </Text>
                </View>
              )}

              {/* 实付金额突出显示 */}
              {reallyAmount > 0 && (
                <View className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-4 mt-2">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-semibold text-text">应付金额（含税）</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {currency} {formatAmount(reallyAmount)}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* 支付信息卡片 */}
          {(paymentMethod || paymentRemark) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">支付信息</Text>
              </View>

              {paymentMethod && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">付款方式</Text>
                  <Text className="text-sm text-text font-medium">{paymentMethod}</Text>
                </View>
              )}

              {paymentRemark && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">付款条款</Text>
                  <Text className="text-sm text-text font-medium">{paymentRemark}</Text>
                </View>
              )}
            </View>
          )}

          {/* 订单来源信息 */}
          {(sourceText !== '—' || externalOrderId) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">订单来源</Text>
              </View>

              {sourceText !== '—' && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">来源渠道</Text>
                  <Text className="text-sm text-text font-medium">{sourceText}</Text>
                </View>
              )}

              {externalOrderId && (
                <TouchableOpacity
                  onPress={() =>
                    copyToClipboard(externalOrderId, 'externalOrderId', setCopiedField)
                  }
                  className="flex-row items-center justify-between"
                  activeOpacity={0.7}
                >
                  <Text className="text-sm text-textLight">来源方编号</Text>
                  <View className="flex-row items-center">
                    <Text className="text-sm text-text font-medium mr-2">{externalOrderId}</Text>
                    {copiedField === 'externalOrderId' ? (
                      <Icon name="check" type="antdesign" size={wp(4)} color={colors.success} />
                    ) : (
                      <Icon name="copy" type="antdesign" size={wp(4)} color={colors.primary} />
                    )}
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* 状态信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">状态信息</Text>
            </View>

            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">订单状态</Text>
              <View
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: getStatusColor(status).bg }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: getStatusColor(status).text }}
                >
                  {statusText}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">支付状态</Text>
              <View
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: getStatusColor(payStatus).bg }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: getStatusColor(payStatus).text }}
                >
                  {payStatusText}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">发票状态</Text>
              <View
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: getStatusColor(invoiceStatus).bg }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: getStatusColor(invoiceStatus).text }}
                >
                  {invoiceStatusText}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">授权状态</Text>
              <View
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: getStatusColor(authStatus).bg }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: getStatusColor(authStatus).text }}
                >
                  {authStatusText}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">交付状态</Text>
              <View
                className="px-3 py-2 rounded-lg"
                style={{ backgroundColor: getStatusColor(deliveryStatus).bg }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: getStatusColor(deliveryStatus).text }}
                >
                  {deliveryStatusText}
                </Text>
              </View>
            </View>
          </View>

          {/* 产品明细卡片 */}
          {products && products.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">产品明细</Text>
              </View>

              {products.map((product: OrderProduct, index: number) => {
                const productIdKey = (product.productId as string | undefined) ?? index;
                const quantity = product.quantity as number | undefined;
                const price = product.price as number | undefined;
                return (
                  <View key={String(productIdKey)} className="mb-3 p-3 bg-gray-50 rounded-lg">
                    <Text className="text-sm font-medium text-text mb-1">
                      {product.productName || `产品 ${index + 1}`}
                    </Text>
                    {quantity != null && (
                      <Text className="text-xs text-textLight">数量：{quantity}</Text>
                    )}
                    {price != null && (
                      <Text className="text-xs text-textLight">
                        单价：{currency} {formatAmount(price)}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {/* 套餐明细卡片 */}
          {packageProducts && packageProducts.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">套餐明细</Text>
              </View>

              {packageProducts.map((product: OrderProduct, index: number) => {
                const productIdKey = (product.productId as string | undefined) ?? index;
                const quantity = product.quantity as number | undefined;
                const price = product.price as number | undefined;
                return (
                  <View key={String(productIdKey)} className="mb-3 p-3 bg-gray-50 rounded-lg">
                    <Text className="text-sm font-medium text-text mb-1">
                      {product.productName || `套餐 ${index + 1}`}
                    </Text>
                    {quantity != null && (
                      <Text className="text-xs text-textLight">数量：{quantity}</Text>
                    )}
                    {price != null && (
                      <Text className="text-xs text-textLight">
                        单价：{currency} {formatAmount(price)}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {/* 硬件收货信息卡片 */}
          {receive && (receive.receive || receive.receivePhone || receive.address?.value) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">硬件收货信息</Text>
              </View>

              {receive.receive && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">收货人</Text>
                  <Text className="text-sm text-text font-medium">{receive.receive}</Text>
                </View>
              )}

              {receive.receivePhone && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">联系电话</Text>
                  <Text className="text-sm text-text font-medium">
                    {receive.receivePhoneArea ? `+${receive.receivePhoneArea} ` : ''}
                    {receive.receivePhone}
                  </Text>
                </View>
              )}

              {receive.address?.value && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收货地址</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right ml-2">
                    {receive.address.value}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 操作按钮 */}
          {/* <View className="flex-row gap-3 mt-4 mb-4">
            <View className="flex-1">
              <UnifiedButton
                title="订单收款"
                onPress={() => {
                  navigation.navigate('OrderPayment', {
                    orderId: orderId,
                    id: orderId,
                  });
                }}
                variant="solid"
                color="primary"
              />
            </View>
          </View> */}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
