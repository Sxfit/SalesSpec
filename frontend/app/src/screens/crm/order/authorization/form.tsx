/**
 * 申请自建租户表单页面
 * 提供自建租户授权申请功能
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon, Input } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import { Formik } from 'formik';
import React, { useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { authorizationApi } from '../../../../api/authorization';
import { productClassifyApi } from '../../../../api/productClassify';
import { productInstanceApi, type ProductInstance } from '../../../../api/productInstance';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ConfirmDialog, UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 路由参数
 */
interface AuthorizationFormRouteParams {
  onSuccess?: () => void;
}

/**
 * 产品选择项
 */
interface SelectedProduct {
  id: string;
  productInstanceName: string;
  productInstanceAlias?: string;
  productClassifyCode?: string;
  moduleCode?: string;
  sellingUnit?: string;
  quantity: string; // 数量（字符串，用于输入）
  checked: boolean;
}

/**
 * 表单数据
 */
interface AuthorizationFormData {
  customerName: string;
  products: SelectedProduct[];
}

/**
 * 表单验证
 */
const validateForm = (values: AuthorizationFormData) => {
  const errors: Partial<Record<keyof AuthorizationFormData, string>> = {};

  if (!values.customerName || !values.customerName.trim()) {
    errors.customerName = '客户名称不能为空';
  }

  const selectedProducts = values.products.filter(p => p.checked);
  if (selectedProducts.length === 0) {
    errors.products = '请至少选择一个产品';
  } else {
    // 验证每个选中产品的数量
    for (const product of selectedProducts) {
      if (!product.quantity || !product.quantity.trim()) {
        errors.products = '请填写所有选中产品的数量';
        break;
      }
      const quantity = Number(product.quantity);
      if (isNaN(quantity) || quantity <= 0) {
        errors.products = '产品数量必须大于0';
        break;
      }
    }
  }

  return errors;
};

/**
 * 申请自建租户表单页面
 */
