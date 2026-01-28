/**
 * 产品实例详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productInstanceApi, type ProductInstanceDetail } from '../../../../api/productInstance';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ProductInstanceDetailRouteParams {
  instanceId?: string;
  id?: string;
}

const ProductInstanceDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">商品详情</Text>
  </View>
));

export default function ProductInstanceDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ProductInstanceDetailRouteParams | undefined;
  const instanceId = params?.instanceId || params?.id;

  // 产品实例详情数据
  const [instanceDetail, setInstanceDetail] = useState<ProductInstanceDetail | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取产品实例详情
  const fetchInstanceDetail = useCallback(async () => {
    if (!instanceId) {
      showToast('产品ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await productInstanceApi.searchProductInstanceById(instanceId);
      setInstanceDetail(res);
    } catch (error) {
      logger.error('获取产品详情失败:', error);
      showToast('获取产品详情失败');
    } finally {
      setLoading(false);
    }
  }, [instanceId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ProductInstanceDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑产品');
            navigation.navigate('ProductInstanceForm', {
              instanceId: instanceId,
              onSuccess: () => {
                fetchInstanceDetail();
              },
            });
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, instanceId, fetchInstanceDetail]);

  useMount(() => {
    fetchInstanceDetail();
  });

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

  // 无数据状态
  if (!instanceDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Icon
            name="alert-circle-outline"
            type="material-community"
            size={wp(15)}
            color={colors.textLight}
          />
          <Text className="mt-4 text-base text-textLight">产品信息不存在</Text>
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
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = instanceDetail as any;

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4">
            {detail.productInstanceName || detail.productName || '未知产品'}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <Text className="text-base font-semibold text-text mb-4">基本信息</Text>

            {detail.productInstanceAlias && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">产品别名</Text>
                <Text className="text-sm text-text font-medium">{detail.productInstanceAlias}</Text>
              </View>
            )}

            {(detail.productInstanceCode || detail.productCode) && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">产品编码（SaaS）</Text>
                <Text className="text-sm text-text font-medium">
                  {detail.productInstanceCode || detail.productCode}
                </Text>
              </View>
            )}

            {detail.productInstanceUniqueCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">产品编码（CRM）</Text>
                <Text className="text-sm text-text font-medium">{detail.productInstanceUniqueCode}</Text>
              </View>
            )}

            {detail.productTypeCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">产品类型</Text>
                <Text className="text-sm text-text font-medium">{detail.productTypeCode}</Text>
              </View>
            )}

            {detail.productClassifyCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">产品分类</Text>
                <Text className="text-sm text-text font-medium">{detail.productClassifyCode}</Text>
              </View>
            )}

            {detail.status && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">状态</Text>
                <Text className="text-sm text-text font-medium">{detail.status}</Text>
              </View>
            )}
          </View>

          {/* 计费信息 */}
          {(detail.billingMethod || detail.billingEntity || detail.sellingUnit) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-base font-semibold text-text mb-4">计费信息</Text>

              {detail.billingMethod && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">计费方式</Text>
                  <Text className="text-sm text-text font-medium">{detail.billingMethod}</Text>
                </View>
              )}

              {detail.billingEntity && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">计费主体</Text>
                  <Text className="text-sm text-text font-medium">{detail.billingEntity}</Text>
                </View>
              )}

              {detail.sellingUnit && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">售卖单位</Text>
                  <Text className="text-sm text-text font-medium">{detail.sellingUnit}</Text>
                </View>
              )}
            </View>
          )}

          {/* 描述信息 */}
          {(detail.shortDesc || detail.productDesc) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-base font-semibold text-text mb-4">描述信息</Text>

              {detail.shortDesc && (
                <View className="mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight mb-2">简介</Text>
                  <Text className="text-sm text-text">{detail.shortDesc}</Text>
                </View>
              )}

              {detail.productDesc && (
                <View>
                  <Text className="text-sm text-textLight mb-2">图文描述</Text>
                  <Text className="text-sm text-text">{detail.productDesc}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
