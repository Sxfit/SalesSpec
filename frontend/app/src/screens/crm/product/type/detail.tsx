/**
 * 产品类型详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productTypeApi, type ProductTypeDetail } from '../../../../api/productType';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ProductTypeDetailRouteParams {
  typeId?: string;
  id?: string;
}

const ProductTypeDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">产品类型详情</Text>
  </View>
));

export default function ProductTypeDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ProductTypeDetailRouteParams | undefined;
  const typeId = params?.typeId || params?.id;

  // 产品类型详情数据
  const [typeDetail, setTypeDetail] = useState<ProductTypeDetail | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取产品类型详情
  const fetchTypeDetail = useCallback(async () => {
    if (!typeId) {
      showToast('产品类型ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await productTypeApi.searchProductTypeById(typeId);
      setTypeDetail(res);
    } catch (error) {
      logger.error('获取产品类型详情失败:', error);
      showToast('获取产品类型详情失败');
    } finally {
      setLoading(false);
    }
  }, [typeId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ProductTypeDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑产品类型');
            navigation.navigate('ProductTypeForm', {
              typeId: typeId,
              onSuccess: () => {
                fetchTypeDetail();
              },
            });
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, typeId, fetchTypeDetail]);

  useMount(() => {
    fetchTypeDetail();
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
  if (!typeDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Icon
            name="alert-circle-outline"
            type="material-community"
            size={wp(15)}
            color={colors.textLight}
          />
          <Text className="mt-4 text-base text-textLight">产品类型信息不存在</Text>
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

  const detail = typeDetail as any;
  let extData: any = null;
  if (detail.ext) {
    try {
      extData = typeof detail.ext === 'string' ? JSON.parse(detail.ext) : detail.ext;
    } catch (e) {
      logger.warn('解析ext字段失败:', e);
    }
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
            {detail.productTypeName || '未知类型'}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <Text className="text-base font-semibold text-text mb-4">基本信息</Text>

            {detail.productTypeCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">类型编码</Text>
                <Text className="text-sm text-text font-medium">{detail.productTypeCode}</Text>
              </View>
            )}

            {detail.productTypeDesc && (
              <View className="flex-row items-start justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">类型描述</Text>
                <Text className="text-sm text-text font-medium flex-1 text-right ml-4">
                  {detail.productTypeDesc}
                </Text>
              </View>
            )}

            {detail.createTime && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">创建时间</Text>
                <Text className="text-sm text-text font-medium">{detail.createTime}</Text>
              </View>
            )}

            {detail.updateTime && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">更新时间</Text>
                <Text className="text-sm text-text font-medium">{detail.updateTime}</Text>
              </View>
            )}
          </View>

          {/* 扩展信息（通道和计费项） */}
          {extData && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-base font-semibold text-text mb-4">配置信息</Text>

              {extData.ruleChannel && Array.isArray(extData.ruleChannel) && extData.ruleChannel.length > 0 && (
                <View className="flex-row items-start justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">通道</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right ml-4">
                    {extData.ruleChannel.map((item: any) => item.value || item).join(', ')}
                  </Text>
                </View>
              )}

              {extData.billingItem && Array.isArray(extData.billingItem) && extData.billingItem.length > 0 && (
                <View className="flex-row items-start justify-between">
                  <Text className="text-sm text-textLight">计费项</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right ml-4">
                    {extData.billingItem.map((item: any) => item.value || item).join(', ')}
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
