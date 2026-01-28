/**
 * 租户干系人列表页面
 * 显示租户的干系人信息（甲方干系人和我方干系人）
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface StakeholderListRouteParams {
  corporationId?: string;
  id?: string;
}

/**
 * 干系人信息接口
 */
interface StakeholderInfo {
  jobTitle: string;        // 职位
  name: string;            // 姓名
  phone: string;           // 联系电话
  email?: string;          // 邮箱（仅甲方干系人有）
}

/**
 * 干系人响应数据（保留用于类型扩展）
 */
// interface StakeholderResponse {
//   partyA?: StakeholderInfo[] | string;
//   partyB?: StakeholderInfo[] | string;
// }

/**
 * 干系人卡片组件
 */
interface StakeholderCardProps {
  item: StakeholderInfo;
  type: 'customer' | 'internal';
}

function StakeholderCard({ item, type }: StakeholderCardProps) {
  const isCustomer = type === 'customer';

  return (
    <View className="bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 overflow-hidden">
      {/* 顶部区域 */}
      <View className="flex-row items-center justify-between p-4 pb-3">
        <View className="flex-1 pr-4">
          <Text className="text-base font-semibold text-text" numberOfLines={1}>
            {item.name || '—'}
          </Text>
          {item.jobTitle && (
            <View className="flex-row items-center mt-1">
              <Icon name="briefcase-outline" type="material-community" size={wp(3)} color={colors.textLight} />
              <Text className="text-sm text-textLight ml-1">{item.jobTitle}</Text>
            </View>
          )}
        </View>
        <View
          className={`px-3 py-1 rounded-full ${
            isCustomer ? 'bg-primary/15' : 'bg-success/15'
          }`}
        >
          <Text
            className={`text-xs font-medium ${
              isCustomer ? 'text-primary' : 'text-success'
            }`}
          >
            {isCustomer ? '甲方' : '我方'}
          </Text>
        </View>
      </View>

      {/* 分割线 */}
      <View className="border-t border-gray-100 mx-4" />

      {/* 联系信息 */}
      <View className="p-4 pt-3">
        {item.phone && (
          <View className="flex-row items-center mb-2">
            <Icon name="phone" type="material-community" size={wp(3.5)} color={colors.primary} />
            <Text className="text-sm text-text ml-1.5">{item.phone}</Text>
          </View>
        )}
        {item.email && (
          <View className="flex-row items-center">
            <Icon name="email-outline" type="material-community" size={wp(3.5)} color={colors.textLight} />
            <Text className="text-sm text-textLight ml-1.5" numberOfLines={1}>
              {item.email}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function StakeholderListScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as StakeholderListRouteParams | undefined;
  const corporationId = params?.corporationId || params?.id;

  const [customerSide, setCustomerSide] = useState<StakeholderInfo[]>([]);
  const [internalSide, setInternalSide] = useState<StakeholderInfo[]>([]);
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
          <Text className="text-xl font-semibold text-text ml-2">干系人管理</Text>
        </View>
      ),
    [],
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
   * 解析干系人列表（支持JSON字符串和数组）
   */
  const parseStakeholderList = useCallback((source: unknown): StakeholderInfo[] => {
    if (!source) {
      return [];
    }

    try {
      const parsed = typeof source === 'string' ? JSON.parse(source) : source;
      if (Array.isArray(parsed)) {
        return parsed as StakeholderInfo[];
      }
      return parsed ? ([parsed] as StakeholderInfo[]) : [];
    } catch (error) {
      logger.warn('解析干系人列表失败:', error);
      return [];
    }
  }, []);

  /**
   * 获取干系人列表
   */
  const fetchStakeholderList = useCallback(async () => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    try {
      setLoading(true);
      const response = await tenantApi.getCorporationStakeholder(corporationId);
      
      // 解析响应数据
      const customerSideList = parseStakeholderList(response.partyA);
      const internalSideList = parseStakeholderList(response.partyB);
      
      setCustomerSide(customerSideList);
      setInternalSide(internalSideList);
    } catch (error) {
      logger.error('获取干系人列表失败:', error);
      showToast('获取干系人列表失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [corporationId, parseStakeholderList]);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStakeholderList();
  }, [fetchStakeholderList]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchStakeholderList();
      }
    }, [fetchStakeholderList]),
  );

  /**
   * 合并数据用于FlatList渲染
   */
  const allStakeholders = useMemo(() => {
    const list: Array<{ item: StakeholderInfo; type: 'customer' | 'internal' }> = [];
    customerSide.forEach((item) => {
      list.push({ item, type: 'customer' });
    });
    internalSide.forEach((item) => {
      list.push({ item, type: 'internal' });
    });
    return list;
  }, [customerSide, internalSide]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: { item: StakeholderInfo; type: 'customer' | 'internal' } }) => (
      <StakeholderCard item={item.item} type={item.type} />
    ),
    [],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无干系人信息"
        searchEmptyText="未找到相关干系人"
        icon="account-group-outline"
      />
    ),
    [loading],
  );

  if (loading && allStakeholders.length === 0) {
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
        {/* 统计信息 */}
        {(customerSide.length > 0 || internalSide.length > 0) && (
          <View className="px-4 pt-4 pb-2">
            <View className="flex-row items-center justify-around bg-white rounded-xl p-3 shadow-sm">
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary">{customerSide.length}</Text>
                <Text className="text-xs text-textLight mt-1">甲方干系人</Text>
              </View>
              <View className="w-px h-8 bg-gray-200" />
              <View className="items-center">
                <Text className="text-2xl font-bold text-success">{internalSide.length}</Text>
                <Text className="text-xs text-textLight mt-1">我方干系人</Text>
              </View>
            </View>
          </View>
        )}

        <FlatList
          data={allStakeholders}
          keyExtractor={(item, index) => `${item.type}-${item.item.name}-${index}`}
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
