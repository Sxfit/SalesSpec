/**
 * 授权管理详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { authorizationApi, type Authorization } from '../../../../api/authorization';
import { commonApi } from '../../../../api/common';
import { getCountryName, getCountryList, isCommonDataCached } from '../../../../utils/enumCache';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface AuthorizationManagementDetailRouteParams {
  authorizationId?: string;
  id?: string;
}

/**
 * 授权状态映射
 */
const authStatusMap: Record<number | string, string> = {
  1: '已授权',
  2: '过期停用',
  3: '待续期',
  4: '未授权',
  5: '过期缓冲期',
  AUTHORIZED: '已授权',
  UNAUTHORIZED: '未授权',
  PENDING: '待审核',
  PENDING_RENEWAL: '待续期',
  EXPIRED_BUFFER: '过期缓冲期',
  EXPIRED_DISABLED: '过期停用',
  REJECTED: '已撤销',
};

/**
 * 实体类型映射
 */
const entityTypeMap: Record<string, string> = {
  CORPORATION: '集团',
  SHOP: '门店',
  DC: '配送中心',
  PLATFORMMP: '平台版小程序',
  MALLS: '积分商城',
  TAXID: '税号',
};

/**
 * 区域环境映射
 */
const regionEnvMap: Record<string, string> = {
  CN: '中国',
  SEA: '东南亚',
  EU: '欧洲',
  US: '美国',
};

/**
 * 获取授权状态标签
 */
const getAuthStatusLabel = (status?: number | string): string => {
  if (status === undefined || status === null) return '—';
  return authStatusMap[status] || String(status);
};

/**
 * 获取实体类型标签
 */
const getEntityTypeLabel = (type?: string): string => {
  if (!type) return '—';
  return entityTypeMap[type] || type;
};

/**
 * 获取区域环境标签
 */
const getRegionEnvLabel = (region?: string): string => {
  if (!region) return '—';
  return regionEnvMap[region] || region;
};

/**
 * 格式化时间
 */
const formatDateTime = (timeStr?: string | null): string => {
  if (!timeStr) return '—';
  try {
    const date = new Date(timeStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch {
    return timeStr;
  }
};

/**
 * 根据授权状态设置颜色
 */
const getStatusColor = (status?: number | string): string => {
  if (status === undefined || status === null) return colors.textLight;
  const statusNum = typeof status === 'string' ? parseInt(status, 10) : status;
  const colorMap: Record<number, string> = {
    1: colors.success,      // 已授权 - 绿色
    2: colors.error,        // 过期停用 - 红色
    3: colors.warning,      // 待续期 - 橙色
    4: colors.textLight,    // 未授权 - 灰色
    5: colors.warning,      // 过期缓冲期 - 橙色
  };
  return colorMap[statusNum] || colors.textLight;
};

const AuthorizationManagementDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">授权详情</Text>
  </View>
));

