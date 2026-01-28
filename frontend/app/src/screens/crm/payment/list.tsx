import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Linking, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentOperationApi, type PaymentInfoType, type PaymentListQuery } from '../../../api/payment';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../components/list';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import { formatAmount } from '../../../utils/enumCache';

/**
 * 常量定义
 */
const PAGE_SIZE = 20;

/**
 * 解析总数（兼容字符串和数字类型）
 */
const parseTotal = (total: string | number): number =>
  typeof total === 'string' ? parseInt(total, 10) : total;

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
 * 收款方式映射
 */
const paymentMethodMap: Record<string, string> = {
  suixingpay: '随行支付',
  adyen: 'ADYEN支付',
  alipay: '支付宝',
  wechatpay: '微信支付',
  transfer: '银行转账',
};

/**
 * 获取收款状态标签
 */
const getPaymentStatusLabel = (status?: number): string => {
  if (status === undefined || status === null) return '—';
  return paymentStatusMap[status] || String(status);
};

/**
 * 获取收款状态颜色
 */
const getPaymentStatusColor = (status?: number): string => {
  if (status === undefined || status === null) return colors.textLight;
  const colorMap: Record<number, string> = {
    0: colors.warning,      // 待支付 - 橙色
    1: colors.info,         // 部分支付完成 - 蓝色
    2: colors.success,       // 支付完成 - 绿色
    3: colors.success,       // 核款完成 - 绿色
    4: colors.error,        // 已取消 - 红色
    5: colors.error,         // 支付超时 - 红色
  };
  return colorMap[status] || colors.textLight;
};

/**
 * 获取收款方式标签
 */
const getPaymentMethodLabel = (method?: string): string => {
  if (!method) return '—';
  return paymentMethodMap[method] || method;
};

/**
 * 格式化时间
 */
