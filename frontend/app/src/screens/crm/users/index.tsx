/**
 * 用户管理页面
 * 提供用户的查询、列表展示、筛选、编辑、删除功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, Modal, Picker } from '@ant-design/react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import {
  ListEmpty,
  ListFooter,
  ListHeader,
} from '../../../components/list';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { memoryCache } from '../../../utils/cache';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import UserCard from './components/UserCard';
import FilterDrawer from './components/FilterDrawer';

/**
 * 常量定义
 */
const PAGE_SIZE = 10;

/**
 * 筛选条件
 */
interface FilterParams {
  keyword?: string;
  name?: string;
  mobile?: string;
  email?: string;
}

/**
 * 用户管理页面
 */
export default function UsersScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<UserEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<FilterParams>({});
  const [listError, setListError] = useState(false);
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
          <Icon
            name="left"
            type="antdesign"
            size={wp(6)}
            color={colors.text}
          />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '用户管理',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setFilterVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter"
            type="material-community"
            size={wp(5.5)}
            color={hasActiveFilters() ? colors.primary : colors.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, filters]);

  /**
   * 判断是否有激活的筛选条件
   */
  const hasActiveFilters = (): boolean => {
    return !!(filters.name || filters.mobile || filters.email);
  };

  /**
   * 获取用户列表
   */
  const fetchUserList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params: Record<string, unknown> = {
          pageNum: page,
          pageSize: PAGE_SIZE,
        };

        // 关键词搜索
        if (searchText.trim()) {
          params.name = searchText.trim();
        }

        // 高级筛选条件
        if (filters.name) {
          params.name = filters.name;
        }
        if (filters.mobile) {
          params.mobile = filters.mobile;
        }
        if (filters.email) {
          params.email = filters.email;
        }

        const cacheKey = page === 1 ? `user-list:${JSON.stringify(params)}` : null;

        // 尝试从缓存获取
        if (cacheKey && !isRefresh) {
          const cached = memoryCache.get<{ list: UserEntity[]; total: number }>(cacheKey);
          if (cached) {
            setData(cached.list);
            setTotal(cached.total);
            setHasMore(cached.list.length < cached.total);
            setPageNum(page);
            setLoading(false);
            return true;
          }
        }

        // TODO: 调用实际 API
        // const res = await apiSdk.users.findMany(params, { setLoading });

        // 模拟数据
        const mockList: UserEntity[] = [];
        const totalCount = 5;

        const list = mockList;
        const count = totalCount;

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData((prev) => [...prev, ...list]);
        }

        setTotal(count);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < count);
        setPageNum(page);

        // 缓存第一页数据
        if (cacheKey && page === 1) {
          memoryCache.set(cacheKey, { list, total: count }, 5 * 60 * 1000);
        }

        setLoading(false);
        return true;
      } catch (error) {
        logger.error('获取用户列表失败:', error);
        showToast('获取用户列表失败');
        setListError(true);
        setLoading(false);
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
    await fetchUserList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  /**
   * 加载更多
   */
  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchUserList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  /**
   * 搜索处理（防抖）
   */
  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchUserList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  /**
   * 应用筛选
   */
  const applyFilters = useMemoizedFn((newFilters: FilterParams) => {
    setFilters(newFilters);
    setFilterVisible(false);
    setPageNum(1);
    fetchUserList({ page: 1, isRefresh: true });
  });

  /**
   * 重置筛选
   */
  const resetFilters = useMemoizedFn(() => {
    setFilters({});
    setFilterVisible(false);
    setPageNum(1);
    fetchUserList({ page: 1, isRefresh: true });
  });

  /**
   * 查看详情
   */
  const handleView = useMemoizedFn((item: UserEntity) => {
    // TODO: 导航到详情页面
    // navigation.navigate('UserDetail', { userId: item.id });
    showToast('查看详情功能开发中');
  });

  /**
   * 编辑用户
   */
  const handleEdit = useMemoizedFn((item: UserEntity) => {
    // TODO: 导航到编辑页面
    // navigation.navigate('UserForm', { userId: item.id, user: item });
    showToast('编辑功能开发中');
  });

  /**
   * 添加用户
   */
  const handleAdd = useMemoizedFn(() => {
    // TODO: 导航到新增页面
    // navigation.navigate('UserForm');
    showToast('新增功能开发中');
  });

  /**
   * 删除用户
   */
  const handleDelete = useMemoizedFn(async (item: UserEntity) => {
    Alert.alert(
      '删除用户',
      `确定要删除用户 "${item.name || '未知用户'}" 吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // TODO: 调用实际 API
              // await apiSdk.users.remove(item.id, { setLoading, successTip: '删除成功！' });
              showToast('已删除');
              await fetchUserList({ page: 1, isRefresh: true });
            } catch (error) {
              logger.error('删除用户失败:', error);
              showToast('操作失败');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  });

  // 监听搜索文本变化
  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: UserEntity }) => (
      <UserCard
        item={item}
        onPress={() => handleView(item)}
        onEdit={() => handleEdit(item)}
        onDelete={() => handleDelete(item)}
      />
    ),
    [handleView, handleEdit, handleDelete],
  );

  /**
   * 提取key
   */
  const keyExtractor = useCallback(
    (item: UserEntity) => item.id || `user-${Math.random()}`,
    [],
  );

  /**
   * 渲染列表头部
   */
  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个用户" /> : null),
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
        noMoreText="没有更多用户了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () =>
      listError ? (
        <TouchableOpacity className="py-8 items-center" onPress={onRefresh} activeOpacity={0.7}>
          <Text className="text-textLight">加载失败，点击重试</Text>
        </TouchableOpacity>
      ) : (
        <ListEmpty
          searchText={searchText}
          isLoading={loading}
          emptyText="暂无用户"
          searchEmptyText="未找到相关用户"
          icon="user"
        />
      ),
    [searchText, loading, listError, onRefresh],
  );

  // 页面获得焦点时加载初始数据
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        fetchUserList({ page: 1, isRefresh: true });
      }
    }, [fetchUserList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 筛选标签 */}
        {hasActiveFilters() && (
          <View className="flex-row flex-wrap px-4 py-2 gap-2">
            {filters.name && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">姓名: {filters.name}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, name: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.mobile && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">手机: {filters.mobile}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, mobile: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
            {filters.email && (
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1">
                <Text className="text-xs text-primary">邮箱: {filters.email}</Text>
                <TouchableOpacity onPress={() => applyFilters({ ...filters, email: undefined })}>
                  <Icon name="close" size={12} color={colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* 搜索栏 */}
        <View className="px-4 pt-2 pb-2">
          <SearchBar
            placeholder="搜索用户姓名"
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
            searchIcon={{ size: wp(4) }}
            clearIcon={{ size: wp(4) }}
          />
        </View>

        {/* 新增按钮 */}
        <View className="px-4 pb-2">
          <TouchableOpacity
            className="bg-primary rounded-lg py-2 flex-row items-center justify-center"
            onPress={handleAdd}
            accessibilityRole="button"
          >
            <Icon name="plus" type="antdesign" size={wp(4)} color={colors.white} />
            <Text className="text-white font-medium ml-2">新增用户</Text>
          </TouchableOpacity>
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

        {/* 筛选抽屉 */}
        <FilterDrawer
          visible={filterVisible}
          filters={filters}
          onClose={() => setFilterVisible(false)}
          onApply={applyFilters}
          onReset={resetFilters}
        />
      </View>
    </GradientScreenContainer>
  );
}

/**
 * 用户实体（临时定义，实际应从 API 类型导入）
 */
interface UserEntity {
  id: string;
  name?: string;
  mobile?: string;
  email?: string;
  age?: number;
  createdAt?: string;
  updatedAt?: string;
}
