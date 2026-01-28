/**
 * 我逾期的任务列表页面
 */

import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { taskApi, type TaskItem, type TaskQuery } from '../../../../api/task';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import ListEmpty from '../../../../components/list/ListEmpty';
import ListFooter from '../../../../components/list/ListFooter';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import { TaskCard } from '../components/TaskCard';

const PAGE_SIZE = 20;

/**
 * 解析总数（支持字符串和数字）
 */
const parseTotal = (total: string | number): number => {
  if (typeof total === 'string') {
    return parseInt(total, 10) || 0;
  }
  return total || 0;
};

/**
 * 我逾期的任务列表页面
 */
export default function MyOverdueTaskListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [pageNum, setPageNum] = useState(1);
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
   * 设置导航栏
   */
  useLayoutEffect(() => {
    navigation.setOptions({
      title: '我逾期的任务',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation]);

  /**
   * 获取逾期任务列表
   */
  const fetchOverdueTaskList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (page === 1) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const params: TaskQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        const res = await taskApi.getMyOverdueTaskList(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        return true;
      } catch (error) {
        logger.error('获取逾期任务列表失败:', error);
        showToast('获取逾期任务列表失败');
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
    await fetchOverdueTaskList({ page: 1, isRefresh: true });
  });

  /**
   * 加载更多
   */
  const onEndReached = useMemoizedFn(async () => {
    if (!loadingMore && hasMore && !loading) {
      await fetchOverdueTaskList({ page: pageNum + 1, isRefresh: false });
    }
  });

  /**
   * 处理任务项点击
   */
  const handleTaskPress = useCallback((item: TaskItem) => {
    logger.debug('点击逾期任务:', item);
    // 可以根据任务编码跳转到对应的详情页
    // if (item.taskCode) {
    //   navigate('TaskDetail', { taskCode: item.taskCode });
    // }
  }, []);

  /**
   * 渲染任务项
   */
  const renderItem = useCallback(
    ({ item }: { item: TaskItem }) => <TaskCard item={item} onPress={handleTaskPress} />,
    [handleTaskPress],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useCallback(() => {
    return <ListEmpty isLoading={loading} emptyText="暂无逾期任务" icon="alert-circle-outline" />;
  }, [loading]);

  /**
   * 渲染列表底部
   */
  const renderFooter = useCallback(() => {
    return <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />;
  }, [data.length, hasMore, loadingMore]);

  /**
   * 初始加载
   */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      void fetchOverdueTaskList({ page: 1, isRefresh: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GradientScreenContainer>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.taskCode || `overdue-task-${index}`}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{
          paddingTop: wp(2),
          paddingBottom: wp(4),
        }}
        showsVerticalScrollIndicator={false}
      />
    </GradientScreenContainer>
  );
}

