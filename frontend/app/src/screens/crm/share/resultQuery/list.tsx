/**
 * 结果查询列表页面
 * 提供执行任务的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Linking, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  liquidationRecordsApi,
  type ExecuteTask,
  type ExecuteTaskPageQuery,
} from '../../../../api/liquidationRecords';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, navigate, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ResultQueryCard from './components/ResultQueryCard';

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
 * 结果查询列表页面
 */
export default function ResultQueryListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ExecuteTask[]>([]);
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
      headerTitle: '结果查询',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取执行任务列表
   */
  const fetchExecuteTaskList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ExecuteTaskPageQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        const cacheKey = page === 1 ? `result-query-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: ExecuteTask[]; total: number }>(cacheKey);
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

        const res = await liquidationRecordsApi.searchExecuteTaskPage(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.page.total);

        // 如果有搜索文本，在客户端过滤
        let filteredData = newData;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredData = newData.filter(
            item =>
              item.ruleType?.toLowerCase().includes(searchLower) ||
              item.paymentChannel?.toLowerCase().includes(searchLower) ||
              item.settlementDate?.includes(searchText.trim()),
          );
        }

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? filteredData : [...prev, ...filteredData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNo(page);

        logger.debug('执行任务列表获取成功', { page, total: totalCount, count: newData.length });
        return true;
      } catch (error) {
        logger.error('获取执行任务列表失败', error);
        showToast('获取执行任务列表失败，请稍后重试');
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
      await fetchExecuteTaskList({ page: 1, isRefresh: true });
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
      const success = await fetchExecuteTaskList({ page: nextPage });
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
      fetchExecuteTaskList({ page: 1, isRefresh: true });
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
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchExecuteTaskList({ page: 1, isRefresh: true });
      }
    }, [fetchExecuteTaskList]),
  );

  /**
   * 初始加载
   */
  useEffect(() => {
    fetchExecuteTaskList({ page: 1 });
  }, []);

  /**
   * 卡片点击处理
   */
  const handleCardPress = useCallback((item: ExecuteTask) => {
    const taskId = item.taskId || item.id;
    if (taskId) {
      navigate('LiquidationDetails', { executeRecordId: String(taskId) });
    } else {
      showToast('任务ID不存在');
    }
  }, []);

  /**
   * 下载文件处理
   */
  const handleDownload = useCallback(async (item: ExecuteTask) => {
    const taskId = item.taskId || item.id;
    if (!taskId) {
      showToast('任务ID不存在');
      return;
    }

    if (item.taskStatus !== 'APPROVAL_SUCCESS') {
      showToast('只有审批成功的任务才能下载');
      return;
    }

    try {
      const downloadUrl = await liquidationRecordsApi.downloadFile(String(taskId));
      if (downloadUrl) {
        // 检查是否可以打开URL
        const canOpen = await Linking.canOpenURL(downloadUrl);
        if (canOpen) {
          await Linking.openURL(downloadUrl);
          showToast('正在下载文件...');
        } else {
          showToast('无法打开下载链接');
        }
      } else {
        showToast('未获取到下载链接');
      }
    } catch (error) {
      logger.error('下载文件失败', error);
      showToast('下载文件失败');
    }
  }, []);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ExecuteTask }) => (
      <ResultQueryCard
        item={item}
        onPress={() => handleCardPress(item)}
        onDownload={() => handleDownload(item)}
      />
    ),
    [handleCardPress, handleDownload],
  );

  /**
   * 列表项key提取器
   */
  const keyExtractor = useCallback(
    (item: ExecuteTask, index: number): string => {
      const taskId = item.taskId || item.id;
      return taskId ? String(taskId) : `result-query-${index}`;
    },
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
        emptyText="暂无执行任务"
        searchEmptyText="未找到相关执行任务"
      />
    ),
    [searchText, refreshing, loading],
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索类型、支付通道、清算账期"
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
