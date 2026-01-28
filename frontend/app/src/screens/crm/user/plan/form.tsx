/**
 * 套餐管理表单页面（创建/编辑）
 * 提供套餐的创建和编辑功能
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productClassifyApi, type EnumItem } from '../../../../api/productClassify';
import { productInstanceApi, type ProductInstanceData } from '../../../../api/productInstance';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import { FormValidator } from '../../../../utils/validation';

interface PlanFormRouteParams {
  planId?: string;
  id?: string;
  onSuccess?: () => void;
}

/**
 * 套餐表单数据接口
 */
interface PlanFormData {
  productInstanceName: string;          // 套餐名称*
  productInstanceCode: string;          // 套餐编码*
  onShelf?: string;                      // 是否上架（YES/NO）
  controlAuth?: string;                  // 是否权限控制（YES/NO）
  sellingUnit?: string;                   // 售卖单位
  trial?: string;                        // 是否试用（YES/NO）
  shortDesc?: string;                     // 简短描述
  productDesc?: string;                   // 详细描述
}

/**
 * 套餐管理表单页面
 */
export default function PlanManagementFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as PlanFormRouteParams | undefined;
  const planId = params?.planId || params?.id;
  const onSuccess = params?.onSuccess;

  const { show: showLoading, hide: hideLoading } = useLoading();

  // 枚举选项
  const [sellingUnitOptions, setSellingUnitOptions] = useState<EnumItem[]>([]);

  // 选择器状态
  const [sellingUnitModalVisible, setSellingUnitModalVisible] = useState(false);
  const [onShelfModalVisible, setOnShelfModalVisible] = useState(false);
  const [controlAuthModalVisible, setControlAuthModalVisible] = useState(false);
  const [trialModalVisible, setTrialModalVisible] = useState(false);

  // 搜索文本
  const [sellingUnitSearchText, setSellingUnitSearchText] = useState('');

  // 初始值
  const [initialValues, setInitialValues] = useState<PlanFormData>({
    productInstanceName: '',
    productInstanceCode: '',
    onShelf: 'NO',
    controlAuth: 'NO',
    sellingUnit: '',
    trial: 'NO',
    shortDesc: '',
    productDesc: '',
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
          <Text className="text-xl font-semibold text-text ml-2">
            {planId ? '编辑套餐' : '创建套餐'}
          </Text>
        </View>
      ),
    });
  }, [navigation, planId]);

  // 获取枚举选项
  const fetchEnumOptions = useCallback(async () => {
    try {
      const sellingUnit = await productClassifyApi.searchSellingUnitEnum();
      setSellingUnitOptions(sellingUnit);
    } catch (error) {
      logger.error('获取枚举选项失败:', error);
    }
  }, []);

  // 获取套餐详情并填充表单
  const fetchPlanDetail = useCallback(
    async (setValues: (values: PlanFormData) => void) => {
      if (planId) {
        try {
          showLoading();
          const res = await productInstanceApi.searchProductInstanceById(planId);
          logger.debug('获取套餐详情成功:', res);

          const detail = res as any;

          // 将详情数据映射到表单字段
          const formValues: PlanFormData = {
            productInstanceName: detail.productInstanceName || detail.productName || '',
            productInstanceCode: detail.productInstanceCode || detail.productCode || '',
            onShelf: detail.onShelf === true || detail.onShelf === 'YES' ? 'YES' : 'NO',
            controlAuth: detail.controlAuth === true || detail.controlAuth === 'YES' ? 'YES' : 'NO',
            sellingUnit: detail.sellingUnit || '',
            trial: detail.trial === true || detail.trial === 'YES' ? 'YES' : 'NO',
            shortDesc: detail.shortDesc || '',
            productDesc: detail.productDesc || '',
          };

          // 填充表单数据
          setValues(formValues);
          setInitialValues(formValues);
        } catch (error) {
          logger.error('获取套餐详情失败:', error);
          showToast('获取套餐详情失败');
        } finally {
          hideLoading();
        }
      }
    },
    [planId, showLoading, hideLoading],
  );

  // 处理提交
  const handleSubmitForm = useMemoizedFn(async (values: PlanFormData) => {
    try {
      // 验证必填字段
      const validator = new FormValidator();

      validator.validateField('productInstanceName', values.productInstanceName, [
        value => (value ? null : '套餐名称不能为空'),
      ]);

      validator.validateField('productInstanceCode', values.productInstanceCode, [
        value => (value ? null : '套餐编码不能为空'),
      ]);

      if (validator.hasErrors()) {
        const errors = validator.getErrors();
        const firstError = Array.isArray(errors) ? errors[0] : Object.values(errors)[0][0];
        showToast(firstError);
        return;
      }

      showLoading();

      const data: ProductInstanceData = {
        ...(planId && { id: planId }),
        productName: values.productInstanceName,
        productCode: values.productInstanceCode,
        classifyId: '10', // 固定分类ID
        status: 'ACTIVE', // 默认状态
        productInstanceName: values.productInstanceName,
        productInstanceCode: values.productInstanceCode,
        onShelf: values.onShelf || 'NO',
        controlAuth: values.controlAuth || 'NO',
        sellingUnit: values.sellingUnit,
        trial: values.trial || 'NO',
        shortDesc: values.shortDesc,
        productDesc: values.productDesc,
        packageType: 'PACKAGE', // 套餐类型
        // 固定字段
        productClassifyCode: 'Basic',
        productTypeId: 19,
        productTypeCode: 'Basic',
        productClassifyId: 10,
        billingEntity: 'GROUP',
        priceType: 'SINGLE_SPEC',
        buyUnitQuantity: 1,
        free: 1,
      };

      if (planId) {
        await productInstanceApi.updateProductInstance(data);
        showToast('更新成功');
      } else {
        await productInstanceApi.addProductInstance(data);
        showToast('创建成功');
      }

      hideLoading();
      onSuccess?.();
      goBack();
    } catch (error) {
      hideLoading();
      logger.error('提交套餐失败:', error);
      showToast('提交套餐失败');
    }
  });

  // 过滤选项
  const filteredSellingUnitOptions = useMemo(() => {
    if (!sellingUnitSearchText.trim()) {
      return sellingUnitOptions;
    }
    const lowerSearchText = sellingUnitSearchText.toLowerCase();
    return sellingUnitOptions.filter(
      option => option.value.toLowerCase().includes(lowerSearchText),
    );
  }, [sellingUnitOptions, sellingUnitSearchText]);

  // 是/否选项
  const yesNoOptions = [
    { code: 'YES', value: '是' },
    { code: 'NO', value: '否' },
  ];

  // 选择器组件
  const renderSelector = useCallback((
    label: string,
    value: string | undefined,
    options: EnumItem[] | Array<{ code: string; value: string }>,
    searchText: string,
    onSearchChange: (text: string) => void,
    onSelect: (option: EnumItem | { code: string; value: string }) => void,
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
            {value
              ? (options.find(opt => (opt as any).code === value) as any)?.value || value
              : '请选择'}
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

          {options.length > 5 && (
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
          )}

          <ScrollView className="mt-4" style={{ maxHeight: wp(60) }} showsVerticalScrollIndicator={false}>
            {options.length === 0 ? (
              <View className="py-8 items-center">
                <Text className="text-textLight">暂无选项</Text>
              </View>
            ) : (
              options.map(option => (
                <TouchableOpacity
                  key={(option as any).code || (option as EnumItem).code}
                  onPress={() => {
                    onSelect(option);
                    onToggle();
                  }}
                  className="py-3 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-base text-text">
                    {(option as any).value || (option as EnumItem).value}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    </View>
  ), []);

  // 初始化
  useEffect(() => {
    fetchEnumOptions();
  }, [fetchEnumOptions]);

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        onSubmit={handleSubmitForm}
      >
        {({ handleChange, handleBlur, handleSubmit: submitForm, values, setFieldValue }) => {
          // 获取套餐详情
          useEffect(() => {
            if (planId) {
              fetchPlanDetail((values: PlanFormData) => {
                Object.keys(values).forEach(key => {
                  setFieldValue(key as keyof PlanFormData, (values as any)[key]);
                });
              });
            }
          }, [planId, fetchPlanDetail, setFieldValue]);

          return (
            <Fragment>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: wp(20) }}
              >
                {/* 套餐名称 */}
                <View className="mx-4 mb-4 mt-4">
                  <View className="flex-row items-center mb-2">
                    <View className="w-3">
                      <Text className="text-error ml-1">*</Text>
                    </View>
                    <Text className="text-sm text-text">套餐名称</Text>
                  </View>
                  <View className="flex-row items-center border-b border-border py-2">
                    <TextInput
                      placeholder="请输入套餐名称"
                      value={values.productInstanceName}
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
                      onChangeText={handleChange('productInstanceName')}
                      onBlur={handleBlur('productInstanceName')}
                    />
                  </View>
                </View>

                {/* 套餐编码 */}
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <View className="w-3">
                      <Text className="text-error ml-1">*</Text>
                    </View>
                    <Text className="text-sm text-text">套餐编码</Text>
                  </View>
                  <View className="flex-row items-center border-b border-border py-2">
                    <TextInput
                      placeholder="请输入套餐编码"
                      value={values.productInstanceCode}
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
                      onChangeText={handleChange('productInstanceCode')}
                      onBlur={handleBlur('productInstanceCode')}
                    />
                  </View>
                </View>

                {/* 是否上架 */}
                {renderSelector(
                  '是否上架',
                  values.onShelf,
                  yesNoOptions,
                  '',
                  () => {},
                  (option) => {
                    setFieldValue('onShelf', (option as any).code);
                  },
                  onShelfModalVisible,
                  () => setOnShelfModalVisible(!onShelfModalVisible),
                  false,
                )}

                {/* 是否权限控制 */}
                {renderSelector(
                  '是否权限控制',
                  values.controlAuth,
                  yesNoOptions,
                  '',
                  () => {},
                  (option) => {
                    setFieldValue('controlAuth', (option as any).code);
                  },
                  controlAuthModalVisible,
                  () => setControlAuthModalVisible(!controlAuthModalVisible),
                  false,
                )}

                {/* 售卖单位 */}
                {renderSelector(
                  '售卖单位',
                  values.sellingUnit,
                  filteredSellingUnitOptions,
                  sellingUnitSearchText,
                  setSellingUnitSearchText,
                  (option) => {
                    setFieldValue('sellingUnit', (option as EnumItem).code);
                  },
                  sellingUnitModalVisible,
                  () => setSellingUnitModalVisible(!sellingUnitModalVisible),
                  false,
                )}

                {/* 是否试用 */}
                {renderSelector(
                  '是否试用',
                  values.trial,
                  yesNoOptions,
                  '',
                  () => {},
                  (option) => {
                    setFieldValue('trial', (option as any).code);
                  },
                  trialModalVisible,
                  () => setTrialModalVisible(!trialModalVisible),
                  false,
                )}

                {/* 简短描述 */}
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-sm text-text">简短描述</Text>
                  </View>
                  <View className="flex-row items-start border-b border-border py-2">
                    <TextInput
                      placeholder="请输入简短描述"
                      value={values.shortDesc}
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
                      onChangeText={handleChange('shortDesc')}
                      onBlur={handleBlur('shortDesc')}
                    />
                  </View>
                </View>

                {/* 详细描述 */}
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-sm text-text">详细描述</Text>
                  </View>
                  <View className="flex-row items-start border-b border-border py-2">
                    <TextInput
                      placeholder="请输入详细描述"
                      value={values.productDesc}
                      placeholderTextColor={colors.textLight}
                      multiline
                      numberOfLines={5}
                      style={{
                        flex: 1,
                        fontSize: wp(3),
                        textAlignVertical: 'top',
                        paddingVertical: 0,
                        paddingHorizontal: 0,
                        includeFontPadding: false,
                        minHeight: wp(20),
                      }}
                      underlineColorAndroid="transparent"
                      clearButtonMode="never"
                      onChangeText={handleChange('productDesc')}
                      onBlur={handleBlur('productDesc')}
                    />
                  </View>
                </View>
              </ScrollView>

              {/* 底部提交按钮 */}
              <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
                <UnifiedButton
                  title={planId ? '更新套餐' : '创建套餐'}
                  onPress={async () => {
                    await submitForm();
                  }}
                  variant="solid"
                  color="primary"
                  fullWidth
                />
              </View>
            </Fragment>
          );
        }}
      </Formik>
    </GradientScreenContainer>
  );
}
