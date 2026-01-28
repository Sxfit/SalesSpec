/**
 * 订单收款页面
 * 提供订单收款流程：发起收款、支付信息展示、核款等功能
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import ImageView from 'react-native-image-viewing';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentOperationApi, type PaymentInfoType, type PaymentMethodItem } from '../../../../api/payment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import QRCodeDisplay from '../../../../components/qrcode/QRCodeDisplay';
import { UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import BankTransferForm from './payment/components/BankTransferForm';

interface OrderPaymentRouteParams {
  orderId?: string;
  id?: string;
  payId?: string; // 支付ID（可选，用于直接查看支付信息）
}

/**
 * 支付状态枚举
 */
enum CollectionStatus {
  PENDING = 0,        // 待支付
  PARTIAL_PAID = 1,   // 部分支付完成
  PAID = 2,           // 支付完成
  APPROVED = 3,       // 核款完成
  CANCELLED = 4,      // 已取消
  TIMEOUT = 5,        // 支付超时
}

/**
 * 支付状态映射
 */
const paymentStatusMap: Record<number, { label: string; color: string }> = {
  [CollectionStatus.PENDING]: { label: '待支付', color: 'warning' },
  [CollectionStatus.PARTIAL_PAID]: { label: '部分支付完成', color: 'warning' },
  [CollectionStatus.PAID]: { label: '支付完成', color: 'success' },
  [CollectionStatus.APPROVED]: { label: '核款完成', color: 'success' },
  [CollectionStatus.CANCELLED]: { label: '已取消', color: 'textLight' },
  [CollectionStatus.TIMEOUT]: { label: '支付超时', color: 'error' },
};

const OrderPaymentHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">订单收款</Text>
  </View>
));

/**
 * 订单收款页面
 */
