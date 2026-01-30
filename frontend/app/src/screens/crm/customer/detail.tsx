import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi } from '../../../api/common';
import { getCountryList, getCountryName, isCommonDataCached } from '../../../utils/enumCache';
import { CustomerBrand, customerManagementApi } from '../../../api/customer';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  customerStatusOptions,
  customerTypeOptions,
  dataSourceOptions,
  dealStatusOptions,
  enterpriseCodeTypeOptions,
} from '../../../constants/CustomerManagementOption';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

interface CustomerDetailRouteParams {
  customerId?: string;
  id?: string;
}

/**
 * 信息项组件
 */
interface InfoItemProps {
  label: string;
  value: string | number | null | undefined;
  flex?: boolean;
}

const InfoItem = React.memo<InfoItemProps>(({ label, value, flex = false }) => {
  const displayValue = value !== null && value !== undefined ? String(value) : '—';
  return (
    <View className={`mb-3 ${flex ? 'flex-1' : ''}`}>
      <Text className="text-sm text-textLight mb-1">{label}</Text>
      <Text className="text-sm text-text" numberOfLines={3}>
        {displayValue}
      </Text>
    </View>
  );
});

InfoItem.displayName = 'InfoItem';

/**
 * 客户详情头部组件
 */
const CustomerDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">客户详情</Text>
  </View>
));

CustomerDetailHeaderLeft.displayName = 'CustomerDetailHeaderLeft';

/**
 * 客户详情页面
 */
