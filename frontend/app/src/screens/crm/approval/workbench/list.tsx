/**
 * 审批工作台列表页面
 * 提供审批列表的查询、Tab切换、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { approvalApi, type ApprovalListCO, type ApprovalListQuery } from '../../../../api/approval';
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
import ApprovalCard from './components/ApprovalCard';

/**
 * Tab类型枚举
 */
enum TabType {
  PENDING = 1,      // 待我审批
  SUBMITTED = 2,   // 我提交的
  APPROVED = 3,    // 审批通过
  ALL = 4,         // 全部
}

/**
 * Tab类型映射
 */
const TabTypeMap: Record<TabType, string> = {
  [TabType.PENDING]: '待我审批',
  [TabType.SUBMITTED]: '我提交的',
  [TabType.APPROVED]: '审批通过',
  [TabType.ALL]: '全部',
};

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
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string | undefined): string => {
  if (!dateTime) return '—';
  try {
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateTime;
  }
};

/**
 * 获取审批状态标签
 */
const getApprovalStatusLabel = (status: string | undefined): string => {
  const statusMap: Record<string, string> = {
    '0': '待审核',
    '1': '已审核',
    '2': '已拒绝',
    'PENDING': '待审核',
    'APPROVED': '已审核',
    'REJECTED': '已拒绝',
  };
  return status ? statusMap[status] || status : '—';
};

/**
 * 获取审批状态颜色
 */
const getApprovalStatusColor = (status: string | undefined): string => {
  const colorMap: Record<string, string> = {
    '0': colors.warning,
    '1': colors.success,
    '2': colors.error,
    'PENDING': colors.warning,
    'APPROVED': colors.success,
    'REJECTED': colors.error,
  };
  return status ? colorMap[status] || colors.textLight : colors.textLight;
};

/**
 * 审批工作台列表页面
 */
export default function ApprovalWorkbenchListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ApprovalListCO[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>(TabType.PENDING);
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
      headerTitle: '审批工作台',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取审批列表
   */
  const fetchApprovalList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: ApprovalListQuery = {
          pageNo: page,
          pageSize: PAGE_SIZE,
          taskStatus: activeTab,
          sortOrder: 'desc',
          searchCount: true,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          params.approvalNo = searchText.trim();
        }

        const cacheKey = page === 1 ? `approval-list:${activeTab}:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: ApprovalListCO[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNo(page);
            setLoading(false);
            return true;
          }
        }

        const response = await approvalApi.queryApprovalList(params);

        // 适配不同的响应格式
        let list: ApprovalListCO[] = [];
        let totalCount = 0;

        if (Array.isArray(response)) {
          list = response;
          totalCount = response.length;
        } else if (response && typeof response === 'object') {
          if ('list' in response) {
            list = (response as any).list || [];
            totalCount = parseTotal((response as any).total || (response as any).totalCount || 0);
          } else if ('data' in response) {
            const data = (response as any).data;
            if (data && typeof data === 'object') {
              if ('list' in data) {
                list = data.list || [];
                totalCount = parseTotal(data.total || data.page?.total || 0);
              } else if (Array.isArray(data)) {
                list = data;
                totalCount = data.length;
              }
            }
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
        setPageNo(page);
        setListError(false);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list, total: totalCount }, 5 * 60 * 1000); // 5分钟缓存
        }

        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取审批列表失败:', error);
        showToast('获取审批列表失败');
        setListError(true);
        setLoading(false);
        return false;
      }
    },
  );

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchApprovalList({ page: 1, isRefresh: true });
  }, [fetchApprovalList]);

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNo(1);
    await fetchApprovalList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNo + 1;
    await fetchApprovalList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNo(1);
      fetchApprovalList({ page: 1, isRefresh: true });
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

  // 监听Tab切换
  useEffect(() => {
    setPageNo(1);
    setData([]);
    fetchApprovalList({ page: 1, isRefresh: true });
  }, [activeTab, fetchApprovalList]);

  /**
   * 处理Tab切换
   */
  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
  }, []);

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: ApprovalListCO) => {
      navigation.navigate('ApprovalDetail', {
        approvalId: item.approvalId || item.id,
        id: item.approvalId || item.id,
        currentTab: activeTab === TabType.PENDING ? 'pending' : activeTab === TabType.SUBMITTED ? 'submitted' : activeTab === TabType.APPROVED ? 'approved' : 'all',
      } as any);
    },
    [navigation, activeTab],
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ApprovalListCO }) => (
      <ApprovalCard
        item={item}
        onPress={() => handleCardPress(item)}
      />
    ),
    [handleCardPress],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: ApprovalListCO) => String(item.approvalId || item.id || `approval-${Math.random()}`), []);

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条审批记录" /> : null),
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
        noMoreText="没有更多审批记录了"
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
          emptyText="暂无审批记录"
          searchEmptyText="未找到相关审批记录"
          icon="file-check"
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
        fetchApprovalList({ page: 1, isRefresh: true });
      }
    }, [fetchApprovalList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* Tab切换栏 */}
        <View className="bg-white px-4 pt-2 pb-2">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: wp(4) }}
          >
            <View className="flex-row">
              {(Object.keys(TabTypeMap) as unknown as TabType[]).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => handleTabChange(tab)}
                  className={`px-4 py-2 mr-2 rounded-full ${
                    activeTab === tab ? 'bg-primary' : 'bg-backgroundLight'
                  }`}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={TabTypeMap[tab]}
                >
                  <View className="flex-row items-center">
                    <View
                      className={`w-2 h-2 rounded-full mr-2 ${
                        activeTab === tab ? 'bg-white' : 'bg-textLight'
                      }`}
                    />
                    <View
                      className={`text-sm font-medium ${
                        activeTab === tab ? 'text-white' : 'text-text'
                      }`}
                    >
                      {TabTypeMap[tab]}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索审批单号"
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
      </View>
    </GradientScreenContainer>
  );
}
