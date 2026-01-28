import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { getCountryName } from '../../../../utils/enumCache';
import { tenantApi, type Shop, type ShopPageQuery } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 常量定义
 */
const PAGE_SIZE = 20;

/**
 * 解析总数（兼容字符串和数字类型）
 */
const parseTotal = (total: string | number): number =>
  typeof total === 'string' ? parseInt(total, 10) : total;

/**
 * 经营模式映射
 */
const operationModeMap: Record<string, string> = {
  DIRECT: '直营',
  FRANCHISE: '加盟',
  PARTNER: '合作',
};

/**
 * 经营状态映射
 */
const storeStatusMap: Record<string, string> = {
  ACTIVE: '营业中',
  INACTIVE: '停业',
  CLOSED: '已关闭',
};

/**
 * 区域环境映射
 */
const regionMap: Record<string, string> = {
  CN: '中国',
  SEA: '东南亚',
  EU: '欧洲',
  US: '美国',
};

/**
 * 获取经营模式标签
 */
const getOperationModeLabel = (mode?: string): string => {
  if (!mode) return '—';
  return operationModeMap[mode] || mode;
};

/**
 * 获取经营状态标签
 */
const getStoreStatusLabel = (status?: string): string => {
  if (!status) return '—';
  return storeStatusMap[status] || status;
};

/**
 * 获取区域标签
 */
const getRegionLabel = (region?: string): string => {
  if (!region) return '—';
  return regionMap[region] || region;
};


/**
 * 店铺卡片组件
 */
interface ShopCardProps {
  item: Shop;
  onPress?: (item: Shop) => void;
}

const ShopCard = React.memo<ShopCardProps>(({ item, onPress }) => {
  const operationModeLabel = getOperationModeLabel(item.operationMode);
  const storeStatusLabel = getStoreStatusLabel(item.storeStatus);
  const regionLabel = getRegionLabel((item as any).region);
  const countryName = getCountryName(item.country, '—');

  // 根据经营状态设置颜色
  const getStatusColor = (status?: string): string => {
    if (!status) return colors.textLight;
    const colorMap: Record<string, string> = {
      ACTIVE: colors.success,      // 营业中 - 绿色
      INACTIVE: colors.warning,      // 停业 - 橙色
      CLOSED: colors.error,         // 已关闭 - 红色
    };
    return colorMap[status] || colors.textLight;
  };

  const statusColor = getStatusColor(item.storeStatus);

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mx-4"
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View className="space-y-3">
        {/* 店铺名称和状态 */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-text" numberOfLines={2}>
              {item.name || '—'}
            </Text>
            {item.shopId && (
              <Text className="text-sm text-textLight mt-1" numberOfLines={1}>
                ID: {item.shopId}
              </Text>
            )}
          </View>
          <View
            className="px-2 py-1 rounded"
            style={{ backgroundColor: statusColor + '20' }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: statusColor }}
            >
              {storeStatusLabel}
            </Text>
          </View>
        </View>

        {/* 品牌名称 */}
        {item.brandName && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">品牌：</Text>
            <Text className="text-sm text-text flex-1">{item.brandName}</Text>
          </View>
        )}

        {/* 经营模式 */}
        {item.operationMode && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">经营模式：</Text>
            <Text className="text-sm text-text flex-1">{operationModeLabel}</Text>
          </View>
        )}

        {/* 地址信息 */}
        {(item.country || item.city || item.address1) && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">地址：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={2}>
              {countryName !== '—' ? `${countryName} ` : ''}
              {item.city ? `${item.city} ` : ''}
              {item.address1 || ''}
            </Text>
          </View>
        )}

        {/* 区域环境 */}
        {regionLabel !== '—' && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">区域：</Text>
            <Text className="text-sm text-text flex-1">{regionLabel}</Text>
          </View>
        )}

        {/* 时区 */}
        {item.timeZone && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">时区：</Text>
            <Text className="text-sm text-text flex-1">{item.timeZone}</Text>
          </View>
        )}

        {/* 上线时间 */}
        {item.onlineDate && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">上线时间：</Text>
            <Text className="text-sm text-text flex-1">
              {formatDateTime(item.onlineDate)}
            </Text>
          </View>
        )}

        {/* 当前状态 */}
        {item.lossState && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">当前状态：</Text>
            <Text className="text-sm text-text flex-1">{item.lossState}</Text>
          </View>
        )}

        {/* 最后活跃时间 */}
        {item.lastActiveDate && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">最后活跃：</Text>
            <Text className="text-sm text-text flex-1">
              {formatDateTime(item.lastActiveDate)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

ShopCard.displayName = 'ShopCard';

/**
 * 店铺列表页面
 */
export default function TenantShopListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Shop[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isFirstRender = useRef(true);

  // 配置导航栏
  const headerLeft = useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
          accessibilityLabel="返回"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '店铺列表',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 统一的数据获取函数
   */
  const fetchShopList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }): Promise<boolean> => {
      if (loading && !isRefresh) return false;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (page === 1) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const params: ShopPageQuery = {
          page: {
            pageNo: page,
            pageSize: PAGE_SIZE,
          },
        };

        // 如果有搜索关键词，添加到查询参数（支持租户名称搜索）
        if (searchText.trim()) {
          params.corporationName = searchText.trim();
        }

        const response = await tenantApi.queryShopList(params);

        const list = response.list || [];
        const totalCount = parseTotal(response.total);

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && (page * PAGE_SIZE) < totalCount);
        setPageNo(page);

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取店铺列表失败:', error);
        showToast('获取店铺列表失败');
        return false;
      } finally {
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
  );

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNo(1);
    await fetchShopList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    const nextPage = pageNo + 1;
    await fetchShopList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNo(1);
      fetchShopList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: Shop) => {
      navigation.navigate('ShopDetail', {
        shopId: item.shopId,
        id: item.shopId,
        shop: item,
      } as any);
    },
    [navigation],
  );

  /**
   * 渲染店铺项
   */
  const renderShopItem = useCallback(
    ({ item }: { item: Shop }) => (
      <ShopCard item={item} onPress={handleCardPress} />
    ),
    [handleCardPress],
  );

  /**
   * 提取 key
   */
  const keyExtractor = useCallback((item: Shop) => item.shopId || `shop-${Math.random()}`, []);

  /**
   * 渲染底部
   */
  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多店铺了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条店铺" /> : null),
    [total],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无店铺数据"
        searchEmptyText="未找到相关店铺"
        icon="store"
      />
    ),
    [searchText, refreshing, loading],
  );

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchShopList({ page: 1, isRefresh: true });
      }
    }, [fetchShopList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索租户名称"
            onChangeText={setSearchText}
            value={searchText}
            platform="default"
            containerStyle={{
              backgroundColor: 'transparent',
              borderTopWidth: 0,
              borderBottomWidth: 0,
              paddingHorizontal: 0,
            }}
            inputContainerStyle={{
              backgroundColor: colors.white,
              borderRadius: wp(2),
            }}
            searchIcon={{ size: wp(5) }}
            clearIcon={{ size: wp(5) }}
            onClear={() => {
              setSearchText('');
            }}
          />
        </View>

        <FlatList
          data={data}
          renderItem={renderShopItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: wp(2), paddingBottom: wp(4) }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          onEndReached={loadMoreData}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
        />
      </View>
    </GradientScreenContainer>
  );
}
