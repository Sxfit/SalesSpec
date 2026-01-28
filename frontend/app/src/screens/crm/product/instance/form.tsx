/**
 * 产品实例表单页面（新增/编辑）
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productClassifyApi, type EnumItem } from '../../../../api/productClassify';
import { productInstanceApi, type ProductInstanceData } from '../../../../api/productInstance';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ConfirmDialog } from '../../../../components/unified';
import { useLoading } from '../../../../components/loading';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import { FormValidator } from '../../../../utils/validation';

/**
 * 产品实例表单数据接口
 */
interface ProductInstanceFormData {
  productName: string; // 产品名称*
  productCode: string; // 产品编码*
  classifyId: string; // 分类ID*
  status: string; // 状态*
  productAlias?: string; // 产品别名
  billingMethod?: string; // 计费方式
  billingEntity?: string; // 计费主体
  sellingUnit?: string; // 售卖单位
  shortDesc?: string; // 简介
  productDesc?: string; // 图文描述
}

/**
 * 产品实例表单页面
 */
export default function ProductInstanceForm() {
  const route = useRoute();
  const params = route.params as { instanceId?: string; onSuccess?: () => void };
  const instanceId = params?.instanceId;
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingValues, setPendingValues] = useState<ProductInstanceFormData | null>(null);

  // 枚举选项
  const [billingMethodOptions, setBillingMethodOptions] = useState<EnumItem[]>([]);
  const [billingEntityOptions, setBillingEntityOptions] = useState<EnumItem[]>([]);
  const [sellingUnitOptions, setSellingUnitOptions] = useState<EnumItem[]>([]);

  // 选择器状态
  const [billingMethodModalVisible, setBillingMethodModalVisible] = useState(false);
  const [billingEntityModalVisible, setBillingEntityModalVisible] = useState(false);
  const [sellingUnitModalVisible, setSellingUnitModalVisible] = useState(false);

  // 搜索文本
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
            {instanceId ? '编辑产品' : '新建产品'}
          </Text>
        </View>
      ),
    });
  }, [navigation, instanceId]);

  // 获取枚举选项
  const fetchEnumOptions = useCallback(async () => {
    try {
      const [billingMethod, billingEntity, sellingUnit] = await Promise.all([
        productClassifyApi.searchBillingMethodEnum(),
        productClassifyApi.searchBillingEntityEnum(),
        productClassifyApi.searchSellingUnitEnum(),
      ]);

      setBillingMethodOptions(billingMethod);
      setBillingEntityOptions(billingEntity);
      setSellingUnitOptions(sellingUnit);
    } catch (error) {
      logger.error('获取枚举选项失败:', error);
    }
  }, []);

  // 获取产品实例详情并填充表单
  const fetchInstanceDetail = useCallback(
    async (setValues: (values: ProductInstanceFormData) => void) => {
      if (instanceId) {
        try {
          showLoading();
          const res = await productInstanceApi.searchProductInstanceById(instanceId);
          logger.debug('获取产品详情成功:', res);

          const detail = res as any;

          // 将详情数据映射到表单字段
          const formValues: ProductInstanceFormData = {
            productName: detail.productInstanceName || detail.productName || '',
            productCode: detail.productInstanceCode || detail.productCode || '',
            classifyId: detail.classifyId || '',
            status: detail.status || '',
            productAlias: detail.productInstanceAlias || '',
            billingMethod: detail.billingMethod || '',
            billingEntity: detail.billingEntity || '',
            sellingUnit: detail.sellingUnit || '',
            shortDesc: detail.shortDesc || '',
            productDesc: detail.productDesc || '',
          };

          // 填充表单数据
          setValues(formValues);
        } catch (error) {
          logger.error('获取产品详情失败:', error);
          showToast('获取产品详情失败');
        } finally {
          hideLoading();
        }
      }
    },
    [instanceId, showLoading, hideLoading],
  );

  // 实际提交表单
  const doSubmitForm = useMemoizedFn(async (values: ProductInstanceFormData) => {
    try {
      showLoading();

      const data: ProductInstanceData = {
        ...(instanceId && { id: instanceId }),
        productName: values.productName,
        productCode: values.productCode,
        classifyId: values.classifyId,
        status: values.status,
        ...(values.productAlias && { productInstanceAlias: values.productAlias }),
        ...(values.billingMethod && { billingMethod: values.billingMethod }),
        ...(values.billingEntity && { billingEntity: values.billingEntity }),
        ...(values.sellingUnit && { sellingUnit: values.sellingUnit }),
        ...(values.shortDesc && { shortDesc: values.shortDesc }),
        ...(values.productDesc && { productDesc: values.productDesc }),
      };

      if (instanceId) {
        await productInstanceApi.updateProductInstance(data);
        showToast('更新成功');
      } else {
        await productInstanceApi.addProductInstance(data);
        showToast('创建成功');
      }

      hideLoading();
      params?.onSuccess?.();
      goBack();
    } catch (error) {
      hideLoading();
      showToast(instanceId ? '更新失败' : '创建失败');
      logger.error('提交失败:', error);
    }
  });

  // 处理提交（验证后显示确认对话框）
  const handleSubmitForm = useMemoizedFn(async (values: ProductInstanceFormData) => {
    // 验证必填字段
    const validator = new FormValidator();

    validator.validateField('productName', values.productName, [
      value => (value ? null : '产品名称不能为空'),
    ]);

    validator.validateField('productCode', values.productCode, [
      value => (value ? null : '产品编码不能为空'),
    ]);

    validator.validateField('classifyId', values.classifyId, [
      value => (value ? null : '产品分类不能为空'),
    ]);

    validator.validateField('status', values.status, [
      value => (value ? null : '状态不能为空'),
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

  // 选择器组件
  const renderSelector = useCallback(
    (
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
          className="flex-row items-center border-b border-border py-2 flex-1"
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
    ),
    [],
  );

  // 初始值
  const initialValues: ProductInstanceFormData = {
    productName: '',
    productCode: '',
    classifyId: '',
    status: '',
    productAlias: '',
    billingMethod: '',
    billingEntity: '',
    sellingUnit: '',
    shortDesc: '',
    productDesc: '',
  };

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
            fetchInstanceDetail(setValues);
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

                      {/* 产品名称 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.productName && errors.productName ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">产品名称</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.productName}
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
                            onChangeText={handleChange('productName')}
                            onBlur={handleBlur('productName')}
                          />
                        </View>
                      </View>
                      {errors.productName && touched.productName && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.productName}</Text>
                        </View>
                      )}

                      {/* 产品编码 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.productCode && errors.productCode ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">产品编码</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.productCode}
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
                            onChangeText={handleChange('productCode')}
                            onBlur={handleBlur('productCode')}
                          />
                        </View>
                      </View>
                      {errors.productCode && touched.productCode && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.productCode}</Text>
                        </View>
                      )}

                      {/* 产品别名 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3" />
                        <View className="flex-row items-center border-b border-border py-2 flex-1">
                          <View className="flex-1">
                            <Text className="text-sm text-text">产品别名</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.productAlias}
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
                            onChangeText={handleChange('productAlias')}
                            onBlur={handleBlur('productAlias')}
                          />
                        </View>
                      </View>

                      {/* 产品分类 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.classifyId && errors.classifyId ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">产品分类</Text>
                          </View>
                          <TextInput
                            placeholder="请输入分类ID"
                            value={values.classifyId}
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
                            onChangeText={handleChange('classifyId')}
                            onBlur={handleBlur('classifyId')}
                          />
                        </View>
                      </View>
                      {errors.classifyId && touched.classifyId && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.classifyId}</Text>
                        </View>
                      )}

                      {/* 状态 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.status && errors.status ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">状态</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.status}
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
                            onChangeText={handleChange('status')}
                            onBlur={handleBlur('status')}
                          />
                        </View>
                      </View>
                      {errors.status && touched.status && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.status}</Text>
                        </View>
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

                      {/* 简介 */}
                      <View className="flex-row items-baseline mx-4 mb-4">
                        <View className="w-3" />
                        <View className="flex-col border-b border-border py-2 flex-1">
                          <Text className="text-sm text-text mb-2">简介</Text>
                          <TextInput
                            placeholder="请输入"
                            value={values.shortDesc}
                            placeholderTextColor={colors.textLight}
                            multiline
                            numberOfLines={3}
                            style={{
                              fontSize: wp(3),
                              textAlignVertical: 'top',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              minHeight: wp(15),
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('shortDesc')}
                            onBlur={handleBlur('shortDesc')}
                          />
                        </View>
                      </View>

                      {/* 图文描述 */}
                      <View className="flex-row items-baseline mx-4 mb-4">
                        <View className="w-3" />
                        <View className="flex-col border-b border-border py-2 flex-1">
                          <Text className="text-sm text-text mb-2">图文描述</Text>
                          <TextInput
                            placeholder="请输入"
                            value={values.productDesc}
                            placeholderTextColor={colors.textLight}
                            multiline
                            numberOfLines={5}
                            style={{
                              fontSize: wp(3),
                              textAlignVertical: 'top',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              minHeight: wp(25),
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('productDesc')}
                            onBlur={handleBlur('productDesc')}
                          />
                        </View>
                      </View>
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
                      {instanceId ? '保存' : '创建'}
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
        message={instanceId ? '确定要保存修改吗？' : '确定要创建该产品实例吗？'}
        confirmText="确认"
        cancelText="取消"
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </GradientScreenContainer>
  );
}
