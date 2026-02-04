/**
 * 待办任务页面
 * 提供待办任务的查询、列表展示、筛选、完成功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, Modal, Picker } from '@ant-design/react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../components/list';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { memoryCache } from '../../../utils/cache';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import TodoCard from './components/TodoCard';
import FilterDrawer from './components/FilterDrawer';

/**
 * 常量定义
 */
const PAGE_SIZE = 10;

/**
 * 筛选条件
 */
interface FilterParams {
  keyword?: string;
  brandName?: string;
  brandCountry?: string;
  todoStatus?: number | string;
  visitMethod?: string;
  startTimeStart?: string;
  startTimeEnd?: string;
}

/**
 * 统计信息
 */
interface TodoStatistics {
  total: number;
  upcoming: number;
  inProgress: number;
  expired: number;
  completed: number;
}

/**
 * 拜访方式选项
 */
const VISIT_METHOD_OPTIONS = [
  { label: '全部', value: '' },
  { label: '电话沟通', value: '1' },
  { label: '发邮件', value: '2' },
  { label: '实地拜访', value: '3' },
  { label: '微信沟通', value: '4' },
  { label: '其他', value: '99' },
];

/**
 * 待办状态选项
 */
const TODO_STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '未完成', value: 0 },
  { label: '已完成', value: 1 },
];

/**
 * 待办任务列表页面
 */
