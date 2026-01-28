/**
 * 客户订单列表页面
 * 展示指定客户的所有订单信息
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderApi, type Order } from '../../../api/order';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../components/list';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

interface CustomerOrderListRouteParams {
  customerId?: string;
  id?: string;
  customerName?: string;
}

/**
 * 订单状态映射
 */
const orderStatusMap: Record<string, string> = {
  '0': '待提交',
  '1': '待审核',
  '2': '已审核',
  '3': '已拒绝',
  '4': '已完成',
  '5': '已取消',
};

/**
 * 订单类型映射
 */
const orderTypeMap: Record<string, string> = {
  '1': '客户采购',
  '2': '销售组织采购',
  '3': '权益充值',
};

/**
 * 订单来源映射
 */
const orderSourceMap: Record<number, string> = {
  1: '纷享销客',
  2: 'Hubspot',
  3: '合同导入',
  4: '本平台手动创建',
  5: '报价单',
};

/**
 * 订单卡片组件
 */
interface OrderCardProps {
  item: Order;
  onPress?: () => void;
}

function OrderCard({ item, onPress }: OrderCardProps) {
  const orderNo = item.orderNo || item.orderId || '未知订单号';
  const orderType = item.orderType ? orderTypeMap[String(item.orderType)] || String(item.orderType) : '—';
  const createTime = item.createTime ? formatDateTime(item.createTime) : '—';
  const belongSales = item.belongSales || '—';
  const belongSalesOrg = item.belongSalesOrg || '—';
  const productCount = item.productCount || 0;
  const totalAmount = item.totalAmount || item.amount || 0;
  const orderStatus = item.orderStatus !== undefined
    ? orderStatusMap[String(item.orderStatus)] || String(item.orderStatus)
    : item.status
      ? orderStatusMap[String(item.status)] || String(item.status)
      : '—';
  const contractNo = item.contractNo || '—';
  const orderSource = item.orderSource ? orderSourceMap[item.orderSource] || String(item.orderSource) : '—';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-text mb-1" numberOfLines={1}>
            {orderNo}
          </Text>
          {item.customerName && (
            <Text className="text-xs text-textLight">客户：{item.customerName}</Text>
          )}
        </View>
        {orderStatus && (
          <View className="px-2 py-1 rounded bg-primary/20 ml-2">
            <Text className="text-xs text-primary font-medium">{orderStatus}</Text>
          </View>
        )}
      </View>

      <View className="space-y-2">
        {orderType !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">订单类型：</Text>
            <Text className="text-sm text-text flex-1">{orderType}</Text>
          </View>
        )}

        {createTime !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建日期：</Text>
            <Text className="text-sm text-text flex-1">{createTime}</Text>
          </View>
        )}

        {belongSales !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">归属销售：</Text>
            <Text className="text-sm text-text flex-1">{belongSales}</Text>
          </View>
        )}

        {belongSalesOrg !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">归属销售组织：</Text>
            <Text className="text-sm text-text flex-1">{belongSalesOrg}</Text>
          </View>
        )}

        {productCount > 0 && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">产品项数量：</Text>
            <Text className="text-sm text-text flex-1">{productCount}</Text>
          </View>
        )}

        {totalAmount > 0 && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">总金额：</Text>
            <Text className="text-sm font-semibold text-primary flex-1">
              ¥{totalAmount.toFixed(2)}
            </Text>
          </View>
        )}

        {contractNo !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">关联合同编号：</Text>
            <Text className="text-sm text-text flex-1">{contractNo}</Text>
          </View>
        )}

        {orderSource !== '—' && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">订单来源：</Text>
            <Text className="text-sm text-text flex-1">{orderSource}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function CustomerOrderListScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as CustomerOrderListRouteParams | undefined;
  const customerId = params?.customerId || params?.id;
  const customerName = params?.customerName;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () =>
      (
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={goBack}
            style={{ marginLeft: wp(-1) }}
            accessibilityRole="button"
            accessibilityLabel="返回"
          >
            <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
          </TouchableOpacity>
          <Divider
            width={1}
            style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
            color="#999999"
            orientation="vertical"
          />
          <Text className="text-xl font-semibold text-text ml-2">
            {customerName ? `${customerName}的订单` : '订单列表'}
          </Text>
        </View>
      ),
    [customerName],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取客户订单列表
   */
  const fetchOrderList = useCallback(async () => {
    if (!customerId) {
      showToast('客户ID不存在');
      return;
    }

    try {
      setLoading(true);
      const response = await orderApi.listByCustomer(String(customerId));
      setOrders(Array.isArray(response) ? response : []);
    } catch (error) {
      logger.error('获取客户订单列表失败:', error);
      showToast('获取客户订单列表失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customerId]);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrderList();
  }, [fetchOrderList]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchOrderList();
      }
    }, [fetchOrderList]),
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: Order }) => (
      <OrderCard
        item={item}
        onPress={() => {
          // 导航到订单详情页
          if (item.orderId || item.id) {
            navigation.navigate('OrderDetailDetail', {
              orderId: item.orderId || item.id,
            } as any);
          }
        }}
      />
    ),
    [navigation],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无订单"
        searchEmptyText="未找到相关订单"
        icon="file-document-outline"
      />
    ),
    [loading],
  );

  if (loading && orders.length === 0) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <FlatList
          data={orders}
          keyExtractor={(item) => item.orderId || item.id || `order-${Math.random()}`}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: wp(4),
            paddingTop: wp(2),
            paddingBottom: wp(4),
          }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreenContainer>
  );
}
