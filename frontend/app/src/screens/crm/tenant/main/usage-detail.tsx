/**
 * 租户使用详情页面
 * 显示待续费汇总统计和产品使用情况
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface TenantUsageDetailRouteParams {
  corporationId?: string;
  id?: string;
  customerId?: string;
}

/**
 * 续费详情路由参数类型
 */
interface RenewalDetailsRouteParams {
  customerId?: string;
  productCode?: string;
  instanceCode?: string;
  principalType?: string;
  tenantId?: number;
  quotaBindIds?: Array<{ quotaBindId?: string }>;
}

/**
 * 待续费汇总数据
 */
interface PendingSummaryData {
  pendingPrincipalCount: number;
  pendingProductCount: number;
  pendingAmount: number;
}

/**
 * 产品使用情况项
 */
interface ProductUsageItem {
  productCode: string;
  productName: string;
  authorizedPrincipalCount: number;
  totalAuthorizedCount: number;
  expiringIn365Days: number;
  remainingAmount: number;
  unit: string | null;
}

/**
 * 产品使用详情项
 */
interface ProductUsageDetailItem {
  id: number;
  principalUid: string;
  principalName: string;
  principalType: string;
  authStartTime: string;
  authEndTime: string;
}

/**
 * 产品使用情况卡片组件
 */
