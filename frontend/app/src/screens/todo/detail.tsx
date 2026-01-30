import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { todoApi, type ClueTodoCO, type CompleteTodoParams, type Instant } from '../../api/todo';
import GradientScreenContainer from '../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../navigation';
import { colors } from '../../theme';
import { logger } from '../../utils/logger';
import { showToast } from '../../utils/toast';

interface TodoDetailRouteParams {
  todoId?: string | number;
  id?: string | number;
}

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
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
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
  return '待执行';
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

/**
 * 获取合作意向标签
 */
const getCooperationIntentLabel = (intent?: number): string => {
  const map: Record<number, string> = {
    1: '高',
    2: '中',
    3: '低',
    4: '无',
  };
  return intent ? map[intent] || '—' : '—';
};

/**
 * 获取销售阶段标签
 */
const getSalesStageLabel = (stage?: number): string => {
  const map: Record<number, string> = {
    1: '初步接触',
    2: '需求确认',
    3: '方案报价',
    4: '商务谈判',
    5: '合同签署',
    6: '实施交付',
  };
  return stage ? map[stage] || '—' : '—';
};

/**
 * 待办详情头部组件
 */
const TodoDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">待办详情</Text>
  </View>
));

TodoDetailHeaderLeft.displayName = 'TodoDetailHeaderLeft';

/**
 * 信息项组件
 */
interface InfoItemProps {
  label: string;
  value: string | number | null | undefined;
  flex?: boolean;
}

const InfoItem = React.memo<InfoItemProps>(({ label, value, flex = false }) => {
  const displayValue = value !== null && value !== undefined ? String(value) : '—';
  return (
    <View className={`mb-3 ${flex ? 'flex-1' : ''}`}>
      <Text className="text-sm text-textLight mb-1">{label}</Text>
      <Text className="text-sm text-text" numberOfLines={3}>
        {displayValue}
      </Text>
    </View>
  );
});

InfoItem.displayName = 'InfoItem';

/**
 * 待办详情页面
 */
