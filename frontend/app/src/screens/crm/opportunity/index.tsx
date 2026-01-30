/**
 * 机会列表/看板页面
 * 支持按阶段筛选，对接机会 API（当前为占位，无数据时展示空态）
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  listOpportunities,
  type Opportunity,
  type OpportunityListQuery,
} from '../../../../api/opportunity';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

const PAGE_SIZE = 20;
const STAGE_OPTIONS = [
  { label: '全部', value: undefined },
  { label: '初步接触', value: 'CONTACT' },
  { label: '方案报价', value: 'QUOTE' },
  { label: '谈判', value: 'NEGOTIATION' },
  { label: '赢单', value: 'WON' },
  { label: '输单', value: 'LOST' },
];

function OpportunityCard({
  item,
  onPress,
}: {
  item: Opportunity;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-4 mx-4 shadow-sm"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text className="text-lg font-semibold text-text" numberOfLines={2}>
        {item.opportunityName ?? item.customerName ?? '—'}
      </Text>
      <View className="flex-row items-center mt-2">
        <Text className="text-sm text-textLight">客户：</Text>
        <Text className="text-sm text-text flex-1" numberOfLines={1}>
          {item.customerName ?? '—'}
        </Text>
      </View>
      <View className="flex-row items-center mt-1">
        <Text className="text-sm text-textLight">金额：</Text>
        <Text className="text-sm text-text">
          {item.amount != null ? String(item.amount) : '—'}
        </Text>
      </View>
      <View className="flex-row items-center mt-1">
        <Text className="text-sm text-textLight">阶段：</Text>
        <Text className="text-sm text-text">{item.stageName ?? item.stage ?? '—'}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function OpportunityListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Opportunity[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState(false);
  const [stageFilter, setStageFilter] = useState<string | undefined>(undefined);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () => (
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
      headerTitle: '机会管理',
      headerTitleAlign: 'center',
      headerLeft,
    });
  }, [navigation, headerLeft]);

  const fetchList = useMemoizedFn(
    async (page: number = 1, isRefresh: boolean = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else if (page === 1) setLoading(true);
        else setLoadingMore(true);
        setListError(false);

        const query: OpportunityListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          ...(stageFilter ? { stage: stageFilter } : {}),
        };
        const res = await listOpportunities(query);

        const list = res.list ?? [];
        const totalCount = res.total ?? 0;
        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? list : [...prev, ...list]));
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);
      } catch (error) {
        logger.error('获取机会列表失败:', error);
        showToast('获取机会列表失败');
        setListError(true);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
  );

  const handleRetry = useCallback(() => {
    setListError(false);
    fetchList(1, true);
  }, [fetchList]);

  const onRefresh = useCallback(() => {
    fetchList(1, true);
  }, [fetchList]);

  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && !refreshing && hasMore) {
      fetchList(pageNum + 1, false);
    }
  }, [loading, loadingMore, refreshing, hasMore, pageNum, fetchList]);

  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchList(1, true);
      }
    }, [fetchList]),
  );

  useEffect(() => {
    if (!isFirstRender.current) {
      setData([]);
      setPageNum(1);
      fetchList(1, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageFilter]);

  const handleCardPress = useCallback(
    (item: Opportunity) => {
      const id = item.id;
      if (!id) return;
      (navigation as any).navigate('OpportunityDetail', { opportunityId: id, id });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Opportunity }) => (
      <OpportunityCard item={item} onPress={() => handleCardPress(item)} />
    ),
    [handleCardPress],
  );

  const listEmpty = useMemo(
    () =>
      listError ? (
        <TouchableOpacity
          className="py-8 items-center"
          onPress={handleRetry}
          activeOpacity={0.7}
        >
          <Text className="text-textLight">加载失败，点击重试</Text>
        </TouchableOpacity>
      ) : (
        <ListEmpty
          isLoading={loading || refreshing}
          emptyText="暂无机会数据"
        />
      ),
    [listError, loading, refreshing, handleRetry],
  );

  return (
    <GradientScreenContainer>
      <View className="px-4 pt-2 flex-row flex-wrap gap-2 mb-2">
        {STAGE_OPTIONS.map(({ label, value }) => {
          const active = stageFilter === value;
          return (
            <TouchableOpacity
              key={label}
              onPress={() => setStageFilter(value)}
              className={`px-3 py-2 rounded-lg ${active ? 'bg-primary' : 'bg-white'}`}
              activeOpacity={0.7}
            >
              <Text className={`text-sm font-medium ${active ? 'text-white' : 'text-text'}`}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ paddingBottom: wp(6) }}
        ListHeaderComponent={<ListHeader total={total} />}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={
          <ListFooter
            hasData={data.length > 0}
            hasMore={hasMore}
            loadingMore={loadingMore}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
      />
    </GradientScreenContainer>
  );
}
