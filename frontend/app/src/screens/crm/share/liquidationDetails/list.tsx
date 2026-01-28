/**
 * 清算详情列表页面
 * 提供清算明细的查询、列表展示功能
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  liquidationRecordsApi,
  type SettlementDetail,
  type SettlementDetailPageQuery,
} from '../../../../api/liquidationRecords';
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
import LiquidationDetailCard from './components/LiquidationDetailCard';

/**
 * 路由参数
 */
interface LiquidationDetailsRouteParams {
  executeRecordId?: string;
  id?: string;
}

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
 * 清算详情列表页面
 */
export default function LiquidationDetailsListScreen() {
  const navigation = useAppNavigation();
  const route = useRoute();
  const params = (route.params || {}) as LiquidationDetailsRouteParams;
  const executeRecordId = params.executeRecordId || params.id;

  const [data, setData] = useState<SettlementDetail[]>([]);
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
      headerTitle: '清算详情',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取清算明细列表
   */
  const fetchSettlementDetailList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      if (!executeRecordId) {
        showToast('缺少执行记录ID');
        return false;
      }

      try {
        setLoading(true);

        const params: SettlementDetailPageQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          executeRecordId,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          const keyword = searchText.trim();
          params.groupName = keyword;
          params.dataOwner = keyword;
        }

        const cacheKey = page === 1 ? `liquidation-details-list:${executeRecordId}:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: SettlementDetail[]; total: number }>(cacheKey);
          if (cachedData) {
            setData(cachedData.list);
            setTotal(cachedData.total);
            setHasMore(
              cachedData.list.length >= PAGE_SIZE && cachedData.list.length < cachedData.total,
            );
            setPageNo(page);
            setLoading(false);
            return true;
          }
        }

        const res = await liquidationRecordsApi.searchSettlementDetailPage(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNo(page);

        logger.debug('清算明细列表获取成功', { page, total: totalCount, count: newData.length });
        return true;
      } catch (error) {
        logger.error('获取清算明细列表失败', error);
        showToast('获取清算明细列表失败，请稍后重试');
        return false;
      } finally {
        setLoading(false);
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
    try {
      setPageNo(1);
      await fetchSettlementDetailList({ page: 1, isRefresh: true });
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
    const nextPage = pageNo + 1;
    try {
      const success = await fetchSettlementDetailList({ page: nextPage });
      if (success) setPageNo(nextPage);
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
      setPageNo(1);
      setHasMore(true);
      fetchSettlementDetailList({ page: 1, isRefresh: true });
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
  }, [searchText]);

  /**
   * 页面聚焦时刷新数据
   */
  useFocusEffect(
    useCallback(() => {
      if (executeRecordId) {
        fetchSettlementDetailList({ page: 1, isRefresh: true });
      }
    }, [executeRecordId, fetchSettlementDetailList]),
  );

  /**
   * 初始加载
   */
  useEffect(() => {
    if (executeRecordId) {
      fetchSettlementDetailList({ page: 1 });
    }
  }, [executeRecordId]);

  /**
   * 卡片点击处理
   * 清算明细列表页本身就是详情展示，不需要单独的详情页
   */
  const handleCardPress = useCallback((item: SettlementDetail) => {
    logger.debug('点击清算明细卡片', item);
    // 可以在这里添加其他交互逻辑，如复制信息等
  }, []);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: SettlementDetail }) => (
      <LiquidationDetailCard item={item} onPress={() => handleCardPress(item)} />
    ),
    [handleCardPress],
  );

  /**
   * 列表项key提取器
   */
  const keyExtractor = useCallback(
    (item: SettlementDetail, index: number) =>
      item.id || item.taskId || `liquidation-detail-${index}`,
    [],
  );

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
   * 渲染空状态
   */
  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无清算明细"
        searchEmptyText="未找到相关清算明细"
      />
    ),
    [searchText, refreshing, loading],
  );

  if (!executeRecordId) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-base text-textLight">缺少执行记录ID</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索集团名称、销售/渠道经理"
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
            onEndReachedThreshold={0.3}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
        </View>
      </View>
    </GradientScreenContainer>
  );
}
