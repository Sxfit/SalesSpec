/**
 * 产品类型表单页面（新增/编辑）
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productTypeApi, type ProductTypeData } from '../../../../api/productType';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ConfirmDialog } from '../../../../components/unified';
import { useLoading } from '../../../../components/loading';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import { FormValidator } from '../../../../utils/validation';

/**
 * 产品类型表单数据接口
 */
interface ProductTypeFormData {
  productTypeName: string; // 类型名称*
  productTypeCode: string; // 类型编码*
  productTypeDesc?: string; // 类型描述
}

/**
 * 产品类型表单页面
 */
export default function ProductTypeForm() {
  const route = useRoute();
  const params = route.params as { typeId?: string; onSuccess?: () => void };
  const typeId = params?.typeId;
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingValues, setPendingValues] = useState<ProductTypeFormData | null>(null);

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
            {typeId ? '编辑产品类型' : '新建产品类型'}
          </Text>
        </View>
      ),
    });
  }, [navigation, typeId]);

  // 获取产品类型详情并填充表单
  const fetchTypeDetail = useCallback(
    async (setValues: (values: ProductTypeFormData) => void) => {
      if (typeId) {
        try {
          showLoading();
          const res = await productTypeApi.searchProductTypeById(typeId);
          logger.debug('获取产品类型详情成功:', res);

          const detail = res as any;

          // 将详情数据映射到表单字段
          const formValues: ProductTypeFormData = {
            productTypeName: detail.productTypeName || '',
            productTypeCode: detail.productTypeCode || '',
            productTypeDesc: detail.productTypeDesc || '',
          };

          // 填充表单数据
          setValues(formValues);
        } catch (error) {
          logger.error('获取产品类型详情失败:', error);
          showToast('获取产品类型详情失败');
        } finally {
          hideLoading();
        }
      }
    },
    [typeId, showLoading, hideLoading],
  );

  // 实际提交表单
  const doSubmitForm = useMemoizedFn(async (values: ProductTypeFormData) => {
    try {
      showLoading();

      const data: ProductTypeData = {
        ...(typeId && { id: typeId }),
        productTypeName: values.productTypeName,
        productTypeCode: values.productTypeCode,
        productTypeDesc: values.productTypeDesc || '',
      };

      if (typeId) {
        await productTypeApi.updateProductTypeById(data);
        showToast('更新成功');
      } else {
        await productTypeApi.addProductType(data);
        showToast('创建成功');
      }

      hideLoading();
      params?.onSuccess?.();
      goBack();
    } catch (error) {
      hideLoading();
      showToast(typeId ? '更新失败' : '创建失败');
      logger.error('提交失败:', error);
    }
  });

  // 处理提交（验证后显示确认对话框）
  const handleSubmitForm = useMemoizedFn(async (values: ProductTypeFormData) => {
    // 验证必填字段
    const validator = new FormValidator();

    validator.validateField('productTypeName', values.productTypeName, [
      value => (value ? null : '类型名称不能为空'),
    ]);

    validator.validateField('productTypeCode', values.productTypeCode, [
      value => (value ? null : '类型编码不能为空'),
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

  // 初始值
  const initialValues: ProductTypeFormData = {
    productTypeName: '',
    productTypeCode: '',
    productTypeDesc: '',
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
        {({ handleChange, handleBlur, handleSubmit, setValues, values, errors, touched }) => {
          // 在组件挂载时获取详情并填充表单
          useEffect(() => {
            fetchTypeDetail(setValues);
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

                      {/* 类型名称 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.productTypeName && errors.productTypeName
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">类型名称</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.productTypeName}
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
                            onChangeText={handleChange('productTypeName')}
                            onBlur={handleBlur('productTypeName')}
                          />
                        </View>
                      </View>
                      {errors.productTypeName && touched.productTypeName && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.productTypeName}</Text>
                        </View>
                      )}

                      {/* 类型编码 */}
                      <View className="flex-row items-center mx-4 mb-4">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.productTypeCode && errors.productTypeCode
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">类型编码</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.productTypeCode}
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
                            onChangeText={handleChange('productTypeCode')}
                            onBlur={handleBlur('productTypeCode')}
                          />
                        </View>
                      </View>
                      {errors.productTypeCode && touched.productTypeCode && (
                        <View className="mx-4 mb-4">
                          <Text className="text-error text-xs">{errors.productTypeCode}</Text>
                        </View>
                      )}

                      {/* 类型描述 */}
                      <View className="flex-row items-baseline mx-4 mb-4">
                        <View className="w-3" />
                        <View className="flex-col border-b border-border py-2 flex-1">
                          <Text className="text-sm text-text mb-2">类型描述</Text>
                          <TextInput
                            placeholder="请输入"
                            value={values.productTypeDesc}
                            placeholderTextColor={colors.textLight}
                            multiline
                            numberOfLines={4}
                            style={{
                              fontSize: wp(3),
                              textAlignVertical: 'top',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              minHeight: wp(20),
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('productTypeDesc')}
                            onBlur={handleBlur('productTypeDesc')}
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
                      {typeId ? '保存' : '创建'}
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
        message={typeId ? '确定要保存修改吗？' : '确定要创建该产品类型吗？'}
        confirmText="确认"
        cancelText="取消"
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </GradientScreenContainer>
  );
}
