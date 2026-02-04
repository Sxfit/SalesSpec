/**
 * 线索公海列表页面
 * 提供线索公海的查询、列表展示、统计卡片、高级筛选功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type ClueOcean, type ClueOceanQuery } from '../../../../api/clue';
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
import ClueOceanCard from './components/ClueOceanCard';
import FilterDrawer from './components/FilterDrawer';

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
 * 筛选条件
 */
interface FilterParams {
  keyword?: string;
  brandCountry?: string;
  leadSource?: string;
  leadStatus?: string;
  createTimeStart?: string;
  createTimeEnd?: string;
}

/**
 * 线索公海列表页面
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
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<FilterParams>({});
  const isFirstRender = useRef(true);

  // 统计卡片数据
  const [stats, setStats] = useState({
    todayNewCount: 0,
    totalCount: 0,
    unassignedCount: 0,
  });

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
          <Icon
            name="left"
            type="antdesign"
            size={wp(6)}
            color={colors.text}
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
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter"
            type="material-community"
            size={wp(5.5)}
            color={hasActiveFilters() ? colors.primary : colors.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, filters]);

  /**
   * 判断是否有激活的筛选条件
   */
  const hasActiveFilters = (): boolean => {
    return !!(
      filters.brandCountry ||
      filters.leadSource ||
      filters.leadStatus ||
      filters.createTimeStart ||
      filters.createTimeEnd
    );
  };

  /**
   * 获取统计卡片数据
   */
  const fetchStats = useMemoizedFn(async () => {
    try {
      const res = await clueApi.queryClueOceanList({
        pageNum: 1,
        pageSize: 1,
      });
      // 简化：使用列表总数作为累计数，实际应调用统计接口
      setStats(prev => ({
        ...prev,
        totalCount: res.total || 0,
      }));
    } catch (error) {
      logger.error('获取统计卡片失败:', error);
    }
  });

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

        // 关键词搜索
        if (searchText.trim()) {
          params.keyword = searchText.trim();
        }

        // 高级筛选条件
        if (filters.brandCountry) {
          params.brandName = filters.brandCountry;
        }
        if (filters.leadSource) {
          params.sourceId = filters.leadSource;
        }
        if (filters.leadStatus) {
          params.status = filters.leadStatus;
        }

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
    await Promise.all([
      fetchClueOceanList({ page: 1, isRefresh: true }),
      fetchStats(),
    ]);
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

  /**
   * 应用筛选
   */
  const applyFilters = useMemoizedFn((newFilters: FilterParams) => {
    setFilters(newFilters);
    setFilterVisible(false);
    setPageNum(1);
    fetchClueOceanList({ page: 1, isRefresh: true });
  });

  /**
   * 重置筛选
   */
  const resetFilters = useMemoizedFn(() => {
    setFilters({});
    setFilterVisible(false);
    setPageNum(1);
    fetchClueOceanList({ page: 1, isRefresh: true });
  });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: ClueOcean) => {
      // TODO: 导航到线索详情页（如果需要）
      logger.debug('点击线索公海:', item);
    },
    [],
  );

  /**
   * 渲染统计卡片
   */
  const renderStatCards = useCallback(() => (
    <View className="flex-row justify-between px-4 py-3">
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mr-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => {
          setFilters({});
          setSearchText('');
          setPageNum(1);
          fetchClueOceanList({ page: 1, isRefresh: true });
        }}
      >
        <Text className="text-xs text-gray-500 mb-1">今日新增</Text>
        <Text className="text-xl font-bold text-primary">{stats.todayNewCount}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mx-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => {
          setFilters({});
          setSearchText('');
          setPageNum(1);
          fetchClueOceanList({ page: 1, isRefresh: true });
        }}
      >
        <Text className="text-xs text-gray-500 mb-1">累计线索</Text>
        <Text className="text-xl font-bold text-gray-800">{stats.totalCount}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg ml-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => {
          setFilters({});
          setSearchText('');
          setPageNum(1);
          fetchClueOceanList({ page: 1, isRefresh: true });
        }}
      >
        <Text className="text-xs text-gray-500 mb-1">未分配</Text>
        <Text className="text-xl font-bold text-orange-500">{stats.unassignedCount}</Text>
      </TouchableOpacity>
    </View>
  ), [stats, fetchClueOceanList]);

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
  const keyExtractor = useCallback(
    (item: ClueOcean) => String(item.id || `clue-ocean-${Math.random()}`),
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条线索" /> : null),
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
        fetchStats();
      }
    }, [fetchClueOceanList, fetchStats]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 统计卡片 */}
        {renderStatCards}

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索公司名称、联系人，品牌"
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

        {/* 筛选标签 */}
        {hasActiveFilters() && (
          <View className="flex-row flex-wrap px-4 pb-2 gap-2">
            {filters.brandCountry && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">品牌国家: {filters.brandCountry}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, brandCountry: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.leadSource && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">来源: {filters.leadSource}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, leadSource: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.leadStatus && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">状态: {filters.leadStatus}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, leadStatus: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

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
        <FilterDrawer
          visible={filterVisible}
          filters={filters}
          onClose={() => setFilterVisible(false)}
          onApply={applyFilters}
          onReset={resetFilters}
        />
      </View>
    </GradientScreenContainer>
  );
}
