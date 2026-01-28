/**
 * 关联租户列表页面
 * 显示与指定客户关联的所有租户
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi, type Corporation } from '../../../../api/tenant';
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
import CorporationCard from './components/CorporationCard';

interface AssociatedTenantListRouteParams {
  customerId?: string;
  customerName?: string;
  corporationId?: string;
}

const PAGE_SIZE = 20;

export default function AssociatedTenantListScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as AssociatedTenantListRouteParams | undefined;
  const customerId = params?.customerId;
  const customerName = params?.customerName;
  const corporationId = params?.corporationId;

  const [data, setData] = useState<Corporation[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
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
          <View className="ml-2">
            <Text className="text-xl font-semibold text-text">
              {customerName ? `关联租户 - ${customerName}` : '关联租户'}
            </Text>
          </View>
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
   * 获取关联租户列表
   */
  const fetchAssociatedTenantList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      if (!customerId) {
        showToast('客户ID不存在');
        return false;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (page > 1) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const query = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          customerId,
          ...(corporationId && { corporationId }),
        };

        const response = await tenantApi.getCorporationList(query);

        // 处理响应格式：{ page: { pageNo, pageSize, total, pageCount }, list: Corporation[] }
        const list = response.list || [];
        const totalCount = typeof response.page?.total === 'string' 
          ? parseInt(response.page.total, 10) 
          : (response.page?.total || 0);

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData((prev) => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length === PAGE_SIZE && (page * PAGE_SIZE) < totalCount);
        setPageNum(page);

        return true;
      } catch (error) {
        logger.error('获取关联租户列表失败:', error);
        showToast('获取关联租户列表失败');
        return false;
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
  );

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setPageNum(1);
    setHasMore(true);
    fetchAssociatedTenantList({ page: 1, isRefresh: true });
  }, [fetchAssociatedTenantList]);

  /**
   * 加载更多
   */
  const onEndReached = useCallback(() => {
    if (!hasMore || loadingMore || loading) return;
    fetchAssociatedTenantList({ page: pageNum + 1 });
  }, [hasMore, loadingMore, loading, pageNum, fetchAssociatedTenantList]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchAssociatedTenantList({ page: 1 });
      }
    }, [fetchAssociatedTenantList]),
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: Corporation }) => (
      <CorporationCard
        item={item}
        onPress={() => {
          navigation.navigate('TenantDetail', {
            corporationId: item.id || item.omId,
          } as any);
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
        emptyText="暂无关联租户"
        searchEmptyText="未找到相关租户"
        icon="account-group-outline"
      />
    ),
    [loading],
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <FlatList
          data={data}
          keyExtractor={(item, index) => item.id || item.omId || `tenant-${index}`}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          ListHeaderComponent={<ListHeader total={total} />}
          ListFooterComponent={
            <ListFooter
              hasData={data.length > 0}
              hasMore={hasMore}
              loadingMore={loadingMore}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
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
