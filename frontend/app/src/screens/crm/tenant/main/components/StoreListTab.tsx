/**
 * 门店列表Tab组件
 * 展示租户关联的门店列表
 */
import { Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi, type CorporationDetail, type Shop } from '../../../../../api/tenant';
import { ListEmpty, ListFooter, ListHeader } from '../../../../../components/list';
import { useAppNavigation } from '../../../../../navigation';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

interface StoreListTabProps {
  corporationDetail: CorporationDetail | null;
  loading?: boolean;
}

const PAGE_SIZE = 20;

/**
 * 运营模式映射
 */
const operationModeMap: Record<string, string> = {
  '1': '直营',
  '2': '加盟',
  '3': '代理',
};

/**
 * 运营状态映射
 */
const storeStatusMap: Record<string, string> = {
  '1': '正常',
  '2': '停用',
  '3': '暂停',
};

/**
 * 门店列表Tab组件
 */
export default function StoreListTab({
  corporationDetail,
  loading = false,
}: StoreListTabProps) {
  const navigation = useAppNavigation();
  const [stores, setStores] = useState<Shop[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // 加载门店列表
  const loadStores = useCallback(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (!corporationDetail?.id || (dataLoading && !isRefresh)) return false;

      try {
        setDataLoading(true);

        const omId = (corporationDetail as any)?.omId || corporationDetail.id;
        const region = corporationDetail.region;

        const response = await tenantApi.queryShopList({
          corporationId: omId,
          region,
          page: {
            pageNo: page,
            pageSize: PAGE_SIZE,
          },
        });

        const list = response.list || [];
        const totalCount = response.total || 0;

        if (isRefresh || page === 1) {
          setStores(list);
        } else {
          setStores((prev) => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        setDataLoading(false);
        return true;
      } catch (error) {
        logger.error('获取门店列表失败:', error);
        showToast('获取门店列表失败');
        setDataLoading(false);
        return false;
      }
    },
    [corporationDetail, dataLoading],
  );

  useEffect(() => {
    if (corporationDetail?.id) {
      loadStores({ page: 1, isRefresh: true });
    }
  }, [corporationDetail?.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStores({ page: 1, isRefresh: true });
    setRefreshing(false);
  }, [loadStores]);

  const loadMoreData = useCallback(async () => {
    if (loadingMore || !hasMore || dataLoading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await loadStores({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  }, [loadingMore, hasMore, dataLoading, pageNum]);

  const handleStorePress = useCallback(
    (store: Shop) => {
      logger.debug('查看门店详情', store);
      navigation.navigate('ShopDetail', {
        shopId: store.shopId,
        shop: store,
      } as any);
    },
    [navigation],
  );

  const renderStoreItem = useCallback(
    ({ item }: { item: Shop }) => {
      const operationMode = item.operationMode
        ? operationModeMap[String(item.operationMode)] || '未知'
        : '-';
      const storeStatus = item.storeStatus
        ? storeStatusMap[String(item.storeStatus)] || '未知'
        : '-';
      const isNormal = item.storeStatus === '1';

      return (
        <TouchableOpacity
          onPress={() => handleStorePress(item)}
          className="bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 overflow-hidden"
          activeOpacity={0.7}
        >
          {/* 顶部区域 */}
          <View className="flex-row items-center justify-between p-4 pb-2">
            <View className="flex-1 pr-4">
              <Text className="text-base font-semibold text-text" numberOfLines={1}>
                {item.name || '未知门店'}
              </Text>
              {item.shopId && (
                <View className="flex-row items-center mt-1">
                  <Icon name="identifier" type="material-community" size={wp(3)} color={colors.textLight} />
                  <Text className="text-xs text-textLight ml-1">{item.shopId}</Text>
                </View>
              )}
            </View>
            <View
              className={`px-3 py-1 rounded-full ${
                isNormal ? 'bg-success/15' : 'bg-error/15'
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  isNormal ? 'text-success' : 'text-error'
                }`}
              >
                {storeStatus}
              </Text>
            </View>
          </View>

          {/* 分割线 */}
          <View className="border-t border-gray-100 mx-4" />

          {/* 信息区域 */}
          <View className="p-4 pt-3">
            {/* 第一行：品牌 + 运营模式 */}
            {(item.brandName || item.operationMode) && (
              <View className="flex-row items-center mb-3">
                {item.brandName && (
                  <View className="flex-row items-center flex-1">
                    <Icon name="store" type="material-community" size={wp(3.5)} color={colors.primary} />
                    <Text className="text-sm text-text ml-1.5" numberOfLines={1}>
                      {item.brandName}
                    </Text>
                  </View>
                )}
                {item.operationMode && (
                  <View className="flex-row items-center flex-1 ml-4">
                    <Icon name="account-tie" type="material-community" size={wp(3.5)} color={colors.textLight} />
                    <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
                      {operationMode}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* 第二行：国家 + 城市 */}
            {(item.country || item.city) && (
              <View className="flex-row items-center mb-3">
                {item.country && (
                  <View className="flex-row items-center flex-1">
                    <Icon name="earth" type="material-community" size={wp(3.5)} color={colors.textLight} />
                    <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
                      {item.country}
                    </Text>
                  </View>
                )}
                {item.city && (
                  <View className="flex-row items-center flex-1 ml-4">
                    <Icon name="map-marker" type="material-community" size={wp(3.5)} color={colors.textLight} />
                    <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
                      {item.city}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* 上线时间 */}
            {item.onlineDate && (
              <View className="flex-row items-center mb-3">
                <Icon name="calendar-check" type="material-community" size={wp(3.5)} color={colors.textLight} />
                <Text className="text-sm text-textLight ml-1.5">
                  上线于 {item.onlineDate}
                </Text>
              </View>
            )}

            {/* 地址 */}
            {item.address1 && (
              <View className="flex-row items-start mt-1">
                <Icon name="map-marker-outline" type="material-community" size={wp(3.5)} color={colors.textLight} />
                <Text className="text-sm text-textLight ml-1.5 flex-1" numberOfLines={2}>
                  {item.address1}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [handleStorePress],
  );

  if (loading || !corporationDetail) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-textLight mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={stores}
      renderItem={renderStoreItem}
      keyExtractor={(item) => item.shopId || `store-${Math.random()}`}
      ListHeaderComponent={
        stores.length > 0 ? <ListHeader total={total} label="个门店" /> : null
      }
      ListEmptyComponent={
        dataLoading ? (
          <View className="py-8">
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ListEmpty isLoading={loading} emptyText="暂无门店数据" />
        )
      }
      ListFooterComponent={
        <ListFooter
          hasData={stores.length > 0}
          hasMore={hasMore}
          loadingMore={loadingMore}
          noMoreText="没有更多门店了"
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
      contentContainerStyle={{
        paddingBottom: wp(16),
        paddingHorizontal: wp(4),
        paddingTop: wp(2),
      }}
      showsVerticalScrollIndicator={false}
      onEndReached={loadMoreData}
      onEndReachedThreshold={0.1}
    />
  );
}

