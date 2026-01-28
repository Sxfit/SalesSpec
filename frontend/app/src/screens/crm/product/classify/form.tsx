/**
 * 产品分类表单页面（新增/编辑）
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productClassifyApi, type EnumItem, type ProductClassifyData } from '../../../../api/productClassify';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ConfirmDialog } from '../../../../components/unified';
import { useLoading } from '../../../../components/loading';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import { FormValidator } from '../../../../utils/validation';

/**
 * 产品分类表单数据接口
 */
interface ProductClassifyFormData {
  classifyName: string; // 分类名称*
  classifyCode: string; // 分类编码*
  deliveryType?: string; // 交付方式
  billingMethod?: string; // 计费方式
  billingEntity?: string; // 计费主体
  sellingUnit?: string; // 售卖单位
  status?: string; // 状态
}

/**
 * 产品分类表单页面
 */
export default function ProductClassifyForm() {
  const route = useRoute();
  const params = route.params as { classifyId?: string; onSuccess?: () => void };
  const classifyId = params?.classifyId;
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingValues, setPendingValues] = useState<ProductClassifyFormData | null>(null);

  // 枚举选项
  const [deliveryOptions, setDeliveryOptions] = useState<EnumItem[]>([]);
  const [billingMethodOptions, setBillingMethodOptions] = useState<EnumItem[]>([]);
  const [billingEntityOptions, setBillingEntityOptions] = useState<EnumItem[]>([]);
  const [sellingUnitOptions, setSellingUnitOptions] = useState<EnumItem[]>([]);

  // 选择器状态
  const [deliveryModalVisible, setDeliveryModalVisible] = useState(false);
  const [billingMethodModalVisible, setBillingMethodModalVisible] = useState(false);
  const [billingEntityModalVisible, setBillingEntityModalVisible] = useState(false);
  const [sellingUnitModalVisible, setSellingUnitModalVisible] = useState(false);

  // 搜索文本
  const [deliverySearchText, setDeliverySearchText] = useState('');
  const [billingMethodSearchText, setBillingMethodSearchText] = useState('');
  const [billingEntitySearchText, setBillingEntitySearchText] = useState('');
  const [sellingUnitSearchText, setSellingUnitSearchText] = useState('');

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
          <Text className="text-xl font-semibold text-text ml-2">
            {classifyId ? '编辑产品分类' : '新建产品分类'}
          </Text>
        </View>
      ),
    });
  }, [navigation, classifyId]);

  // 获取枚举选项
  const fetchEnumOptions = useCallback(async () => {
    try {
      const [delivery, billingMethod, billingEntity, sellingUnit] = await Promise.all([
        productClassifyApi.searchDeliveryEnum(),
        productClassifyApi.searchBillingMethodEnum(),
        productClassifyApi.searchBillingEntityEnum(),
        productClassifyApi.searchSellingUnitEnum(),
      ]);

      setDeliveryOptions(delivery);
      setBillingMethodOptions(billingMethod);
      setBillingEntityOptions(billingEntity);
      setSellingUnitOptions(sellingUnit);
    } catch (error) {
      logger.error('获取枚举选项失败:', error);
    }
  }, []);

  // 获取产品分类详情并填充表单
  const fetchClassifyDetail = useCallback(
    async (setValues: (values: ProductClassifyFormData) => void) => {
      if (classifyId) {
        try {
          showLoading();
          const res = await productClassifyApi.searchProductClassifyById(classifyId);
          logger.debug('获取产品分类详情成功:', res);

          // 将详情数据映射到表单字段
          const formValues: ProductClassifyFormData = {
            classifyName: (res as any).classifyName || '',
            classifyCode: (res as any).classifyCode || '',
            deliveryType: (res as any).deliveryType || '',
            billingMethod: (res as any).billingMethod || '',
            billingEntity: (res as any).billingEntity || '',
            sellingUnit: (res as any).sellingUnit || '',
            status: res.status || '',
          };

          // 填充表单数据
          setValues(formValues);
        } catch (error) {
          logger.error('获取产品分类详情失败:', error);
          showToast('获取产品分类详情失败');
        } finally {
          hideLoading();
        }
      }
    },
    [classifyId, showLoading, hideLoading],
  );

  // 实际提交表单
  const doSubmitForm = useMemoizedFn(async (values: ProductClassifyFormData) => {
    try {
      showLoading();

      const data: ProductClassifyData = {
        ...(classifyId && { id: classifyId }),
        classifyName: values.classifyName,
        classifyCode: values.classifyCode,
        deliveryType: values.deliveryType || '',
        billingMethod: values.billingMethod || '',
        billingEntity: values.billingEntity || '',
        sellingUnit: values.sellingUnit || '',
        status: values.status || '',
      };

      if (classifyId) {
        await productClassifyApi.updateProductClassifyById(data);
        showToast('更新成功');
      } else {
        await productClassifyApi.addProductClassify(data);
        showToast('创建成功');
      }

      hideLoading();
      params?.onSuccess?.();
      goBack();
    } catch (error) {
      hideLoading();
      showToast(classifyId ? '更新失败' : '创建失败');
      logger.error('提交失败:', error);
    }
  });

  // 处理提交（验证后显示确认对话框）
  const handleSubmitForm = useMemoizedFn(async (values: ProductClassifyFormData) => {
    // 验证必填字段
    const validator = new FormValidator();

    validator.validateField('classifyName', values.classifyName, [
      value => (value ? null : '分类名称不能为空'),
    ]);

    validator.validateField('classifyCode', values.classifyCode, [
      value => (value ? null : '分类编码不能为空'),
    ]);

    if (validator.hasErrors()) {
      const errors = validator.getErrors();
      const firstError = Array.isArray(errors) ? errors[0] : Object.values(errors)[0][0];
      showToast(firstError);
      return;
    }

    // 保存待提交的值并显示确认对话框
    setPendingValues(values);
    setShowConfirmDialog(true);
  });

  // 确认提交
  const handleConfirmSubmit = useCallback(() => {
    setShowConfirmDialog(false);
    if (pendingValues) {
      doSubmitForm(pendingValues);
      setPendingValues(null);
    }
  }, [pendingValues, doSubmitForm]);

  // 取消提交
  const handleCancelSubmit = useCallback(() => {
    setShowConfirmDialog(false);
    setPendingValues(null);
  }, []);

  // 过滤后的选项
  const filteredDeliveryOptions = useMemo(() => {
    if (!deliverySearchText.trim()) {
      return deliveryOptions;
    }
    const lowerSearchText = deliverySearchText.toLowerCase();
    return deliveryOptions.filter(
      option => option.value.toLowerCase().includes(lowerSearchText),
    );
  }, [deliveryOptions, deliverySearchText]);

  const filteredBillingMethodOptions = useMemo(() => {
    if (!billingMethodSearchText.trim()) {
      return billingMethodOptions;
    }
    const lowerSearchText = billingMethodSearchText.toLowerCase();
    return billingMethodOptions.filter(
      option => option.value.toLowerCase().includes(lowerSearchText),
    );
  }, [billingMethodOptions, billingMethodSearchText]);

  const filteredBillingEntityOptions = useMemo(() => {
    if (!billingEntitySearchText.trim()) {
      return billingEntityOptions;
    }
    const lowerSearchText = billingEntitySearchText.toLowerCase();
    return billingEntityOptions.filter(
      option => option.value.toLowerCase().includes(lowerSearchText),
    );
  }, [billingEntityOptions, billingEntitySearchText]);

  const filteredSellingUnitOptions = useMemo(() => {
    if (!sellingUnitSearchText.trim()) {
      return sellingUnitOptions;
    }
    const lowerSearchText = sellingUnitSearchText.toLowerCase();
    return sellingUnitOptions.filter(
      option => option.value.toLowerCase().includes(lowerSearchText),
    );
  }, [sellingUnitOptions, sellingUnitSearchText]);

  // 初始值
  const initialValues: ProductClassifyFormData = {
    classifyName: '',
    classifyCode: '',
    deliveryType: '',
    billingMethod: '',
    billingEntity: '',
    sellingUnit: '',
    status: '',
  };

  // 选择器组件
  const renderSelector = useCallback((
    label: string,
    value: string | undefined,
    options: EnumItem[],
    searchText: string,
    onSearchChange: (text: string) => void,
    onSelect: (option: EnumItem) => void,
    visible: boolean,
    onToggle: () => void,
    isRequired = false,
  ) => (
    <View className="flex-row items-center mx-4 mb-4">
      {isRequired && (
        <View className="w-3">
          <Text className="text-error ml-1">*</Text>
        </View>
      )}
      <TouchableOpacity
        className={'flex-row items-center border-b border-border py-2 flex-1'}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        <View className="flex-1">
          <Text className="text-sm text-text">{label}</Text>
        </View>
        <View className="flex-row items-center justify-between flex-[4]">
          <Text
            className={`text-sm ${value ? 'text-text' : 'text-textLight'}`}
          >
            {value ? options.find(opt => opt.code === value)?.value || value : '请选择'}
          </Text>
          <Icon
            name="chevron-right"
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
        </View>
      </TouchableOpacity>

      <BottomSheet isVisible={visible} onBackdropPress={onToggle}>
        <View className="bg-white rounded-t-3xl p-4" style={{ maxHeight: wp(80) }}>
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-text">{label}</Text>
            <TouchableOpacity onPress={onToggle}>
              <Icon name="close" type="material" size={wp(6)} color={colors.text} />
            </TouchableOpacity>
          </View>

          <SearchBar
            placeholder="搜索"
            onChangeText={onSearchChange}
            value={searchText}
            platform="default"
            containerStyle={{
              backgroundColor: 'transparent',
              borderTopWidth: 0,
              borderBottomWidth: 0,
              paddingHorizontal: 0,
            }}
            inputContainerStyle={{
              backgroundColor: colors.backgroundLight,
              borderRadius: wp(2),
            }}
          />

          <ScrollView className="mt-4" style={{ maxHeight: wp(60) }} showsVerticalScrollIndicator={false}>
            {options.length === 0 ? (
              <View className="py-8 items-center">
                <Text className="text-textLight">暂无选项</Text>
              </View>
            ) : (
              options.map(option => (
                <TouchableOpacity
                  key={option.code}
                  onPress={() => {
                    onSelect(option);
                    onToggle();
                  }}
                  className="py-3 px-4 border-b border-gray-100 active:bg-gray-50"
                  activeOpacity={0.7}
                >
                  <Text className="text-base text-text">{option.value}</Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  ), []);

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        onSubmit={async values => {
          await handleSubmitForm(values);
        }}
        enableReinitialize={true}
      >
        {({ handleChange, handleBlur, handleSubmit, setFieldValue, setValues, values, errors, touched }) => {
          // 在组件挂载时获取详情并填充表单
          useEffect(() => {
            fetchClassifyDetail(setValues);
            fetchEnumOptions();
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, []);

          return (
            <Fragment>
              <View className="flex-1">
                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                  <View className="px-4 py-4">
                    {/* 基本信息 */}
                    <View className="bg-white rounded-2xl pt-4 mb-4">
                      <Text className="text-base font-semibold text-text mb-4 mx-4">基本信息</Text>

                      {/* 分类名称 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.classifyName && errors.classifyName ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">分类名称</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.classifyName}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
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
                            onChangeText={handleChange('classifyName')}
                            onBlur={handleBlur('classifyName')}
                          />
                        </View>
                      </View>
                      {errors.classifyName && touched.classifyName && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.classifyName}</Text>
                        </View>
                      )}

                      {/* 分类编码 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.classifyCode && errors.classifyCode ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">分类编码</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.classifyCode}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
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
                            onChangeText={handleChange('classifyCode')}
                            onBlur={handleBlur('classifyCode')}
                          />
                        </View>
                      </View>
                      {errors.classifyCode && touched.classifyCode && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.classifyCode}</Text>
                        </View>
                      )}

                      {/* 交付方式 */}
                      {renderSelector(
                        '交付方式',
                        values.deliveryType,
                        filteredDeliveryOptions,
                        deliverySearchText,
                        setDeliverySearchText,
                        option => setFieldValue('deliveryType', option.code),
                        deliveryModalVisible,
                        () => setDeliveryModalVisible(!deliveryModalVisible),
                        false,
                      )}

                      {/* 计费方式 */}
                      {renderSelector(
                        '计费方式',
                        values.billingMethod,
                        filteredBillingMethodOptions,
                        billingMethodSearchText,
                        setBillingMethodSearchText,
                        option => setFieldValue('billingMethod', option.code),
                        billingMethodModalVisible,
                        () => setBillingMethodModalVisible(!billingMethodModalVisible),
                        false,
                      )}

                      {/* 计费主体 */}
                      {renderSelector(
                        '计费主体',
                        values.billingEntity,
                        filteredBillingEntityOptions,
                        billingEntitySearchText,
                        setBillingEntitySearchText,
                        option => setFieldValue('billingEntity', option.code),
                        billingEntityModalVisible,
                        () => setBillingEntityModalVisible(!billingEntityModalVisible),
                        false,
                      )}

                      {/* 售卖单位 */}
                      {renderSelector(
                        '售卖单位',
                        values.sellingUnit,
                        filteredSellingUnitOptions,
                        sellingUnitSearchText,
                        setSellingUnitSearchText,
                        option => setFieldValue('sellingUnit', option.code),
                        sellingUnitModalVisible,
                        () => setSellingUnitModalVisible(!sellingUnitModalVisible),
                        false,
                      )}
                    </View>
                  </View>
                </ScrollView>

                {/* 底部提交按钮 */}
                <View className="px-4 py-4 bg-white border-t border-gray-100">
                  <TouchableOpacity
                    onPress={() => handleSubmit()}
                    className="bg-primary rounded-lg py-4 items-center"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Text className="text-white text-base font-semibold">
                      {classifyId ? '保存' : '创建'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Fragment>
          );
        }}
      </Formik>
      <ConfirmDialog
        visible={showConfirmDialog}
        title="确认提交"
        message={classifyId ? '确定要保存修改吗？' : '确定要创建该产品分类吗？'}
        confirmText="确认"
        cancelText="取消"
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </GradientScreenContainer>
  );
}
