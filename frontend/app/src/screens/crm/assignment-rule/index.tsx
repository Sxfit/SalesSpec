/**
 * 线索分配规则列表页面
 * 提供线索分配规则的查询、列表展示、筛选、状态切换功能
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
import AssignmentRuleCard from './components/AssignmentRuleCard';
import FilterDrawer from './components/FilterDrawer';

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
 * 筛选条件
 */
interface FilterParams {
  keyword?: string;
  businessLine?: string;
  enabled?: number | string;
}

/**
 * 统计信息
 */
interface Statistics {
  total: number;
  enabled: number;
  disabled: number;
}

/**
 * 线索分配规则列表页面
 */
export default function AssignmentRuleListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<AssignmentRuleEntity[]>([]);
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
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    enabled: 0,
    disabled: 0,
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
      headerTitle: '分配规则',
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
    return !!(filters.businessLine || filters.enabled !== undefined);
  };

  /**
   * 获取统计卡片数据
   */
  const fetchStatistics = useMemoizedFn(async () => {
    try {
      // TODO: 调用实际统计 API
      setStatistics(prev => ({
        ...prev,
        total: data.length,
        enabled: data.filter(item => item.enabled === 1).length,
        disabled: data.filter(item => item.enabled !== 1).length,
      }));
    } catch (error) {
      logger.error('获取统计卡片失败:', error);
    }
  });

  /**
   * 获取分配规则列表
   */
  const fetchAssignmentRuleList = useMemoizedFn(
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
          params.ruleName = searchText.trim();
        }

        // 高级筛选条件
        if (filters.businessLine) {
          params.businessLine = filters.businessLine;
        }
        if (filters.enabled !== undefined && filters.enabled !== '') {
          params.enabled = filters.enabled;
        }

        const cacheKey = page === 1 ? `assignment-rule-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: AssignmentRuleEntity[]; total: number }>(cacheKey);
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
        // const response = await ajax.get<PageResult<AssignmentRuleEntity>>('/assignment-rules/page', params);

        // 模拟数据
        const mockList: AssignmentRuleEntity[] = [];
        const totalCount = 5;

        const list = mockList;
        const count = totalCount;

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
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
        logger.error('获取分配规则列表失败:', error);
        showToast('获取分配规则列表失败');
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
      fetchAssignmentRuleList({ page: 1, isRefresh: true }),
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
    await fetchAssignmentRuleList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchAssignmentRuleList({ page: 1, isRefresh: true });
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
    fetchAssignmentRuleList({ page: 1, isRefresh: true });
  });

  /**
   * 重置筛选
   */
  const resetFilters = useMemoizedFn(() => {
    setFilters({});
    setFilterVisible(false);
    setPageNum(1);
    fetchAssignmentRuleList({ page: 1, isRefresh: true });
  });

  /**
   * 切换启用状态
   */
  const handleToggleEnabled = useMemoizedFn(async (item: AssignmentRuleEntity) => {
    const newStatus = item.enabled !== 1 ? 1 : 0;

    Alert.alert(
      newStatus === 1 ? '启用规则' : '停用规则',
      `确定要${newStatus === 1 ? '启用' : '停用'} "${item.ruleName}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: 调用实际 API
              // await ajax.put(`/assignment-rules/${item.id}`, { enabled: newStatus });
              showToast(newStatus === 1 ? '已启用' : '已停用');
              await fetchAssignmentRuleList({ page: 1, isRefresh: true });
              await fetchStatistics();
            } catch (error) {
              logger.error('切换状态失败:', error);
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
        onPress={() => applyFilters({ ...filters, enabled: undefined })}
      >
        <Text className="text-xs text-gray-500 mb-1">全部</Text>
        <Text className="text-xl font-bold text-gray-800">{statistics.total}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg mx-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, enabled: 1 })}
      >
        <Text className="text-xs text-gray-500 mb-1">已启用</Text>
        <Text className="text-xl font-bold text-green-500">{statistics.enabled}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 bg-white rounded-lg ml-2 py-3 px-3 shadow-sm"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
        onPress={() => applyFilters({ ...filters, enabled: 0 })}
      >
        <Text className="text-xs text-gray-500 mb-1">已停用</Text>
        <Text className="text-xl font-bold text-red-500">{statistics.disabled}</Text>
      </TouchableOpacity>
    </View>
  ), [statistics, filters, applyFilters]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: AssignmentRuleEntity }) => (
      <AssignmentRuleCard
        item={item}
        onPress={() => {
          // TODO: 导航到规则详情/编辑页面
          // navigation.navigate('AssignmentRuleForm', { ruleId: item.id, rule: item });
        }}
        onToggleStatus={() => handleToggleEnabled(item)}
      />
    ),
    [handleToggleEnabled],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback(
    (item: AssignmentRuleEntity) => item.id || `assignment-rule-${Math.random()}`,
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条规则" /> : null),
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
        noMoreText="没有更多规则了"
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
          emptyText="暂无分配规则"
          searchEmptyText="未找到相关规则"
          icon="rule"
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
        fetchAssignmentRuleList({ page: 1, isRefresh: true });
        fetchStatistics();
      }
    }, [fetchAssignmentRuleList, fetchStatistics]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 统计卡片 */}
        {renderStatCards}

        {/* 筛选标签 */}
        {hasActiveFilters() && (
          <View className="flex-row flex-wrap px-4 pb-2 gap-2">
            {filters.businessLine && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">业务线: {filters.businessLine}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, businessLine: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.enabled !== undefined && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">
                  状态: {filters.enabled === 1 ? '已启用' : '已停用'}
                </Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, enabled: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索规则名称"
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
 * 分配规则实体（临时定义，实际应从 API 类型导入）
 */
interface AssignmentRuleEntity {
  id: string;
  ruleName?: string;
  businessLine?: string;
  assignStrategy?: string;
  leadSourceCodes?: string;
  targetOwnerNames?: string;
  recycleMode?: string;
  recycleTimeoutHours?: number;
  enabled?: number;
  updateTime?: string;
}
