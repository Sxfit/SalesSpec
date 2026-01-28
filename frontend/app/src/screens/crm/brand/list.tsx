import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { FlashList } from '@shopify/flash-list';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import { Provider, useAtomValue, useSetAtom } from 'jotai';
import { useResetAtom } from 'jotai/utils';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Drawer } from 'react-native-drawer-layout';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, BrandData } from '../../../api/brand';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  FilterSection,
  ListEmpty,
  ListFooter,
  ListHeader,
  Watermark,
} from '../../../components/list';
import { goBack, useAppNavigation } from '../../../navigation';
import { navigateToBrandDetail } from '../../../navigation/exports';
import { colors } from '../../../theme';
import { memoryCache } from '../../../utils/cache';
import { logger } from '../../../utils/logger';
import { usePerformanceMonitor } from '../../../utils/performance';
import { showToast } from '../../../utils/toast';
import {
  BrandCard,
  BrandEcologyFilterButton,
  BrandEcologyItem,
  BrandEcologyModal,
  BrandFilterActions,
  BrandSearchAndActionBar,
} from './components';
import {
  brandEcologyFilterModalVisibleAtom,
  brandEcologyOptionsAtom,
  searchTextAtom,
  selectedBrandEcologyLabelsAtom,
  selectedBrandEcologyValuesAtom,
} from './state/list';
/**
 * 常量定义
 */
const PAGE_SIZE = 10;

/**
 * 解析总数（兼容字符串和数字类型）
 */
const parseTotal = (total: string | number): number =>
  typeof total === 'string' ? parseInt(total, 10) : total;

interface RightDrawerContentProps {
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * 右侧抽屉筛选内容组件
 */
function RightDrawerContent({ onClose, onConfirm }: RightDrawerContentProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    tags: true,
  });

  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const brandEcologyOptions = useAtomValue(brandEcologyOptionsAtom);
  const selectedBrandEcologyLabels = useAtomValue(selectedBrandEcologyLabelsAtom);

  // 重置所有品牌业态选项
  const resetOptions = brandEcologyOptions.map(optionAtom => useResetAtom(optionAtom));

  const handleClear = useCallback(() => {
    resetOptions.forEach(reset => reset());
  }, [resetOptions]);

  return (
    <View className="flex-1 bg-white pt-safe">
      <ScrollView className="flex-1 mt-10" showsVerticalScrollIndicator={false}>
        <FilterSection
          title="品牌业态"
          isExpanded={expandedSections.tags}
          onToggle={() => toggleSection('tags')}
        >
          <View>
            <Text className="text-base font-semibold text-text mb-4">品牌业态（可多选）</Text>
            <View className="flex-row flex-wrap">
              {brandEcologyOptions.map(option => (
                <BrandEcologyItem key={option.toString()} option={option} />
              ))}
            </View>

            {selectedBrandEcologyLabels.length > 0 && (
              <View className="mt-4 p-3 bg-backgroundLight rounded-lg mb-4">
                <Text className="text-sm text-textLight mb-2">
                  已选择 {selectedBrandEcologyLabels.length} 项：
                </Text>
                <Text className="text-sm text-text">
                  {selectedBrandEcologyLabels.filter(Boolean).join('、')}
                </Text>
              </View>
            )}
          </View>
        </FilterSection>
      </ScrollView>

      <BrandFilterActions onClear={handleClear} onConfirm={onConfirm} />
    </View>
  );
}

/**
 * 品牌列表屏幕组件（带右侧抽屉筛选）
 */
