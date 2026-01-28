import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { authorizationApi, type Authorization, type AuthorizationPageQuery, type AuthorizationRequest } from '../../../../api/authorization';
import { commonApi } from '../../../../api/common';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { getCountryList, getCountryName, isCommonDataCached } from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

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
 * 授权状态映射
 */
const authStatusMap: Record<number | string, string> = {
  1: '已授权',
  2: '过期停用',
  3: '待续期',
  4: '未授权',
  5: '过期缓冲期',
  AUTHORIZED: '已授权',
  UNAUTHORIZED: '未授权',
  PENDING: '待审核',
  PENDING_RENEWAL: '待续期',
  EXPIRED_BUFFER: '过期缓冲期',
  EXPIRED_DISABLED: '过期停用',
  REJECTED: '已撤销',
};

/**
 * 实体类型映射
 */
const entityTypeMap: Record<string, string> = {
  CORPORATION: '集团',
  SHOP: '门店',
  DC: '配送中心',
  PLATFORMMP: '平台版小程序',
  MALLS: '积分商城',
  TAXID: '税号',
};

/**
 * 区域环境映射
 */
const regionEnvMap: Record<string, string> = {
  CN: '中国',
  SEA: '东南亚',
  EU: '欧洲',
  US: '美国',
};

/**
 * 获取授权状态标签
 */
const getAuthStatusLabel = (status?: number | string): string => {
  if (status === undefined || status === null) return '—';
  return authStatusMap[status] || String(status);
};

/**
 * 获取实体类型标签
 */
const getEntityTypeLabel = (type?: string): string => {
  if (!type) return '—';
  return entityTypeMap[type] || type;
};

/**
 * 获取区域环境标签
 */