export default function CustomerDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as CustomerDetailRouteParams | undefined;
  const customerId = params?.customerId || params?.id;

  const [customerDetail, setCustomerDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const [countryOptions, setCountryOptions] = useState<Array<{ value: string; label: string }>>([]);

  /**
   * 获取客户详情
   */
  const fetchCustomerDetail = useCallback(async () => {
    if (!customerId) {
      showToast('客户ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      setDetailError(false);
      const res = await customerManagementApi.queryCustomerDetail(String(customerId));
      setCustomerDetail(res);
    } catch (error) {
      logger.error('获取客户详情失败:', error);
      showToast('获取客户详情失败');
      setDetailError(true);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  const retryDetail = useCallback(() => {
    setDetailError(false);
    fetchCustomerDetail();
  }, [fetchCustomerDetail]);

  /**
   * 获取国家列表
   */
  const fetchCountryList = useCallback(async () => {
    try {
      // 优先从缓存获取
      let response: any[] = [];
      if (isCommonDataCached('country')) {
        response = getCountryList();
      } else {
        // 缓存未命中，降级到 API 调用
        response = await commonApi.getListCountry();
      }
      const options = (response as any[]).map((item: any) => ({
        value: item.countryCode || item.code,
        label: item.text || item.name,
      }));
      setCountryOptions(options);
    } catch (error) {
      logger.error('获取国家列表失败:', error);
    }
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <CustomerDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => {
        // 只有数据来源为本平台（dataSource === 1）的客户才能编辑
        const canEdit = customerDetail?.dataSource === 1;
        if (!canEdit) return null;
        
        return (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('CustomerForm', {
                customerId: String(customerId),
                onSuccess: () => {
                  fetchCustomerDetail();
                },
              });
            }}
            className="mr-2"
          >
            <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
          </TouchableOpacity>
        );
      },
    });
  }, [navigation, customerDetail, customerId, fetchCustomerDetail]);

  useMount(() => {
    fetchCustomerDetail();
    fetchCountryList();
  });

  // 获取选项标签的辅助函数
  const getOptionLabel = (options: Array<{ value: any; label: string }>, value: any): string => {
    if (value === null || value === undefined) return '—';
    const option = options.find(opt => opt.value === value);
    return option?.label || String(value);
  };

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据状态或加载失败
  if (!customerDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-4">
          {detailError ? (
            <>
              <Text className="text-base text-textLight mb-4">加载失败，点击重试</Text>
              <Button
                title="重试"
                onPress={retryDetail}
                buttonStyle={{
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingHorizontal: wp(8),
                }}
              />
            </>
          ) : (
            <>
              <Icon
                name="alert-circle-outline"
                type="material-community"
                size={wp(15)}
                color={colors.textLight}
              />
              <Text className="mt-4 text-base text-textLight">客户信息不存在</Text>
              <Button
                title="返回"
                onPress={() => goBack()}
                buttonStyle={{
                  backgroundColor: colors.primary,
                  borderRadius: 8,
                  paddingHorizontal: wp(8),
                  marginTop: wp(4),
                }}
              />
            </>
          )}
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 客户名称 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">
            {customerDetail.customerName || '未知客户'}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem
                  label="客户类型"
                  value={getOptionLabel(customerTypeOptions, customerDetail.customerType)}
                />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="注册国家" value={getCountryName(customerDetail.registerCountry, '—')} />
              </View>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem
                  label="识别号类型"
                  value={getOptionLabel(enterpriseCodeTypeOptions, customerDetail.entIdentityType)}
                />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="识别码" value={customerDetail.entIdentityCode} />
              </View>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem
                  label="客户状态"
                  value={getOptionLabel(customerStatusOptions, customerDetail.customerStatus)}
                />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem
                  label="成交状态"
                  value={getOptionLabel(dealStatusOptions, customerDetail.dealStatus)}
                />
              </View>
            </View>

            <View className="flex-row">
              <View className="flex-1">
                <InfoItem
                  label="数据来源"
                  value={getOptionLabel(dataSourceOptions, customerDetail.dataSource)}
                />
              </View>
            </View>

            {customerDetail.externalCustomerId && (
              <View className="flex-row">
                <View className="flex-1">
                  <InfoItem label="外部客户ID" value={customerDetail.externalCustomerId} />
                </View>
              </View>
            )}
          </View>

          {/* 归属信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">归属信息</Text>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="归属销售组织" value={customerDetail.belongOrgName} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="归属销售人员" value={customerDetail.belongEmpName} />
              </View>
            </View>
          </View>

          {/* 联系人信息卡片 */}
          {(customerDetail.contact ||
            customerDetail.contactEmail ||
            customerDetail.contactPhone) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">联系人信息</Text>
              </View>

              {customerDetail.contact && (
                <View className="flex-row">
                  <View className="flex-1">
                    <InfoItem label="联系人" value={customerDetail.contact} />
                  </View>
                </View>
              )}

              <View className="flex-row">
                {customerDetail.contactPhoneArea && customerDetail.contactPhone ? (
                  <View className="flex-1">
                    <InfoItem
                      label="联系电话"
                      value={`${customerDetail.contactPhoneArea} ${customerDetail.contactPhone}`}
                    />
                  </View>
                ) : (
                  <View className="flex-1">
                    <InfoItem label="联系电话" value={customerDetail.contactPhone} />
                  </View>
                )}
                {customerDetail.contactEmail && (
                  <View className="flex-1 ml-2">
                    <InfoItem label="联系邮箱" value={customerDetail.contactEmail} />
                  </View>
                )}
              </View>
            </View>
          )}

          {/* 操作卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">操作</Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('AssociatedTenantList', {
                  customerId: String(customerId),
                  customerName: customerDetail.customerName,
                } as any);
              }}
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
            >
              <View className="flex-row items-center flex-1">
                <Icon
                  name="account-group-outline"
                  type="material-community"
                  size={wp(5)}
                  color={colors.primary}
                />
                <Text className="text-sm text-text ml-3">关联租户</Text>
              </View>
              <Icon name="right" type="antdesign" size={wp(4)} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('BrandAssociation', {
                  customerId: String(customerId),
                  customerName: customerDetail.customerName,
                } as any);
              }}
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
            >
              <View className="flex-row items-center flex-1">
                <Icon
                  name="tag-outline"
                  type="material-community"
                  size={wp(5)}
                  color={colors.primary}
                />
                <Text className="text-sm text-text ml-3">品牌关联</Text>
              </View>
              <Icon name="right" type="antdesign" size={wp(4)} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('CustomerOrderList', {
                  customerId: String(customerId),
                  customerName: customerDetail.customerName,
                } as any);
              }}
              className="flex-row items-center justify-between py-3"
            >
              <View className="flex-row items-center flex-1">
                <Icon
                  name="file-document-outline"
                  type="material-community"
                  size={wp(5)}
                  color={colors.primary}
                />
                <Text className="text-sm text-text ml-3">订单列表</Text>
              </View>
              <Icon name="right" type="antdesign" size={wp(4)} color={colors.textLight} />
            </TouchableOpacity>
          </View>

          {/* 品牌信息卡片 */}
          {customerDetail.customerBrandList &&
            Array.isArray(customerDetail.customerBrandList) &&
            customerDetail.customerBrandList.length > 0 && (
              <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
                <View className="flex-row items-center mb-4">
                  <View className="w-1 h-5 bg-primary mr-2 rounded" />
                  <Text className="text-lg font-semibold text-text">关联品牌</Text>
                </View>

                {customerDetail.customerBrandList.map((o: CustomerBrand, index: number) => (
                  <View key={index} className="mb-2">
                    <Text className="text-sm text-text">{o.brandName}</Text>
                  </View>
                ))}
              </View>
            )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
