/**
 * 订单工作列表页面
 * 提供工单的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderWorkApi, type WorkOrder } from '../../../../api/orderWork';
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
import WorkOrderCard from './components/WorkOrderCard';

/**
 * 常量定义
 */
const PAGE_SIZE = 10;

/**
 * 订单工作列表页面
 */
export default function OrderWorkListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<WorkOrder[]>([]);
  const [total, setTotal] = useState(0);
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
      headerTitle: '订单工作',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取工单列表
   */
  const fetchWorkOrderList = useMemoizedFn(
    async ({ isRefresh = false }: { isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: Record<string, unknown> = {};

        // 如果有搜索文本，添加到参数中（搜索申请单号）
        if (searchText.trim()) {
          params.workOrderCode = searchText.trim();
        }

        const cacheKey = `work-order-list:${JSON.stringify(params)}`;

        // 尝试从缓存获取
        if (!isRefresh) {
          const cached = memoryCache.get<WorkOrder[]>(cacheKey);
          if (cached) {
            setData(cached);
            setTotal(cached.length);
            setHasMore(false);
            setLoading(false);
            return true;
          }
        }

        const response = await orderWorkApi.getListWorkOrder(params);

        // 适配不同的响应格式
        let list: WorkOrder[] = [];

        if (Array.isArray(response)) {
          list = response;
        } else if (response && typeof response === 'object') {
          if ('list' in response) {
            list = (response as any).list || [];
          } else if ('data' in response) {
            const data = (response as any).data;
            list = Array.isArray(data) ? data : data?.list || [];
          }
        }

        setData(list);
        setTotal(list.length);
        setHasMore(false);

        // 缓存数据
        memoryCache.set(cacheKey, list, 5 * 60 * 1000); // 5分钟缓存

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取工单列表失败:', error);
        showToast('获取工单列表失败');
        return false;
      }
    },
  );

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    await fetchWorkOrderList({ isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多（工单列表通常不需要分页，但保留接口）
   */
  const loadMoreData = useMemoizedFn(async () => {
    // 工单列表通常不需要分页加载
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      fetchWorkOrderList({ isRefresh: true });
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
  }, [searchText, handleSearch]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: WorkOrder }) => (
      <WorkOrderCard
        item={item}
        onPress={() => {
          navigation.navigate('OrderWorkDetail', {
            workOrderId: item.id,
            id: item.id,
          });
        }}
      />
    ),
    [navigation],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: WorkOrder) => item.id || `work-order-${Math.random()}`, []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条工单" /> : null),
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
        noMoreText="没有更多工单了"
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
        emptyText="暂无工单"
        searchEmptyText="未找到相关工单"
        icon="file-document-outline"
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
        fetchWorkOrderList({ isRefresh: true });
      }
    }, [fetchWorkOrderList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索申请单号"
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
              backgroundColor: colors.backgroundLight,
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
        </View>
      </View>
    </GradientScreenContainer>
  );
}