const getRegionEnvLabel = (region?: string): string => {
  if (!region) return '—';
  return regionEnvMap[region] || region;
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
 * 授权卡片组件
 */
interface AuthorizationCardProps {
  item: Authorization;
  onPress?: (item: Authorization) => void;
}

const AuthorizationCard = React.memo<AuthorizationCardProps>(({ item, onPress }) => {
  const authStatusLabel = getAuthStatusLabel(item.authStatus);
  const entityTypeLabel = getEntityTypeLabel(item.entityType);
  const regionEnvLabel = getRegionEnvLabel(item.regionEnv);
  const countryName = getCountryName(item.country, '—');

  // 根据授权状态设置颜色
  const getStatusColor = (status?: number | string): string => {
    if (status === undefined || status === null) return colors.textLight;
    const statusNum = typeof status === 'string' ? parseInt(status, 10) : status;
    const colorMap: Record<number, string> = {
      1: colors.success,      // 已授权 - 绿色
      2: colors.error,        // 过期停用 - 红色
      3: colors.warning,      // 待续期 - 橙色
      4: colors.textLight,    // 未授权 - 灰色
      5: colors.warning,      // 过期缓冲期 - 橙色
    };
    return colorMap[statusNum] || colors.textLight;
  };

  const statusColor = getStatusColor(item.authStatus);

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mx-4"
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View className="space-y-3">
        {/* 租户信息和状态 */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-text" numberOfLines={1}>
              {item.tenantName || item.tenantId || '—'}
            </Text>
            {item.tenantId && item.tenantName && (
              <Text className="text-sm text-textLight mt-1" numberOfLines={1}>
                ID: {item.tenantId}
              </Text>
            )}
          </View>
          <View
            className="px-2 py-1 rounded"
            style={{ backgroundColor: statusColor + '20' }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: statusColor }}
            >
              {authStatusLabel}
            </Text>
          </View>
        </View>

        {/* 实体信息 */}
        <View className="flex-row items-start">
          <Text className="text-sm text-textLight w-24 flex-shrink-0">实体：</Text>
          <View className="flex-1">
            <Text className="text-sm text-text" numberOfLines={1}>
              {item.entityName || item.entityId || '—'}
            </Text>
            {item.entityId && (
              <Text className="text-xs text-textLight mt-1">
                {entityTypeLabel} · ID: {item.entityId}
              </Text>
            )}
          </View>
        </View>

        {/* 产品信息 */}
        {(item.productName || item.productCode) && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">产品：</Text>
            <View className="flex-1">
              <Text className="text-sm text-text" numberOfLines={1}>
                {item.productName || '—'}
              </Text>
              {item.productCode && (
                <Text className="text-xs text-textLight mt-1">编码: {item.productCode}</Text>
              )}
            </View>
          </View>
        )}

        {/* 授权时间 */}
        {(item.authStartTime || item.authEndTime) && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">授权时间：</Text>
            <Text className="text-sm text-text flex-1">
              {item.authStartTime ? formatDateTime(item.authStartTime) : '—'} 至{' '}
              {item.authEndTime ? formatDateTime(item.authEndTime) : '—'}
            </Text>
          </View>
        )}

        {/* 剩余天数 */}
        {item.serviceDays && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">剩余天数：</Text>
            <Text className="text-sm text-text flex-1">{item.serviceDays} 天</Text>
          </View>
        )}

        {/* 区域环境 */}
        {(item.regionEnv || item.country) && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">区域：</Text>
            <Text className="text-sm text-text flex-1">
              {regionEnvLabel} {countryName !== '—' ? `· ${countryName}` : ''}
            </Text>
          </View>
        )}

        {/* 归属销售组织 */}
        {item.ownerOrg && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">归属组织：</Text>
            <Text className="text-sm text-text flex-1" numberOfLines={2}>{item.ownerOrg}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

AuthorizationCard.displayName = 'AuthorizationCard';

/**
 * 授权列表页面
 */
export default function TenantAuthListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<(Authorization | AuthorizationRequest)[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [countryOptions, setCountryOptions] = useState<Array<{ value: string; label: string }>>([]);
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
      headerTitle: '授权列表',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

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
  const fetchAuthorizationList = useCallback(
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

        const params: AuthorizationPageQuery = {
          pageNo: page,
          pageSize: PAGE_SIZE,
        };

        // 如果有搜索关键词，添加到查询参数（支持租户名称、租户ID、实体ID、订单编号、业务ID搜索）
        if (searchText.trim()) {
          // 优先作为租户名称搜索
          params.tenantName = searchText.trim();
        }

        const res = await authorizationApi.queryAuthorizationPage(params);

        // 验证响应数据格式
        if (!res || !Array.isArray(res.list)) {
          logger.warn('授权列表响应数据格式异常:', res);
          showToast('数据格式错误');
          return false;
        }

        const newData = res.list;
        const totalCount = parseTotal(res.total);

        setTotal(totalCount);
        setData(prev => (isRefresh || page === 1 ? newData : [...prev, ...newData]));
        setHasMore(newData.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);

        return true;
      } catch (error) {
        logger.error('获取授权列表失败:', error);
        showToast('获取授权列表失败');
        return false;
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [searchText],
  );

  // 更新 ref，确保始终使用最新的函数
  const fetchAuthorizationListRef = useRef<typeof fetchAuthorizationList | null>(null);
  fetchAuthorizationListRef.current = fetchAuthorizationList;

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    await fetchAuthorizationList({ page: 1, isRefresh: true });
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || loading || !hasMore || refreshing) return;

    setLoadingMore(true);
    const nextPage = pageNo + 1;
    try {
      const success = await fetchAuthorizationList({ page: nextPage });
      if (success) setPageNo(nextPage);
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
      setPageNo(1);
      setHasMore(true);
      fetchAuthorizationList({ page: 1, isRefresh: true });
    }),
    { wait: 500 },
  );

  /**
   * 处理卡片点击
   */
  const handleCardPress = useCallback(
    (item: Authorization | AuthorizationRequest) => {
      // 只处理 Authorization 类型，AuthorizationRequest 需要不同的处理
      if ('id' in item && item.id) {
        navigation.navigate('AuthorizationManagementDetail', {
          authorizationId: item.id,
          id: item.id,
        } as any);
      }
    },
    [navigation],
  );

  /**
   * 渲染授权项
   */
  const renderAuthorizationItem = useCallback(
    ({ item }: { item: Authorization | AuthorizationRequest }) => {
      // 只渲染 Authorization 类型，AuthorizationRequest 需要单独处理
      if ('taskId' in item) {
        // AuthorizationRequest 类型，暂时不渲染或使用不同的组件
        return null;
      }
      return <AuthorizationCard item={item as Authorization} onPress={handleCardPress} />;
    },
    [handleCardPress, countryOptions],
  );

  /**
   * 提取 key
   */
  const keyExtractor = useCallback((item: Authorization | AuthorizationRequest, index: number): string => {
    if ('id' in item && item.id) return String(item.id);
    if ('taskId' in item && item.taskId) return String(item.taskId);
    return `auth-${index}`;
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
   * 渲染空状态
   */
  const renderEmpty = useCallback(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={refreshing || loading}
        emptyText="暂无授权记录"
        searchEmptyText="未找到相关授权记录"
        icon="shield-check"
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
  }, [handleSearch]);

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchCountryList();
        fetchAuthorizationList({ page: 1 });
      }
    }, [fetchCountryList, fetchAuthorizationList]),
  );

  // 初始化加载（如果 useFocusEffect 未触发）
  useEffect(() => {
    if (isFirstRender.current && countryOptions.length === 0 && data.length === 0) {
      fetchCountryList();
      fetchAuthorizationList({ page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索租户名称、租户ID、实体ID、订单编号、业务ID"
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
              backgroundColor: colors.backgroundLight,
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
          renderItem={renderAuthorizationItem}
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
