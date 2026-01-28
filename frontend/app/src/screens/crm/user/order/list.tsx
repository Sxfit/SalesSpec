/**
 * 订单管理列表页面
 * 提供订单的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar, SpeedDial } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderApi, type OrderManagementItem, type OrderManagementListQuery } from '../../../../api/order';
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
import OrderCard from './components/OrderCard';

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
 * 订单管理列表页面
 */
export default function OrderManagementListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<OrderManagementItem[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isFirstRender = useRef(true);
  const [open, setOpen] = useState(false);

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
      headerTitle: '订单管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取订单列表
   */
  const fetchOrderList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: OrderManagementListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          status: null,
          customerName: null,
          orderNo: null,
          belongOrgId: null,
        };

        // 如果有搜索文本，添加到参数中（搜索订单号或客户名称）
        if (searchText.trim()) {
          params.orderNo = searchText.trim();
          // 也可以同时搜索客户名称
          // params.customerName = searchText.trim();
        }

        const cacheKey = page === 1 ? `order-management-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: OrderManagementItem[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await orderApi.getOrderManagementList(params);

        // API 客户端已处理最外层，直接返回 data 部分：{ page: { pageNo, pageSize, total, pageCount }, list: [] }
        const list = Array.isArray(response.list) ? response.list : [];
        const totalCount = parseTotal(response.page?.total || 0);

        // 处理日期时间字段
        const processedList = list.map((item) => processDateTimeFields(item, ['createTime']));

        if (isRefresh || page === 1) {
          setData(processedList);
        } else {
          setData(prev => [...prev, ...processedList]);
        }

        setTotal(totalCount);
        setHasMore(processedList.length >= PAGE_SIZE && (page * PAGE_SIZE) < totalCount);
        setPageNum(page);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: processedList, total: totalCount }, 5 * 60 * 1000); // 5分钟缓存
        }

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取订单列表失败:', error);
        showToast('获取订单列表失败');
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
    await fetchOrderList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchOrderList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchOrderList({ page: 1, isRefresh: true });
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
    ({ item }: { item: OrderManagementItem }) => (
      <OrderCard
        item={item}
        onPress={() => {
            navigation.navigate('OrderManagementDetail', {
              orderId: item.id,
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
  const keyExtractor = useCallback((item: OrderManagementItem) => item.id || `order-${Math.random()}`, []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个订单" /> : null),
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
        noMoreText="没有更多订单了"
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
        emptyText="暂无订单"
        searchEmptyText="未找到相关订单"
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
        fetchOrderList({ page: 1, isRefresh: true });
      }
    }, [fetchOrderList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索订单号或客户名称"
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
          <SpeedDial
            isOpen={open}
            icon={{ name: 'plus', type: 'material-community', color: '#fff' }}
            openIcon={{ name: 'close', type: 'material-community', color: '#fff' }}
            onOpen={() => setOpen(!open)}
            onClose={() => setOpen(!open)}
          >
            <SpeedDial.Action
              icon={{ name: 'domain-plus', type: 'material-community', color: '#fff' }}
              title="纷享销客合同创建订单"
              onPress={() => {
                setOpen(false);
              }}
            />
            <SpeedDial.Action
              icon={{ name: 'domain-plus', type: 'material-community', color: '#fff' }}
              title="合同文档创建订单"
              onPress={() => {
                setOpen(false);
              }}
            />
            <SpeedDial.Action
              icon={{ name: 'clock-outline', type: 'material-community', color: '#fff' }}
              title="纷享销客合同创建订单"
              onPress={() => {
                setOpen(false);
              }}
            />
            <SpeedDial.Action
              icon={{ name: 'test-tube', type: 'material-community', color: '#fff' }}
              title="手动创建订单"
              onPress={() => {
                setOpen(false);
                navigation.navigate('OrderManagementCreate', {
                  onSuccess: () => {
                    onRefresh();
                  },
                } as any);
              }}
            />
          </SpeedDial>
        </View>
      </View>
    </GradientScreenContainer>
  );
}