export default function OrderPaymentScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderPaymentRouteParams | undefined;
  const orderId = params?.orderId || params?.id;
  const payId = params?.payId;

  // // 订单详情
  // const [orderDetail, setOrderDetail] = useState<PartnerOrderDetail | null>(null);
  // 支付信息
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfoType | null>(null);
  // 支付方式列表
  const [paymentMethodList, setPaymentMethodList] = useState<PaymentMethodItem[]>([]);
  // 当前步骤：0-发起收款, 1-支付中, 2-支付完成/核款完成
  const [step, setStep] = useState<number | null>(null);
  // 是否显示补充信息（银行转账）
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);
  // 图片预览
  const [previewImages, setPreviewImages] = useState<{ uri: string }[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewVisible, setPreviewVisible] = useState(false);
  // 加载状态
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('加载中...');

  /**
   * 获取订单详情
   */
  const fetchOrderDetail = useMemoizedFn(async () => {
    if (!orderId) {
      showToast('订单ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await paymentOperationApi.getPaymentInfoById(payId || '');
      setPaymentInfo(res);

      // 获取支付方式列表
      const detail = res as any;
      if (detail.salerOrgId && detail.currency) {
        const methods = await paymentOperationApi.getPaymentMethodList({
          currency: detail.currency,
          region: detail.customerCountryCode || 'all',
        });
        setPaymentMethodList(methods);
      }
    } catch (error) {
      logger.error('获取订单详情失败:', error);
      showToast('获取订单详情失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 根据支付ID获取支付信息
   */
  const fetchPaymentInfoById = useMemoizedFn(async (paymentId: string, manualVerify = false) => {
    if (manualVerify) {
      setLoadingText('正在校验支付状态，请稍后');
      setLoading(true);
    }

    try {
      const res = await paymentOperationApi.getPaymentInfoById(paymentId);
      setPaymentInfo(res);

      // 根据支付状态设置步骤
      const status = res.status || CollectionStatus.PENDING;
      if (status === CollectionStatus.PENDING) {
        setStep(1); // 支付中
        // 如果是银行转账且已有付款截图，显示补充信息
        if (res.paymentType === 'OFFLINE_TRANSFER' && res.paymentFile) {
          setShowAdditionalInfo(true);
        }
      } else if (status === CollectionStatus.PAID || status === CollectionStatus.APPROVED) {
        setStep(2); // 支付完成/核款完成
      }

      if (manualVerify) {
        if (status === CollectionStatus.PENDING) {
          showToast('未检测到您支付完成，请稍后再试');
        } else if (status === CollectionStatus.TIMEOUT) {
          showToast('支付超时,请重新发起收款');
        }
      }
    } catch (error) {
      logger.error('获取支付信息失败:', error);
      showToast('获取支付信息失败');
    } finally {
      if (manualVerify) {
        setLoading(false);
        setLoadingText('加载中...');
      }
    }
  });

  /**
   * 根据订单ID获取支付信息
   */
  const fetchPaymentInfoByOrderId = useMemoizedFn(async () => {
    if (!orderId) return;

    try {
      const paymentList = await paymentOperationApi.getPaymentInfoByOrderId(orderId);
      if (paymentList && paymentList.length > 0) {
        // 获取第一个支付信息
        const firstPayment = paymentList[0];
        if (firstPayment.id) {
          await fetchPaymentInfoById(firstPayment.id);
        }
      } else {
        // 没有支付信息，显示发起收款
        setStep(0);
        setPaymentInfo(null);
      }
    } catch (error) {
      logger.error('获取支付信息失败:', error);
      // 如果获取失败，默认显示发起收款
      setStep(0);
    }
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <OrderPaymentHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchOrderDetail();
  });

  // 当订单详情加载完成后，获取支付信息
  useEffect(() => {
    if (paymentInfo?.orderInfo && orderId) {
      if (payId) {
        // 如果有支付ID，直接获取支付信息
        fetchPaymentInfoById(payId);
      } else {
        // 根据订单ID获取支付信息
        fetchPaymentInfoByOrderId();
      }
    }
  }, [paymentInfo?.orderInfo, orderId, payId, fetchPaymentInfoById, fetchPaymentInfoByOrderId]);

  // 加载状态
  if (loading && step === null) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">{loadingText}</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!paymentInfo?.orderInfo) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const orderName =
    (paymentInfo?.orderInfo as any).orderName ||
    (paymentInfo?.orderInfo as any).orderNo ||
    '未知订单';
  const orderAmount =
    (paymentInfo?.orderInfo as any).orderAmount ||
    (paymentInfo?.orderInfo as any).reallyAmount ||
    0;
  const customerName = (paymentInfo?.orderInfo as any).customerName || '';
  const status = paymentInfo?.status ?? null;
  const statusInfo = status !== null ? paymentStatusMap[status] : null;

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 订单信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">订单信息</Text>
            </View>

            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">订单名称</Text>
              <Text className="text-sm text-text font-medium">{orderName}</Text>
            </View>

            {customerName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">客户名称</Text>
                <Text className="text-sm text-text font-medium">{customerName}</Text>
              </View>
            )}

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-textLight">订单金额</Text>
              <Text className="text-sm font-semibold text-primary">
                ¥ {orderAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* 支付状态卡片 */}
          {statusInfo && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">支付状态</Text>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">当前状态</Text>
                <View className={`px-2 py-1 rounded bg-${statusInfo.color}/20`}>
                  <Text className={`text-sm font-medium text-${statusInfo.color}`}>
                    {statusInfo.label}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* 步骤内容 */}
          {step === 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-lg font-semibold text-text mb-4">发起收款</Text>
              <Text className="text-sm text-textLight mb-4">
                请选择支付方式和收款比例，创建收款单
              </Text>
              <UnifiedButton
                title="发起收款"
                onPress={() => {
                  navigation.navigate('OrderPaymentCreate', {
                    orderId: orderId,
                    id: orderId,
                    onSuccess: () => {
                      // 刷新支付信息
                      fetchPaymentInfoByOrderId();
                    },
                  } as any);
                }}
                variant="solid"
                color="primary"
              />
            </View>
          )}

          {step === 1 && paymentInfo && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-lg font-semibold text-text mb-4">支付中</Text>
              
              {/* 支付基本信息 */}
              <View className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-textLight">支付编号</Text>
                  <Text className="text-sm text-text font-medium">{paymentInfo.paymentNo}</Text>
                </View>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-textLight">支付金额</Text>
                  <Text className="text-sm font-semibold text-primary">
                    {paymentInfo.currency || 'CNY'} {paymentInfo.paymentAmount?.toFixed(2)}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-textLight">支付方式</Text>
                  <Text className="text-sm text-text font-medium">
                    {(() => {
                      const methodMap: Record<string, string> = {
                        alipay: '支付宝',
                        wechatpay: '微信支付',
                        suixingpay: '随行付',
                        adyen: 'Adyen',
                        transfer: '银行转账',
                      };
                      return methodMap[paymentInfo.paymentMethod || ''] || paymentInfo.paymentMethod || '-';
                    })()}
                  </Text>
                </View>
              </View>

              {/* 线上支付：显示二维码或链接 */}
              {paymentInfo.paymentType === 'ONLINE_PAY' && paymentInfo.payload && (
                <View className="mb-4 p-4 bg-gray-50 rounded-xl">
                  <Text className="text-sm text-textLight mb-2 text-center">
                    请使用{paymentInfo.paymentMethod === 'alipay' ? '支付宝' : paymentInfo.paymentMethod === 'wechatpay' ? '微信' : '支付工具'}扫描二维码
                  </Text>
                  <View className="items-center mb-2">
                    <View className="w-48 h-48 bg-white items-center justify-center border border-gray-200 rounded overflow-hidden">
                      <QRCodeDisplay value={paymentInfo.payload} size={wp(48)} />
                    </View>
                  </View>
                  {paymentInfo.payExpireTime && (
                    <Text className="text-xs text-warning text-center">
                      二维码有效期至：{paymentInfo.payExpireTime}
                    </Text>
                  )}
                </View>
              )}

              {/* 银行转账：显示收款信息 */}
              {paymentInfo.paymentType === 'OFFLINE_TRANSFER' && (
                <View className="mb-4 p-4 bg-gray-50 rounded-xl">
                  <Text className="text-sm font-semibold text-text mb-3">收款信息</Text>
                  
                  {paymentInfo.bankOrPlatform && (
                    <View className="mb-2">
                      <Text className="text-xs text-textLight">开户银行/收款平台</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.bankOrPlatform}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.merchantEntity && (
                    <View className="mb-2">
                      <Text className="text-xs text-textLight">收款商户主体</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.merchantEntity}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.merchantAccount && (
                    <View className="mb-2">
                      <Text className="text-xs text-textLight">收款商户账号</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.merchantAccount}</Text>
                    </View>
                  )}

                  <View className="mt-3 pt-3 border-t border-gray-200">
                    <Text className="text-xs text-textLight mb-1">付款备注</Text>
                    <Text className="text-sm text-text font-medium">
                      销售订单-{paymentInfo.paymentNo}
                    </Text>
                  </View>

                  <Text className="text-xs text-warning mt-3">
                    请按照以上信息完成银行转账，并上传付款凭证
                  </Text>
                </View>
              )}

              {/* 银行转账：补充信息按钮或表单 */}
              {paymentInfo.paymentType === 'OFFLINE_TRANSFER' && (
                <>
                  {!showAdditionalInfo ? (
                    <View className="mt-4">
                      <UnifiedButton
                        title="补充付款信息"
                        onPress={() => setShowAdditionalInfo(true)}
                        variant="solid"
                        color="primary"
                      />
                    </View>
                  ) : (
                    <View className="mt-4">
                      <BankTransferForm
                        paymentInfo={paymentInfo}
                        onSuccess={() => {
                          setShowAdditionalInfo(false);
                          if (paymentInfo.id) {
                            fetchPaymentInfoById(paymentInfo.id);
                          }
                        }}
                      />
                    </View>
                  )}
                </>
              )}

              {/* 线上支付：刷新状态按钮 */}
              {paymentInfo.paymentType === 'ONLINE_PAY' && (
                <View className="mt-4">
                  <UnifiedButton
                    title="刷新支付状态"
                    onPress={() => {
                      if (paymentInfo.id) {
                        fetchPaymentInfoById(paymentInfo.id, true);
                      }
                    }}
                    variant="outlined"
                  />
                </View>
              )}
            </View>
          )}

          {step === 2 && paymentInfo && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-lg font-semibold text-text mb-4">支付完成</Text>
              
              <View className="mb-3">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-textLight">支付编号</Text>
                  <Text className="text-sm text-text font-medium">{paymentInfo.paymentNo}</Text>
                </View>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm text-textLight">支付金额</Text>
                  <Text className="text-sm font-semibold text-primary">
                    {paymentInfo.currency || 'CNY'} {paymentInfo.paymentAmount?.toFixed(2)}
                  </Text>
                </View>
                {paymentInfo.reviewDate && (
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm text-textLight">核款时间</Text>
                    <Text className="text-sm text-text font-medium">{paymentInfo.reviewDate}</Text>
                  </View>
                )}
                {paymentInfo.reviewEmp && (
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm text-textLight">核款人</Text>
                    <Text className="text-sm text-text font-medium">{paymentInfo.reviewEmp}</Text>
                  </View>
                )}
              </View>

              {/* 银行转账：显示付款信息 */}
              {paymentInfo.paymentType === 'OFFLINE_TRANSFER' && (
                <View className="mt-4 pt-4 border-t border-gray-100">
                  <Text className="text-sm font-semibold text-text mb-3">付款信息</Text>
                  
                  {paymentInfo.paymentName && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">付款方名称</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.paymentName}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.paymentBank && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">付款方银行</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.paymentBank}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.paymentAccountNo && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">付款方账号</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.paymentAccountNo}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.channelTransactionNo && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">付款流水号</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.channelTransactionNo}</Text>
                    </View>
                  )}
                  
                  {paymentInfo.paymentTime && (
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm text-textLight">付款时间</Text>
                      <Text className="text-sm text-text font-medium">{paymentInfo.paymentTime}</Text>
                    </View>
                  )}

                  {/* 付款截图 */}
                  {paymentInfo.paymentFile && (
                    <View className="mt-3">
                      <Text className="text-sm text-textLight mb-2">付款截图</Text>
                      <View className="flex-row flex-wrap">
                        {paymentInfo.paymentFile.split(',').filter(Boolean).map((url, index) => (
                          <TouchableOpacity
                            key={index}
                            onPress={() => {
                              if (!paymentInfo.paymentFile) return;
                              const images = paymentInfo.paymentFile
                                .split(',')
                                .filter(Boolean)
                                .map((u) => ({ uri: u }));
                              setPreviewImages(images);
                              setPreviewIndex(index);
                              setPreviewVisible(true);
                            }}
                            className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 mr-2 mb-2"
                          >
                            <Image
                              source={{ uri: url }}
                              className="w-full h-full"
                              resizeMode="cover"
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* 核款按钮（如果支付完成但未核款） */}
                  {paymentInfo.status === CollectionStatus.PAID && (
                    <View className="mt-4">
                      <UnifiedButton
                        title="核款"
                        onPress={async () => {
                          if (!paymentInfo.id) {
                            showToast('支付ID不存在');
                            return;
                          }

                          try {
                            setLoading(true);
                            setLoadingText('正在提交核款...');
                            
                            await paymentOperationApi.paymentReview({
                              paymentId: paymentInfo.id,
                              reviewResult: 'APPROVED', // 审核通过
                              reviewDesc: '已核款',
                            });

                            showToast('核款成功');
                            // 刷新支付信息
                            await fetchPaymentInfoById(paymentInfo.id);
                          } catch (error) {
                            logger.error('核款失败:', error);
                            showToast('核款失败');
                          } finally {
                            setLoading(false);
                            setLoadingText('加载中...');
                          }
                        }}
                        variant="solid"
                        color="primary"
                      />
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>

      {/* 图片预览 */}
      <ImageView
        images={previewImages}
        imageIndex={previewIndex}
        visible={previewVisible}
        onRequestClose={() => setPreviewVisible(false)}
        swipeToCloseEnabled
      />
    </GradientScreenContainer>
  );
}
