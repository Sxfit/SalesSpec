import { useNavigation } from '@react-navigation/native';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { approvalApi, type ApprovalListCO, type ApprovalListQuery } from '../../../api/approval';
import { personalLeadApi, type PersonalLeadStatistics } from '../../../api/personalLead';
import { todoApi } from '../../../api/todo';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import ListEmpty from '../../../components/list/ListEmpty';
import ListFooter from '../../../components/list/ListFooter';
import { ApprovalTypeMap } from '../../../constants/ApprovalTypeOption';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

/**
 * 审批类别类型
 * 对应 taskStatus: 1-待我审批, 2-我提交的, 3-审批通过, 4-全部
 */
type ApprovalCategory = 'pending' | 'submitted' | 'approved' | 'all';

/**
 * 审批类别标签组件属性
 */
interface ApprovalCategoryTabsProps {
  active: ApprovalCategory;
  onChange: (category: ApprovalCategory) => void;
}

/**
 * 审批类别标签组件
 */
function ApprovalCategoryTabs({ active, onChange }: ApprovalCategoryTabsProps) {
  const tabs = useMemo(
    () => [
      { key: 'pending' as ApprovalCategory, label: '待我审批的' },
      { key: 'submitted' as ApprovalCategory, label: '我提交的' },
      { key: 'approved' as ApprovalCategory, label: '已审批' },
      { key: 'all' as ApprovalCategory, label: '全部' },
    ],
    [],
  );

  return (
    <View className="mb-4 mx-4">
      <View className="bg-white rounded-full p-1 flex-row items-center shadow-sm">
        {tabs.map(tab => {
          const isActive = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => onChange(tab.key)}
              className={`flex-1 rounded-full py-[2.2%] items-center justify-center flex-row ${
                isActive ? 'bg-[#FFF1EA]' : ''
              }`}
            >
              <Text
                className={`text-base font-medium ${
                  isActive ? 'text-primary font-bold' : 'text-text'
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * 审批卡片组件
 */
interface ApprovalCardProps {
  item: ApprovalListCO;
  onPress?: (item: ApprovalListCO) => void;
}

const ApprovalCard = React.memo<ApprovalCardProps>(({ item, onPress }) => {
  // 格式化时间
  const formatTime = (timeStr: string) => {
    if (!timeStr) return '—';
    try {
      const date = new Date(timeStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hours = date.getHours();
      const minutes = date.getMinutes();
      return `${month}月${day}日 ${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}`;
    } catch {
      return timeStr;
    }
  };

  /**
   * 翻译审批类型
   * 支持数字类型（枚举值）和字符串类型
   */
  const translateApprovalType = (type: string | number | null | undefined): string => {
    if (type === null || type === undefined || type === '') return '—';
    
    // 如果是数字类型，直接使用枚举映射
    if (typeof type === 'number') {
      const mapped = ApprovalTypeMap[type as keyof typeof ApprovalTypeMap];
      return mapped || String(type);
    }
    
    // 如果是字符串类型，尝试转换为数字后再查找
    const numType = Number(type);
    if (!isNaN(numType) && numType in ApprovalTypeMap) {
      const mapped = ApprovalTypeMap[numType as keyof typeof ApprovalTypeMap];
      return mapped || String(type);
    }
    
    // 如果已经是中文，直接返回
    const chineseValues = Object.values(ApprovalTypeMap);
    if (chineseValues.includes(type as string)) {
      return type as string;
    }
    
    // 否则返回原值
    return String(type);
  };

  /**
   * 翻译审批状态
   */
  const translateApprovalStatus = (status: string): string => {
    if (!status) return '—';
    
    const statusMap: Record<string, string> = {
      '0': '待审批',
      '1': '审批中',
      '2': '已通过',
      '3': '已拒绝',
      '4': '已撤回',
      'PENDING': '待审批',
      'APPROVING': '审批中',
      'APPROVED': '已通过',
      'REJECTED': '已拒绝',
      'WITHDRAWN': '已撤回',
      '待审批': '待审批',
      '审批中': '审批中',
      '已通过': '已通过',
      '已拒绝': '已拒绝',
      '已撤回': '已撤回',
    };

    return statusMap[status] || status;
  };

  // 字段配置
  const fields = [
    { label: '业务NO', value: (item as any).bizNo || '—' },
    { label: '业务ID', value: item.bizId || '—' },
    { label: '审批类型', value: translateApprovalType(item.approvalType) },
    { label: '审批单号', value: item.approvalNo || '—' },
    { label: '创建人', value: item.createdUser || '—' },
    { label: '状态', value: translateApprovalStatus(item.status) },
    { label: '当前执行人', value: item.approvalEmp || '—' },
  ];

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl px-6 py-6 mb-4 shadow-sm"
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
    >
      <View className="space-y-3">
        {fields.map((field, index) => (
          <View key={index} className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              {field.label}：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={2}>
              {field.value}
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
});

ApprovalCard.displayName = 'ApprovalCard';

/**
 * 仪表盘统计卡片
 */
function DashboardStats({
  stats,
  todoCount,
  loading,
  error,
  onRetry,
}: {
  stats: PersonalLeadStatistics | null;
  todoCount: number | null;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) {
  if (loading && !stats && todoCount === null) {
    return (
      <View className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
        <Text className="text-textLight">加载中…</Text>
      </View>
    );
  }
  if (error) {
    return (
      <TouchableOpacity
        className="mb-4 rounded-2xl bg-white p-4 shadow-sm"
        onPress={onRetry}
        activeOpacity={0.7}
      >
        <Text className="text-center text-textLight">加载失败，点击重试</Text>
      </TouchableOpacity>
    );
  }
  const total = stats?.total ?? 0;
  const pending = stats?.pending ?? 0;
  const following = stats?.following ?? 0;
  const converted = stats?.converted ?? 0;
  const todo = todoCount ?? 0;
  const items = [
    { label: '线索总数', value: total },
    { label: '待处理', value: pending },
    { label: '跟进中', value: following },
    { label: '已转化', value: converted },
    { label: '待办', value: todo },
  ];
  return (
    <View className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
      <View className="flex-row flex-wrap">
        {items.map((item, index) => (
          <View key={index} className="mb-2 w-1/3 items-center">
            <Text className="text-2xl font-semibold text-primary">{item.value}</Text>
            <Text className="text-xs text-textLight">{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * 快捷入口与待办入口
 */
function DashboardQuickActions({
  onTodo,
  onClue,
  onCustomer,
}: {
  onTodo: () => void;
  onClue: () => void;
  onCustomer: () => void;
}) {
  const actions = [
    { label: '待办事项', onPress: onTodo },
    { label: '新建线索', onPress: onClue },
    { label: '我的客户', onPress: onCustomer },
  ];
  return (
    <View className="mb-4 flex-row gap-3">
      {actions.map((a, i) => (
        <TouchableOpacity
          key={i}
          className="flex-1 rounded-xl bg-white py-3 shadow-sm"
          onPress={a.onPress}
          activeOpacity={0.7}
        >
          <Text className="text-center text-sm font-medium text-text">{a.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/**
 * 工作台主组件
 */
export default function Workbench() {
  const navigation = useNavigation();
  const [activeCategory, setActiveCategory] = useState<ApprovalCategory>('pending');

  // 仪表盘
  const [leadStats, setLeadStats] = useState<PersonalLeadStatistics | null>(null);
  const [todoCount, setTodoCount] = useState<number | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState(false);

  // 列表数据
  const [data, setData] = useState<ApprovalListCO[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const isFirstRender = useRef(true);

  /**
   * 加载仪表盘数据（线索统计、待办数量）
   */
  const fetchDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError(false);
    try {
      const [stats, todoRes] = await Promise.all([
        personalLeadApi.getStatistics().catch(() => null),
        todoApi.queryTodoList({ todoStatus: 0, pageNum: 1, pageSize: 1 }).catch(() => ({ total: 0 })),
      ]);
      setLeadStats(stats ?? null);
      const todoTotal = todoRes && typeof todoRes === 'object' && 'total' in todoRes ? (todoRes as { total?: number | string }).total : undefined;
      const totalCount =
        typeof todoTotal === 'number'
          ? todoTotal
          : typeof todoTotal === 'string'
            ? parseInt(todoTotal, 10)
            : 0;
      setTodoCount(Number.isNaN(totalCount) ? 0 : totalCount);
    } catch {
      setDashboardError(true);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleDashboardRetry = useCallback(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleTodoEntry = useCallback(() => {
    (navigation as any).navigate('MyTodoList');
  }, [navigation]);

  const handleQuickClue = useCallback(() => {
    (navigation as any).navigate('ClueOcean');
  }, [navigation]);

  const handleQuickCustomer = useCallback(() => {
    (navigation as any).navigate('Customer');
  }, [navigation]);

  /**
   * 将审批类别转换为 taskStatus
   * 对应 taskStatus: 1-待我审批, 2-我提交的, 3-审批通过, 4-全部
   */
  const categoryToTaskStatus = useCallback((category: ApprovalCategory): number => {
    const map: Record<ApprovalCategory, number> = {
      pending: 1, // 待我审批
      submitted: 2, // 我提交的
      approved: 3, // 审批通过
      all: 4, // 全部
    };
    return map[category];
  }, []);

  /**
   * 获取审批列表
   */
  const fetchApprovalList = useMemoizedFn(async (page: number = 1, isRefresh: boolean = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const query: ApprovalListQuery = {
        pageNo: page,
        pageSize,
        searchCount: true,
        sortOrder: 'desc',
        taskStatus: categoryToTaskStatus(activeCategory),
      };

      // 开发环境打印请求参数
      if (__DEV__) {
        logger.debug('审批列表请求参数:', query);
      }

      const response = await approvalApi.queryApprovalList(query);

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
      setPageNo(page);
    } catch (error) {
      logger.error('获取审批列表失败:', error);
      showToast('获取审批列表失败');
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
      fetchApprovalList(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * 类别切换时重新加载
   */
  useEffect(() => {
    if (!isFirstRender.current) {
      setPageNo(1);
      fetchApprovalList(1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  /**
   * 下拉刷新
   */
  const onRefresh = useCallback(() => {
    fetchDashboard();
    fetchApprovalList(1, true);
  }, [fetchApprovalList, fetchDashboard]);

  /**
   * 加载更多
   */
  const loadMore = useCallback(() => {
    if (!loading && !refreshing && !loadingMore && hasMore) {
      fetchApprovalList(pageNo + 1, false);
    }
  }, [loading, refreshing, loadingMore, hasMore, pageNo, fetchApprovalList]);

  /**
   * 处理类别切换
   */
  const handleCategoryChange = useCallback((category: ApprovalCategory) => {
    setActiveCategory(category);
    setPageNo(1);
  }, []);

  /**
   * 处理卡片点击
   */
  const handleCardPress = useMemoizedFn((item: ApprovalListCO) => {
    // TODO: 跳转到审批详情页
    logger.debug('点击审批项:', item);
    navigation.navigate('ApprovalDetail', { 
      approvalId: item.approvalId,
      currentTab: activeCategory, // 传递当前tab类型，用于判断是否显示操作区域
    });
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ApprovalListCO }) => <ApprovalCard item={item} onPress={handleCardPress} />,
    [handleCardPress],
  );

  /**
   * 空状态组件
   */
  const listEmptyComponent = useMemo(
    () => <ListEmpty isLoading={loading} emptyText="暂无数据" />,
    [loading],
  );

  /**
   * 底部组件
   */
  const listFooterComponent = useMemo(
    () => <ListFooter hasData={data.length > 0} hasMore={hasMore} loadingMore={loadingMore} />,
    [data.length, hasMore, loadingMore],
  );

  /**
   * 列表头部：仪表盘统计 + 快捷入口
   */
  const listHeaderComponent = useMemo(
    () => (
      <>
        <DashboardStats
          stats={leadStats}
          todoCount={todoCount}
          loading={dashboardLoading}
          error={dashboardError}
          onRetry={handleDashboardRetry}
        />
        <DashboardQuickActions
          onTodo={handleTodoEntry}
          onClue={handleQuickClue}
          onCustomer={handleQuickCustomer}
        />
      </>
    ),
    [
      leadStats,
      todoCount,
      dashboardLoading,
      dashboardError,
      handleDashboardRetry,
      handleTodoEntry,
      handleQuickClue,
      handleQuickCustomer,
    ],
  );

  // 设置导航栏
  useLayoutEffect(() => {
    navigation.setOptions({
      title: '工作台',
    });
  }, [navigation]);

  return (
    <GradientScreenContainer edges={[]}>
      <ApprovalCategoryTabs active={activeCategory} onChange={handleCategoryChange} />
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => String(item.approvalId || item.id || '')}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: wp(4), paddingBottom: wp(6) }}
        ListHeaderComponent={listHeaderComponent}
        ListEmptyComponent={listEmptyComponent}
        ListFooterComponent={listFooterComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.2}
      />
    </GradientScreenContainer>
  );
}
