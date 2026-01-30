import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi } from '../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../utils/enumCache';
import { customerManagementApi, type Customer } from '../../../api/customer';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
    ListEmpty,
    ListFooter,
    ListHeader,
} from '../../../components/list';
import {
    customerStatusOptions,
    customerTypeOptions,
    dealStatusOptions,
} from '../../../constants/CustomerManagementOption';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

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
 * 客户卡片组件
 */
interface CustomerCardProps {
  item: Customer;
  onPress?: (item: Customer) => void;
  countryOptions: Array<{ value: string; label: string }>;
}

const CustomerCard = React.memo<CustomerCardProps>(({ item, onPress, countryOptions }) => {
  // 获取客户类型标签
  const getCustomerTypeLabel = (type?: string) => {
    if (!type) return '—';
    const option = customerTypeOptions.find(opt => opt.value === type);
    return option?.label || type;
  };

  // 获取客户状态标签
  const getCustomerStatusLabel = (status?: number) => {
    if (status === undefined || status === null) return '—';
    const option = customerStatusOptions.find(opt => opt.value === status);
    return option?.label || String(status);
  };

  // 获取成交状态标签
  const getDealStatusLabel = (status?: number) => {
    if (status === undefined || status === null) return '—';
    const option = dealStatusOptions.find(opt => opt.value === status);
    return option?.label || String(status);
  };

  // 获取国家名称
  const getCountryName = (countryCode?: string | unknown) => {
    if (!countryCode || typeof countryCode !== 'string') return '—';
    const option = countryOptions.find(opt => opt.value === countryCode);
    return option?.label || countryCode;
  };

  // 使用 id 字段（API 返回的实际字段）
  const customerId = item.id || item.customerId || '—';
  const customerName = item.customerName || '—';
  const customerType = getCustomerTypeLabel(item.customerType);
  const registerCountry = getCountryName(item.registerCountry);
  const entIdentityType = item.entIdentityType || '—';
  const entIdentityCode = item.entIdentityCode || '—';
  const belongOrgName = item.belongOrgName || '—';
  const belongEmpName = item.belongEmpName || '—';
  const customerStatus = getCustomerStatusLabel(item.customerStatus);
  const dealStatus = getDealStatusLabel(item.dealStatus);

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mx-4"
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View className="space-y-3">
        {/* 客户名称 */}
        <View className="flex-row items-start justify-between">
          <Text className="text-lg font-bold text-text flex-1" numberOfLines={2}>
            {customerName}
          </Text>
          <View className="ml-2">
            <View
              className="px-2 py-1 rounded"
              style={{ backgroundColor: colors.info + '20' }}
            >
              <Text className="text-xs text-info font-medium">{customerStatus}</Text>
            </View>
          </View>
        </View>

        {/* 客户类型 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">客户类型：</Text>
          <Text className="text-sm text-text flex-1">{customerType}</Text>
        </View>

        {/* 注册地 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">注册地：</Text>
          <Text className="text-sm text-text flex-1">{registerCountry}</Text>
        </View>

        {/* 识别号类型 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">识别号类型：</Text>
          <Text className="text-sm text-text flex-1">{entIdentityType}</Text>
        </View>

        {/* 识别码 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">识别码：</Text>
          <Text className="text-sm text-text flex-1" numberOfLines={1}>{entIdentityCode}</Text>
        </View>

        {/* 归属销售组织 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">归属销售组织：</Text>
          <Text className="text-sm text-text flex-1" numberOfLines={2}>{belongOrgName}</Text>
        </View>

        {/* 归属销售人员 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">归属销售人员：</Text>
          <Text className="text-sm text-text flex-1">{belongEmpName}</Text>
        </View>

        {/* 成交状态 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">成交状态：</Text>
          <Text className="text-sm text-text flex-1">{dealStatus}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

CustomerCard.displayName = 'CustomerCard';

/**
 * 客户列表页面
 */
export default function CustomerListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [listError, setListError] = useState(false);
  const [countryOptions, setCountryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const isFirstRender = useRef(true);
  const fetchCustomerListRef = useRef<((options: { page: number; isRefresh?: boolean }) => Promise<boolean>) | null>(null);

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

  /**
   * 获取国家列表
   */
  const fetchCountryList = useCallback(async () => {
    try {
      // 优先从缓存获取
      let response: any[] = [];
      if (isCommonDataCached('country')) {
        response = getCountryList();
      } else {
        // 缓存未命中，降级到 API 调用
        response = await commonApi.getListCountry();
      }
      // API 返回格式：{ countryCode: string, text: string }
      const options = (response as any[]).map((item: any) => ({
        value: item.countryCode || item.code,
        label: item.text || item.name,
      }));
      setCountryOptions(options);
    } catch (error) {
      logger.error('获取国家列表失败:', error);
    }
  }, []);

  /**
   * 统一的数据获取函数
   */
  const fetchCustomerList = useCallback(
    async (options: { page: number; isRefresh?: boolean }): Promise<boolean> => {
      const { page, isRefresh = false } = options;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (page === 1) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const params: any = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          searchCriteria: searchText.trim(),
          searchCriteriaType: '1',
        };

        const res = await customerManagementApi.queryCustomerList(params);

        // 验证响应数据格式
        if (!res || !Array.isArray(res.data)) {
          logger.warn('客户列表响应数据格式异常:', res);
          showToast('数据格式错误');
          return false;
        }

        const newData = res.data;
        const totalCount = parseTotal(res.total);

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);
        setListError(false);
        return true;
      } catch (error) {
        logger.error('获取客户列表失败:', error);
        showToast('获取客户列表失败');
        setListError(true);
        return false;
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [searchText],
  );

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchCustomerList({ page: 1, isRefresh: true });
  }, [fetchCustomerList]);

  // 更新 ref，确保始终使用最新的函数
  fetchCustomerListRef.current = fetchCustomerList;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '客户',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('CustomerForm', {
              onSuccess: () => {
                // 刷新列表
                fetchCustomerListRef.current?.({ page: 1, isRefresh: true });
              },
            });
          }}
          className="mr-2"
        >
          <Icon name="plus" type="antdesign" size={wp(6)} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft]);

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    await fetchCustomerList({ page: 1, isRefresh: true });
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    try {
      const success = await fetchCustomerList({ page: nextPage });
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
      fetchCustomerList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: Customer) => {
      const customerId = item.id || item.customerId;
      if (!customerId) {
        showToast('客户ID不存在');
        return;
      }
      navigation.navigate('CustomerDetail', {
        customerId: String(customerId),
      });
    },
    [navigation],
  );

  /**
   * 渲染客户项
   */
  const renderCustomerItem = useCallback(
    ({ item }: { item: Customer }) => (
      <CustomerCard item={item} onPress={handleCardPress} countryOptions={countryOptions} />
    ),
    [handleCardPress, countryOptions],
  );

  /**
   * 提取 key
   */
  const keyExtractor = useCallback((item: Customer) => {
    const customerId = item.id || item.customerId;
    return customerId ? String(customerId) : `customer-${Math.random()}`;
  }, []);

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
          emptyText="暂无客户数据"
          searchEmptyText="未找到相关客户"
        />
      ),
    [searchText, refreshing, loading, listError, handleRetryList],
  );

  // 搜索文本变化时触发搜索（跳过首次渲染）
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
      // 首次进入时加载数据
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchCountryList();
        fetchCustomerList({ page: 1 });
      }
    }, [fetchCountryList, fetchCustomerList]),
  );

  // 初始化加载（如果 useFocusEffect 未触发）
  useEffect(() => {
    if (isFirstRender.current && countryOptions.length === 0 && data.length === 0) {
      fetchCountryList();
      fetchCustomerList({ page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索客户名称、企业识别码、外部平台ID"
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
          renderItem={renderCustomerItem}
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
    </GradientScreenContainer>
  );
}
