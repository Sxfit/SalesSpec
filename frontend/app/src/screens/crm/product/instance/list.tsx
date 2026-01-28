/**
 * 产品管理（产品实例）列表页面
 * 提供产品实例的查询、列表展示、新增/编辑功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productInstanceApi, type ProductInstance, type ProductInstancePageQuery } from '../../../../api/productInstance';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ProductInstanceCard from './components/ProductInstanceCard';

/**
 * 常量定义
 */
const PAGE_SIZE = 10;

/**
 * 解析总数（兼容字符串和数字类型）
 */
const parseTotal = (total: string | number): number =>
  typeof total === 'string' ? parseInt(total, 10) : total;

/**
 * 产品实例列表页面
 */
export default function ProductInstanceListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ProductInstance[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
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
      headerTitle: '商品管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取产品实例列表
   */
  const fetchProductInstanceList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ProductInstancePageQuery = {
          pageNo: page,
          limit: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          params.productName = searchText.trim();
        }

        const cacheKey = page === 1 ? `product-instance-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1) {
          const cachedData = memoryCache.get<{ list: ProductInstance[]; total: number }>(cacheKey);
          if (cachedData) {
            setData(cachedData.list);
            setTotal(cachedData.total);
            setHasMore(
              cachedData.list.length >= PAGE_SIZE && cachedData.list.length < cachedData.total,
            );
            setLoading(false);
          }
        }

        const res = await productInstanceApi.searchProductInstancePage(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.page.total);

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);

        return true;
      } catch (error) {
        logger.error('Failed to fetch product instance list:', error);
        showToast('获取产品列表失败');
        return false;
      } finally {
        setLoading(false);
      }
    },
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    try {
      setPageNum(1);
      await fetchProductInstanceList({ page: 1, isRefresh: true });
    } finally {
      setRefreshing(false);
    }
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchProductInstanceList({ page: nextPage });
      if (success) setPageNum(nextPage);
    } finally {
      setLoadingMore(false);
    }
  });

  const { run: handleSearch } = useDebounceFn(
    useMemoizedFn(() => {
      setData([]);
      setPageNum(1);
      setHasMore(true);
      fetchProductInstanceList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  const renderFooter = useCallback(
    () => <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />,
    [data.length, hasMore, loadingMore],
  );

  const renderHeader = useCallback(() => <ListHeader total={total} />, [total]);

  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无产品数据"
        searchEmptyText="未找到相关产品"
      />
    ),
    [searchText, refreshing, loading],
  );

  const renderItem = useCallback(
    ({ item }: { item: ProductInstance }) => (
      <ProductInstanceCard
        item={item}
        onPress={() => {
          navigation.navigate('ProductInstanceDetail', {
            instanceId: item.id,
          });
        }}
      />
    ),
    [navigation],
  );

  const keyExtractor = useCallback((item: ProductInstance) => item.id, []);

  // 搜索文本变化时触发搜索（跳过首次渲染）
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    handleSearch();
  }, [handleSearch]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchProductInstanceList({ page: 1, isRefresh: true });
      }
    }, [fetchProductInstanceList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索产品名称"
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

        <View className="flex-1 px-4 relative">
          <FlatList
            data={data}
            renderItem={renderItem}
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
            initialNumToRender={10}
            maxToRenderPerBatch={5}
            windowSize={5}
            removeClippedSubviews={true}
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.2}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
          <TouchableOpacity
            className="absolute right-0 bottom-10 z-10 p-3 bg-primary rounded-full shadow-lg mr-4"
            activeOpacity={0.8}
            onPress={() => {
              navigation.navigate('ProductInstanceForm', {
                onSuccess: () => {
                  onRefresh();
                },
              });
            }}
            accessibilityRole="button"
            accessibilityLabel="添加产品"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreenContainer>
  );
}
