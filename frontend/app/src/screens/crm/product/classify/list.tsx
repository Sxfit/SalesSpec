/**
 * 商品分类列表页面
 * 提供商品分类的查询、列表展示、新增/编辑功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { productClassifyApi, type ProductClassify, type ProductClassifyPageQuery } from '../../../../api/productClassify';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { processDateTimeFields } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ProductClassifyCard from './components/ProductClassifyCard';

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
 * 商品分类列表页面
 */
export default function ProductClassifyListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ProductClassify[]>([]);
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
      headerTitle: '商品分类',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取商品分类列表
   */
  const fetchProductClassifyList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ProductClassifyPageQuery = {
          pageNo: page,
          limit: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          params.classifyName = searchText.trim();
        }

        const cacheKey = page === 1 ? `product-classify-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && !isRefresh) {
          const cachedData = memoryCache.get<{ list: ProductClassify[]; total: number }>(cacheKey);
          if (cachedData) {
            setData(cachedData.list);
            setTotal(cachedData.total);
            setHasMore(
              cachedData.list.length >= PAGE_SIZE && cachedData.list.length < cachedData.total,
            );
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await productClassifyApi.searchProductClassifyPage(params);

        // API 客户端已处理最外层，直接返回 data 部分：{ page: { pageNo, pageSize, total, pageCount }, list: [] }
        const list = Array.isArray(response.list) ? response.list : [];
        const totalCount = parseTotal(response.page?.total || 0);

        // 处理日期时间字段
        const processedList = list.map((item) => processDateTimeFields(item, ['createTime', 'updateTime']));

        // 处理数据映射（将 productClassifyName 映射到 classifyName，productClassifyCode 映射到 classifyCode，便于兼容）
        const mappedList: ProductClassify[] = processedList.map((item) => ({
          ...item,
          classifyName: (item.classifyName || item.productClassifyName || '') as string,
          classifyCode: (item.classifyCode || item.productClassifyCode || '') as string,
        }));

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: mappedList, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? mappedList : [...prev, ...mappedList]));
        setHasMore(mappedList.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        return true;
      } catch (error) {
        logger.error('Failed to fetch product classify list:', error);
        showToast('获取商品分类列表失败');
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
      await fetchProductClassifyList({ page: 1, isRefresh: true });
    } finally {
      setRefreshing(false);
    }
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchProductClassifyList({ page: nextPage });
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
      fetchProductClassifyList({ page: 1, isRefresh: true });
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
        emptyText="暂无商品分类数据"
        searchEmptyText="未找到相关商品分类"
      />
    ),
    [searchText, refreshing, loading],
  );

  const renderItem = useCallback(
    ({ item }: { item: ProductClassify }) => (
      <ProductClassifyCard
        item={item}
        onPress={() => {
          navigation.navigate('ProductClassifyDetail', {
            classifyId: String(item.id),
          });
        }}
      />
    ),
    [navigation],
  );

  const keyExtractor = useCallback((item: ProductClassify) => String(item.id), []);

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
        fetchProductClassifyList({ page: 1, isRefresh: true });
      }
    }, [fetchProductClassifyList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索商品分类名称"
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
              navigation.navigate('ProductClassifyForm', {
                onSuccess: () => {
                  onRefresh();
                },
              });
            }}
            accessibilityRole="button"
            accessibilityLabel="添加商品分类"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreenContainer>
  );
}
