/**
 * 产品分类详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productClassifyApi, type ProductClassify } from '../../../../api/productClassify';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ProductClassifyDetailRouteParams {
  classifyId?: string;
  id?: string;
}

const ProductClassifyDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">产品分类详情</Text>
  </View>
));

export default function ProductClassifyDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ProductClassifyDetailRouteParams | undefined;
  const classifyId = params?.classifyId || params?.id;

  // 产品分类详情数据
  const [classifyDetail, setClassifyDetail] = useState<ProductClassify | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取产品分类详情
  const fetchClassifyDetail = useCallback(async () => {
    if (!classifyId) {
      showToast('产品分类ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await productClassifyApi.searchProductClassifyById(classifyId);
      setClassifyDetail(res);
    } catch (error) {
      logger.error('获取产品分类详情失败:', error);
      showToast('获取产品分类详情失败');
    } finally {
      setLoading(false);
    }
  }, [classifyId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ProductClassifyDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑产品分类');
            navigation.navigate('ProductClassifyForm', {
              classifyId: classifyId,
              onSuccess: () => {
                fetchClassifyDetail();
              },
            });
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, classifyId, fetchClassifyDetail]);

  useMount(() => {
    fetchClassifyDetail();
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
  if (!classifyDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Icon
            name="alert-circle-outline"
            type="material-community"
            size={wp(15)}
            color={colors.textLight}
          />
          <Text className="mt-4 text-base text-textLight">产品分类信息不存在</Text>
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

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4">
            {classifyDetail.classifyName || '未知分类'}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <Text className="text-base font-semibold text-text mb-4">基本信息</Text>

            {classifyDetail.classifyCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">分类编码</Text>
                <Text className="text-sm text-text font-medium">{classifyDetail.classifyCode}</Text>
              </View>
            )}

            {classifyDetail.status && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">状态</Text>
                <Text className="text-sm text-text font-medium">{classifyDetail.status}</Text>
              </View>
            )}
          </View>

          {/* 其他信息（如果有） */}
          {(classifyDetail as any).deliveryType && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-base font-semibold text-text mb-4">配置信息</Text>

              {(classifyDetail as any).deliveryType && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">交付方式</Text>
                  <Text className="text-sm text-text font-medium">
                    {(classifyDetail as any).deliveryType}
                  </Text>
                </View>
              )}

              {(classifyDetail as any).billingMethod && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">计费方式</Text>
                  <Text className="text-sm text-text font-medium">
                    {(classifyDetail as any).billingMethod}
                  </Text>
                </View>
              )}

              {(classifyDetail as any).billingEntity && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">计费主体</Text>
                  <Text className="text-sm text-text font-medium">
                    {(classifyDetail as any).billingEntity}
                  </Text>
                </View>
              )}

              {(classifyDetail as any).sellingUnit && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">售卖单位</Text>
                  <Text className="text-sm text-text font-medium">
                    {(classifyDetail as any).sellingUnit}
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
