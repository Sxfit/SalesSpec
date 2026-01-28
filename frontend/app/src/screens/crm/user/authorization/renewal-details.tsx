/**
 * 授权续费详情页面
 * 显示待续费商品的详细续费信息
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { authorizationApi } from '../../../../api/authorization';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDate } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface RenewalDetailsRouteParams {
  productCode?: string;
  instanceCode?: string;
  principalType?: string;
  tenantId?: number;
  quotaBindIds?: Array<{ quotaBindId?: string }>;
  authRecords?: Array<{
    authPrincipalType?: string;
    authTenantId?: number;
  }>;
}

/**
 * 续费详情项
 */
interface RenewalDetailItem {
  id: string;
  tenantId?: number;
  tenantName?: string;
  productCode?: string;
  productName?: string;
  authStartTime?: string;
  authEndTime?: string;
  [key: string]: unknown;
}

/**
 * 续费详情卡片组件
 */
interface RenewalDetailCardProps {
  item: RenewalDetailItem;
}

function RenewalDetailCard({ item }: RenewalDetailCardProps) {
  return (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="mb-3">
        <Text className="text-base font-semibold text-text mb-2" numberOfLines={2}>
          {item.productName || item.productCode || '未知商品'}
        </Text>
        {item.productCode && (
          <Text className="text-sm text-textLight">商品编码：{item.productCode}</Text>
        )}
      </View>

      {item.tenantName && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">租户：</Text>
          <Text className="text-sm text-text flex-1">{item.tenantName}</Text>
        </View>
      )}

      {item.authStartTime && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">授权开始：</Text>
          <Text className="text-sm text-text flex-1">{formatDate(item.authStartTime)}</Text>
        </View>
      )}

      {item.authEndTime && (
        <View className="flex-row items-center">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">授权结束：</Text>
          <Text className="text-sm text-text flex-1">{formatDate(item.authEndTime)}</Text>
        </View>
      )}
    </View>
  );
}

export default function RenewalDetailsScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as RenewalDetailsRouteParams | undefined;

  const [data, setData] = useState<RenewalDetailItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () =>
      (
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
          <Text className="text-xl font-semibold text-text ml-2">续费详情</Text>
        </View>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取续费详情列表
   */
  const fetchRenewalDetails = useCallback(async () => {
    const productCode = params?.productCode || params?.instanceCode;
    if (!productCode) {
      showToast('商品编码不存在');
      return;
    }

    try {
      setLoading(true);
      const query: any = {
        pageNum: 1,
        pageSize: 1000, // 获取所有数据
        productCode,
      };

      if (params?.principalType) {
        query.principalType = params.principalType;
      }

      if (params?.tenantId) {
        query.tenantId = params.tenantId;
      } else if (params?.authRecords && params.authRecords.length > 0) {
        query.principalType = params.authRecords[0].authPrincipalType;
        query.tenantId = params.authRecords[0].authTenantId;
      }

      const response = await authorizationApi.getPendingRenewalProductList(query);
      const tenants = response.tenants || [];

      // 展平所有租户的 authDetails 为一个数组
      let authDetailsList: RenewalDetailItem[] = tenants.flatMap((tenant: any) =>
        (tenant.authDetails || []).map((detail: any) => ({
          ...detail,
          tenantId: detail.tenantId || tenant.tenantId,
          tenantName: detail.tenantName || tenant.tenantName,
        })),
      );

      // 如果有 quotaBindIds，根据 quotaBindId 筛选数据
      if (params?.quotaBindIds && params.quotaBindIds.length > 0) {
        const quotaBindIdSet = new Set(
          params.quotaBindIds.map((item) => item?.quotaBindId).filter(Boolean),
        );
        authDetailsList = authDetailsList.filter((detail) =>
          quotaBindIdSet.has(detail.id),
        );
      }

      setData(authDetailsList);
    } catch (error) {
      logger.error('获取续费详情失败:', error);
      showToast('获取续费详情失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [params]);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchRenewalDetails();
  }, [fetchRenewalDetails]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchRenewalDetails();
      }
    }, [fetchRenewalDetails]),
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: RenewalDetailItem }) => <RenewalDetailCard item={item} />,
    [],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无续费详情"
        searchEmptyText="未找到相关续费信息"
        icon="calendar-clock-outline"
      />
    ),
    [loading],
  );

  if (loading && data.length === 0) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {data.length > 0 && (
          <View className="px-4 pt-4 pb-2">
            <View className="bg-white rounded-xl p-3 shadow-sm">
              <Text className="text-sm text-textLight text-center">
                共找到 {data.length} 条续费详情
              </Text>
            </View>
          </View>
        )}

        <FlatList
          data={data}
          keyExtractor={(item, index) => item.id || `renewal-${index}`}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: wp(4),
            paddingTop: wp(2),
            paddingBottom: wp(4),
          }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreenContainer>
  );
}
