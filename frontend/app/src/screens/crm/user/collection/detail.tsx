/**
 * 收款详情详情页面
 * 展示收款记录的详细信息
 */
import { useRoute } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentOperationApi, type PaymentInfoType } from '../../../../api/payment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 收款详情路由参数
 */
interface CollectionDetailRouteParams {
  id: string | number;
}

/**
 * 收款方式映射
 */
const paymentMethodMap: Record<string, string> = {
  'transfer': '银行转账',
  'alipay': '支付宝',
  'wechatpay': '微信支付',
  'adyen': 'Adyen',
  'suixingpay': '随信付',
};

/**
 * 收款状态映射
 */
const paymentStatusMap: Record<number, string> = {
  0: '待支付',
  1: '部分支付完成',
  2: '支付完成',
  3: '核款完成',
  4: '已取消',
  5: '支付超时',
};

/**
 * 收款详情页面
 */
export default function CollectionDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as CollectionDetailRouteParams | undefined;
  const id = params?.id;

  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<PaymentInfoType | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '收款详情',
      headerTitleAlign: 'center',
      headerLeft: () => (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
          accessibilityLabel="返回"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
      headerRight: () => null,
    });
  }, [navigation]);

  /**
   * 获取收款详情
   */
  React.useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const fetchDetail = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await paymentOperationApi.getPaymentInfoById(String(id));
      setDetail(response);
    } catch (error) {
      logger.error('获取收款详情失败:', error);
      showToast('获取收款详情失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!detail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: wp(4), paddingBottom: wp(20) }}
      >
        {/* 基本信息 */}
        <View className="bg-white rounded-2xl p-4 mb-4">
          <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>
          
          <View className="space-y-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">收款单号</Text>
              <Text className="text-sm text-text">{detail.paymentNo || '—'}</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">关联订单</Text>
              <Text className="text-sm text-text">{detail.orderNo || '—'}</Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">收款金额</Text>
              <Text className="text-base font-semibold text-text">
                {(detail.paymentAmount || 0).toLocaleString('zh-CN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} {detail.currency || 'CNY'}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">收款方式</Text>
              <Text className="text-sm text-text">
                {detail.paymentMethod ? paymentMethodMap[detail.paymentMethod] || detail.paymentMethod : '—'}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">收款状态</Text>
              <View
                className="px-2 py-1 rounded"
                style={{
                  backgroundColor: (detail.status === 2 || detail.status === 3)
                    ? colors.success + '20' 
                    : (detail.status === 4 || detail.status === 5)
                    ? colors.error + '20'
                    : colors.warning + '20',
                }}
              >
                <Text
                  className="text-xs"
                  style={{
                    color: (detail.status === 2 || detail.status === 3)
                      ? colors.success 
                      : (detail.status === 4 || detail.status === 5)
                      ? colors.error
                      : colors.warning,
                  }}
                >
                  {detail.status !== undefined ? paymentStatusMap[detail.status] || String(detail.status) : '—'}
                </Text>
              </View>
            </View>

            {detail.paymentDate && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">收款完成时间</Text>
                <Text className="text-sm text-text">{formatDateTime(detail.paymentDate)}</Text>
              </View>
            )}

            {detail.createdTime && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">创建时间</Text>
                <Text className="text-sm text-text">{formatDateTime(detail.createdTime)}</Text>
              </View>
            )}

            {detail.reviewDate && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">核款完成时间</Text>
                <Text className="text-sm text-text">{formatDateTime(detail.reviewDate)}</Text>
              </View>
            )}
          </View>
        </View>

        {/* 收款信息 */}
        {(detail.merchantEntity || detail.merchantAccount || detail.bankOrPlatform) && (
          <View className="bg-white rounded-2xl p-4 mb-4">
            <Text className="text-lg font-semibold text-text mb-4">收款信息</Text>
            
            <View className="space-y-3">
              {detail.merchantEntity && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款商户主体</Text>
                  <Text className="text-sm text-text flex-1 text-right" numberOfLines={1}>
                    {detail.merchantEntity}
                  </Text>
                </View>
              )}

              {detail.merchantAccount && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款商户账号</Text>
                  <Text className="text-sm text-text flex-1 text-right" numberOfLines={1}>
                    {detail.merchantAccount}
                  </Text>
                </View>
              )}

              {detail.bankOrPlatform && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">开户银行/收款平台</Text>
                  <Text className="text-sm text-text flex-1 text-right" numberOfLines={1}>
                    {detail.bankOrPlatform}
                  </Text>
                </View>
              )}

              {detail.paymentName && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款人</Text>
                  <Text className="text-sm text-text">{detail.paymentName}</Text>
                </View>
              )}

              {detail.paymentBank && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款银行</Text>
                  <Text className="text-sm text-text">{detail.paymentBank}</Text>
                </View>
              )}

              {detail.paymentAccountNo && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款账号</Text>
                  <Text className="text-sm text-text">{detail.paymentAccountNo}</Text>
                </View>
              )}

              {detail.platformTransactionNo && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">平台交易号</Text>
                  <Text className="text-sm text-text">{detail.platformTransactionNo}</Text>
                </View>
              )}

              {detail.channelTransactionNo && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">渠道交易号</Text>
                  <Text className="text-sm text-text">{detail.channelTransactionNo}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 其他信息 */}
        {(detail.paymentRatio || detail.paymentTimeout || detail.reviewEmp) && (
          <View className="bg-white rounded-2xl p-4 mb-4">
            <Text className="text-lg font-semibold text-text mb-4">其他信息</Text>
            
            <View className="space-y-3">
              {detail.paymentRatio && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款比例</Text>
                  <Text className="text-sm text-text">{detail.paymentRatio}</Text>
                </View>
              )}

              {detail.paymentTimeout && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">收款超时时间</Text>
                  <Text className="text-sm text-text">{formatDateTime(detail.paymentTimeout)}</Text>
                </View>
              )}

              {detail.reviewEmp && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">核款人</Text>
                  <Text className="text-sm text-text">{detail.reviewEmp}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </GradientScreenContainer>
  );
}