interface ProductUsageCardProps {
  item: ProductUsageItem;
  onExpand?: () => void;
  expanded?: boolean;
  details?: ProductUsageDetailItem[];
  loadingDetails?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

function ProductUsageCard({
  item,
  onExpand,
  expanded = false,
  details = [],
  loadingDetails = false,
  onLoadMore,
  hasMore = false,
}: ProductUsageCardProps) {
  /**
   * 获取主体类型文本
   */
  const getPrincipalTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      CORPORATION: '集团',
      SHOP: '门店',
      DC: '配送中心',
      PLATFORMMP: '平台版小程序',
      MALLS: '积分商城',
    };
    return typeMap[type] || type;
  };

  return (
    <View className="bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 overflow-hidden">
      <TouchableOpacity
        onPress={onExpand}
        className="flex-row items-center justify-between p-4 pb-3"
        activeOpacity={0.7}
      >
        <View className="flex-1 pr-4">
          <Text className="text-base font-semibold text-text" numberOfLines={2}>
            {item.productName || item.productCode || '未知产品'}
          </Text>
          <View className="flex-row items-center mt-1">
            <Icon name="identifier" type="material-community" size={wp(3)} color={colors.textLight} />
            <Text className="text-xs text-textLight ml-1">{item.productCode}</Text>
          </View>
        </View>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          type="material-community"
          size={wp(5)}
          color={colors.textLight}
        />
      </TouchableOpacity>

      {/* 分割线 */}
      <View className="border-t border-gray-100 mx-4" />

      {/* 统计区域 */}
      <View className="p-4 pt-3">
        <View className="flex-row flex-wrap">
          <View className="w-1/2 mb-3">
            <View className="flex-row items-center mb-1">
              <Icon name="account-check" type="material-community" size={wp(3)} color={colors.success} />
              <Text className="text-xs text-textLight ml-1">已授权主体</Text>
            </View>
            <Text className="text-lg font-semibold text-text pl-4">
              {item.authorizedPrincipalCount ?? 0}
            </Text>
          </View>
          <View className="w-1/2 mb-3">
            <View className="flex-row items-center mb-1">
              <Icon name="account-multiple" type="material-community" size={wp(3)} color={colors.primary} />
              <Text className="text-xs text-textLight ml-1">累计授权</Text>
            </View>
            <Text className="text-lg font-semibold text-text pl-4">
              {item.totalAuthorizedCount ?? 0}
            </Text>
          </View>
          <View className="w-1/2 mb-2">
            <View className="flex-row items-center mb-1">
              <Icon name="clock-alert" type="material-community" size={wp(3)} color={colors.warning} />
              <Text className="text-xs text-textLight ml-1">365天到期</Text>
            </View>
            <Text className="text-lg font-semibold text-warning pl-4">
              {item.expiringIn365Days ?? 0}
            </Text>
          </View>
          <View className="w-1/2 mb-2">
            <View className="flex-row items-center mb-1">
              <Icon name="chart-bar" type="material-community" size={wp(3)} color={colors.textLight} />
              <Text className="text-xs text-textLight ml-1">剩余用量</Text>
            </View>
            <Text className="text-lg font-semibold text-text pl-4">
              {item.remainingAmount ?? 0} {item.unit || ''}
            </Text>
          </View>
        </View>
      </View>

      {expanded && (
        <View className="mt-1 pt-3 border-t border-gray-100 mx-4 pb-4">
          {loadingDetails && details.length === 0 ? (
            <View className="py-6 items-center">
              <ActivityIndicator size="small" color={colors.primary} />
              <Text className="text-xs text-textLight mt-2">加载中...</Text>
            </View>
          ) : details.length > 0 ? (
            <>
              <View className="flex-row items-center mb-3">
                <Icon name="format-list-bulleted" type="material-community" size={wp(4)} color={colors.primary} />
                <Text className="text-sm font-semibold text-text ml-2">使用详情</Text>
              </View>
              {details.map((detail) => (
                <View
                  key={detail.id}
                  className="bg-gray-50 rounded-xl p-3 mb-2"
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center flex-1">
                      <Icon name="account" type="material-community" size={wp(3.5)} color={colors.primary} />
                      <Text className="text-sm font-medium text-text ml-1.5" numberOfLines={1}>
                        {detail.principalName}
                      </Text>
                    </View>
                    <View className="px-2 py-1 rounded-full bg-primary/10">
                      <Text className="text-xs text-primary">
                        {getPrincipalTypeText(detail.principalType)}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center mb-2 pl-0.5">
                    <Icon name="identifier" type="material-community" size={wp(3)} color={colors.textLight} />
                    <Text className="text-xs text-textLight ml-1">
                      ID: {detail.principalUid}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between mt-2 pt-2 border-t border-gray-100">
                    <View className="flex-row items-center">
                      <Icon name="calendar-start" type="material-community" size={wp(3)} color={colors.success} />
                      <Text className="text-xs text-textLight ml-1">
                        {formatDateTime(detail.authStartTime)}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <Icon name="calendar-end" type="material-community" size={wp(3)} color={colors.error} />
                      <Text className="text-xs text-textLight ml-1">
                        {formatDateTime(detail.authEndTime)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
              {hasMore && (
                <TouchableOpacity
                  onPress={onLoadMore}
                  className="mt-2 py-3 items-center rounded-lg bg-gray-50"
                  disabled={loadingDetails}
                >
                  {loadingDetails ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Text className="text-sm text-primary">加载更多</Text>
                  )}
                </TouchableOpacity>
              )}
            </>
          ) : (
            <View className="py-6 items-center">
              <Icon name="inbox-outline" type="material-community" size={wp(8)} color={colors.textLight} />
              <Text className="text-sm text-textLight mt-2">暂无使用详情</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function TenantUsageDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as TenantUsageDetailRouteParams | undefined;
  const corporationId = params?.corporationId || params?.id;
  const customerId = params?.customerId;

  const [summaryData, setSummaryData] = useState<PendingSummaryData | null>(null);
  const [productList, setProductList] = useState<ProductUsageItem[]>([]);
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  const [productDetails, setProductDetails] = useState<
    Record<string, { list: ProductUsageDetailItem[]; pageNum: number; hasMore: boolean }>
  >({});
  const [loadingDetails, setLoadingDetails] = useState<Record<string, boolean>>({});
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
          <Text className="text-xl font-semibold text-text ml-2">使用详情</Text>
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
   * 获取待续费汇总统计
   */
  const fetchPendingSummary = useCallback(async () => {
    if (!corporationId) return;

    try {
      const response = await tenantApi.getPendingSummary(corporationId);
      setSummaryData(response);
    } catch (error) {
      logger.error('获取待续费汇总统计失败:', error);
      showToast('获取待续费汇总统计失败');
    }
  }, [corporationId]);

  /**
   * 获取产品使用情况列表
   */
  const fetchProductUsage = useCallback(async () => {
    if (!corporationId) return;

    try {
      const response = await tenantApi.getProductUsage(corporationId);
      setProductList(Array.isArray(response) ? response : []);
    } catch (error) {
      logger.error('获取产品使用情况失败:', error);
      showToast('获取产品使用情况失败');
    }
  }, [corporationId]);

  /**
   * 获取产品使用详情
   */
  const fetchProductUsageDetail = useMemoizedFn(
    async (productCode: string, pageNum: number = 1) => {
      if (!corporationId || !productCode) return;

      const cacheKey = productCode;
      setLoadingDetails((prev) => ({ ...prev, [cacheKey]: true }));

      try {
        const response = await tenantApi.getProductUsageDetail({
          pageNum,
          pageSize: 10,
          tenantId: corporationId,
          productCode,
        });

        setProductDetails((prev) => {
          const existing = prev[cacheKey] || { list: [], pageNum: 1, hasMore: false };
          const newList = pageNum === 1 ? response.list : [...existing.list, ...response.list];
          return {
            ...prev,
            [cacheKey]: {
              list: newList,
              pageNum: pageNum,
              hasMore: response.list.length >= 10 && newList.length < response.total,
            },
          };
        });
      } catch (error) {
        logger.error('获取产品使用详情失败:', error);
        showToast('获取产品使用详情失败');
      } finally {
        setLoadingDetails((prev) => ({ ...prev, [cacheKey]: false }));
      }
    },
  );

  /**
   * 加载所有数据
   */
  const loadAllData = useCallback(async () => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    setLoading(true);
    try {
      await Promise.all([fetchPendingSummary(), fetchProductUsage()]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [corporationId, fetchPendingSummary, fetchProductUsage]);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAllData();
  }, [loadAllData]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        loadAllData();
      }
    }, [loadAllData]),
  );

  /**
   * 切换产品展开状态
   */
  const handleToggleProduct = useMemoizedFn((productCode: string) => {
    const newExpanded = new Set(expandedProducts);
    if (newExpanded.has(productCode)) {
      newExpanded.delete(productCode);
    } else {
      newExpanded.add(productCode);
      // 首次展开时加载详情
      if (!productDetails[productCode]) {
        fetchProductUsageDetail(productCode, 1);
      }
    }
    setExpandedProducts(newExpanded);
  });

  /**
   * 加载更多详情
   */
  const handleLoadMoreDetails = useMemoizedFn((productCode: string) => {
    const detail = productDetails[productCode];
    if (detail && detail.hasMore) {
      fetchProductUsageDetail(productCode, detail.pageNum + 1);
    }
  });

  /**
   * 去续费
   */
  const handleGoRenewal = useMemoizedFn(() => {
    if (customerId) {
      navigation.navigate('RenewalDetails', {
        customerId,
      } as RenewalDetailsRouteParams);
    } else {
      showToast('客户ID不存在');
    }
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ProductUsageItem }) => {
      const isExpanded = expandedProducts.has(item.productCode);
      const detail = productDetails[item.productCode];
      const loadingDetail = loadingDetails[item.productCode] || false;

      return (
        <ProductUsageCard
          item={item}
          onExpand={() => {
            handleToggleProduct(item.productCode);
          }}
          expanded={isExpanded}
          details={detail?.list || []}
          loadingDetails={loadingDetail}
          onLoadMore={() => {
            handleLoadMoreDetails(item.productCode);
          }}
          hasMore={detail?.hasMore || false}
        />
      );
    },
    [expandedProducts, productDetails, loadingDetails, handleToggleProduct, handleLoadMoreDetails],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无产品使用数据"
        searchEmptyText="未找到相关产品"
        icon="chart-line-variant"
      />
    ),
    [loading],
  );

  if (loading && productList.length === 0) {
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
        {/* 待续费汇总区域 */}
        {summaryData && (
          <View className="px-4 pt-4 pb-2">
            <View className="bg-white rounded-xl p-4 shadow-sm">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-semibold text-text">待续费汇总</Text>
                {customerId && (
                  <TouchableOpacity
                    onPress={handleGoRenewal}
                    className="px-3 py-1 rounded"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Text className="text-xs text-white font-medium">去续费</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View className="flex-row justify-between">
                <View className="flex-1 items-center">
                  <Text className="text-xs text-textLight mb-1">待续费门店数</Text>
                  <Text className="text-lg font-semibold text-text">
                    {summaryData.pendingPrincipalCount ?? 0}
                  </Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-xs text-textLight mb-1">待续费产品数</Text>
                  <Text className="text-lg font-semibold text-text">
                    {summaryData.pendingProductCount ?? 0}
                  </Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-xs text-textLight mb-1">待续费金额</Text>
                  <Text className="text-lg font-semibold text-primary">
                    ¥{summaryData.pendingAmount?.toFixed(2) ?? '0.00'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* 产品使用情况列表 */}
        <FlatList
          data={productList}
          keyExtractor={(item) => item.productCode}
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
