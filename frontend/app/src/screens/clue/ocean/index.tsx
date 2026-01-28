/**
 * 线索公海移动端页面
 * 适配移动端的公海池管理页面
 */

import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type ClueOcean, type ClueOceanQuery } from '../../../api/clue';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../components/list';
import { StatCard } from '../../../components/ui';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors, spacing } from '../../../theme';
import { memoryCache } from '../../../utils/cache';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import ClueOceanCard from './components/ClueOceanCard';
import OceanFilterDrawer from './components/OceanFilterDrawer';
import OceanStatsCards from './components/OceanStatsCards';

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
 * 线索公海移动端页面
 */
export default function ClueOceanScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ClueOcean[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});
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

  const headerRight = useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={() => setShowFilter(true)}
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter-variant"
            type="material-community"
            size={wp(6)}
            color={colors.primary}
          />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '线索公海',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight,
    });
  }, [navigation, headerLeft, headerRight]);

  /**
   * 获取线索公海列表
   */
  const fetchClueOceanList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ClueOceanQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          params.keyword = searchText.trim();
        }

        // 添加筛选条件
        Object.keys(filters).forEach(key => {
          if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
            params[key as keyof ClueOceanQuery] = filters[key];
          }
        });

        const cacheKey = page === 1 ? `clue-ocean-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: ClueOcean[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await clueApi.queryClueOceanList(params);

        // API 已统一返回 PaginationResponse 格式
        const list = response.list || [];
        const totalCount = parseTotal(response.total);

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && (page * PAGE_SIZE) < totalCount);
        setPageNum(page);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list, total: totalCount }, 5 * 60 * 1000); // 5分钟缓存
        }

        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取线索公海列表失败:', error);
        showToast('获取线索公海列表失败');
        setLoading(false);
        return false;
      }
    },
  );

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchClueOceanList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchClueOceanList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理函数（使用 useMemoizedFn 确保引用稳定）
   */
  const performSearch = useMemoizedFn(() => {
    setPageNum(1);
    fetchClueOceanList({ page: 1, isRefresh: true });
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(performSearch, { wait: 500 });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
    // 只依赖 searchText，不依赖 handleSearch，避免无限循环
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // 监听筛选条件变化
  useEffect(() => {
    if (!isFirstRender.current) {
      setPageNum(1);
      fetchClueOceanList({ page: 1, isRefresh: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  /**
   * 处理筛选应用
   */
  const handleApplyFilters = useCallback((newFilters: Record<string, any>) => {
    setFilters(newFilters);
    setShowFilter(false);
  }, []);

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: ClueOcean) => {
      // TODO: 导航到线索详情页
      logger.debug('点击线索公海:', item);
    },
    [],
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ClueOcean }) => (
      <ClueOceanCard
        item={item}
        onPress={() => handleCardPress(item)}
      />
    ),
    [handleCardPress],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: ClueOcean) => String(item.id || `clue-ocean-${Math.random()}`), []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (
      <View>
        {/* 统计卡片 */}
        <OceanStatsCards total={total} />
        
        {/* 列表总数 */}
        {total > 0 && (
          <View className="px-4 pt-2">
            <ListHeader total={total} label="条线索" />
          </View>
        )}
      </View>
    ),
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
        noMoreText="没有更多线索了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无线索"
        searchEmptyText="未找到相关线索"
        icon="lightbulb-on"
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
        fetchClueOceanList({ page: 1, isRefresh: true });
      }
    }, [fetchClueOceanList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索公司名称、联系人、品牌"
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
            searchIcon={{ size: wp(4) }}
            clearIcon={{ size: wp(4) }}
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
        </View>

        {/* 筛选抽屉 */}
        <OceanFilterDrawer
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          onApply={handleApplyFilters}
          initialFilters={filters}
        />
      </View>
    </GradientScreenContainer>
  );
}
