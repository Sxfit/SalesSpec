/**
 * 商户返利规则列表页面
 * 提供商户返利规则的查询、列表展示功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  merchantRebateRulesApi,
  type Rebate,
  type RebatePageQuery,
} from '../../../../api/merchantRebateRules';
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
import MerchantRebateRuleCard from './components/MerchantRebateRuleCard';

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
 * 商户返利规则列表页面
 */
export default function MerchantRebateRulesListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Rebate[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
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
      headerTitle: '商户返利规则',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取商户返利规则列表
   */
  const fetchMerchantRebateRulesList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: RebatePageQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        const cacheKey = page === 1 ? `merchant-rebate-rules-list:${JSON.stringify(params)}` : null;

        // 检查缓存（仅在第一页时使用缓存）
        if (cacheKey && page === 1 && !isRefresh) {
          const cachedData = memoryCache.get<{ list: Rebate[]; total: number }>(cacheKey);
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

        const res = await merchantRebateRulesApi.searchRebateByPage(params);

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
        logger.error('获取商户返利规则列表失败:', error);
        showToast('获取商户返利规则列表失败');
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
      await fetchMerchantRebateRulesList({ page: 1, isRefresh: true });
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
      const success = await fetchMerchantRebateRulesList({ page: nextPage });
      if (success) setPageNum(nextPage);
    } finally {
      setLoadingMore(false);
    }
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: Rebate }) => (
      <MerchantRebateRuleCard
        item={item}
        onPress={() => {
          // TODO: 导航到商户返利规则详情页
          logger.debug('点击商户返利规则:', item);
        }}
        onEdit={(rebate) => {
          logger.debug('编辑商户返利规则:', rebate);
          // TODO: 导航到编辑页面
        }}
        onDelete={(rebate) => {
          logger.debug('删除商户返利规则:', rebate);
          // TODO: 确认删除
        }}
      />
    ),
    [],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback((item: Rebate) => item.id || `merchant-rebate-rule-${Math.random()}`, []);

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
        emptyText="暂无商户返利规则"
        searchEmptyText="未找到相关商户返利规则"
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
        fetchMerchantRebateRulesList({ page: 1, isRefresh: true });
      }
    }, [fetchMerchantRebateRulesList]),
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
      </View>
    </GradientScreenContainer>
  );
}

