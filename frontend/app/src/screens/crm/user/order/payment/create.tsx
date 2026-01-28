/**
 * 发起收款表单页面
 * 提供创建订单收款单的功能
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import { Formik } from 'formik';
import React, { useLayoutEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Yup from 'yup';
import { partnerOrderApi, type PartnerOrderDetail } from '../../../../../api/order';
import { paymentOperationApi, type CreatePaymentData, type PaymentMethodItem } from '../../../../../api/payment';
import GradientScreenContainer from '../../../../../components/GradientScreenContainer';
import { UnifiedButton } from '../../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../../navigation';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

interface OrderPaymentCreateRouteParams {
  orderId?: string;
  id?: string;
  onSuccess?: () => void;
}

/**
 * 收款比例选项
 */
const PAYMENT_RATIO_OPTIONS = [
  { label: '一次性回款', value: 'ONE_TIME' },
  { label: '全部硬件', value: 'HW_FULL' },
  { label: '软件20%', value: 'SW_20' },
  { label: '软件30%', value: 'SW_30' },
  { label: '软件40%', value: 'SW_40' },
  { label: '自定义', value: 'CUSTOM' },
];

/**
 * 支付类型选项
 */
const PAYMENT_TYPE_OPTIONS = [
  { label: '线上支付', value: 'ONLINE_PAY' },
  { label: '银行转账', value: 'OFFLINE_TRANSFER' },
];

/**
 * 表单数据接口
 */
interface PaymentFormData {
  paymentType: string;           // 支付类型：ONLINE_PAY, OFFLINE_TRANSFER
  paymentAccount: string;        // 支付账号ID
  paymentRatio: string;          // 收款比例
  paymentAmount: string;         // 支付金额
}

/**
 * 表单验证规则
 */
const validationSchema = Yup.object().shape({
  paymentType: Yup.string().required('请选择收款方式'),
  paymentAccount: Yup.string().required('请选择收款账号'),
  paymentRatio: Yup.string().required('请选择收款比例'),
  paymentAmount: Yup.string().required('请输入支付金额'),
});

const OrderPaymentCreateHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">发起收款</Text>
  </View>
));

/**
 * 选择器字段组件
 */
const SelectorField = React.memo<{
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onSelect: (value: string) => void;
  isRequired?: boolean;
  placeholder?: string;
}>(({ label, value, options, onSelect, isRequired = false, placeholder = '请选择' }) => {
  const [visible, setVisible] = useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <View className="mb-4">
      <View className="flex-row items-center mb-2">
        {isRequired && <Text className="text-error mr-1">*</Text>}
        <Text className="text-sm text-textLight">{label}</Text>
      </View>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        className="flex-row items-center justify-between bg-white px-4 py-3 rounded-lg border border-gray-200"
      >
        <Text className={`text-sm ${value ? 'text-text' : 'text-textLight'}`}>
          {selectedOption?.label || placeholder}
        </Text>
        <Icon name="down" type="antdesign" size={wp(4)} color={colors.textLight} />
      </TouchableOpacity>

      <BottomSheet isVisible={visible} onBackdropPress={() => setVisible(false)}>
        <View className="bg-white rounded-t-3xl p-4 max-h-96">
          <Text className="text-lg font-semibold text-text mb-4">{label}</Text>
          <ScrollView>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  onSelect(option.value);
                  setVisible(false);
                }}
                className="flex-row items-center justify-between py-3 border-b border-gray-100"
              >
                <Text className="text-sm text-text">{option.label}</Text>
                {value === option.value && (
                  <Icon name="check" type="antdesign" size={wp(5)} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
});

/**
 * 发起收款表单页面
 */
