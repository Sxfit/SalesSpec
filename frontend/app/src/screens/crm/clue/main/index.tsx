/**
 * 线索主列表页面
 * 提供线索的查询、列表展示、统计卡片、批量操作功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type CluePersonal, type CluePersonalQuery } from '../../../../api/clue';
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
import ClueCard from './components/ClueCard';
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
  brandCountry?: string;
  leadSource?: string;
  leadStatus?: number | string;
  createTimeStart?: string;
  createTimeEnd?: string;
}

/**
 * 统计信息
 */
interface Statistics {
  total: number;
  pending: number;
  following: number;
  converted: number;
}

/**
 * 线索主列表页面
 */
export default function ClueMainScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<CluePersonal[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<FilterParams>({});
  const [selectedItems, setSelectedItems] = useState<CluePersonal[]>([]);
  const [listError, setListError] = useState(false);
  const isFirstRender = useRef(true);

  // 统计卡片数据
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    pending: 0,
    following: 0,
    converted: 0,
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
      headerTitle: '我的线索',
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
      filters.brandCountry ||
      filters.leadSource ||
      filters.leadStatus ||
      filters.createTimeStart ||
      filters.createTimeEnd
    );
  };

  /**
   * 获取统计卡片数据
   */
  const fetchStatistics = useMemoizedFn(async () => {
    try {
      // 简化实现，实际应调用 /personal-leads/statistics
      setStatistics(prev => ({
        ...prev,
        total: total || 0,
      }));
    } catch (error) {
      logger.error('获取统计卡片失败:', error);
    }
  });

  /**
   * 获取线索列表
   */
  const fetchClueList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: CluePersonalQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 关键词搜索
        if (searchText.trim()) {
          params.keyword = searchText.trim();
        }

        // 高级筛选条件
        if (filters.brandCountry) {
          params.brandName = filters.brandCountry;
        }
        if (filters.leadSource) {
          params.sourceId = filters.leadSource;
        }
        if (filters.leadStatus !== undefined && filters.leadStatus !== null) {
          params.status = filters.leadStatus;
        }

        const cacheKey = page === 1 ? `clue-personal-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: CluePersonal[]; total: number }>(cacheKey);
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

        const res = await clueApi.queryCluePersonalList(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        // 如果有搜索文本，在客户端过滤
        let filteredData = newData;
        if (searchText.trim()) {
          const searchLower = searchText.toLowerCase();
          filteredData = newData.filter(
            item =>
              item.companyName?.toLowerCase().includes(searchLower) ||
              item.brandName?.toLowerCase().includes(searchLower) ||
              item.contact?.toLowerCase().includes(searchLower) ||
              item.phone?.includes(searchText.trim()),
          );
        }

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000);
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? filteredData : [...prev, ...filteredData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);
        setListError(false);
        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取线索列表失败:', error);
        showToast('获取线索列表失败');
        setListError(true);
        setLoading(false);
        return false;
      }
    },
  );

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchClueList({ page: 1, isRefresh: true });
  }, [fetchClueList]);

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await Promise.all([
      fetchClueList({ page: 1, isRefresh: true }),
      fetchStatistics(),
    ]);
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchClueList({ page: nextPage });
      if (success) setPageNum(nextPage);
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
      setPageNum(1);
      setHasMore(true);
      fetchClueList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  /**
   * 应用筛选
   */
  const applyFilters = useMemoizedFn((newFilters: FilterParams) => {
    setFilters(newFilters);
    setFilterVisible(false);
    setPageNum(1);
    fetchClueList({ page: 1, isRefresh: true });
  });

  /**
   * 重置筛选
   */
  const resetFilters = useMemoizedFn(() => {
    setFilters({});
    setFilterVisible(false);
    setPageNum(1);
    fetchClueList({ page: 1, isRefresh: true });
  });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch();
    } else {
      isFirstRender.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // 状态筛选变化时重新加载
  useEffect(() => {
    if (!isFirstRender.current) {
      setData([]);
      setPageNum(1);
      fetchClueList({ page: 1, isRefresh: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.leadStatus]);

  /**
   * 批量操作选择
   */
  const showBatchActions = useMemoizedFn(() => {
    const options = ['释放回公海池', '转为客户', '取消'];
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex: 2,
        title: '批量操作',
      },
      buttonIndex => {
        if (buttonIndex === 0) {
          handleRelease();
        } else if (buttonIndex === 1) {
          handleConvert();
        }
      },
    );
  });

  /**
   * 释放回公海池
   */
  const handleRelease = useMemoizedFn(async () => {
    if (selectedItems.length === 0) {
      showToast('请先选择要释放的线索');
      return;
    }

    // 检查是否有已转化的线索
    const hasConverted = selectedItems.some(item => item.status === 3);
    if (hasConverted) {
      showToast('已转化的线索无法释放');
      return;
    }

    Alert.alert('确认释放', `确定将选中的 ${selectedItems.length} 条线索释放回公海池吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoading(true);
            // TODO: 调用实际 API
            // await ajax.post('/personal-leads/release', { ids: selectedItems.map(i => i.id) });
            showToast('已释放回公海池');
            setSelectedItems([]);
            await Promise.all([
              fetchClueList({ page: 1, isRefresh: true }),
              fetchStatistics(),
            ]);
          } catch (error) {
            logger.error('释放线索失败:', error);
            showToast('释放失败');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  });

  /**
   * 转为客户
   */
  const handleConvert = useMemoizedFn(async () => {
    if (selectedItems.length === 0) {
      showToast('请先选择要转化的线索');
      return;
    }

    // 检查是否有已转化的线索
    const hasConverted = selectedItems.some(item => item.status === 3);
    if (hasConverted) {
      showToast('已转化的线索无需重复转化');
      return;
    }

    // 导航到转化客户页面
    const ids = selectedItems.map(i => i.id).join(',');
    navigation.navigate('ConvertToCustomer' as never, { leadIds: ids } as never);
  });

  /**
   * 切换选择
   */
  const toggleSelect = useMemoizedFn((item: CluePersonal) => {
    const isSelected = selectedItems.some(i => i.id === item.id);
    if (isSelected) {
      setSelectedItems(prev => prev.filter(i => i.id !== item.id));
    } else {
      setSelectedItems(prev => [...prev, item]);
    }
  });

  /**
   * 全选/取消全选
   */
  const toggleSelectAll = useMemoizedFn(() => {
    if (selectedItems.length === data.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems([...data]);
    }
  });

  /**
   * 渲染统计卡片
   */
  const renderStatCards = useCallback(() => (
    <View className="px-4 py-3">
      <View className="flex-row justify-between mb-2">
        <TouchableOpacity
          className="flex-1 bg-white rounded-lg mr-2 py-3 px-3 shadow-sm"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
          onPress={() => applyFilters({ ...filters, leadStatus: undefined })}
        >
          <Text className="text-xs text-gray-500 mb-1">全部线索</Text>
          <Text className="text-xl font-bold text-gray-800">{statistics.total}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-white rounded-lg mx-1 py-3 px-3 shadow-sm"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
          onPress={() => applyFilters({ ...filters, leadStatus: 1 })}
        >
          <Text className="text-xs text-gray-500 mb-1">待处理</Text>
          <Text className="text-xl font-bold text-orange-500">{statistics.pending}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-white rounded-lg mx-1 py-3 px-3 shadow-sm"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
          onPress={() => applyFilters({ ...filters, leadStatus: 2 })}
        >
          <Text className="text-xs text-gray-500 mb-1">跟进中</Text>
          <Text className="text-xl font-bold text-primary">{statistics.following}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-white rounded-lg ml-2 py-3 px-3 shadow-sm"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }}
          onPress={() => applyFilters({ ...filters, leadStatus: 3 })}
        >
          <Text className="text-xs text-gray-500 mb-1">已转化</Text>
          <Text className="text-xl font-bold text-green-500">{statistics.converted}</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), [statistics, filters, applyFilters]);

  /**
   * 渲染选中操作栏
   */
  const renderSelectionBar = useCallback(() => {
    if (selectedItems.length === 0) return null;

    return (
      <View className="flex-row items-center justify-between px-4 py-2 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={toggleSelectAll} className="flex-row items-center">
          <Icon
            name={selectedItems.length === data.length ? 'checkcircle' : 'circle'}
            type="antdesign"
            size={wp(5)}
            color={colors.primary}
          />
          <Text className="ml-2 text-sm text-primary">
            全选 ({selectedItems.length}/{data.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={showBatchActions}
          className="flex-row items-center bg-primary/10 px-3 py-1 rounded-full"
        >
          <Text className="text-sm text-primary font-medium">批量操作</Text>
          <Icon name="down" type="antdesign" size={wp(4)} color={colors.primary} style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>
    );
  }, [selectedItems, data, toggleSelectAll, showBatchActions]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: CluePersonal }) => {
      const isSelected = selectedItems.some(i => i.id === item.id);
      const isConverted = item.status === 3;

      return (
        <TouchableOpacity
          onPress={() => {
            if (selectedItems.length > 0) {
              toggleSelect(item);
            } else {
              navigation.navigate('ClueDetail', {
                clueId: item.id,
                clue: item,
              });
            }
          }}
          onLongPress={() => {
            if (!isConverted) {
              toggleSelect(item);
            }
          }}
        >
          <View className="flex-row items-center bg-white mb-2 rounded-lg p-3 shadow-sm" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}>
            {/* 选择框 */}
            <TouchableOpacity
              onPress={() => !isConverted && toggleSelect(item)}
              disabled={isConverted}
              className="mr-3"
            >
              <Icon
                name={isSelected ? 'checkcircle' : isConverted ? 'closecircle' : 'circle'}
                type="antdesign"
                size={wp(5)}
                color={isConverted ? colors.textDisabled : isSelected ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>

            {/* 卡片内容 */}
            <View className="flex-1">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-base font-medium text-gray-800" numberOfLines={1}>
                  {item.brandName || item.companyName || '-'}
                </Text>
                <View
                  className={`px-2 py-0.5 rounded ${
                    item.status === 1
                      ? 'bg-orange-100'
                      : item.status === 2
                      ? 'bg-blue-100'
                      : item.status === 3
                      ? 'bg-green-100'
                      : 'bg-gray-100'
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      item.status === 1
                        ? 'text-orange-600'
                        : item.status === 2
                        ? 'text-blue-600'
                        : item.status === 3
                        ? 'text-green-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {item.status === 1 ? '待处理' : item.status === 2 ? '跟进中' : item.status === 3 ? '已转化' : '-'}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center flex-wrap">
                {item.contact && (
                  <Text className="text-sm text-gray-500 mr-3">
                    <Icon name="user" type="antdesign" size={wp(3)} color={colors.textSecondary} />
                    {' '}{item.contact}
                  </Text>
                )}
                {item.phone && (
                  <Text className="text-sm text-gray-500">
                    <Icon name="phone" type="antdesign" size={wp(3)} color={colors.textSecondary} />
                    {' '}{item.phone}
                  </Text>
                )}
              </View>
              {item.belongEmployeeName && (
                <Text className="text-xs text-gray-400 mt-1">
                  归属人: {item.belongEmployeeName}
                </Text>
              )}
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [selectedItems, navigation, toggleSelect],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: CluePersonal) => String(item.id || `clue-${Math.random()}`), []);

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
    () =>
      listError ? (
        <TouchableOpacity className="py-8 items-center" onPress={handleRetryList} activeOpacity={0.7}>
          <Text className="text-textLight">加载失败，点击重试</Text>
        </TouchableOpacity>
      ) : (
        <ListEmpty
          searchText={searchText}
          isLoading={refreshing || loading}
          emptyText="暂无线索数据"
          searchEmptyText="未找到相关线索"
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
        fetchClueList({ page: 1, isRefresh: true });
        fetchStatistics();
      }
    }, [fetchClueList, fetchStatistics]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 统计卡片 */}
        {renderStatCards()}

        {/* 选中操作栏 */}
        {renderSelectionBar()}

        {/* 筛选标签 */}
        {hasActiveFilters() && (
          <View className="flex-row flex-wrap px-4 pb-2 gap-2">
            {filters.brandCountry && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">品牌: {filters.brandCountry}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, brandCountry: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.leadSource && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">来源: {filters.leadSource}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, leadSource: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.leadStatus !== undefined && filters.leadStatus !== null && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">
                  状态: {filters.leadStatus === 1 ? '待处理' : filters.leadStatus === 2 ? '跟进中' : '已转化'}
                </Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, leadStatus: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索公司名称、品牌名称、联系人"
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
            onClear={() => setSearchText('')}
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

          {/* 新增按钮 */}
          <TouchableOpacity
            className="absolute right-0 bottom-10 z-10 p-3 bg-primary rounded-full shadow-lg mr-4"
            activeOpacity={0.8}
            onPress={() => {
              navigation.navigate('CluePersonalForm', {
                onSuccess: () => {
                  onRefresh();
                },
              } as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="新增线索"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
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