export default function TodoDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as TodoDetailRouteParams | undefined;
  const todoId = params?.todoId || params?.id;

  const [todoDetail, setTodoDetail] = useState<ClueTodoCO | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const [completing, setCompleting] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <TodoDetailHeaderLeft />,
      headerTitle: '',
    });
  }, [navigation]);

  /**
   * 获取待办详情
   * 通过列表接口查询并匹配 id
   */
  const fetchTodoDetail = useCallback(async () => {
    if (!todoId) {
      showToast('待办ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      setDetailError(false);
      const response = await todoApi.queryTodoList({
        pageNum: 1,
        pageSize: 100,
      });

      const todo = response.list?.find(item => item.id === Number(todoId));
      if (todo) {
        setTodoDetail(todo);
      } else {
        setTodoDetail(null);
      }
    } catch (error) {
      logger.error('获取待办详情失败:', error);
      showToast('获取待办详情失败');
      setDetailError(true);
      setTodoDetail(null);
    } finally {
      setLoading(false);
    }
  }, [todoId]);

  /**
   * 标记完成
   */
  const handleComplete = useCallback(async () => {
    if (!todoId || !todoDetail) return;
    if (todoDetail.todoStatus === 1) {
      showToast('该待办已完成');
      return;
    }

    setCompleting(true);
    try {
      const params: CompleteTodoParams = {};
      if (todoDetail.visitDetails) params.visitDetails = todoDetail.visitDetails;
      if (todoDetail.cooperationIntent != null) params.cooperationIntent = String(todoDetail.cooperationIntent);
      if (todoDetail.salesStage != null) params.salesStage = String(todoDetail.salesStage);
      await todoApi.completeTodo(Number(todoId), params);
      showToast('已标记完成');
      await fetchTodoDetail();
    } catch (error) {
      logger.error('标记完成失败:', error);
      showToast('标记完成失败，请重试');
    } finally {
      setCompleting(false);
    }
  }, [todoId, todoDetail, fetchTodoDetail]);

  useMount(() => {
    fetchTodoDetail();
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据或加载失败状态
  if (!todoDetail && !loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          {detailError ? (
            <>
              <Text className="text-textLight text-center mb-4">加载失败，请重试</Text>
              <TouchableOpacity
                onPress={fetchTodoDetail}
                className="px-6 py-3 rounded-lg"
                style={{ backgroundColor: colors.primary }}
                activeOpacity={0.8}
              >
                <Text className="text-white font-medium">重试</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Icon
                name="alert-circle-outline"
                type="material-community"
                size={wp(15)}
                color={colors.textLight}
              />
              <Text className="mt-4 text-base text-textLight">待办信息不存在</Text>
              <TouchableOpacity
                className="mt-4 bg-primary px-6 py-2 rounded"
                onPress={() => goBack()}
              >
                <Text className="text-white text-base">返回</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </GradientScreenContainer>
    );
  }

  const statusLabel = getTodoStatusLabel(todoDetail.todoStatus, todoDetail.todoProgress);
  const statusColor = getTodoStatusColor(todoDetail.todoStatus, todoDetail.todoProgress);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-semibold text-text">基本信息</Text>
              <View
                style={{
                  backgroundColor: statusColor,
                  paddingHorizontal: wp(3),
                  paddingVertical: wp(1),
                  borderRadius: wp(1.5),
                }}
              >
                <Text
                  style={{
                    fontSize: wp(3),
                    color: colors.white,
                    fontWeight: '500',
                  }}
                >
                  {statusLabel}
                </Text>
              </View>
            </View>

            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <InfoItem label="待办内容" value={todoDetail.todoContent} />
              </View>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="创建人" value={todoDetail.createdUser} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="创建时间" value={formatDateTime(todoDetail.createdTime)} />
              </View>
            </View>

            {todoDetail.updatedUser && (
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  <InfoItem label="更新人" value={todoDetail.updatedUser} />
                </View>
                <View className="flex-1 ml-2">
                  <InfoItem label="更新时间" value={formatDateTime(todoDetail.updatedTime)} />
                </View>
              </View>
            )}
          </View>

          {/* 标记完成（仅未完成时显示） */}
          {todoDetail.todoStatus !== 1 && (
            <View className="mb-4">
              <TouchableOpacity
                onPress={handleComplete}
                disabled={completing}
                className="py-3 rounded-xl items-center"
                style={{ backgroundColor: colors.primary }}
                activeOpacity={0.8}
              >
                {completing ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Text className="text-white font-medium">标记完成</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* 时间信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">时间信息</Text>
            </View>

            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="开始时间" value={formatDateTime(todoDetail.startTime)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="结束时间" value={formatDateTime(todoDetail.endTime)} />
              </View>
            </View>

            {todoDetail.visitTime && (
              <View className="flex-row">
                <View className="flex-1">
                  <InfoItem label="拜访时间" value={formatDateTime(todoDetail.visitTime)} />
                </View>
              </View>
            )}
          </View>

          {/* 线索信息卡片 */}
          {(todoDetail.clueBrandName || todoDetail.clueId || todoDetail.companyName || todoDetail.contactName || todoDetail.contactPhone) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">线索信息</Text>
              </View>

              {todoDetail.clueBrandName && (
                <View className="flex-row">
                  <View className="flex-1">
                    <InfoItem label="品牌名称" value={todoDetail.clueBrandName} />
                  </View>
                </View>
              )}

              <View className="flex-row">
                {todoDetail.clueId && (
                  <View className="flex-1 mr-2">
                    <InfoItem label="线索ID" value={String(todoDetail.clueId)} />
                  </View>
                )}
                {todoDetail.companyName && (
                  <View className="flex-1 ml-2">
                    <InfoItem label="公司名称" value={todoDetail.companyName} />
                  </View>
                )}
              </View>

              <View className="flex-row">
                {todoDetail.contactName && (
                  <View className="flex-1 mr-2">
                    <InfoItem label="联系人" value={todoDetail.contactName} />
                  </View>
                )}
                {todoDetail.contactPhone && (
                  <View className="flex-1 ml-2">
                    <InfoItem label="联系电话" value={todoDetail.contactPhone} />
                  </View>
                )}
              </View>
            </View>
          )}

          {/* 拜访信息卡片 */}
          {(todoDetail.visitMethod || todoDetail.visitDetails) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">拜访信息</Text>
              </View>

              {todoDetail.visitMethod && (
                <View className="mb-3">
                  <InfoItem label="拜访形式" value={getVisitMethodLabel(todoDetail.visitMethod)} />
                </View>
              )}

              {todoDetail.visitDetails && (
                <View className="mb-3">
                  <InfoItem label="拜访详情" value={todoDetail.visitDetails} />
                </View>
              )}
            </View>
          )}

          {/* 销售信息卡片 */}
          {(todoDetail.cooperationIntent || todoDetail.salesStage) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">销售信息</Text>
              </View>

              <View className="flex-row">
                {todoDetail.cooperationIntent && (
                  <View className="flex-1 mr-2">
                    <InfoItem label="合作意向" value={getCooperationIntentLabel(todoDetail.cooperationIntent)} />
                  </View>
                )}
                {todoDetail.salesStage && (
                  <View className="flex-1 ml-2">
                    <InfoItem label="销售阶段" value={getSalesStageLabel(todoDetail.salesStage)} />
                  </View>
                )}
              </View>
            </View>
          )}

          {/* 参与人信息卡片 */}
          {todoDetail.participantsEmployeeList && todoDetail.participantsEmployeeList.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">参与人</Text>
              </View>

              {todoDetail.participantsEmployeeList.map((employee, index) => (
                <View key={index} className="mb-3 last:mb-0">
                  <View className="flex-row">
                    <View className="flex-1 mr-2">
                      <InfoItem label="姓名" value={employee.name} />
                    </View>
                    <View className="flex-1 ml-2">
                      <InfoItem label="员工编号" value={employee.code} />
                    </View>
                  </View>
                  {employee.organizationName && (
                    <View className="flex-row">
                      <View className="flex-1">
                        <InfoItem label="组织" value={employee.organizationName} />
                      </View>
                    </View>
                  )}
                  {employee.email && (
                    <View className="flex-row">
                      <View className="flex-1">
                        <InfoItem label="邮箱" value={employee.email} />
                      </View>
                    </View>
                  )}
                  {index < todoDetail.participantsEmployeeList!.length - 1 && (
                    <View className="h-px bg-gray-200 my-3" />
                  )}
                </View>
              ))}
            </View>
          )}

          {/* 其他信息卡片 */}
          {(todoDetail.belongEmployeeCode || todoDetail.followEmployeeCode) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">其他信息</Text>
              </View>

              <View className="flex-row">
                {todoDetail.belongEmployeeCode && (
                  <View className="flex-1 mr-2">
                    <InfoItem label="归属人员工编号" value={todoDetail.belongEmployeeCode} />
                  </View>
                )}
                {todoDetail.followEmployeeCode && (
                  <View className="flex-1 ml-2">
                    <InfoItem label="跟进员工编号" value={todoDetail.followEmployeeCode} />
                  </View>
                )}
              </View>

              {todoDetail.todoFollowRecordId && (
                <View className="flex-row">
                  <View className="flex-1">
                    <InfoItem label="待办跟进记录ID" value={String(todoDetail.todoFollowRecordId)} />
                  </View>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
