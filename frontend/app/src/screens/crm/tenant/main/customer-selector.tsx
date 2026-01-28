/**
 * 客户选择页面
 * 用于申请试用/测试租户时选择客户
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { customerManagementApi, type Customer } from '../../../../api/customer';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty, ListFooter, ListHeader } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { getCountryName } from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

const PAGE_SIZE = 10;

const parseTotal = (total: string | number): number =>
  typeof total === 'string' ? parseInt(total, 10) : total;

interface CustomerSelectorProps {
  route: {
    params?: {
      isTest?: boolean;
      isTrial?: boolean;
      onSelect?: (customer: Customer) => void;
    };
  };
}

/**
 * 客户卡片组件
 */
interface CustomerCardProps {
  item: Customer;
  onPress: (item: Customer) => void;
  isTrial?: boolean;
  isTest?: boolean;
}

const CustomerCard = React.memo<CustomerCardProps>(({ item, onPress, isTrial, isTest }) => {
  // 客户类型映射
  const customerTypeMap: Record<string, string> = {
    domestic_customer: '国内客户',
    cn_food_global: '中国食品全球',
    overseas_customer: '海外客户',
    channel_customer: '渠道客户',
  };

  // 客户状态映射
  const customerStatusMap: Record<number, string> = {
    0: '待审核',
    1: '正常',
    2: '未生效',
  };

  const customerTypeText = item.customerType ? customerTypeMap[item.customerType] || item.customerType : '';
  const customerStatusText = item.customerStatus !== undefined ? customerStatusMap[item.customerStatus] || '—' : '—';
  // 国家/地区（从缓存获取国家名称）
  const countryRegion = getCountryName(item.countryRegion || item.countryCode);

  // 格式化联系电话（使用 useMemo 优化性能）
  const phoneText = useMemo(() => {
    if (item.contactPhone) {
      if (item.contactPhoneArea) {
        return `+${item.contactPhoneArea} ${item.contactPhone}`;
      }
      return item.contactPhone;
    }
    return null;
  }, [item.contactPhone, item.contactPhoneArea]);

  // 获取徽章样式和文本
  const getBadgeInfo = () => {
    if (isTrial) {
      return { text: '试用', bgColor: 'bg-success/10', textColor: 'text-success' };
    }
    if (isTest) {
      return { text: '测试', bgColor: 'bg-warning/10', textColor: 'text-warning' };
    }
    return null;
  };

  const badgeInfo = getBadgeInfo();

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-3 shadow-sm"
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View>
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-lg font-bold text-text flex-1" numberOfLines={1}>
            {item.customerName || '—'}
          </Text>
          {badgeInfo && (
            <View className={`${badgeInfo.bgColor} rounded-full px-2 py-1 ml-2`}>
              <Text className={`${badgeInfo.textColor} text-xs font-medium`}>{badgeInfo.text}</Text>
            </View>
          )}
        </View>
        
        <View>
          {item.customerId && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">客户ID：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {item.customerId}
              </Text>
            </View>
          )}

          {customerTypeText && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">客户类型：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {customerTypeText}
              </Text>
            </View>
          )}

          {countryRegion && countryRegion !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">国家/地区：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {countryRegion}
              </Text>
            </View>
          )}

          {item.contact && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">联系人：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {item.contact}
              </Text>
            </View>
          )}

          {phoneText && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">联系电话：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {phoneText}
              </Text>
            </View>
          )}

          {item.contactEmail && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">联系邮箱：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {item.contactEmail}
              </Text>
            </View>
          )}

          {item.salerOrgName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">销售组织：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {item.salerOrgName}
              </Text>
            </View>
          )}

          {item.salerName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-16">销售人员：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {item.salerName}
              </Text>
            </View>
          )}

          {item.customerStatus !== undefined && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-16">客户状态：</Text>
              <Text className="text-xs text-text flex-1" numberOfLines={1}>
                {customerStatusText}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});

CustomerCard.displayName = 'CustomerCard';

export default function CustomerSelectorScreen({ route }: CustomerSelectorProps) {
  const navigation = useAppNavigation();
  const { isTest = false, isTrial = false, onSelect } = route.params || {};
  const [data, setData] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isFirstRender = useRef(true);

  const headerTitle = useMemo(() => {
    if (isTest) return '选择客户（测试）';
    if (isTrial) return '选择客户（试用）';
    return '选择客户';
  }, [isTest, isTrial]);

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
      headerTitle,
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft, headerTitle]);

  const fetchCustomerList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: {
          customerName?: string;
          pageNum: number;
          pageSize: number;
        } = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        if (searchText.trim()) {
          params.customerName = searchText.trim();
        }

        const response = await customerManagementApi.searchCustomers(params);

        const list = Array.isArray(response.data) ? response.data : [];
        const totalCount = parseTotal(response.total || 0);

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取客户列表失败:', error);
        showToast('获取客户列表失败');
        return false;
      }
    },
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchCustomerList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchCustomerList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchCustomerList({ page: 1, isRefresh: true });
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

  const handleCustomerSelect = useCallback(
    (customer: Customer) => {
      goBack();
      if (onSelect) {
        onSelect(customer);
      } else {
        // 导航到租户创建页面
        navigation.navigate('CorporationForm', {
          customerId: customer.customerId,
          customer,
          isTest,
          isTrial,
        });
      }
    },
    [navigation, onSelect, isTest, isTrial],
  );

  const renderItem = useCallback(
    ({ item }: { item: Customer }) => (
      <CustomerCard
        item={item}
        onPress={handleCustomerSelect}
        isTrial={isTrial}
        isTest={isTest}
      />
    ),
    [handleCustomerSelect, isTrial, isTest],
  );

  const keyExtractor = useCallback(
    (item: Customer) => item.customerId || `customer-${Math.random()}`,
    [],
  );

  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个客户" /> : null),
    [total],
  );

  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多客户了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无客户数据"
        searchEmptyText="未找到相关客户"
        icon="account-group"
      />
    ),
    [searchText, loading],
  );

  useFocusEffect(
    useCallback(() => {
      if (isTest) {
        // 测试模式：自动搜索测试客户
        setSearchText('北京趣淘鲜测试客户');
        setTimeout(() => {
          fetchCustomerList({ page: 1, isRefresh: true });
        }, 500);
      } else if (isTrial) {
        // 试用模式：可以预填充一些常用试用客户
        showToast('请选择需要申请试用的客户');
        fetchCustomerList({ page: 1 });
      } else {
        fetchCustomerList({ page: 1 });
      }
    }, [fetchCustomerList, isTest, isTrial]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索客户名称"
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