export default function TodoListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<TodoEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<FilterParams>({});
  const [listError, setListError] = useState(false);
  const isFirstRender = useRef(true);

  // 统计卡片数据
  const [statistics, setStatistics] = useState<TodoStatistics>({
    total: 0,
    upcoming: 0,
    inProgress: 0,
    expired: 0,
    completed: 0,
  });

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
          <Icon
            name="left"
            type="antdesign"
            size={wp(6)}
            color={colors.text}
          />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '待办任务',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter"
            type="material-community"
            size={wp(5.5)}
            color={hasActiveFilters() ? colors.primary : colors.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, filters]);

  /**
   * 判断是否有激活的筛选条件
   */
  const hasActiveFilters = (): boolean => {
    return !!(
      filters.brandName ||
      filters.brandCountry ||
      filters.todoStatus !== undefined ||
      filters.visitMethod
    );
  };

  /**
   * 获取统计卡片数据
   */
  const fetchStatistics = useMemoizedFn(async () => {
    try {
      // TODO: 调用实际统计 API
      // const res = await ajax.get<TodoStatistics>('/todo/statistics');
      // setStatistics(res.data || statistics);

      // 模拟数据
      setStatistics(prev => ({
        ...prev,
        total: data.length,
        upcoming: Math.floor(data.length * 0.2),
        inProgress: Math.floor(data.length * 0.3),
        expired: Math.floor(data.length * 0.1),
        completed: Math.floor(data.length * 0.4),
      }));
    } catch (error) {
      logger.error('获取统计卡片失败:', error);
    }
  });

  /**
   * 获取待办任务列表
   */
  const fetchTodoList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: Record<string, unknown> = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 关键词搜索
        if (searchText.trim()) {
          params.todoContent = searchText.trim();
        }

        // 高级筛选条件
        if (filters.brandName) {
          params.brandName = filters.brandName;
        }
        if (filters.brandCountry) {
          params.brandCountry = filters.brandCountry;
        }
        if (filters.todoStatus !== undefined && filters.todoStatus !== '') {
          params.todoStatus = filters.todoStatus;
        }
        if (filters.visitMethod) {
          params.visitMethod = filters.visitMethod;
        }

        const cacheKey = page === 1 ? `todo-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: TodoEntity[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        // TODO: 调用实际 API
        // const response = await ajax.get<PageResult<TodoEntity>>('/todo/page', params);

        // 模拟数据
        const mockList: TodoEntity[] = [];
        const totalCount = 5;

        const list = mockList;
        const count = totalCount;

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData((prev) => [...prev, ...list]);
        }

        setTotal(count);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < count);
        setPageNum(page);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list, total: count }, 5 * 60 * 1000);
        }

        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取待办列表失败:', error);
        showToast('获取待办列表失败');
        setListError(true);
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
    await Promise.all([
      fetchTodoList({ page: 1, isRefresh: true }),
      fetchStatistics(),
    ]);
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchTodoList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchTodoList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  /**
   * 应用筛选
   */
  const applyFilters = useMemoizedFn((newFilters: FilterParams) => {
    setFilters(newFilters);
    setFilterVisible(false);
    setPageNum(1);
    fetchTodoList({ page: 1, isRefresh: true });
  });

  /**
   * 重置筛选
   */
  const resetFilters = useMemoizedFn(() => {
    setFilters({});
    setFilterVisible(false);
    setPageNum(1);
    fetchTodoList({ page: 1, isRefresh: true });
  });

  /**
   * 查看详情
   */
  const handleView = useMemoizedFn((item: TodoEntity) => {
    // TODO: 导航到详情页面
    // navigation.navigate('TodoDetail', { todoId: item.id });
    showToast('查看详情功能开发中');
  });

  /**
   * 编辑待办
   */
  const handleEdit = useMemoizedFn((item: TodoEntity) => {
    // TODO: 导航到编辑页面
    // navigation.navigate('TodoForm', { todoId: item.id, todo: item });
    showToast('编辑功能开发中');
  });

  /**
   * 完成待办
   */
  const handleComplete = useMemoizedFn(async (item: TodoEntity) => {
    Alert.alert(
      '完成待办',
      `确定要完成待办 "${item.todoContent || '未知待办'}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'default',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: 调用实际 API
              // await ajax.put(`/todo/${item.id}/complete`);
              showToast('已完成');
              await fetchTodoList({ page: 1, isRefresh: true });
              await fetchStatistics();
            } catch (error) {
              logger.error('完成待办失败:', error);
              showToast('操作失败');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  });

  /**
   * 删除待办
   */
  const handleDelete = useMemoizedFn(async (item: TodoEntity) => {
    Alert.alert(
      '删除待办',
      `确定要删除待办 "${item.todoContent || '未知待办'}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: 调用实际 API
              // await ajax.delete(`/todo/${item.id}`);
              showToast('已删除');
              await fetchTodoList({ page: 1, isRefresh: true });
              await fetchStatistics();
            } catch (error) {
              logger.error('删除待办失败:', error);
              showToast('操作失败');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  /**
   * 渲染统计卡片
   */
  const renderStatCards = useCallback(() => (
    <View className="flex-row justify-between px-4 py-3">
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mr-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, todoStatus: undefined })}
      >
        <Text className="text-xs text-gray-500 mb-1">全部</Text>
        <Text className="text-xl font-bold text-gray-800">{statistics.total}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mx-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, todoStatus: 'upcoming' })}
      >
        <Text className="text-xs text-gray-500 mb-1">即将开始</Text>
        <Text className="text-xl font-bold text-blue-500">{statistics.upcoming}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mx-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, todoStatus: 'inProgress' })}
      >
        <Text className="text-xs text-gray-500 mb-1">进行中</Text>
        <Text className="text-xl font-bold text-orange-500">{statistics.inProgress}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg ml-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, todoStatus: 'expired' })}
      >
        <Text className="text-xs text-gray-500 mb-1">已过期</Text>
        <Text className="text-xl font-bold text-red-500">{statistics.expired}</Text>
      </TouchableOpacity>
    </View>
  ), [statistics, filters, applyFilters]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: TodoEntity }) => (
      <TodoCard
        item={item}
        onPress={() => handleView(item)}
        onEdit={() => handleEdit(item)}
        onComplete={() => handleComplete(item)}
        onDelete={() => handleDelete(item)}
      />
    ),
    [handleView, handleEdit, handleComplete, handleDelete],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback(
    (item: TodoEntity) => item.id || `todo-${Math.random()}`,
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条待办" /> : null),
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
        noMoreText="没有更多待办了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () =>
      listError ? (
        <TouchableOpacity className="py-8 items-center" onPress={onRefresh} activeOpacity={0.7}>
          <Text className="text-textLight">加载失败，点击重试</Text>
        </TouchableOpacity>
      ) : (
        <ListEmpty
          searchText={searchText}
          isLoading={loading}
          emptyText="暂无待办任务"
          searchEmptyText="未找到相关待办"
          icon="task"
        />
      ),
    [searchText, loading, listError, onRefresh],
  );

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchTodoList({ page: 1, isRefresh: true });
        fetchStatistics();
      }
    }, [fetchTodoList, fetchStatistics]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 统计卡片 */}
        {renderStatCards}

        {/* 筛选标签 */}
        {hasActiveFilters() && (
          <View className="flex-row flex-wrap px-4 pb-2 gap-2">
            {filters.brandName && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">品牌: {filters.brandName}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, brandName: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.brandCountry && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">国家: {filters.brandCountry}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, brandCountry: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.visitMethod && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">
                  拜访:{' '}
                  {VISIT_METHOD_OPTIONS.find((opt) => opt.value === filters.visitMethod)?.label ||
                    filters.visitMethod}
                </Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, visitMethod: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索待办内容"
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

        {/* 筛选抽屉 */}
        <FilterDrawer
          visible={filterVisible}
          filters={filters}
          onClose={() => setFilterVisible(false)}
          onApply={applyFilters}
          onReset={resetFilters}
        />
      </View>
    </GradientScreenContainer>
  );
}

/**
 * 待办任务实体（临时定义，实际应从 API 类型导入）
 */
interface TodoEntity {
  id: string;
  todoNo?: string;
  todoContent?: string;
  brandName?: string;
  brandCountry?: string;
  contactName?: string;
  contactPhone?: string;
  startTime?: string;
  endTime?: string;
  todoStatus?: number;
  visitMethod?: string;
  belongEmployeeName?: string;
  createTime?: string;
}
