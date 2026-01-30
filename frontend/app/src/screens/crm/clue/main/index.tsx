/**
 * 线索主列表页面
 * 提供线索的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type CluePersonal, type CluePersonalQuery } from '../../../../api/clue';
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
import ClueCard from './components/ClueCard';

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
 * 线索主列表页面
 */
export default function ClueMainScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<CluePersonal[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined); // 1 待处理 2 跟进中 3 已转化 undefined 全部
  const [listError, setListError] = useState(false);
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
      headerTitle: '线索管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取线索列表
   */
  const fetchClueList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: CluePersonalQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          ...(statusFilter !== undefined && statusFilter !== null ? { status: statusFilter } : {}),
        };

        const cacheKey = page === 1 ? `clue-personal-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: CluePersonal[]; total: number }>(cacheKey);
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

        const res = await clueApi.queryCluePersonalList(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        // 如果有搜索文本，在客户端过滤
        let filteredData = newData;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredData = newData.filter(item =>
            item.companyName?.toLowerCase().includes(searchLower) ||
            item.brandName?.toLowerCase().includes(searchLower) ||
            item.contact?.toLowerCase().includes(searchLower) ||
            item.phone?.includes(searchText.trim()),
          );
        }

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? filteredData : [...prev, ...filteredData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);
        setListError(false);
        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取线索列表失败:', error);
        showToast('获取线索列表失败');
        setListError(true);
        setLoading(false);
        return false;
      }
    },
  );

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchClueList({ page: 1, isRefresh: true });
  }, [fetchClueList]);

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    try {
      setPageNum(1);
      await fetchClueList({ page: 1, isRefresh: true });
    } finally {
      setRefreshing(false);
    }
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchClueList({ page: nextPage });
      if (success) setPageNum(nextPage);
    } finally {
      setLoadingMore(false);
    }
  });

  /**
   * 搜索处理（防抖）
   */
  const { run: handleSearch } = useDebounceFn(
    useMemoizedFn(() => {
      setData([]);
      setPageNum(1);
      setHasMore(true);
      fetchClueList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  // 搜索文本变化时触发搜索（跳过首次渲染）
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    handleSearch();
  }, [handleSearch]);

  // 状态筛选变化时重新加载第一页
  useEffect(() => {
    if (!isFirstRender.current) {
      setData([]);
      setPageNum(1);
      fetchClueList({ page: 1, isRefresh: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: CluePersonal }) => (
      <ClueCard
        item={item}
        onPress={() => {
          navigation.navigate('ClueDetail', {
            clueId: item.id,
            clue: item,
          });
        }}
      />
    ),
    [navigation],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: CluePersonal) => String(item.id || `clue-${Math.random()}`), []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useCallback(() => <ListHeader total={total} />, [total]);

  /**
   * 渲染列表底部
   */
  const renderFooter = useCallback(
    () => <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />,
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染空状态（含加载失败重试）
   */
  const renderEmpty = useCallback(
    () =>
      listError ? (
        <TouchableOpacity
          className="py-8 items-center"
          onPress={handleRetryList}
          activeOpacity={0.7}
        >
          <Text className="text-textLight">加载失败，点击重试</Text>
        </TouchableOpacity>
      ) : (
        <ListEmpty
          searchText={searchText}
          isLoading={refreshing || loading}
          emptyText="暂无线索数据"
          searchEmptyText="未找到相关线索"
        />
      ),
    [searchText, refreshing, loading, listError, handleRetryList],
  );

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchClueList({ page: 1, isRefresh: true });
      }
    }, [fetchClueList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 状态筛选 */}
        <View className="px-4 pt-2 flex-row gap-2 mb-2">
          {[
            { label: '全部', value: undefined },
            { label: '待处理', value: 1 },
            { label: '跟进中', value: 2 },
            { label: '已转化', value: 3 },
          ].map(({ label, value }) => {
            const active = statusFilter === value;
            return (
              <TouchableOpacity
                key={label}
                onPress={() => setStatusFilter(value)}
                className={`px-3 py-2 rounded-lg ${active ? 'bg-primary' : 'bg-white'}`}
                activeOpacity={0.7}
              >
                <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-text'}`}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索公司名称、品牌名称、联系人"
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
              navigation.navigate('CluePersonalForm', {
                onSuccess: () => {
                  onRefresh();
                },
              } as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="新增线索"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreenContainer>
  );
}
