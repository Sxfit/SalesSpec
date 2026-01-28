/**
 * 发票管理表单页面（创建发票申请）
 * 提供发票申请的创建功能
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { invoiceApi, type CreateInvoiceData } from '../../../../api/invoice';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface InvoiceFormRouteParams {
  orderNo?: string;                      // 订单号（可选，从订单详情页传入）
  onSuccess?: () => void;
}

/**
 * 发票表单数据接口
 */
interface InvoiceFormData {
  orderNo: string;
  invoiceMethod: string;                  // 开票方式：system-系统开具, external-外部开具
  invoiceType: string;                    // 发票类型：domestic-国内, overseas-海外
  invoiceCategory: string;               // 发票类型：GENERAL-普通发票, SPECIAL-专用发票
  headerName: string;                     // 抬头名称
  buyerTaxCode: string;                   // 单位税号
  invoiceAmount: string;                  // 开票金额
  remark?: string;                        // 备注
}

/**
 * 表单验证规则
 */
const validateForm = (values: InvoiceFormData) => {
  const errors: Partial<Record<keyof InvoiceFormData, string>> = {};

  if (!values.orderNo || !values.orderNo.trim()) {
    errors.orderNo = '订单号不能为空';
  }

  if (!values.invoiceMethod) {
    errors.invoiceMethod = '请选择开票方式';
  }

  if (!values.invoiceType) {
    errors.invoiceType = '请选择发票类型';
  }

  if (!values.invoiceCategory) {
    errors.invoiceCategory = '请选择发票类型';
  }

  if (!values.headerName || !values.headerName.trim()) {
    errors.headerName = '抬头名称不能为空';
  } else if (values.headerName.length > 100) {
    errors.headerName = '抬头名称不能超过100个字符';
  }

  if (!values.buyerTaxCode || !values.buyerTaxCode.trim()) {
    errors.buyerTaxCode = '单位税号不能为空';
  }

  if (!values.invoiceAmount || !values.invoiceAmount.trim()) {
    errors.invoiceAmount = '开票金额不能为空';
  } else {
    const amount = Number(values.invoiceAmount);
    if (isNaN(amount) || amount <= 0) {
      errors.invoiceAmount = '开票金额必须大于0';
    }
  }

  if (values.remark && values.remark.length > 500) {
    errors.remark = '备注不能超过500个字符';
  }

  return errors;
};

/**
 * 开票方式选项
 */
const invoiceMethodOptions = [
  { label: '系统开具', value: 'system' },
  { label: '外部开具', value: 'external' },
];

/**
 * 发票类型选项
 */
const invoiceTypeOptions = [
  { label: '国内发票', value: 'domestic' },
  { label: '海外发票', value: 'overseas' },
];

/**
 * 发票类型选项（普通/专用）
 */
const invoiceCategoryOptions = [
  { label: '普通发票', value: 'GENERAL' },
  { label: '专用发票', value: 'SPECIAL' },
];

/**
 * 选择器组件
 */
const SelectorField = React.memo<{
  label: string;
  value: string | undefined;
  options: Array<{ label: string; value: string }>;
  onSelect: (value: string) => void;
  isRequired?: boolean;
}>(({ label, value, options, onSelect, isRequired = false }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <View className="mx-4 mb-4">
      <View className="flex-row items-center mb-2">
        {isRequired && (
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
        )}
        <Text className="text-sm text-text">{label}</Text>
      </View>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        className="flex-row items-center border-b border-border py-2"
        activeOpacity={0.7}
      >
        <Text
          className={`flex-1 text-sm ${selectedOption ? 'text-text' : 'text-textLight'}`}
        >
          {selectedOption ? selectedOption.label : `请选择${label}`}
        </Text>
        <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
      </TouchableOpacity>

      <BottomSheet
        isVisible={modalVisible}
        onBackdropPress={() => setModalVisible(false)}
      >
        <View className="bg-white rounded-t-3xl p-4 max-h-96">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-text">选择{label}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {options.map(option => (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  onSelect(option.value);
                  setModalVisible(false);
                }}
                className="py-3 border-b border-gray-100"
                activeOpacity={0.7}
              >
                <Text className="text-base text-text">{option.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  );
});

/**
 * 发票管理表单页面
 */
