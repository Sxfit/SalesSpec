/**
 * 订单商品选择页面
 * 用于开通租户时选择订单和商品
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderApi, type OrderManagementItem, type OrderManagementListQuery } from '../../../../api/order';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty, ListFooter, ListHeader } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

const PAGE_SIZE = 10;

interface Order {
  orderId: string;
  id?: string;
  orderNo: string;
  customerId?: string;
  customerName?: string;
  [key: string]: unknown;
}

interface OrderProductSelectorProps {
  route: {
    params?: {
      onSelect?: (orderData: { orderId: string; orderNo: string; products: unknown[]; order?: Order }) => void;
    };
  };
}

/**
 * 订单卡片组件
 */
interface OrderCardProps {
  item: Order;
  onPress: (item: Order) => void;
}

const OrderCard = React.memo<OrderCardProps>(({ item, onPress }) => {
  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-3 shadow-sm"
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View>
        <Text className="text-lg font-bold text-text mb-2" numberOfLines={1}>
          订单号: {item.orderNo || '—'}
        </Text>
        {item.customerName && (
          <Text className="text-sm text-textLight mb-1" numberOfLines={1}>
            客户: {item.customerName}
          </Text>
        )}
        {item.orderId && (
          <Text className="text-sm text-textLight mb-2" numberOfLines={1}>
            订单ID: {item.orderId}
          </Text>
        )}
        <View className="flex-row items-center mt-2">
          <View className="bg-primary/10 rounded-full px-2 py-1">
            <Text className="text-xs text-primary font-medium">可开通租户</Text>
          </View>
          <Text className="text-xs text-textLight ml-2">点击选择此订单</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

OrderCard.displayName = 'OrderCard';

export default function OrderProductSelectorScreen({ route }: OrderProductSelectorProps) {
  const navigation = useAppNavigation();
  const { onSelect } = route.params || {};
  const [data, setData] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [_selectedCustomerId, _setSelectedCustomerId] = useState<string | undefined>();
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
      headerTitle: '选择订单',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            showToast('请选择已支付的有效订单来开通租户');
          }}
          style={{ marginRight: wp(4) }}
        >
          <Icon name="question-circle" type="antdesign" size={wp(5)} color={colors.textLight} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft]);

  const fetchOrderList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: OrderManagementListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          status: null,
          customerName: null,
          orderNo: searchText.trim() || null,
          belongOrgId: null,
        };

        const response = await orderApi.getOrderManagementList(params);

        // API 返回格式：{ page: { pageNo, pageSize, total, pageCount }, list: [] }
        const list = Array.isArray(response.list) ? response.list : [];
        const totalCount = response.page?.total || 0;

        // 转换为 Order 格式
        const orderList: Order[] = list.map((item: OrderManagementItem) => ({
          orderId: item.id,
          id: item.id,
          orderNo: item.orderNo,
          customerName: item.salerName, // 注意：这里可能需要根据实际字段调整
        }));

        if (isRefresh || page === 1) {
          setData(orderList);
        } else {
          setData(prev => [...prev, ...orderList]);
        }

        setTotal(totalCount);
        setHasMore(orderList.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取订单列表失败:', error);
        showToast('获取订单列表失败');
        return false;
      }
    },
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchOrderList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchOrderList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchOrderList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText]);

  const handleOrderSelect = useCallback(
    async (order: Order) => {
      try {
        showToast('正在获取订单商品信息...');
        // 获取订单商品列表
        const products = await orderApi.getProductList(order.orderId || order.id || '');

        if (onSelect) {
          onSelect({
            orderId: order.orderId || order.id || '',
            orderNo: order.orderNo,
            products,
            order,
          });
        } else {
          // 导航到租户创建页面
          navigation.navigate('CorporationForm', {
            orderId: order.orderId || order.id || '',
            orderNo: order.orderNo,
            order,
            products,
          });
        }
        goBack();
      } catch (error) {
        logger.error('获取订单商品失败:', error);
        showToast('获取订单商品失败，请重试');
      }
    },
    [navigation, onSelect],
  );

  const renderItem = useCallback(
    ({ item }: { item: Order }) => (
      <OrderCard item={item} onPress={handleOrderSelect} />
    ),
    [handleOrderSelect],
  );

  const keyExtractor = useCallback(
    (item: Order) => item.orderId || `order-${Math.random()}`,
    [],
  );

  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个订单" /> : null),
    [total],
  );

  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多订单了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无订单数据"
        searchEmptyText="未找到相关订单"
        icon="file-document-outline"
      />
    ),
    [searchText, loading],
  );

  useFocusEffect(
    useCallback(() => {
      fetchOrderList({ page: 1 });
    }, [fetchOrderList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 引导提示 */}
        <View className="px-4 pt-2 pb-2">
          <View className="bg-primary/10 rounded-2xl p-3 mb-3">
            <Text className="text-sm text-primary font-medium">
              请选择已支付的有效订单，系统将根据订单中的商品信息开通租户
            </Text>
          </View>
          <SearchBar
            placeholder="搜索订单号"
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
            onClear={() => {
              setSearchText('');
            }}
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
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.3}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
        </View>
      </View>
    </GradientScreenContainer>
  );
}

