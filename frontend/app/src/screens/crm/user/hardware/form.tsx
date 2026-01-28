/**
 * 硬件发货表单页面（创建）
 * 提供硬件发货的创建功能
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { hardwareShipmentApi, type CreateHardwareShipmentData } from '../../../../api/hardwareShipment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface HardwareShipmentFormRouteParams {
  orderId?: string;
  onSuccess?: () => void;
}

/**
 * 硬件发货表单数据接口
 */
interface HardwareShipmentFormData {
  orderId: string;
  receiverName: string;
  receiverPhone: string;
  receiverPhoneArea?: string;
  receiverAddress?: string;
  shipmentMethod?: string;
  logisticsCompany?: string;
  logisticsNo?: string;
  handlerUser?: string;
}

/**
 * 表单验证规则
 */
const validateForm = (values: HardwareShipmentFormData) => {
  const errors: Partial<Record<keyof HardwareShipmentFormData, string>> = {};

  if (!values.orderId || !values.orderId.trim()) {
    errors.orderId = '订单ID不能为空';
  }

  if (!values.receiverName || !values.receiverName.trim()) {
    errors.receiverName = '收货人不能为空';
  }

  if (!values.receiverPhone || !values.receiverPhone.trim()) {
    errors.receiverPhone = '收货人电话不能为空';
  }

  return errors;
};

/**
 * 发货方式选项
 */
const shipmentMethodOptions = [
  { label: '快递', value: 'EXPRESS' },
  { label: '物流', value: 'LOGISTICS' },
  { label: '自提', value: 'SELF_PICKUP' },
];

/**
 * 硬件发货表单页面
 */
export default function HardwareShipmentFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as HardwareShipmentFormRouteParams | undefined;
  const orderId = params?.orderId;
  const onSuccess = params?.onSuccess;

  const [shipmentMethodModalVisible, setShipmentMethodModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState<HardwareShipmentFormData>({
    orderId: orderId || '',
    receiverName: '',
    receiverPhone: '',
    receiverPhoneArea: '',
    receiverAddress: '',
    shipmentMethod: 'EXPRESS',
    logisticsCompany: '',
    logisticsNo: '',
    handlerUser: '',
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
          <Text className="text-xl font-semibold text-text ml-2">创建硬件发货</Text>
        </View>
      ),
    });
  }, [navigation]);

  // 如果有订单ID，获取发货信息
  useEffect(() => {
    if (orderId) {
      fetchShipmentInfo();
    }
  }, [orderId]);

  /**
   * 获取发货信息（用于预填充表单）
   */
  const fetchShipmentInfo = useMemoizedFn(async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      const res = await hardwareShipmentApi.getInfo({ orderId });
      const info = res as any;
      setInitialValues(prev => ({
        ...prev,
        orderId: orderId,
        // 可以根据返回的信息预填充其他字段
      }));
    } catch (error) {
      logger.error('获取发货信息失败:', error);
      // 不显示错误提示，允许用户手动填写
    } finally {
      setLoading(false);
    }
  });

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: HardwareShipmentFormData) => {
    try {
      setLoading(true);

      const submitData: CreateHardwareShipmentData = {
        orderId: values.orderId,
        receiverName: values.receiverName,
        receiverPhone: values.receiverPhone,
        receiverPhoneArea: values.receiverPhoneArea,
        receiverAddress: values.receiverAddress,
        shipmentMethod: values.shipmentMethod as any,
        logisticsCompany: values.logisticsCompany,
        logisticsNo: values.logisticsNo,
        handlerUser: values.handlerUser,
        // details 需要从商品选择器获取，这里暂时为空数组
        details: [],
      };

      await hardwareShipmentApi.create(submitData);
      showToast('发货单创建成功');
      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('创建发货单失败:', error);
      showToast('创建发货单失败');
    } finally {
      setLoading(false);
    }
  });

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

  if (loading && orderId) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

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
              {/* 订单ID */}
              <View className="mx-4 mb-4 mt-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">订单ID</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.orderId && touched.orderId ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入订单ID"
                    value={values.orderId}
                    placeholderTextColor={colors.textLight}
                    editable={!orderId}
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
                      }),
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('orderId')}
                    onBlur={handleBlur('orderId')}
                  />
                </View>
                {errors.orderId && touched.orderId && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.orderId}</Text>
                  </View>
                )}
              </View>

              {/* 收货人 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">收货人</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.receiverName && touched.receiverName ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入收货人"
                    value={values.receiverName}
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
                      }),
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('receiverName')}
                    onBlur={handleBlur('receiverName')}
                  />
                </View>
                {errors.receiverName && touched.receiverName && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.receiverName}</Text>
                  </View>
                )}
              </View>

              {/* 收货人电话 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">收货人电话</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.receiverPhone && touched.receiverPhone ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入收货人电话"
                    value={values.receiverPhone}
                    placeholderTextColor={colors.textLight}
                    keyboardType="phone-pad"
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
                      }),
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('receiverPhone')}
                    onBlur={handleBlur('receiverPhone')}
                  />
                </View>
                {errors.receiverPhone && touched.receiverPhone && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.receiverPhone}</Text>
                  </View>
                )}
              </View>

              {/* 收货地址 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">收货地址</Text>
                </View>
                <View className="flex-row items-start border-b border-border py-2">
                  <TextInput
                    placeholder="请输入收货地址"
                    value={values.receiverAddress}
                    placeholderTextColor={colors.textLight}
                    multiline
                    numberOfLines={3}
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
                    onChangeText={handleChange('receiverAddress')}
                    onBlur={handleBlur('receiverAddress')}
                  />
                </View>
              </View>

              {/* 发货方式 */}
              <SelectorField
                label="发货方式"
                value={values.shipmentMethod}
                options={shipmentMethodOptions}
                onSelect={(value) => {
                  setFieldValue('shipmentMethod', value);
                }}
                isRequired={false}
              />

              {/* 物流公司 */}
              {values.shipmentMethod && values.shipmentMethod !== 'SELF_PICKUP' && (
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-sm text-text">物流公司</Text>
                  </View>
                  <View className="flex-row items-center border-b border-border py-2">
                    <TextInput
                      placeholder="请输入物流公司"
                      value={values.logisticsCompany}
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
                        }),
                      }}
                      underlineColorAndroid="transparent"
                      clearButtonMode="never"
                      onChangeText={handleChange('logisticsCompany')}
                      onBlur={handleBlur('logisticsCompany')}
                    />
                  </View>
                </View>
              )}

              {/* 物流单号 */}
              {values.shipmentMethod && values.shipmentMethod !== 'SELF_PICKUP' && (
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-sm text-text">物流单号</Text>
                  </View>
                  <View className="flex-row items-center border-b border-border py-2">
                    <TextInput
                      placeholder="请输入物流单号"
                      value={values.logisticsNo}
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
                        }),
                      }}
                      underlineColorAndroid="transparent"
                      clearButtonMode="never"
                      onChangeText={handleChange('logisticsNo')}
                      onBlur={handleBlur('logisticsNo')}
                    />
                  </View>
                </View>
              )}
            </ScrollView>

            {/* 底部操作按钮 */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
              <UnifiedButton
                title="创建发货单"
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