const formatDateTime = (timeStr?: string | null): string => {
  if (!timeStr) return '—';
  try {
    const date = new Date(timeStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch {
    return timeStr;
  }
};

/**
 * 收款明细卡片组件
 */
interface PaymentCardProps {
  item: PaymentInfoType;
  onPress?: (item: PaymentInfoType) => void;
  onContinuePayment?: (item: PaymentInfoType) => void;
  onReview?: (item: PaymentInfoType) => void;
}

const PaymentCard = React.memo<PaymentCardProps>(({ item, onPress, onContinuePayment, onReview }) => {
  const statusLabel = getPaymentStatusLabel(item.status);
  const statusColor = getPaymentStatusColor(item.status);
  const paymentMethodLabel = getPaymentMethodLabel(item.paymentMethod);
  const amount = formatAmount(item.paymentAmount);
  const currency = item.currency || '—';

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mx-4"
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View className="space-y-3">
        {/* 收款编号和状态 */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-text" numberOfLines={1}>
              {item.paymentNo || '—'}
            </Text>
          </View>
          <View
            className="px-2 py-1 rounded"
            style={{ backgroundColor: statusColor + '20' }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: statusColor }}
            >
              {statusLabel}
            </Text>
          </View>
        </View>

        {/* 关联订单编号 */}
        {item.orderNo && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">关联订单：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.orderNo}</Text>
          </View>
        )}

        {/* 收款金额和币种 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">收款金额：</Text>
          <Text className="text-sm text-text flex-1 font-semibold">
            {currency !== '—' ? `${currency} ${amount}` : amount}
          </Text>
        </View>

        {/* 收款方式 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">收款方式：</Text>
          <Text className="text-sm text-text flex-1">{paymentMethodLabel}</Text>
        </View>

        {/* 收款账户编号 */}
        {item.merchantAccount && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">收款账户：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>{item.merchantAccount}</Text>
          </View>
        )}

        {/* 创建时间 */}
        {item.createdTime && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">创建时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.createdTime)}</Text>
          </View>
        )}

        {/* 收款完成时间 */}
        {item.paymentTime && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">收款完成时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.paymentTime)}</Text>
          </View>
        )}

        {/* 核款完成时间 */}
        {item.reviewDate && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">核款完成时间：</Text>
            <Text className="text-sm text-text flex-1">{formatDateTime(item.reviewDate)}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

PaymentCard.displayName = 'PaymentCard';

/**
 * 收款明细列表页面
 */
export default function PaymentListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<PaymentInfoType[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [exportLoading, setExportLoading] = useState(false);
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
      headerTitle: '收款明细',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
      // TODO: 添加导出收款记录功能（需要权限检查）
    });
  }, [navigation, headerLeft]);

  /**
   * 获取收款明细列表
   */
  const fetchPaymentList = useMemoizedFn(async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const query: PaymentListQuery = {
        pageNo: page,
        pageSize: PAGE_SIZE,
      };

      // 如果有搜索关键词，添加到查询参数（支持订单编号和收款编号搜索）
      if (searchText.trim()) {
        // 优先作为订单编号搜索，如果 API 支持收款编号搜索，可以同时设置
        query.orderNo = searchText.trim();
        // 如果搜索内容可能是收款编号，也可以尝试设置 paymentNo
        // query.paymentNo = searchText.trim();
      }

      if (__DEV__) {
        logger.debug('收款明细列表请求参数:', query);
      }

      const response = await paymentOperationApi.getPaymentList(query);

      // 处理响应数据
      // API 返回格式：{ page: { total, pageNo, pageSize }, list: PaymentInfoType[] }
      const pageData = response?.page;
      const list = Array.isArray(response?.list) ? response.list : [];

      if (isRefresh || page === 1) {
        setData(list);
      } else {
        setData(prev => [...prev, ...list]);
      }

      const totalCount = pageData?.total || 0;
      setTotal(totalCount);
      const currentListLength = isRefresh || page === 1 ? list.length : data.length + list.length;
      setHasMore(currentListLength < totalCount);
      setPageNo(page);
    } catch (error) {
      logger.error('获取收款明细列表失败:', error);
      showToast('获取收款明细列表失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  });

  /**
   * 初始化加载
   */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      fetchPaymentList(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * 下拉刷新
   */
  const onRefresh = useCallback(() => {
    fetchPaymentList(1, true);
  }, [fetchPaymentList]);

  /**
   * 加载更多
   */
  const loadMore = useCallback(() => {
    if (!hasMore || loadingMore || refreshing || loading) return;
    fetchPaymentList(pageNo + 1, false);
  }, [hasMore, loadingMore, refreshing, loading, pageNo, fetchPaymentList]);

  /**
   * 搜索处理（防抖）
   */
  const { run: handleSearch } = useDebounceFn(
    useMemoizedFn(() => {
      setData([]);
      setPageNo(1);
      setHasMore(true);
      fetchPaymentList(1, true);
    }),
    { wait: 500 },
  );

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: PaymentInfoType) => {
      navigation.navigate('PaymentDetail', {
        paymentId: item.id,
        id: item.id,
        payment: item,
      } as any);
    },
    [navigation],
  );

  /**
   * 处理继续支付
   */
  const handleContinuePayment = useCallback(
    (item: PaymentInfoType) => {
      if (!item.orderId) {
        showToast('订单ID不存在');
        return;
      }
      // 导航到订单收款页面
      navigation.navigate('OrderPayment', {
        orderId: item.orderId,
        id: item.orderId,
        payId: item.id,
      } as any);
    },
    [navigation],
  );

  /**
   * 处理核款
   */
  const handleReview = useCallback(
    (item: PaymentInfoType) => {
      if (!item.orderId) {
        showToast('订单ID不存在');
        return;
      }
      // 导航到订单收款页面进行核款
      navigation.navigate('OrderPayment', {
        orderId: item.orderId,
        id: item.orderId,
        payId: item.id,
      } as any);
    },
    [navigation],
  );

  /**
   * 处理导出收款记录
   */
  const handleExportPaymentList = useMemoizedFn(async () => {
    try {
      setExportLoading(true);
      
      // 构建导出查询参数（使用当前列表的查询条件）
      const query: PaymentListQuery = {
        pageNo: 1,
        pageSize: total || 10000, // 导出所有数据
      };

      // 如果有搜索关键词，添加到查询参数
      if (searchText.trim()) {
        query.orderNo = searchText.trim();
      }

      const response = await paymentOperationApi.exportPaymentList(query);
      
      // 处理响应数据（可能是 { downloadUrl: string } 或 { code: string, data: { downloadUrl: string } }）
      let downloadUrl: string | undefined;
      if (typeof response === 'string') {
        downloadUrl = response;
      } else if (response && typeof response === 'object') {
        const resp = response as any;
        if (resp.downloadUrl) {
          downloadUrl = resp.downloadUrl;
        } else if (resp.data) {
          if (typeof resp.data === 'string') {
            downloadUrl = resp.data;
          } else if (resp.data && typeof resp.data === 'object') {
            downloadUrl = resp.data.downloadUrl || resp.data.ossFileUrl;
          }
        } else if (resp.code === '000' && resp.data) {
          const data = resp.data;
          if (typeof data === 'string') {
            downloadUrl = data;
          } else if (data && typeof data === 'object') {
            downloadUrl = (data as any).downloadUrl || (data as any).ossFileUrl;
          }
        }
      }

      if (downloadUrl) {
        // 检查是否可以打开URL
        const canOpen = await Linking.canOpenURL(downloadUrl);
        if (canOpen) {
          await Linking.openURL(downloadUrl);
          showToast('正在导出文件...');
        } else {
          showToast('无法打开下载链接');
        }
      } else {
        showToast('未获取到导出链接');
      }
    } catch (error) {
      logger.error('导出收款记录失败:', error);
      showToast('导出收款记录失败');
    } finally {
      setExportLoading(false);
    }
  });

  /**
   * 渲染收款明细项
   */
  const renderPaymentItem = useCallback(
    ({ item }: { item: PaymentInfoType }) => (
      <PaymentCard
        item={item}
        onPress={handleCardPress}
        onContinuePayment={handleContinuePayment}
        onReview={handleReview}
      />
    ),
    [handleCardPress, handleContinuePayment, handleReview],
  );

  /**
   * 提取 key
   */
  const keyExtractor = useCallback((item: PaymentInfoType) => item.id || String(item.paymentNo), []);

  /**
   * 渲染底部
   */
  const renderFooter = useCallback(
    () => <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />,
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染头部
   */
  const renderHeader = useCallback(() => <ListHeader total={total} />, [total]);

  /**
   * 渲染空状态
   */
  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无收款明细"
        searchEmptyText="未找到相关收款明细"
        icon="cash-multiple"
      />
    ),
    [searchText, refreshing, loading],
  );

  // 搜索文本变化时触发搜索（跳过首次渲染）
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    handleSearch();
  }, [searchText]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchPaymentList(1);
      }
    }, [fetchPaymentList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索订单编号、收款编号"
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

        <FlatList
          data={data}
          renderItem={renderPaymentItem}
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
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
        />
      </View>
    </GradientScreenContainer>
  );
}
