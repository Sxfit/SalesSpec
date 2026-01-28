/**
 * 租户列表页面
 * 提供租户的查询、列表展示功能
 * 支持高级筛选功能和组合搜索
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar, SpeedDial } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Customer, tenantApi, type Corporation, type CorporationListQuery } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import TenantFilter from '../../../../components/TenantFilter';
import { ListFooter, ListHeader } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { processDateTimeFields } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import CorporationCard from './components/CorporationCard';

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
 * 搜索模式枚举
 */
enum SearchMode {
  CORPORATION_NAME = 'corporationName', // 租户名称
  OM_ID = 'omId', // 租户ID
  CUSTOMER_NAME = 'customerName', // 归属客户
}

/**
 * 搜索模式选项
 */
const SEARCH_MODE_OPTIONS = [
  { label: '租户名称', value: SearchMode.CORPORATION_NAME },
  { label: '租户ID', value: SearchMode.OM_ID },
  { label: '归属客户', value: SearchMode.CUSTOMER_NAME },
];

/**
 * 筛选数据类型
 */
interface FilterData {
  region?: string;
  serviceType?: number;
  primaryCountry?: string;
  salerOrgId?: number;
  enableStatus?: number;
}

/**
 * 租户列表页面
 */
export default function TenantMainList() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<Corporation[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>(SearchMode.CORPORATION_NAME);
  const [showSearchModeSelector, setShowSearchModeSelector] = useState(false);
  const isFirstRender = useRef(true);
  const [open, setOpen] = useState(false);
  // 高级筛选相关状态
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<FilterData>({});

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
      headerTitle: '租户列表',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setShowFilter(true)}
          style={{ marginRight: wp(4) }}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <View className="relative">
            <Icon name="filter" type="antdesign" size={wp(5.5)} color={colors.text} />
            {Object.keys(filters).length > 0 && (
              <View className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </View>
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, filters]);

  /**
   * 获取租户列表
   */
  const fetchCorporationList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: CorporationListQuery = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 添加搜索参数（根据搜索模式）
        if (searchText.trim()) {
          // 根据搜索模式映射到对应的查询字段
          switch (searchMode) {
            case SearchMode.CORPORATION_NAME:
              params.corporationName = searchText.trim();
              break;
            case SearchMode.OM_ID:
              params.corporationId = searchText.trim();
              break;
            case SearchMode.CUSTOMER_NAME:
              params.customerId = searchText.trim();
              break;
          }
        }

        // 添加高级筛选参数
        if (filters.region) {
          params.region = filters.region;
        }
        if (filters.serviceType) {
          params.serviceType = filters.serviceType;
        }
        if (filters.primaryCountry) {
          params.primaryCountry = filters.primaryCountry;
        }
        if (filters.salerOrgId) {
          params.salerOrgId = filters.salerOrgId;
        }
        if (filters.enableStatus) {
          params.enableStatus = filters.enableStatus;
        }

        const cacheKey = page === 1 ? `corporation-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: Corporation[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        const response = await tenantApi.getCorporationList(params);

        // API 客户端已处理最外层，直接返回 data 部分
        const list = Array.isArray(response.list) ? response.list : [];
        const totalCount = parseTotal(response.page?.total || 0);

        // 处理数据映射
        const mappedList: Corporation[] = list.map(item => {
          const processed = processDateTimeFields(item, ['createdTime']);
          return {
            ...processed,
            corporationName: (processed.corporationName || processed.name || '') as string,
            corporationCode: (processed.corporationCode || processed.code || '') as string,
          };
        });

        if (isRefresh || page === 1) {
          setData(mappedList);
        } else {
          setData(prev => [...prev, ...mappedList]);
        }

        setTotal(totalCount);
        setHasMore(mappedList.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list: mappedList, total: totalCount }, 5 * 60 * 1000);
        }

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取租户列表失败:', error);
        showToast('获取租户列表失败');
        return false;
      }
    },
  );

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchCorporationList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchCorporationList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchCorporationList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  /**
   * 应用筛选条件
   */
  const handleApplyFilters = useMemoizedFn((newFilters: FilterData) => {
    setFilters(newFilters);
    setPageNum(1);
    fetchCorporationList({ page: 1, isRefresh: true });
    const filterCount = Object.keys(newFilters).length;
    showToast(`已应用 ${filterCount} 个筛选条件`);
  });

  /**
   * 清除所有筛选条件
   */
  const handleClearFilters = useMemoizedFn(() => {
    setFilters({});
    setPageNum(1);
    fetchCorporationList({ page: 1, isRefresh: true });
    showToast('已清除所有筛选条件');
  });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText, searchMode]);

  /**
   * 切换搜索模式
   */
  const handleSelectSearchMode = useMemoizedFn((mode: SearchMode) => {
    setSearchMode(mode);
    setShowSearchModeSelector(false);
    // 切换模式后重新搜索
    setPageNum(1);
    fetchCorporationList({ page: 1, isRefresh: true });
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: Corporation }) => (
      <CorporationCard
        item={item}
        onPress={() => {
          navigation.navigate('TenantDetail', {
            corporationId: item.id,
            id: item.id,
          });
        }}
      />
    ),
    [navigation],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback(
    (item: Corporation) => item.id || `corporation-${Math.random()}`,
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个租户" /> : null),
    [total],
  );

  /**
   * 渲染列表底部
   */
  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多租户了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 获取当前搜索模式的标签
   */
  const getSearchModeLabel = useMemo(() => {
    const option = SEARCH_MODE_OPTIONS.find(opt => opt.value === searchMode);
    return option?.label || '租户名称';
  }, [searchMode]);

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(() => {
    // 如果有筛选条件，显示筛选空状态
    if (Object.keys(filters).length > 0 || searchText.trim()) {
      return (
        <View className="flex-1 items-center justify-center py-16 px-8">
          <View className="items-center">
            <Icon name="filter" type="antdesign" size={wp(16)} color={colors.textLight} />
            <Text className="text-textLight mt-4 text-center text-lg">未找到匹配的租户</Text>
            <Text className="text-textLight/60 text-sm text-center mt-2">
              试试调整筛选条件或搜索关键词
            </Text>
            <View className="flex-row mt-6">
              <TouchableOpacity
                onPress={() => {
                  setSearchText('');
                  handleClearFilters();
                }}
                className="bg-gray-100 px-6 py-3 rounded-2xl mr-3"
              >
                <Text className="text-text font-medium">清除全部</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }

    // 无筛选条件时的空状态
    return (
      <View className="flex-1 items-center justify-center py-16 px-8">
        <View className="items-center">
          <Icon
            name="office-building-outline"
            type="material-community"
            size={wp(16)}
            color={colors.textLight}
          />
          <Text className="text-textLight mt-4 text-center text-lg">暂无租户</Text>
          <Text className="text-textLight/60 text-sm text-center mt-2">
            点击右下角按钮开始创建租户
          </Text>
        </View>
      </View>
    );
  }, [searchText, filters, handleClearFilters]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchCorporationList({ page: 1, isRefresh: true });
      }
    }, [fetchCorporationList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏区域 */}
        <View className="px-4 pt-2 pb-2 bg-white">
          {/* 搜索栏和筛选按钮 */}
          <View className="flex-row items-center">
            {/* 搜索模式选择器 */}
            <TouchableOpacity
              onPress={() => setShowSearchModeSelector(true)}
              className="flex-row items-center bg-gray-100 rounded-l-xl px-3 py-3.5"
              accessibilityRole="button"
              accessibilityLabel={`搜索模式：${getSearchModeLabel}`}
            >
              <Text className="text-sm text-text mr-1">{getSearchModeLabel}</Text>
              <Icon name="chevron-down" type="entypo" size={wp(3)} color={colors.textLight} />
            </TouchableOpacity>

            {/* 搜索输入框 */}
            <View className="flex-1">
              <SearchBar
                placeholder={`搜索${getSearchModeLabel}`}
                onChangeText={setSearchText}
                value={searchText}
                platform="default"
                containerStyle={{
                  backgroundColor: 'transparent',
                  borderTopWidth: 0,
                  borderBottomWidth: 0,
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                  marginLeft: -1,
                }}
                inputContainerStyle={{
                  backgroundColor: colors.white,
                  borderRadius: 0,
                  borderTopRightRadius: wp(2),
                  borderBottomRightRadius: wp(2),
                  paddingVertical: 0,
                  borderWidth: wp(0.5),
                  borderColor: '#E5E5E5',
                }}
                searchIcon={{ size: wp(5) }}
                clearIcon={{ size: wp(5) }}
                onClear={() => {
                  setSearchText('');
                }}
              />
            </View>
          </View>

          {/* 筛选条件显示 */}
          {Object.keys(filters).length > 0 && (
            <View className="flex-row items-center mt-2 flex-wrap">
              <Text className="text-sm text-textLight mr-2">筛选:</Text>
              {filters.region && (
                <View className="bg-primary/10 rounded-full px-2 py-1 mr-2 mb-1">
                  <Text className="text-xs text-primary">区域</Text>
                </View>
              )}
              {filters.serviceType && (
                <View className="bg-primary/10 rounded-full px-2 py-1 mr-2 mb-1">
                  <Text className="text-xs text-primary">服务类型</Text>
                </View>
              )}
              {filters.primaryCountry && (
                <View className="bg-primary/10 rounded-full px-2 py-1 mr-2 mb-1">
                  <Text className="text-xs text-primary">国家</Text>
                </View>
              )}
              {filters.enableStatus && (
                <View className="bg-primary/10 rounded-full px-2 py-1 mr-2 mb-1">
                  <Text className="text-xs text-primary">状态</Text>
                </View>
              )}
              {filters.salerOrgId && (
                <View className="bg-primary/10 rounded-full px-2 py-1 mr-2 mb-1">
                  <Text className="text-xs text-primary">销售组织</Text>
                </View>
              )}
              <TouchableOpacity onPress={handleClearFilters} className="ml-2 mb-1">
                <Text className="text-xs text-gray-500">清除</Text>
              </TouchableOpacity>
            </View>
          )}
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
        </View>

        {/* 悬浮操作按钮 */}
        <SpeedDial
          isOpen={open}
          icon={{ name: 'plus', type: 'material-community', color: '#fff' }}
          openIcon={{ name: 'close', type: 'material-community', color: '#fff' }}
          onOpen={() => setOpen(!open)}
          onClose={() => setOpen(!open)}
        >
          <SpeedDial.Action
            icon={{ name: 'domain-plus', type: 'material-community', color: '#fff' }}
            title="开通租户"
            titleStyle={{ fontSize: wp(3.5) }}
            buttonStyle={{ backgroundColor: colors.primary }}
            onPress={() => {
              setOpen(false);
              // TODO: 开通租户先选择客户，然后选择订单，然后选择商品
              setTimeout(() => {
                navigation.navigate('OpenCustomerSelector', {
                  onSelect: (customer: Customer) => {
                    navigation.navigate('OpenOrderProductSelector', {
                      customerId: customer.customerId,
                      onSelect: (orderData: any) => {
                        // 跳转到商品选择页面
                        navigation.navigate('OpenProductSelector', {
                          orderId: orderData.orderId,
                          onSelect: (
                            selected: Array<{ productId: string; authorizedQuantity: number }>,
                          ) => {
                            // 加载商品详情并更新已选列表
                            navigation.navigate('CorporationForm', {
                              customerId: customer.customerId,
                              customer,
                              orderId: orderData.orderId,
                              orderNo: orderData.orderNo,
                              order: orderData.order,
                              products: selected,
                              onSuccess: () => {
                                onRefresh();
                                showToast('租户开通成功');
                              },
                            });
                          },
                        });
                      },
                    });
                  },
                });
              }, 300);
            }}
          />
          <SpeedDial.Action
            icon={{ name: 'clock-outline', type: 'material-community', color: '#fff' }}
            title="申请试用"
            titleStyle={{ fontSize: wp(3.5) }}
            buttonStyle={{ backgroundColor: colors.success }}
            onPress={() => {
              setOpen(false);
              // showToast('正在跳转到客户选择页面（试用）');
              setTimeout(() => {
                navigation.navigate('CustomerSelector', {
                  isTrial: true,
                  onSelect: (customer: any) => {
                    navigation.navigate('CorporationForm', {
                      customerId: customer.customerId,
                      customer,
                      isTrial: true,
                      onSuccess: () => {
                        onRefresh();
                        showToast('试用申请提交成功');
                      },
                    });
                  },
                });
              }, 300);
            }}
          />
          <SpeedDial.Action
            icon={{ name: 'test-tube', type: 'material-community', color: '#fff' }}
            title="申请测试"
            titleStyle={{ fontSize: wp(3.5) }}
            buttonStyle={{ backgroundColor: colors.warning }}
            onPress={() => {
              setOpen(false);
              // showToast('正在跳转到客户选择页面（测试）');
              setTimeout(() => {
                navigation.navigate('CustomerSelector', {
                  isTest: true,
                  onSelect: (customer: any) => {
                    navigation.navigate('CorporationForm', {
                      customerId: customer.customerId,
                      customer,
                      isTest: true,
                      onSuccess: () => {
                        onRefresh();
                        showToast('测试申请提交成功');
                      },
                    });
                  },
                });
              }, 300);
            }}
          />
        </SpeedDial>

        {/* 搜索模式选择弹窗 */}
        <Modal
          visible={showSearchModeSelector}
          transparent
          animationType="fade"
          onRequestClose={() => setShowSearchModeSelector(false)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/30"
            activeOpacity={1}
            onPress={() => setShowSearchModeSelector(false)}
          >
            <View className="absolute top-24 left-4 right-4 bg-white rounded-xl overflow-hidden shadow-lg">
              {SEARCH_MODE_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.value}
                  className={`flex-row items-center justify-between px-4 py-3 ${
                    option.value === searchMode ? 'bg-primary/10' : ''
                  }`}
                  onPress={() => handleSelectSearchMode(option.value as SearchMode)}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                >
                  <Text
                    className={`text-base ${
                      option.value === searchMode ? 'text-primary font-medium' : 'text-text'
                    }`}
                  >
                    {option.label}
                  </Text>
                  {option.value === searchMode && (
                    <Icon name="check" type="antdesign" size={wp(4)} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>

        {/* 高级筛选组件 */}
        <TenantFilter
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          onApply={handleApplyFilters}
          initialFilters={filters}
        />
      </View>
    </GradientScreenContainer>
  );
}
