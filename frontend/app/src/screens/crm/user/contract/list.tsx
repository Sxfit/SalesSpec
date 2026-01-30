/**
 * 合同管理列表页面
 * 提供合同的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { contractApi, type Contract, type ContractListQuery } from '../../../../api/contract';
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
import ContractCard from './components/ContractCard';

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
 * 合同状态映射
 */
const contractStatusMap: Record<string, string> = {
  DRAFT: '草稿',
  SUBMITTED: '已提交',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
  EFFECTIVE: '已生效',
  EXPIRED: '已过期',
  CANCELLED: '已取消',
};

/**
 * 获取合同状态标签
 */
const getContractStatusLabel = (status?: string): string => {
  if (!status) return '—';
  return contractStatusMap[status] || status;
};

/**
 * 合同管理列表页面
 */
export default function ContractManagementListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Contract[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined); // 全部 | DRAFT | SUBMITTED | APPROVED | EFFECTIVE | EXPIRED | CANCELLED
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
      headerTitle: '合同管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取合同列表
   */
  const fetchContractList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ContractListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          ...(statusFilter ? { status: statusFilter } : {}),
        };

        // 如果有搜索文本，添加到参数中（搜索合同名称或合同编号）
        if (searchText.trim()) {
          // 可以搜索合同名称或合同编号
          params.contractName = searchText.trim();
          // 如果 API 支持合同编号搜索，也可以添加
          // params.contractCode = searchText.trim();
        }

        const cacheKey = page === 1 ? `contract-management-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: Contract[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await contractApi.getContractList(params);

        // 处理标准响应格式：{ code, msg, data: { page: { pageNo, pageSize, total }, list: [] } }
        let list: Contract[] = [];
        let totalCount = 0;

        if (response && typeof response === 'object') {
          if ('code' in response && response.code === '000' && 'data' in response && response.data) {
            // 标准格式：{ code: '000', data: { page: { total }, list: [] } }
            const data = response.data;
            list = Array.isArray(data.list) ? data.list : [];
            totalCount = parseTotal(data.page?.total || 0);
          } else if ('list' in response) {
            // 兼容格式：直接包含 list
            const resp = response as any;
            list = Array.isArray(resp.list) ? resp.list : [];
            totalCount = parseTotal(resp.total || resp.totalCount || 0);
          } else if ('data' in response) {
            // 兼容格式：包含 data
            const resp = response as any;
            const data = resp.data;
            if (Array.isArray(data)) {
              list = data;
              totalCount = data.length;
            } else if (data && typeof data === 'object') {
              list = Array.isArray(data.list) ? data.list : [];
              totalCount = parseTotal(data.page?.total || data.total || data.totalCount || 0);
            }
          } else if (Array.isArray(response)) {
            // 兼容格式：直接是数组
            const respArray = response as Contract[];
            list = respArray;
            totalCount = respArray.length;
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

        setListError(false);
        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取合同列表失败:', error);
        showToast('获取合同列表失败');
        setListError(true);
        return false;
      }
    },
  );

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchContractList({ page: 1, isRefresh: true });
  }, [fetchContractList]);

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchContractList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchContractList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchContractList({ page: 1, isRefresh: true });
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

  // 状态筛选变化时重新加载第一页
  useEffect(() => {
    if (!isFirstRender.current) {
      setData([]);
      setPageNum(1);
      fetchContractList({ page: 1, isRefresh: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: Contract }) => (
      <ContractCard
        item={item}
        onPress={() => {
          navigation.navigate('ContractManagementDetail', {
            contractId: item.id,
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
  const keyExtractor = useCallback((item: Contract) => item.id || `contract-${Math.random()}`, []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个合同" /> : null),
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
        noMoreText="没有更多合同了"
      />
    ),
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
          emptyText="暂无合同"
          searchEmptyText="未找到相关合同"
          icon="file-document-outline"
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
        fetchContractList({ page: 1, isRefresh: true });
      }
    }, [fetchContractList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 状态筛选 */}
        <View className="px-4 pt-2 flex-row flex-wrap gap-2 mb-2">
          {[
            { label: '全部', value: undefined },
            { label: '草稿', value: 'DRAFT' },
            { label: '已提交', value: 'SUBMITTED' },
            { label: '已审核', value: 'APPROVED' },
            { label: '已生效', value: 'EFFECTIVE' },
            { label: '已过期', value: 'EXPIRED' },
            { label: '已取消', value: 'CANCELLED' },
          ].map(({ label, value }) => (
            <TouchableOpacity
              key={value ?? 'all'}
              onPress={() => setStatusFilter(value)}
              className="px-3 py-1.5 rounded-full"
              style={{
                backgroundColor: statusFilter === value ? colors.primary : colors.white,
              }}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <Text
                className="text-sm font-medium"
                style={{ color: statusFilter === value ? colors.white : colors.text }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* 搜索栏 */}
        <View className="px-4 pt-0 pb-2">
          <SearchBar
            placeholder="搜索合同名称"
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
              navigation.navigate('ContractManagementCreate', {
                onSuccess: () => {
                  onRefresh();
                },
              } as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="创建合同"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </GradientScreenContainer>
  );
}
