/**
 * 套餐管理详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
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

interface PlanManagementDetailRouteParams {
  planId?: string;
  id?: string;
}

/**
 * 获取布尔值显示文本
 */
const getBooleanText = (value?: string | boolean): string => {
  if (value === undefined || value === null) return '—';
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (value === 'YES') return '是';
  if (value === 'NO') return '否';
  return String(value);
};

const PlanManagementDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">套餐详情</Text>
  </View>
));

export default function PlanManagementDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as PlanManagementDetailRouteParams | undefined;
  const planId = params?.planId || params?.id;

  // 套餐详情数据
  const [planDetail, setPlanDetail] = useState<ProductInstanceDetail | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取套餐详情
  const fetchPlanDetail = useCallback(async () => {
    if (!planId) {
      showToast('套餐ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await productInstanceApi.searchProductInstanceById(planId);
      setPlanDetail(res);
    } catch (error) {
      logger.error('获取套餐详情失败:', error);
      showToast('获取套餐详情失败');
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <PlanManagementDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑套餐');
            navigation.navigate('PlanManagementEdit', {
              planId: planId,
              id: planId,
              onSuccess: () => {
                fetchPlanDetail();
              },
            } as any);
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, planId, fetchPlanDetail]);

  useMount(() => {
    fetchPlanDetail();
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!planDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = planDetail as any;
  const planName = detail.productInstanceName || detail.productName || '未知套餐';
  const planCode = detail.productInstanceCode || detail.productCode || '';
  const onShelf = detail.onShelf;
  const controlAuth = detail.controlAuth;
  const sellingUnit = detail.sellingUnit || '';
  const trial = detail.trial;
  const shortDesc = detail.shortDesc || '';
  const productDesc = detail.productDesc || '';

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">{planName}</Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {planCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">套餐编码</Text>
                <Text className="text-sm text-text font-medium">{planCode}</Text>
              </View>
            )}

            {sellingUnit && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">售卖单位</Text>
                <Text className="text-sm text-text font-medium">{sellingUnit}</Text>
              </View>
            )}

            {onShelf !== undefined && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">是否上架</Text>
                <Text className="text-sm text-text font-medium">{getBooleanText(onShelf)}</Text>
              </View>
            )}

            {controlAuth !== undefined && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">是否权限控制</Text>
                <Text className="text-sm text-text font-medium">{getBooleanText(controlAuth)}</Text>
              </View>
            )}

            {trial !== undefined && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">是否试用</Text>
                <Text className="text-sm text-text font-medium">{getBooleanText(trial)}</Text>
              </View>
            )}
          </View>

          {/* 描述信息卡片 */}
          {(shortDesc || productDesc) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">描述信息</Text>
              </View>

              {shortDesc && (
                <View className="mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight mb-2">简短描述</Text>
                  <Text className="text-sm text-text">{shortDesc}</Text>
                </View>
              )}

              {productDesc && (
                <View>
                  <Text className="text-sm text-textLight mb-2">详细描述</Text>
                  <Text className="text-sm text-text">{productDesc}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