function BrandListRightDrawerScreen() {
  usePerformanceMonitor('BrandListScreen');
  const navigation = useAppNavigation();
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  // 搜索和过滤相关状态
  const searchText = useAtomValue(searchTextAtom);

  // 列表数据相关状态
  const [data, setData] = useState<BrandData[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // 加载状态
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const selectedBrandEcologyValues = useAtomValue(selectedBrandEcologyValuesAtom);

  /**
   * 渲染品牌列表项
   * 使用 useCallback 避免不必要的重新渲染
   */
  const renderBrandItem = useCallback(
    ({ item }: { item: BrandData }) => (
      <BrandCard item={item} onPress={() => navigateToBrandDetail(item.id)} />
    ),
    [],
  );

  /**
   * 提取列表项的唯一键
   */
  const keyExtractor = useCallback((item: BrandData) => item.id, []);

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
      headerTitle: '品牌',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 统一的数据获取函数
   * 支持翻页、刷新、排序、筛选等场景
   */
  const fetchBrandList = useCallback(
    async (options: { page: number; isRefresh?: boolean }): Promise<boolean> => {
      const { page, isRefresh = false } = options;

      try {
        if (!isRefresh) setLoading(true);

        const params = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          brandName: searchText.trim() || undefined,
          brandEcology: selectedBrandEcologyValues || undefined,
        };

        // 生成缓存键（仅在第一页时使用缓存）
        const cacheKey = page === 1 ? `brand-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1) {
          const cachedData = memoryCache.get<{ list: BrandData[]; total: number }>(cacheKey);
          if (cachedData) {
            // 如果有缓存，直接使用缓存数据
            setData(cachedData.list);
            setTotal(cachedData.total);
            setHasMore(
              cachedData.list.length >= PAGE_SIZE && cachedData.list.length < cachedData.total,
            );
            setLoading(false);
            // 仍然在后台刷新数据
          }
        }

        const res = await brandApi.brandListPage(params);

        if (!res?.list) {
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        // 缓存数据（仅缓存第一页）
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: newData, total: totalCount }, 5 * 60 * 1000); // 缓存5分钟
        }

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);

        return true;
      } catch (error) {
        logger.error('Failed to fetch brand list:', error);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [searchText, selectedBrandEcologyValues],
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    try {
      setPageNum(1);
      await fetchBrandList({ page: 1, isRefresh: true });
    } finally {
      setRefreshing(false);
    }
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchBrandList({ page: nextPage });
      if (success) setPageNum(nextPage);
    } finally {
      setLoadingMore(false);
    }
  });

  const { run: handleSearch } = useDebounceFn(
    useMemoizedFn(() => {
      setData([]);
      setPageNum(1);
      setHasMore(true);
      fetchBrandList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  const renderFooter = useCallback(
    () => <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />,
    [data.length, hasMore, loadingMore],
  );

  const renderHeader = useCallback(() => <ListHeader total={total} />, [total]);

  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无品牌数据"
        searchEmptyText="未找到相关品牌"
      />
    ),
    [searchText, refreshing, loading],
  );

  // 搜索文本变化时触发搜索（跳过首次渲染）
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    handleSearch();
  }, [handleSearch]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        // 首次进入时加载数据
        fetchBrandList({ page: 1, isRefresh: true });
      }
    }, [fetchBrandList]),
  );

  const handleDrawerConfirm = useCallback(() => {
    setRightDrawerOpen(false);
    onRefresh();
  }, [onRefresh]);
  const setBrandEcologyFilterModalVisible = useSetAtom(brandEcologyFilterModalVisibleAtom);
  const openRightDrawer = useCallback(() => {
    navigation.setOptions({
      headerTitle: '',
    });
    setRightDrawerOpen(true);
    setBrandEcologyFilterModalVisible(false);
  }, []);

  const closeRightDrawer = useCallback(() => {
    navigation.setOptions({
      headerTitle: '品牌',
    });
    setRightDrawerOpen(false);
  }, []);
  return (
    <Drawer
      hideStatusBarOnOpen
      open={rightDrawerOpen}
      onOpen={openRightDrawer}
      onClose={closeRightDrawer}
      drawerPosition="right"
      renderDrawerContent={() => (
        <RightDrawerContent
          onClose={() => setRightDrawerOpen(false)}
          onConfirm={handleDrawerConfirm}
        />
      )}
    >
      <GradientScreenContainer>
        <BrandSearchAndActionBar
          onSearchChange={() => handleSearch()}
          openRightDrawer={openRightDrawer}
        />

        <BrandEcologyFilterButton />

        <View className="flex-1 px-4 relative">
          <Watermark />

          <FlashList
            data={data}
            renderItem={renderBrandItem}
            keyExtractor={keyExtractor}
            // @ts-expect-error - estimatedItemSize is required but not in type definitions
            estimatedItemSize={100}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            onEndReached={loadMoreData}
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={renderEmpty}
            onEndReachedThreshold={0.2}
            ListFooterComponent={renderFooter}
          />

          <BrandEcologyModal onConfirm={handleDrawerConfirm} />
          <TouchableOpacity
            className="absolute right-5 bottom-10 z-10 p-3 bg-primary rounded-full"
            activeOpacity={1}
            onPress={() => {
              navigation.navigate('BrandForm', {
                onSuccess: () => {
                  onRefresh();
                },
              } as { brandId?: string; onSuccess?: () => void });
            }}
            accessibilityRole="button"
            accessibilityLabel="添加品牌"
          >
            <Icon name="plus" type="material-community" size={wp(5.5)} color={colors.white} />
          </TouchableOpacity>
        </View>
      </GradientScreenContainer>
    </Drawer>
  );
}

export default () => (
  <Provider>
    <BrandListRightDrawerScreen />
  </Provider>
);