export default function OrderPaymentCreateScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderPaymentCreateRouteParams | undefined;
  const orderId = params?.orderId || params?.id;
  const onSuccess = params?.onSuccess;

  const [orderDetail, setOrderDetail] = useState<PartnerOrderDetail | null>(null);
  const [paymentMethodList, setPaymentMethodList] = useState<PaymentMethodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [paymentAccountModalVisible, setPaymentAccountModalVisible] = useState(false);

  // 设置导航栏
  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <OrderPaymentCreateHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  /**
   * 获取订单详情和支付方式列表
   */
  const fetchOrderDetail = useMemoizedFn(async () => {
    if (!orderId) {
      showToast('订单ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await partnerOrderApi.getDetail({ orderId } as any);
      setOrderDetail(res);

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

  useMount(() => {
    fetchOrderDetail();
  });

  /**
   * 构建收款账号选项
   */
  const getPaymentAccountOptions = (paymentType?: string) => {
    if (!paymentMethodList || paymentMethodList.length === 0) {
      return [];
    }

    // 根据支付类型过滤
    let filteredList = paymentMethodList;
    if (paymentType) {
      filteredList = paymentMethodList.filter((item) => {
        const itemPaymentType = item.payMethod === 'transfer' ? 'OFFLINE_TRANSFER' : 'ONLINE_PAY';
        return itemPaymentType === paymentType;
      });
    }

    // 构建选项
    return filteredList.map((item) => {
      const methodMap: Record<string, string> = {
        alipay: '支付宝',
        wechatpay: '微信支付',
        suixingpay: '随行付',
        adyen: 'Adyen',
        transfer: '银行转账',
      };
      const methodLabel = methodMap[item.payMethod || ''] || item.payMethod || '';
      const label = `${methodLabel}-${item.payeeName || ''}-${item.bankName || ''}-${item.payeeAccount || ''}`;
      
      return {
        label: label.replace(/-+/g, '-').replace(/^-|-$/g, ''),
        value: item.id || '',
        method: item,
      };
    });
  };

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: PaymentFormData) => {
    if (!orderDetail || !orderId) {
      showToast('订单信息不存在');
      return;
    }

    try {
      setLoading(true);

      // 获取选中的支付方式配置
      const selectedAccount = paymentMethodList.find(item => String(item.id) === values.paymentAccount);
      if (!selectedAccount) {
        showToast('支付配置不存在');
        return;
      }

      const detail = orderDetail as any;
      const orderNo = detail.orderNo || detail.orderId || '';

      // 构建支付明细（从订单详情中获取商品列表）
      const products = detail.products || detail.productList || [];
      const paymentDetails = Array.isArray(products) && products.length > 0
        ? products.map((p: any) => ({
            orderDetailId: p.orderDetailId || p.id || p.productId || '',
            productId: p.productId || p.id || '',
            productName: p.productName || p.name || '',
            paymentAmount: Number(p.paymentAmount || p.amount || 0),
          })).filter((item: any) => item.productId && item.orderDetailId)
        : [];

      // 构建创建收款数据
      const createData: CreatePaymentData = {
        orderId,
        orderNo,
        paymentType: values.paymentType,
        paymentMethod: selectedAccount.payMethod || '',
        paymentAccountId: values.paymentAccount,
        paymentRatio: values.paymentRatio,
        paymentAmount: Number(values.paymentAmount),
        merchantEntity: selectedAccount.payeeName || '',
        merchantAccount: selectedAccount.payeeAccount || '',
        trdPaymentAccountId: selectedAccount.objectId || '',
        bankOrPlatform: selectedAccount.bankName,
        swiftCode: selectedAccount.swiftCode,
        bankCode: selectedAccount.bankCode,
        bankAddress: selectedAccount.bankAddress,
        paymentDetails,
      };

      const result = await paymentOperationApi.createPayment(createData);
      showToast('创建收款单成功');
      
      // 导航到收款页面
      navigation.navigate('OrderPayment', {
        orderId,
        id: orderId,
        payId: result.id,
      } as any);
      
      onSuccess?.();
    } catch (error) {
      logger.error('创建收款单失败:', error);
      showToast('创建收款单失败');
    } finally {
      setLoading(false);
    }
  });

  if (!orderDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = orderDetail as any;
  const orderAmount = detail.orderAmount || detail.reallyAmount || 0;
  const pendingAmount = detail.pendingPaymentAmount || detail.pendingAmount || orderAmount;

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <Formik
          initialValues={{
            paymentType: 'ONLINE_PAY',
            paymentAccount: '',
            paymentRatio: '',
            paymentAmount: '',
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, setFieldValue, handleSubmit: submitForm }) => (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
            >
              {/* 订单信息 */}
              <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
                <View className="flex-row items-center mb-4">
                  <View className="w-1 h-5 bg-primary mr-2 rounded" />
                  <Text className="text-lg font-semibold text-text">订单信息</Text>
                </View>

                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">订单编号</Text>
                  <Text className="text-sm text-text font-medium">
                    {detail.orderNo || detail.orderId || '-'}
                  </Text>
                </View>

                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">订单金额</Text>
                  <Text className="text-sm font-semibold text-primary">
                    {detail.currency || 'CNY'} {orderAmount.toFixed(2)}
                  </Text>
                </View>

                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">待收款金额</Text>
                  <Text className="text-sm text-text font-medium">
                    {detail.currency || 'CNY'} {Number(pendingAmount).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* 表单字段 */}
              <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
                <View className="flex-row items-center mb-4">
                  <View className="w-1 h-5 bg-primary mr-2 rounded" />
                  <Text className="text-lg font-semibold text-text">收款信息</Text>
                </View>

                {/* 收款方式 */}
                <SelectorField
                  label="收款方式"
                  value={values.paymentType}
                  options={PAYMENT_TYPE_OPTIONS}
                  onSelect={(value) => {
                    setFieldValue('paymentType', value);
                    setFieldValue('paymentAccount', ''); // 清空收款账号
                  }}
                  isRequired
                />
                {errors.paymentType && touched.paymentType && (
                  <Text className="text-xs text-error mb-2">{errors.paymentType}</Text>
                )}

                {/* 收款账号 */}
                <SelectorField
                  label="收款账号"
                  value={values.paymentAccount}
                  options={getPaymentAccountOptions(values.paymentType).map(opt => ({
                    label: opt.label,
                    value: String(opt.value),
                  }))}
                  onSelect={(value) => setFieldValue('paymentAccount', value)}
                  isRequired
                  placeholder="请先选择收款方式"
                />
                {errors.paymentAccount && touched.paymentAccount && (
                  <Text className="text-xs text-error mb-2">{errors.paymentAccount}</Text>
                )}

                {/* 收款比例 */}
                <SelectorField
                  label="收款比例"
                  value={values.paymentRatio}
                  options={PAYMENT_RATIO_OPTIONS}
                  onSelect={(value) => {
                    setFieldValue('paymentRatio', value);
                    // 根据收款比例计算金额
                    if (value !== 'CUSTOM' && orderDetail) {
                      const detail = orderDetail as any;
                      const products = detail.products || detail.productList || [];
                      const pendingAmountNum = Number(pendingAmount) || 0;
                      
                      let calculatedAmount = 0;
                      
                      switch (value) {
                        case 'ONE_TIME':
                          // 一次性回款：全部待收款金额
                          calculatedAmount = pendingAmountNum;
                          break;
                        case 'HW_FULL':
                          // 全部硬件：只计算硬件商品的待收款金额
                          if (Array.isArray(products) && products.length > 0) {
                            calculatedAmount = products
                              .filter((p: any) => {
                                const productType = Number(p.productType || p.type || 0);
                                return productType === 2; // 硬件类型为 2
                              })
                              .reduce((sum: number, p: any) => {
                                return sum + (Number(p.pendingPaymentAmount || p.pendingAmount || 0));
                              }, 0);
                          } else {
                            // 如果没有商品列表，使用全部金额（兼容处理）
                            calculatedAmount = pendingAmountNum;
                          }
                          break;
                        case 'SW_20':
                        case 'SW_30':
                        case 'SW_40': {
                          // 软件比例回款：只计算软件商品的应付金额 * 比例
                          const ratioMap: Record<string, number> = {
                            SW_20: 0.2,
                            SW_30: 0.3,
                            SW_40: 0.4,
                          };
                          const ratio = ratioMap[value] || 0;
                          
                          if (Array.isArray(products) && products.length > 0) {
                            calculatedAmount = products
                              .filter((p: any) => {
                                const productType = Number(p.productType || p.type || 0);
                                // 软件类型：1 (SaaS软件), 5 (生态软件), 6 (私有化软件)
                                return [1, 5, 6].includes(productType);
                              })
                              .reduce((sum: number, p: any) => {
                                const reallyAmount = Number(p.reallyAmount || p.amount || p.price || 0);
                                return sum + (reallyAmount * ratio);
                              }, 0);
                            // 保留两位小数
                            calculatedAmount = Math.round(calculatedAmount * 100) / 100;
                          }
                          break;
                        }
                        default:
                          calculatedAmount = pendingAmountNum;
                      }
                      
                      setFieldValue('paymentAmount', calculatedAmount.toFixed(2));
                    } else if (value === 'CUSTOM') {
                      // 自定义：清空金额，让用户手动输入
                      setFieldValue('paymentAmount', '');
                    }
                  }}
                  isRequired
                />
                {errors.paymentRatio && touched.paymentRatio && (
                  <Text className="text-xs text-error mb-2">{errors.paymentRatio}</Text>
                )}

                {/* 支付金额 */}
                <View className="mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-error mr-1">*</Text>
                    <Text className="text-sm text-textLight">支付金额</Text>
                  </View>
                  <View className="flex-row items-center bg-white px-4 py-3 rounded-lg border border-gray-200">
                    <Text className="text-sm text-textLight mr-2">
                      {detail.currency || 'CNY'}
                    </Text>
                    <TextInput
                      value={values.paymentAmount}
                      onChangeText={(text) => setFieldValue('paymentAmount', text)}
                      placeholder="请输入支付金额"
                      keyboardType="numeric"
                      className="flex-1 text-sm text-text"
                      editable={values.paymentRatio === 'CUSTOM'}
                    />
                  </View>
                  {errors.paymentAmount && touched.paymentAmount && (
                    <Text className="text-xs text-error mt-1">{errors.paymentAmount}</Text>
                  )}
                </View>
              </View>

              {/* 提交按钮 */}
              <View className="mb-4">
                <UnifiedButton
                  title="创建收款单"
                  onPress={submitForm}
                  variant="solid"
                  color="primary"
                  disabled={loading}
                />
              </View>
            </ScrollView>
          )}
        </Formik>
      </View>
    </GradientScreenContainer>
  );
}
