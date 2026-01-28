/**
 * 清算记录列表页面
 * 提供清算任务的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ApproveModal from './components/ApproveModal';
import LiquidationRecordCard from './components/LiquidationRecordCard';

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
 * 清算记录列表页面
 */
export default function LiquidationRecordsListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ExecuteTask[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [approveModalVisible, setApproveModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ExecuteTask | undefined>();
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
      headerTitle: '清算记录',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取清算记录列表
   */
  const fetchLiquidationRecordsList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ExecuteTaskPageQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        const cacheKey = page === 1 ? `liquidation-records-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: ExecuteTask[]; total: number }>(cacheKey);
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

        const res = await liquidationRecordsApi.searchExecuteTaskPage(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.page.total);

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取清算记录列表失败:', error);
        showToast('获取清算记录列表失败');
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
    try {
      setPageNum(1);
      await fetchLiquidationRecordsList({ page: 1, isRefresh: true });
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
      const success = await fetchLiquidationRecordsList({ page: nextPage });
      if (success) setPageNum(nextPage);
    } finally {
      setLoadingMore(false);
    }
  });

  /**
   * 处理审核
   */
  const handleApprove = useCallback((item: ExecuteTask) => {
    if (item.taskStatus === 'RUNNING_SUCCESS') {
      // RUNNING_SUCCESS 状态需要先启动流程，然后才能审核
      setSelectedRecord(item);
      setApproveModalVisible(true);
    } else if (item.taskStatus === 'APPROVAL_WAITING') {
      // APPROVAL_WAITING 状态可以直接审核
      setSelectedRecord(item);
      setApproveModalVisible(true);
    } else {
      showToast('当前状态无法审核');
    }
  }, []);

  /**
   * 处理下载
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
   * 处理卡片点击（导航到清算详情页）
   */
  const handleCardPress = useCallback((item: ExecuteTask) => {
    const taskId = item.taskId || item.id;
    if (taskId) {
      navigation.navigate('LiquidationDetails', { executeRecordId: String(taskId) } as any);
    } else {
      showToast('任务ID不存在');
    }
  }, [navigation]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ExecuteTask }) => (
      <LiquidationRecordCard
        item={item}
        onPress={() => handleCardPress(item)}
        onApprove={() => handleApprove(item)}
        onDownload={() => handleDownload(item)}
      />
    ),
    [handleCardPress, handleApprove, handleDownload],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback(
    (item: ExecuteTask, index: number): string => {
      const taskId = item.taskId || item.id;
      return taskId ? String(taskId) : `liquidation-record-${index}`;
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
        emptyText="暂无清算记录"
        searchEmptyText="未找到相关清算记录"
      />
    ),
    [searchText, refreshing, loading],
  );

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchLiquidationRecordsList({ page: 1, isRefresh: true });
      }
    }, [fetchLiquidationRecordsList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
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

        {/* 审核模态框 */}
        <ApproveModal
          visible={approveModalVisible}
          initialValues={selectedRecord}
          onClose={() => {
            setApproveModalVisible(false);
            setSelectedRecord(undefined);
          }}
          onSuccess={() => {
            // 刷新列表
            fetchLiquidationRecordsList({ page: pageNum, isRefresh: true });
          }}
        />
      </View>
    </GradientScreenContainer>
  );
}

