/**
 * 授权管理列表页面（订购管理模块）
 * 提供授权申请的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  authorizationApi,
  type EquityQuota,
  type EquityQuotaPageQuery,
} from '../../../../api/authorization';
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
import EquityQuotaCard from './components/EquityQuotaCard';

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
 * 授权管理列表页面
 */
export default function OrderAuthorizationListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<EquityQuota[]>([]);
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
      headerTitle: '授权管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取权益额度列表
   */
  const fetchEquityQuotaList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: EquityQuotaPageQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中（搜索租户名称）
        if (searchText.trim()) {
          params.tenantName = searchText.trim();
        }

        const cacheKey = page === 1 ? `equity-quota-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: EquityQuota[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await authorizationApi.getEquityQuotaList(params);

        const list = response.list || [];
        const totalCount = parseTotal(response.total);

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list, total: totalCount }, 5 * 60 * 1000);
        }

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取权益额度列表失败:', error);
        showToast('获取权益额度列表失败');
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
    setPageNum(1);
    await fetchEquityQuotaList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchEquityQuotaList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchEquityQuotaList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: EquityQuota }) => (
      <EquityQuotaCard
        item={item}
        onPress={() => {
          // TODO: 导航到详情页面
        }}
      />
    ),
    [],
  );

  /**
   * 列表项key提取器
   */
  const keyExtractor = useCallback(
    (item: EquityQuota, index: number) => {
      // 优先使用 id，如果不存在则使用多个字段组合确保唯一性
      if (item.id) {
        return `equity-quota-${item.id}`;
      }
      // 使用多个字段组合确保唯一性
      const tenantName = item.tenantName || '';
      const productName = item.productName || '';
      const activeDate = item.activeDate || '';
      const expireDate = item.expireDate || '';
      // 组合多个字段确保唯一性
      return `equity-quota-${tenantName}-${productName}-${activeDate}-${expireDate}-${index}`;
    },
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条授权记录" /> : null),
    [total],
  );

  /**
   * 渲染列表底部
   */
  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多授权记录了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染空列表
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无授权记录"
        searchEmptyText="未找到相关授权记录"
        icon="key"
      />
    ),
    [searchText, loading],
  );

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchEquityQuotaList({ page: 1, isRefresh: true });
      }
    }, [fetchEquityQuotaList]),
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

        {/* 列表 */}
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
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.2}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
        </View>
      </View>
    </GradientScreenContainer>
  );
}