export default function OrderAuthorizationFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as AuthorizationFormRouteParams | undefined;
  const onSuccess = params?.onSuccess;

  const [loading, setLoading] = useState(false);
  const [productList, setProductList] = useState<ProductInstance[]>([]);
  const [sellingUnitOptions, setSellingUnitOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingValues, setPendingValues] = useState<AuthorizationFormData | null>(null);

  /**
   * 获取产品列表
   */
  const fetchProductList = useMemoizedFn(async () => {
    try {
      setLoadingProducts(true);
      const res = await productInstanceApi.searchProductInstancePage({
        pageNo: 1,
        limit: 9999,
        productClassify: {
          deliveryMethod: 'TENANT',
        } as any,
      });

      const list = Array.isArray(res?.list) ? res.list : [];
      setProductList(list);

      // 初始化选中状态和数量
      const initialProducts: SelectedProduct[] = list.map(item => ({
        id: item.id,
        productInstanceName: item.productInstanceName || '',
        productInstanceAlias: (item as any).productInstanceAlias,
        productClassifyCode: (item as any).productClassifyCode,
        moduleCode: (item as any).moduleCode,
        sellingUnit: item.sellingUnit,
        quantity: '',
        checked: false,
      }));

      return initialProducts;
    } catch (error) {
      logger.error('获取产品列表失败:', error);
      showToast('获取产品列表失败');
      return [];
    } finally {
      setLoadingProducts(false);
    }
  });

  /**
   * 获取销售单位枚举
   */
  const fetchSellingUnitOptions = useMemoizedFn(async () => {
    try {
      const res = await productClassifyApi.searchSellingUnitEnum();
      const options = (res || []).map((item: any) => ({
        value: item.value || item.code,
        label: item.label || item.text,
      }));
      setSellingUnitOptions(options);
    } catch (error) {
      logger.error('获取销售单位枚举失败:', error);
    }
  });

  useMount(() => {
    fetchProductList();
    fetchSellingUnitOptions();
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
          <Text className="text-xl font-semibold text-text ml-2">申请自建租户</Text>
        </View>
      ),
    });
  }, [navigation]);

  /**
   * 实际提交表单
   */
  const doSubmit = useMemoizedFn(async (values: AuthorizationFormData) => {
    try {
      setLoading(true);

      const selectedProducts = values.products.filter(p => p.checked);
      const authorizationDetails = selectedProducts.map(product => ({
        field_product1_name__c: product.productClassifyCode || product.id,
        field_product1_name__c__r: product.productInstanceAlias || product.productInstanceName,
        field_unit__c: product.sellingUnit,
        field_2z91d__c: Number(product.quantity),
      }));

      const submitData = {
        field_customer_name__c: values.customerName.trim(),
        field_authorization_detail__c: authorizationDetails,
      };

      await authorizationApi.createAuthorization(submitData);
      showToast('申请成功');
      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('提交申请失败:', error);
      showToast('提交申请失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 处理表单提交
   */
  const handleSubmit = useMemoizedFn((values: AuthorizationFormData) => {
    setPendingValues(values);
    setShowConfirmDialog(true);
  });

  /**
   * 确认提交
   */
  const handleConfirmSubmit = useMemoizedFn(() => {
    setShowConfirmDialog(false);
    if (pendingValues) {
      doSubmit(pendingValues);
    }
  });

  /**
   * 切换产品选中状态
   */
  const toggleProduct = useMemoizedFn((productId: string, currentProducts: SelectedProduct[]) => {
    return currentProducts.map(p =>
      p.id === productId ? { ...p, checked: !p.checked } : p,
    );
  });

  /**
   * 更新产品数量
   */
  const updateProductQuantity = useMemoizedFn((
    productId: string,
    quantity: string,
    currentProducts: SelectedProduct[],
  ) => {
    return currentProducts.map(p =>
      p.id === productId ? { ...p, quantity } : p,
    );
  });

  const initialValues: AuthorizationFormData = {
    customerName: '',
    products: [],
  };

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        validate={validateForm}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, errors, touched, setFieldValue, handleSubmit, setValues }) => {
          // 当产品列表加载完成时，初始化表单
          React.useEffect(() => {
            if (productList.length > 0 && values.products.length === 0) {
              const initialProducts: SelectedProduct[] = productList.map(item => ({
                id: item.id,
                productInstanceName: item.productInstanceName || '',
                productInstanceAlias: (item as any).productInstanceAlias,
                productClassifyCode: (item as any).productClassifyCode,
                moduleCode: (item as any).moduleCode,
                sellingUnit: item.sellingUnit,
                quantity: '',
                checked: false,
              }));
              setFieldValue('products', initialProducts, false);
            }
          }, [productList.length, values.products.length, setFieldValue]);

          return (
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ padding: wp(4), paddingBottom: wp(8) }}
              showsVerticalScrollIndicator={false}
            >
              {/* 客户名称 */}
              <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>
                <View>
                  <Text className="text-sm text-textLight mb-2">
                    客户名称 <Text style={{ color: colors.error }}>*</Text>
                  </Text>
                  <Input
                    placeholder="请输入客户名称"
                    value={values.customerName}
                    onChangeText={(text) => setFieldValue('customerName', text)}
                    containerStyle={{ paddingHorizontal: 0 }}
                    inputContainerStyle={{
                      borderWidth: 1,
                      borderColor: errors.customerName && touched.customerName ? colors.error : colors.border,
                      borderRadius: wp(2),
                      paddingHorizontal: wp(2),
                    }}
                    errorMessage={touched.customerName && errors.customerName ? errors.customerName : undefined}
                  />
                </View>
              </View>

              {/* 产品列表 */}
              <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                <Text className="text-lg font-semibold text-text mb-4">
                  选择产品 <Text style={{ color: colors.error }}>*</Text>
                </Text>

                {loadingProducts ? (
                  <View className="items-center justify-center py-10">
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text className="text-textLight mt-4">加载产品列表中...</Text>
                  </View>
                ) : values.products.length === 0 ? (
                  <View className="items-center justify-center py-10">
                    <Text className="text-textLight">暂无产品数据</Text>
                  </View>
                ) : (
                  <View className="space-y-3">
                    {values.products.map((product) => (
                      <View
                        key={product.id}
                        className="border border-gray-200 rounded-xl p-3"
                        style={{
                          backgroundColor: product.checked ? colors.primary + '10' : 'transparent',
                        }}
                      >
                        <View className="flex-row items-center mb-2">
                          <TouchableOpacity
                            onPress={() => {
                              const updated = toggleProduct(product.id, values.products);
                              setFieldValue('products', updated);
                            }}
                            className="mr-3"
                          >
                            <Icon
                              name={product.checked ? 'check-circle' : 'circle'}
                              type="material-community"
                              size={wp(6)}
                              color={product.checked ? colors.primary : colors.textLight}
                            />
                          </TouchableOpacity>
                          <View className="flex-1">
                            <Text className="text-base font-medium text-text">
                              {product.productInstanceName}
                            </Text>
                            {product.productInstanceAlias && (
                              <Text className="text-sm text-textLight mt-1">
                                {product.productInstanceAlias}
                              </Text>
                            )}
                            <View className="flex-row items-center mt-1">
                              {product.productClassifyCode && (
                                <Text className="text-xs text-textLight mr-2">
                                  编码：{product.productClassifyCode}
                                </Text>
                              )}
                              {product.sellingUnit && (
                                <Text className="text-xs text-textLight">
                                  单位：{product.sellingUnit}
                                </Text>
                              )}
                            </View>
                          </View>
                        </View>

                        {product.checked && (
                          <View className="mt-3 pt-3 border-t border-gray-200">
                            <Text className="text-sm text-textLight mb-2">数量</Text>
                            <Input
                              placeholder="请输入数量"
                              value={product.quantity}
                              onChangeText={(text) => {
                                const updated = updateProductQuantity(product.id, text, values.products);
                                setFieldValue('products', updated);
                              }}
                              keyboardType="numeric"
                              containerStyle={{ paddingHorizontal: 0 }}
                              inputContainerStyle={{
                                borderWidth: 1,
                                borderColor: colors.border,
                                borderRadius: wp(2),
                                paddingHorizontal: wp(2),
                              }}
                            />
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                {errors.products && typeof errors.products === 'string' && (
                  <Text className="text-xs text-error mt-2">{errors.products}</Text>
                )}
              </View>

              {/* 提交按钮 */}
              <View className="mt-4">
                <UnifiedButton
                  title="提交申请"
                  onPress={handleSubmit}
                  loading={loading}
                  disabled={loading}
                  variant="solid"
                  color="primary"
                  fullWidth
                />
              </View>
            </ScrollView>
          );
        }}
      </Formik>

      {/* 确认对话框 */}
      <ConfirmDialog
        visible={showConfirmDialog}
        title="确认提交"
        message="确定要提交自建租户申请吗？"
        confirmText="确认"
        cancelText="取消"
        onConfirm={handleConfirmSubmit}
        onCancel={() => {
          setShowConfirmDialog(false);
          setPendingValues(null);
        }}
      />
    </GradientScreenContainer>
  );
}