export default function AuthorizationManagementDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as AuthorizationManagementDetailRouteParams | undefined;
  const authorizationId = params?.authorizationId || params?.id;

  // 授权详情数据
  const [authorizationDetail, setAuthorizationDetail] = useState<Authorization | null>(null);
  const [loading, setLoading] = useState(false);
  const [countryOptions, setCountryOptions] = useState<Array<{ value: string; label: string }>>([]);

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

  /**
   * 获取授权详情
   * 注意：由于API可能没有单独的详情接口，我们从列表数据中获取
   * 或者通过查询单个授权记录来获取详情
   */
  const fetchAuthorizationDetail = useCallback(async () => {
    if (!authorizationId) {
      showToast('授权ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      // 通过查询单个授权记录来获取详情
      const res = await authorizationApi.queryAuthorizationPage({
        pageNo: 1,
        pageSize: 1,
        // 可以添加更多筛选条件来精确查询
      });

      // 从列表中查找匹配的授权记录
      const found = res.list?.find(item => item.id === authorizationId);
      if (found) {
        // 类型断言：确保 found 是 Authorization 类型
        setAuthorizationDetail(found as Authorization);
      } else {
        showToast('未找到授权详情');
        goBack();
      }
    } catch (error) {
      logger.error('获取授权详情失败:', error);
      showToast('获取授权详情失败');
    } finally {
      setLoading(false);
    }
  }, [authorizationId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <AuthorizationManagementDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchCountryList();
    fetchAuthorizationDetail();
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

  if (!authorizationDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  const detail = authorizationDetail;
  const authStatusLabel = getAuthStatusLabel(detail.authStatus);
  const entityTypeLabel = getEntityTypeLabel(detail.entityType);
  const regionEnvLabel = getRegionEnvLabel(detail.regionEnv);
  const countryName = getCountryName(detail.country);
  const statusColor = getStatusColor(detail.authStatus);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <View className="flex-row items-center justify-between mb-4 mt-4">
            <Text className="text-xl font-bold text-text flex-1" numberOfLines={2}>
              {detail.tenantName || detail.tenantId || '未知租户'}
            </Text>
            <View
              className="px-2 py-1 rounded ml-2"
              style={{ backgroundColor: statusColor + '20' }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: statusColor }}
              >
                {authStatusLabel}
              </Text>
            </View>
          </View>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {detail.tenantId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">租户ID</Text>
                <Text className="text-sm text-text font-medium">{detail.tenantId}</Text>
              </View>
            )}

            {detail.entityName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">实体名称</Text>
                <Text className="text-sm text-text font-medium">{detail.entityName}</Text>
              </View>
            )}

            {detail.entityId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">实体ID</Text>
                <Text className="text-sm text-text font-medium">{detail.entityId}</Text>
              </View>
            )}

            {detail.entityType && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">实体类型</Text>
                <Text className="text-sm text-text font-medium">{entityTypeLabel}</Text>
              </View>
            )}

            {detail.ownerOrg && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">归属销售组织</Text>
                <Text className="text-sm text-text font-medium">{detail.ownerOrg}</Text>
              </View>
            )}
          </View>

          {/* 产品信息卡片 */}
          {(detail.productName || detail.productCode || detail.productCategory) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">产品信息</Text>
              </View>

              {detail.productName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">产品名称</Text>
                  <Text className="text-sm text-text font-medium">{detail.productName}</Text>
                </View>
              )}

              {detail.productCode && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">产品编码</Text>
                  <Text className="text-sm text-text font-medium">{detail.productCode}</Text>
                </View>
              )}

              {detail.productCategory && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">产品分类</Text>
                  <Text className="text-sm text-text font-medium">{detail.productCategory}</Text>
                </View>
              )}
            </View>
          )}

          {/* 授权时间信息卡片 */}
          {(detail.authStartTime || detail.authEndTime || detail.serviceDays) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">授权时间</Text>
              </View>

              {detail.authStartTime && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">授权开始时间</Text>
                  <Text className="text-sm text-text font-medium">{formatDateTime(detail.authStartTime)}</Text>
                </View>
              )}

              {detail.authEndTime && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">授权结束时间</Text>
                  <Text className="text-sm text-text font-medium">{formatDateTime(detail.authEndTime)}</Text>
                </View>
              )}

              {detail.serviceDays && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">剩余天数</Text>
                  <Text className="text-sm text-text font-medium">{detail.serviceDays} 天</Text>
                </View>
              )}
            </View>
          )}

          {/* 区域信息卡片 */}
          {(detail.regionEnv || detail.country || detail.tenantType) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">区域信息</Text>
              </View>

              {detail.regionEnv && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">区域环境</Text>
                  <Text className="text-sm text-text font-medium">{regionEnvLabel}</Text>
                </View>
              )}

              {detail.country && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">国家地区</Text>
                  <Text className="text-sm text-text font-medium">{countryName}</Text>
                </View>
              )}

              {detail.tenantType && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">租户类型</Text>
                  <Text className="text-sm text-text font-medium">{detail.tenantType}</Text>
                </View>
              )}
            </View>
          )}

          {/* 备注信息卡片 */}
          {detail.remark && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">备注信息</Text>
              </View>

              <Text className="text-sm text-text">{detail.remark}</Text>
            </View>
          )}

          {/* 时间信息卡片 */}
          {(detail.createTime || detail.updateTime) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">时间信息</Text>
              </View>

              {detail.createTime && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">创建时间</Text>
                  <Text className="text-sm text-text font-medium">{formatDateTime(detail.createTime)}</Text>
                </View>
              )}

              {detail.updateTime && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">更新时间</Text>
                  <Text className="text-sm text-text font-medium">{formatDateTime(detail.updateTime)}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
