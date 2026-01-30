import { Badge, Card, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { todoApi, type ClueTodoCO, type ClueTodoCondition, type Instant } from '../../api/todo';
import GradientScreenContainer from '../../components/GradientScreenContainer';
import ListEmpty from '../../components/list/ListEmpty';
import ListFooter from '../../components/list/ListFooter';
import { goBack, useAppNavigation } from '../../navigation';
import { colors } from '../../theme';
import { logger } from '../../utils/logger';
import { showToast } from '../../utils/toast';

/**
 * 待办状态类型
 * 0-未完成，1-已完成
 */
type TodoStatus = 0 | 1;

/**
 * 待办进度类型
 * 1-即将开始，2-进行中，3-已过期
 */
type TodoProgress = 1 | 2 | 3;

/**
 * 待办筛选类型
 */
type TodoFilter = 'all' | 'pending' | 'completed';

/**
 * 将 Instant 转换为 Date 对象
 */
const instantToDate = (instant?: Instant): Date | null => {
  if (!instant || !instant.seconds) return null;
  return new Date(instant.seconds * 1000 + instant.nanos / 1000000);
};

/**
 * 格式化时间显示
 */
const formatDateTime = (instant?: Instant): string => {
  const date = instantToDate(instant);
  if (!date) return '—';
  try {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch {
    return '—';
  }
};

/**
 * 格式化相对时间（如：47秒前）
 */
const formatRelativeTime = (instant?: Instant): string => {
  const date = instantToDate(instant);
  if (!date) return '—';
  try {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} 天前`;
    if (hours > 0) return `${hours} 小时前`;
    if (minutes > 0) return `${minutes} 分钟前`;
    return `${seconds} 秒前`;
  } catch {
    return '—';
  }
};

/**
 * 获取待办状态标签
 */
const getTodoStatusLabel = (status: number, progress: number): string => {
  if (status === 1) return '已完成';
  if (progress === 1) return '即将开始';
  if (progress === 2) return '进行中';
  if (progress === 3) return '已过期';
  return '待执行的任务';
};

/**
 * 获取待办状态颜色
 */
const getTodoStatusColor = (status: number, progress: number): string => {
  if (status === 1) return colors.success;
  if (progress === 3) return colors.error;
  if (progress === 2) return colors.info;
  return colors.warning;
};

/**
 * 获取拜访形式标签
 */
const getVisitMethodLabel = (method?: number): string => {
  const map: Record<number, string> = {
    1: '电话沟通',
    2: '发邮件',
    3: '实地拜访',
    4: '微信沟通',
    99: '其他',
  };
  return method ? map[method] || '—' : '—';
};

// 自定义导航栏左侧组件
function TodoHeaderLeft() {
  return (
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
      <Text className="text-xl font-semibold text-text ml-2">待办事项</Text>
    </View>
  );
}

// 自定义导航栏右侧组件
function TodoHeaderRight() {
  return (
    <View className="flex-row items-center">
      <TouchableOpacity
        className="px-2 py-2"
        onPress={() => {
          // TODO: 实现选择/管理任务功能
          console.log('选择/管理任务');
        }}
        activeOpacity={0.7}
      >
        <Icon
          name="check-circle-outline"
          type="material-community"
          size={wp(6)}
          color={colors.text}
        />
      </TouchableOpacity>
      <TouchableOpacity
        className="py-2 ml-2"
        onPress={() => {
          // TODO: 实现切换视图功能
          console.log('切换视图');
        }}
        activeOpacity={0.7}
      >
        <Icon
          name="view-grid-outline"
          type="material-community"
          size={wp(6)}
          color={colors.text}
        />
      </TouchableOpacity>
    </View>
  );
}

// 筛选栏组件
interface FilterBarProps {
  totalCount: number;
  activeFilter: TodoFilter;
  onFilterPress: () => void;
  onCompletedPress: () => void;
  onChangeFilter: (filter: TodoFilter) => void;
}

function FilterBar({
  totalCount,
  activeFilter,
  onFilterPress,
  onCompletedPress,
  onChangeFilter,
}: FilterBarProps) {
  const filterLabels: Record<TodoFilter, string> = {
    all: '全部待办',
    pending: '未完成',
    completed: '已完成',
  };

  return (
    <Card
      containerStyle={{
        marginHorizontal: wp(4),
        marginTop: wp(2),
        marginBottom: wp(3),
        borderRadius: wp(2),
        padding: wp(3),
      }}
    >
      <View className="flex-row items-center justify-between">
        <TouchableOpacity
          className="flex-row items-center flex-1"
          onPress={onFilterPress}
          activeOpacity={0.7}
        >
          <Text className="text-base text-text mr-1">
            {filterLabels[activeFilter]}({totalCount})
          </Text>
          <Icon
            name="chevron-down"
            type="material-community"
            size={wp(4)}
            color={colors.text}
          />
        </TouchableOpacity>

        <View className="h-5 w-px bg-border mx-3" />

        <TouchableOpacity
          className="flex-row items-center"
          onPress={onCompletedPress}
          activeOpacity={0.7}
        >
          <Text className="text-base text-text mr-1">已办</Text>
          <Icon
            name="chevron-right"
            type="material-community"
            size={wp(4)}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>
    </Card>
  );
}

// 待办事项卡片组件
interface TodoCardProps {
  item: ClueTodoCO;
  onPress?: (item: ClueTodoCO) => void;
}

const TodoCard = React.memo<TodoCardProps>(({ item, onPress }) => {
  const statusLabel = getTodoStatusLabel(item.todoStatus, item.todoProgress);
  const statusColor = getTodoStatusColor(item.todoStatus, item.todoProgress);
  const relativeTime = formatRelativeTime(item.createdTime);
  const endTime = formatDateTime(item.endTime);

  // 获取发出人（优先使用创建人，否则使用归属人员工编号）
  const issuer = item.createdUser || item.belongEmployeeCode || '—';

  return (
    <Card
      containerStyle={{
        marginHorizontal: wp(4),
        marginBottom: wp(3),
        borderRadius: wp(2),
        padding: wp(4),
      }}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onPress?.(item)}
      >
        <View className="flex-row items-start justify-between mb-3">
          {/* 状态标签 */}
          <Badge
            value={statusLabel}
            badgeStyle={{
              backgroundColor: statusColor,
              paddingHorizontal: wp(3),
              paddingVertical: wp(1),
              borderRadius: wp(1.5),
            }}
            textStyle={{
              fontSize: wp(3),
              color: colors.white,
              fontWeight: '500',
            }}
          />

          {/* 时间 */}
          <Text className="text-xs text-textLight">{relativeTime}</Text>
        </View>

        {/* 任务标题 */}
        <Text className="text-lg font-bold text-text mb-4" numberOfLines={2}>
          {item.todoContent || '—'}
        </Text>

        {/* 发出人 */}
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight">发出人</Text>
          <Text className="text-sm text-text ml-2 font-medium">{issuer}</Text>
        </View>

        {/* 截止时间 */}
        {item.endTime && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight">截止时间</Text>
            <Text className="text-sm text-text ml-2 font-medium">{endTime}</Text>
          </View>
        )}

        {/* 线索品牌名称 */}
        {item.clueBrandName && (
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-textLight">品牌</Text>
            <Text className="text-sm text-text ml-2 font-medium">{item.clueBrandName}</Text>
          </View>
        )}

        {/* 拜访形式 */}
        {item.visitMethod && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight">拜访形式</Text>
            <Text className="text-sm text-text ml-2 font-medium">
              {getVisitMethodLabel(item.visitMethod)}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Card>
  );
});

TodoCard.displayName = 'TodoCard';

export default function TodoScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<ClueTodoCO[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<TodoFilter>('all');
  const [listError, setListError] = useState(false);
  const isFirstRender = useRef(true);

  const pageSize = 20;

  // 设置导航栏
  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <TodoHeaderLeft />,
      headerTitle: '',
      headerRight: () => <TodoHeaderRight />,
    });
  }, [navigation]);

  /**
   * 获取待办列表
   */
  const fetchTodoList = useMemoizedFn(async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const condition: ClueTodoCondition = {
        pageNum: page,
        pageSize,
      };

      // 根据筛选条件设置 todoStatus
      if (activeFilter === 'pending') {
        condition.todoStatus = 0; // 未完成
      } else if (activeFilter === 'completed') {
        condition.todoStatus = 1; // 已完成
      }
      // activeFilter === 'all' 时不设置 todoStatus，查询全部

      if (__DEV__) {
        logger.debug('待办列表请求参数:', condition);
      }

      const response = await todoApi.queryTodoList(condition);

      if (isRefresh || page === 1) {
        setData(response.list || []);
      } else {
        setData(prev => [...prev, ...(response.list || [])]);
      }

      setTotal(response.total || 0);
      const currentListLength =
        isRefresh || page === 1
          ? response.list?.length || 0
          : data.length + (response.list?.length || 0);
      setHasMore(currentListLength < (response.total || 0));
      setPageNum(page);
      setListError(false);
    } catch (error) {
      logger.error('获取待办列表失败:', error);
      showToast('获取待办列表失败');
      setListError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  });

  const handleRetryList = useCallback(() => {
    setListError(false);
    fetchTodoList(1, true);
  }, [fetchTodoList]);

  /**
   * 初始化加载
   */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      fetchTodoList(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * 筛选条件变化时重新加载
   */
  useEffect(() => {
    if (!isFirstRender.current) {
      setPageNum(1);
      fetchTodoList(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter]);

  /**
   * 下拉刷新
   */
  const onRefresh = useCallback(() => {
    fetchTodoList(1, true);
  }, [fetchTodoList]);

  /**
   * 加载更多
   */
  const loadMore = useCallback(() => {
    if (!hasMore || loadingMore || refreshing || loading) return;
    fetchTodoList(pageNum + 1, false);
  }, [hasMore, loadingMore, refreshing, loading, pageNum, fetchTodoList]);

  // 处理筛选点击
  const handleFilterPress = useCallback(() => {
    // TODO: 实现筛选弹窗
    console.log('打开筛选');
  }, []);

  // 处理已办点击
  const handleCompletedPress = useCallback(() => {
    // 切换到已完成筛选
    setActiveFilter(activeFilter === 'completed' ? 'all' : 'completed');
  }, [activeFilter]);

  // 处理卡片点击
  const handleCardPress = useCallback(
    (item: ClueTodoCO) => {
      navigation.navigate('TodoDetail', {
        todoId: item.id,
      });
    },
    [navigation],
  );

  // 渲染待办项
  const renderTodoItem = useCallback(
    ({ item }: { item: ClueTodoCO }) => <TodoCard item={item} onPress={handleCardPress} />,
    [handleCardPress],
  );

  // 提取 key
  const keyExtractor = useCallback((item: ClueTodoCO) => String(item.id), []);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 状态筛选 Tab */}
        <View className="px-4 pt-2 flex-row gap-2 mb-2">
          {(
            [
              { label: '全部', value: 'all' as TodoFilter },
              { label: '待办', value: 'pending' as TodoFilter },
              { label: '已完成', value: 'completed' as TodoFilter },
            ] as const
          ).map(({ label, value }) => (
            <TouchableOpacity
              key={value}
              onPress={() => setActiveFilter(value)}
              className="px-3 py-1.5 rounded-full"
              style={{
                backgroundColor: activeFilter === value ? colors.primary : colors.white,
              }}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              <Text
                className="text-sm font-medium"
                style={{ color: activeFilter === value ? colors.white : colors.text }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* 筛选栏（总数与已办入口保留） */}
        <FilterBar
          totalCount={total}
          activeFilter={activeFilter}
          onFilterPress={handleFilterPress}
          onCompletedPress={handleCompletedPress}
          onChangeFilter={setActiveFilter}
        />

        {/* 待办列表 */}
        <FlatList
          data={data}
          renderItem={renderTodoItem}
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
          ListFooterComponent={
            <ListFooter
              hasData={data.length > 0}
              hasMore={hasMore}
              loadingMore={loadingMore}
            />
          }
          ListEmptyComponent={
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
                isLoading={refreshing || loading}
                emptyText="暂无待办事项"
                icon="clipboard-text-outline"
              />
            )
          }
        />
      </View>
    </GradientScreenContainer>
  );
}