export default function InvoiceFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as InvoiceFormRouteParams | undefined;
  const orderNo = params?.orderNo;
  const onSuccess = params?.onSuccess;

  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState<InvoiceFormData>({
    orderNo: orderNo || '',
    invoiceMethod: '',
    invoiceType: 'domestic',
    invoiceCategory: 'GENERAL',
    headerName: '',
    buyerTaxCode: '',
    invoiceAmount: '',
    remark: '',
  });

  // 设置导航栏
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerLeft: () => (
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
          <Text className="text-xl font-semibold text-text ml-2">创建发票申请</Text>
        </View>
      ),
    });
  }, [navigation]);

  // 如果传入了订单号，更新初始值
  useEffect(() => {
    if (orderNo) {
      setInitialValues(prev => ({ ...prev, orderNo }));
    }
  }, [orderNo]);

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: InvoiceFormData) => {
    try {
      setLoading(true);

      const submitData: CreateInvoiceData = {
        orderNo: values.orderNo,
        invoiceMethod: values.invoiceMethod,
        invoiceType: values.invoiceType,
        invoiceCategory: values.invoiceCategory,
        headerName: values.headerName,
        buyerTaxCode: values.buyerTaxCode,
        invoiceAmount: Number(values.invoiceAmount),
        ...(values.remark && { remark: values.remark }),
      };

      await invoiceApi.createInvoice(submitData);
      showToast('发票申请创建成功');
      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('创建发票申请失败:', error);
      showToast('创建发票申请失败');
    } finally {
      setLoading(false);
    }
  });

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        validate={validateForm}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ handleChange, handleBlur, handleSubmit: submitForm, values, errors, touched, setFieldValue }) => (
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: wp(20) }}
            >
              {/* 订单号 */}
              <View className="mx-4 mb-4 mt-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">订单号</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.orderNo && touched.orderNo ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入订单号"
                    value={values.orderNo}
                    placeholderTextColor={colors.textLight}
                    editable={!orderNo} // 如果从订单详情传入，则不可编辑
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('orderNo')}
                    onBlur={handleBlur('orderNo')}
                  />
                </View>
                {errors.orderNo && touched.orderNo && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.orderNo}</Text>
                  </View>
                )}
              </View>

              {/* 开票方式 */}
              <SelectorField
                label="开票方式"
                value={values.invoiceMethod}
                options={invoiceMethodOptions}
                onSelect={(value) => {
                  setFieldValue('invoiceMethod', value);
                }}
                isRequired={true}
              />
              {errors.invoiceMethod && touched.invoiceMethod && (
                <View className="mx-4 mt-1 mb-2">
                  <Text className="text-error text-xs">{errors.invoiceMethod}</Text>
                </View>
              )}

              {/* 发票类型 */}
              <SelectorField
                label="发票类型"
                value={values.invoiceType}
                options={invoiceTypeOptions}
                onSelect={(value) => {
                  setFieldValue('invoiceType', value);
                }}
                isRequired={true}
              />
              {errors.invoiceType && touched.invoiceType && (
                <View className="mx-4 mt-1 mb-2">
                  <Text className="text-error text-xs">{errors.invoiceType}</Text>
                </View>
              )}

              {/* 发票类型（普通/专用） */}
              <SelectorField
                label="发票类型"
                value={values.invoiceCategory}
                options={invoiceCategoryOptions}
                onSelect={(value) => {
                  setFieldValue('invoiceCategory', value);
                }}
                isRequired={true}
              />
              {errors.invoiceCategory && touched.invoiceCategory && (
                <View className="mx-4 mt-1 mb-2">
                  <Text className="text-error text-xs">{errors.invoiceCategory}</Text>
                </View>
              )}

              {/* 抬头名称 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">抬头名称</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.headerName && touched.headerName ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入抬头名称"
                    value={values.headerName}
                    placeholderTextColor={colors.textLight}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('headerName')}
                    onBlur={handleBlur('headerName')}
                  />
                </View>
                {errors.headerName && touched.headerName && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.headerName}</Text>
                  </View>
                )}
              </View>

              {/* 单位税号 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">单位税号</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.buyerTaxCode && touched.buyerTaxCode ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入单位税号"
                    value={values.buyerTaxCode}
                    placeholderTextColor={colors.textLight}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('buyerTaxCode')}
                    onBlur={handleBlur('buyerTaxCode')}
                  />
                </View>
                {errors.buyerTaxCode && touched.buyerTaxCode && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.buyerTaxCode}</Text>
                  </View>
                )}
              </View>

              {/* 开票金额 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">开票金额</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.invoiceAmount && touched.invoiceAmount ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入开票金额"
                    value={values.invoiceAmount}
                    placeholderTextColor={colors.textLight}
                    keyboardType="numeric"
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('invoiceAmount')}
                    onBlur={handleBlur('invoiceAmount')}
                  />
                </View>
                {errors.invoiceAmount && touched.invoiceAmount && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.invoiceAmount}</Text>
                  </View>
                )}
              </View>

              {/* 备注 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">备注</Text>
                </View>
                <View className="flex-row items-start border-b border-border py-2">
                  <TextInput
                    placeholder="请输入备注"
                    value={values.remark}
                    placeholderTextColor={colors.textLight}
                    multiline
                    numberOfLines={4}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'top',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      minHeight: wp(15),
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('remark')}
                    onBlur={handleBlur('remark')}
                  />
                </View>
                {errors.remark && touched.remark && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.remark}</Text>
                  </View>
                )}
              </View>
            </ScrollView>

            {/* 底部提交按钮 */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
              <UnifiedButton
                title="创建发票申请"
                onPress={async () => {
                  await submitForm();
                }}
                variant="solid"
                color="primary"
                fullWidth
                disabled={loading}
              />
            </View>
          </View>
        )}
      </Formik>
    </GradientScreenContainer>
  );
}
