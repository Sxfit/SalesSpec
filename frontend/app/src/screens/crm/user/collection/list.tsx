/**
 * 收款详情列表页面
 * 展示收款记录列表，支持筛选和搜索
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentOperationApi, type PaymentInfoType } from '../../../../api/payment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty, ListFooter, ListHeader } from '../../../../components/list';
import { goBack, navigate, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 收款详情路由参数
 */
interface CollectionListRouteParams {
  orderNo?: string;
}

/**
 * 收款方式映射
 */
const paymentMethodMap: Record<string, string> = {
  'transfer': '银行转账',
  'alipay': '支付宝',
  'wechatpay': '微信支付',
  'adyen': 'Adyen',
  'suixingpay': '随信付',
};

/**
 * 收款状态映射
 * 0-待支付, 1-部分支付完成, 2-支付完成, 3-核款完成, 4-已取消, 5-支付超时
 */
const paymentStatusMap: Record<number, string> = {
  0: '待支付',
  1: '部分支付完成',
  2: '支付完成',
  3: '核款完成',
  4: '已取消',
  5: '支付超时',
};

/**
 * 收款详情卡片组件
 */
interface CollectionCardProps {
  item: PaymentInfoType;
  onPress?: () => void;
}

function CollectionCard({ item, onPress }: CollectionCardProps) {
  const paymentNo = item.paymentNo || item.id?.toString() || '未知收款单号';
  const orderNo = item.orderNo || '—';
  const paymentAmount = item.paymentAmount || 0;
  const paymentMethod = item.paymentMethod ? paymentMethodMap[item.paymentMethod] || item.paymentMethod : '—';
  const status = item.status !== undefined ? paymentStatusMap[item.status] || String(item.status) : '—';
  const paymentDate = item.paymentDate ? formatDateTime(item.paymentDate) : '—';
  const createdTime = item.createdTime ? formatDateTime(item.createdTime) : '—';
  const merchantEntity = item.merchantEntity || '—';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-text mb-1" numberOfLines={1}>
            {paymentNo}
          </Text>
          {item.orderNo && (
            <Text className="text-xs text-textLight">关联订单：{orderNo}</Text>
          )}
        </View>
        <View
          className="px-2 py-1 rounded"
          style={{
            backgroundColor: (item.status === 2 || item.status === 3)
              ? colors.success + '20' 
              : (item.status === 4 || item.status === 5)
              ? colors.error + '20'
              : colors.warning + '20',
          }}
        >
          <Text
            className="text-xs"
            style={{
              color: (item.status === 2 || item.status === 3)
                ? colors.success 
                : (item.status === 4 || item.status === 5)
                ? colors.error
                : colors.warning,
            }}
          >
            {status}
          </Text>
        </View>
      </View>

      <View className="space-y-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-textLight">收款金额</Text>
          <Text className="text-base font-semibold text-text">
            {paymentAmount.toLocaleString('zh-CN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} {item.currency || 'CNY'}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-textLight">收款方式</Text>
          <Text className="text-sm text-text">{paymentMethod}</Text>
        </View>

        {item.paymentDate && (
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-textLight">收款完成时间</Text>
            <Text className="text-sm text-text">{paymentDate}</Text>
          </View>
        )}

        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-textLight">创建时间</Text>
          <Text className="text-sm text-text">{createdTime}</Text>
        </View>

        {merchantEntity !== '—' && (
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-textLight">收款商户主体</Text>
            <Text className="text-sm text-text flex-1 text-right" numberOfLines={1}>
              {merchantEntity}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

/**
 * 收款详情列表页面
 */
export default function CollectionListScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as CollectionListRouteParams | undefined;
  const initialOrderNo = params?.orderNo;

  const [data, setData] = useState<PaymentInfoType[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isFirstRender = useRef(true);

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
      headerTitle: '收款详情',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取收款详情列表
   */
  const fetchCollectionList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (page > 1) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const query: any = {
          pageNum: page,
          pageSize: 10,
        };

        // 如果有搜索文本，添加到参数中
        if (searchText.trim()) {
          query.orderNo = searchText.trim();
        }

        // 如果有初始订单号，添加到参数中
        if (initialOrderNo && page === 1) {
          query.orderNo = initialOrderNo;
        }

        const response = await paymentOperationApi.getPaymentList(query);
        
        // 处理响应格式
        let list: PaymentInfoType[] = [];
        let totalCount = 0;

        if (response && typeof response === 'object') {
          if ('list' in response && 'page' in response) {
            const resp = response as any;
            list = Array.isArray(resp.list) ? resp.list : [];
            totalCount = resp.page?.total || 0;
          } else if ('code' in response && (response as any).code === '000' && 'data' in response && (response as any).data) {
            const data = (response as any).data;
            list = Array.isArray(data.list) ? data.list : [];
            totalCount = data.page?.total || 0;
          } else if (Array.isArray(response)) {
            const respArray = response as PaymentInfoType[];
            list = respArray;
            totalCount = respArray.length;
          }
        }

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length === 10 && (page * 10 < totalCount));
        setPageNum(page);
        return true;
      } catch (error) {
        logger.error('获取收款详情列表失败:', error);
        showToast('获取收款详情列表失败');
        return false;
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
  );

  /**
   * 搜索防抖处理
   */
  const { run: debouncedSearch } = useDebounceFn(
    () => {
      fetchCollectionList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  /**
   * 当搜索文本变化时，触发搜索
   */
  useEffect(() => {
    if (!isFirstRender.current) {
      debouncedSearch();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText, debouncedSearch]);

  /**
   * 处理加载更多
   */
  const handleLoadMore = useMemoizedFn(() => {
    if (!loadingMore && hasMore) {
      fetchCollectionList({ page: pageNum + 1 });
    }
  });

  /**
   * 处理刷新
   */
  const handleRefresh = useMemoizedFn(() => {
    fetchCollectionList({ page: 1, isRefresh: true });
  });

  /**
   * 处理收款详情点击
   */
  const handleItemPress = useMemoizedFn((item: PaymentInfoType) => {
    navigate('CollectionDetail', { id: item.id });
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: PaymentInfoType }) => (
      <CollectionCard item={item} onPress={() => handleItemPress(item)} />
    ),
    [handleItemPress],
  );

  const keyExtractor = useCallback(
    (item: PaymentInfoType) => item.id?.toString() || `collection-${Math.random()}`,
    [],
  );

  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="条收款记录" /> : null),
    [total],
  );

  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多收款记录了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无收款记录"
        searchEmptyText="未找到相关收款记录"
        icon="cash-multiple"
      />
    ),
    [searchText, loading],
  );

  useFocusEffect(
    useCallback(() => {
      fetchCollectionList({ page: 1, isRefresh: true });
    }, [fetchCollectionList]),
  );

  return (
    <GradientScreenContainer>
      {/* 搜索栏 */}
      <View className="px-4 py-2 bg-white">
        <SearchBar
          placeholder="搜索订单号"
          value={searchText}
          onChangeText={setSearchText}
          platform="default"
          containerStyle={{
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            borderBottomWidth: 0,
            paddingHorizontal: 0,
          }}
          inputContainerStyle={{
            backgroundColor: colors.backgroundLight,
          }}
        />
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ padding: wp(4), paddingTop: wp(2) }}
        showsVerticalScrollIndicator={false}
      />
    </GradientScreenContainer>
  );
}


