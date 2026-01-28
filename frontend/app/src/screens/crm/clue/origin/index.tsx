/**
 * 线索来源列表页面
 * 提供线索来源的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type ClueOrigin, type ClueOriginQuery } from '../../../../api/clue';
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
import ClueOriginCard from './components/ClueOriginCard';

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
 * 线索来源列表页面
 */
export default function ClueOriginListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ClueOrigin[]>([]);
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

  /**
   * 导航到新增线索来源页面
   */
  const handleAdd = useMemoizedFn(() => {
    navigation.navigate('ClueOriginForm', {
      onSuccess: () => {
        onRefresh();
      },
    } as any);
  });

  const headerRight = useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={handleAdd}
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="新增线索来源"
        >
          <Icon name="plus" type="material-community" size={wp(6)} color={colors.primary} />
        </TouchableOpacity>
      ),
    [handleAdd],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '线索来源',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight,
    });
  }, [navigation, headerLeft, headerRight]);

  /**
   * 获取线索来源列表
   */
  const fetchClueOriginList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ClueOriginQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          params.keyword = searchText.trim();
        }

        const cacheKey = page === 1 ? `clue-origin-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: ClueOrigin[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await clueApi.queryClueOriginList(params);

        // API 已经处理了响应格式，直接使用
        const list = response.list || [];
        const totalCount = response.total || 0;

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
        logger.error('获取线索来源列表失败:', error);
        showToast('获取线索来源列表失败');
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
    await fetchClueOriginList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchClueOriginList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchClueOriginList({ page: 1, isRefresh: true });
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
    ({ item }: { item: ClueOrigin }) => (
      <ClueOriginCard
        item={item}
        onPress={() => {
          // 导航到线索来源编辑页面
          navigation.navigate('ClueOriginForm', {
            originId: item.id,
            origin: item,
            onSuccess: () => {
              onRefresh();
            },
          } as any);
        }}
      />
    ),
    [navigation, onRefresh],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: ClueOrigin) => item.id || `clue-origin-${Math.random()}`, []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条线索来源" /> : null),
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
        noMoreText="没有更多线索来源了"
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
        emptyText="暂无线索来源"
        searchEmptyText="未找到相关线索来源"
        icon="source-branch"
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
        fetchClueOriginList({ page: 1, isRefresh: true });
      }
    }, [fetchClueOriginList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索线索来源名称"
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
      </View>
    </GradientScreenContainer>
  );
}
