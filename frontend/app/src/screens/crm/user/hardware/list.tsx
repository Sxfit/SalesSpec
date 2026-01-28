/**
 * 硬件发货列表页面
 * 提供硬件发货的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { hardwareShipmentApi, type HardwareShipment, type HardwareShipmentListQuery } from '../../../../api/hardwareShipment';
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
import HardwareShipmentCard from './components/HardwareShipmentCard';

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
 * 发货状态映射（数字类型）
 */
const shipmentStatusMap: Record<number, string> = {
  1: '待发货',
  2: '已发货',
  3: '已签收',
  4: '已取消',
};

/**
 * 发货方式映射（数字类型）
 */
const shipmentMethodMap: Record<number, string> = {
  1: '快递',
  2: '物流',
  3: '自提',
};

/**
 * 获取发货状态标签
 */
const getShipmentStatusLabel = (status?: number | string): string => {
  if (status === undefined || status === null) return '—';
  const numStatus = typeof status === 'string' ? parseInt(status, 10) : status;
  if (isNaN(numStatus)) return String(status);
  return shipmentStatusMap[numStatus] || `状态${numStatus}`;
};

/**
 * 获取发货方式标签
 */
const getShipmentMethodLabel = (method?: number | string): string => {
  if (method === undefined || method === null) return '—';
  const numMethod = typeof method === 'string' ? parseInt(method, 10) : method;
  if (isNaN(numMethod)) return String(method);
  return shipmentMethodMap[numMethod] || `方式${numMethod}`;
};

/**
 * 硬件发货列表页面
 */
export default function HardwareShipmentListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<HardwareShipment[]>([]);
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
      headerTitle: '硬件发货',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取硬件发货列表
   */
  const fetchHardwareShipmentList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: HardwareShipmentListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 如果有搜索文本，添加到参数中（搜索发货单号或订单号）
        if (searchText.trim()) {
          params.shipmentNo = searchText.trim();
          params.orderNo = searchText.trim();
        }

        const cacheKey = page === 1 ? `hardware-shipment-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: HardwareShipment[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await hardwareShipmentApi.getList(params);

        // 适配不同的响应格式
        // API 返回格式: { page: { total, pageNo, pageSize, pageCount }, list: [] }
        let list: HardwareShipment[] = [];
        let totalCount = 0;

        if (Array.isArray(response)) {
          list = response;
          totalCount = response.length;
        } else if (response && typeof response === 'object') {
          if ('list' in response && 'page' in response) {
            // 标准格式: { page: { total, ... }, list: [] }
            list = (response as any).list || [];
            const page = (response as any).page || {};
            totalCount = parseTotal(page.total || 0);
          } else if ('list' in response) {
            list = (response as any).list || [];
            totalCount = parseTotal((response as any).total || (response as any).totalCount || 0);
          } else if ('data' in response) {
            const data = (response as any).data;
            list = Array.isArray(data) ? data : data?.list || [];
            totalCount = parseTotal(data?.total || data?.totalCount || 0);
          } else {
            list = [];
            totalCount = 0;
          }
        }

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
        setLoading(false);
        logger.error('获取硬件发货列表失败:', error);
        showToast('获取硬件发货列表失败');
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
    await fetchHardwareShipmentList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchHardwareShipmentList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchHardwareShipmentList({ page: 1, isRefresh: true });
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
    ({ item }: { item: HardwareShipment }) => (
      <HardwareShipmentCard
        item={item}
        onPress={() => {
          navigation.navigate('HardwareShipmentDetail', {
            shipmentId: item.id,
            id: item.id,
          } as any);
        }}
      />
    ),
    [navigation],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: HardwareShipment) => item.id || `shipment-${Math.random()}`, []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个发货单" /> : null),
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
        noMoreText="没有更多发货单了"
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
        emptyText="暂无发货单"
        searchEmptyText="未找到相关发货单"
        icon="package-variant"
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
        fetchHardwareShipmentList({ page: 1, isRefresh: true });
      }
    }, [fetchHardwareShipmentList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索发货单号或订单号"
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
          {/* <TouchableOpacity
            className="absolute right-0 bottom-10 z-10 p-3 bg-primary rounded-full shadow-lg mr-4"
            activeOpacity={0.8}
            onPress={() => {
              navigation.navigate('HardwareShipmentCreate', {
                onSuccess: () => {
                  onRefresh();
                },
              } as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="创建发货单"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity> */}
        </View>
      </View>
    </GradientScreenContainer>
  );
}
