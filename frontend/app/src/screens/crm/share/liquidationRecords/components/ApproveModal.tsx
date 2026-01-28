/**
 * 清算记录审核模态框组件
 */
import { BottomSheet, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { liquidationRecordsApi, type ExecuteTask } from '../../../../../api/liquidationRecords';
import { UnifiedButton } from '../../../../../components/unified';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

interface ApproveModalProps {
  visible: boolean;
  initialValues?: ExecuteTask;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * 流程任务项
 */
interface ProcessTask {
  taskId: string;
  taskAssignee: string;
  taskStatus: string;
  lastUpdated: string;
}

/**
 * 清算记录审核模态框
 */
export default function ApproveModal({
  visible,
  initialValues,
  onClose,
  onSuccess,
}: ApproveModalProps) {
  const [loading, setLoading] = useState(false);
  const [processLoading, setProcessLoading] = useState(false);
  const [approveResult, setApproveResult] = useState<'00' | '01'>('01'); // 00-拒绝, 01-通过
  const [processTasks, setProcessTasks] = useState<ProcessTask[]>([]);
  const [taskId, setTaskId] = useState<string>('');

  /**
   * 获取流程详情
   */
  const fetchProcessData = useMemoizedFn(async () => {
    if (!initialValues?.processInstanceId) {
      return;
    }

    try {
      setProcessLoading(true);
      const taskStatus = initialValues.taskStatus === 'APPROVAL_WAITING' ? '2' : '1';
      const res = await liquidationRecordsApi.searchProcess({
        processInstanceId: initialValues.processInstanceId as string,
        taskStatus,
      });

      if (res?.data?.tasksList) {
        const tasks = res.data.tasksList.map((task: any) => ({
          taskId: task.taskId || '',
          taskAssignee: task.taskAssignee || '',
          taskStatus: task.taskStatus || '',
          lastUpdated: task.lastUpdated || '',
        }));
        setProcessTasks(tasks);
        if (tasks.length > 0) {
          setTaskId(tasks[0].taskId);
        }
      }
    } catch (error) {
      logger.error('获取流程详情失败:', error);
      showToast('获取流程详情失败');
    } finally {
      setProcessLoading(false);
    }
  });

  /**
   * 处理启动任务（RUNNING_SUCCESS 状态）
   */
  const handleStartProcess = useMemoizedFn(async () => {
    if (!initialValues?.id && !initialValues?.taskId) {
      showToast('任务ID不存在');
      return;
    }

    try {
      setLoading(true);
      const res = await liquidationRecordsApi.startProcess2Task({
        id: String(initialValues.id || initialValues.taskId),
      });

      if (res?.code === '000') {
        showToast('任务启动成功，请重新点击审核');
        onSuccess();
        onClose();
      } else {
        showToast('启动失败');
      }
    } catch (error) {
      logger.error('启动任务失败:', error);
      showToast('启动失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 提交审核
   */
  const handleSubmit = useMemoizedFn(async () => {
    if (!taskId) {
      showToast('任务ID不存在');
      return;
    }

    if (
      initialValues?.taskStatus === 'APPROVAL_SUCCESS' ||
      initialValues?.taskStatus === 'APPROVAL_FAILURE'
    ) {
      showToast('已审批完成');
      return;
    }

    try {
      setLoading(true);
      const res = await liquidationRecordsApi.approvalSubmit({
        taskId,
        approveResult,
      });

      if (res?.code === '000') {
        showToast('审核成功');
        onSuccess();
        onClose();
      } else {
        showToast('审核失败');
      }
    } catch (error) {
      logger.error('审核失败:', error);
      showToast('审核失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 关闭模态框
   */
  const handleClose = useMemoizedFn(() => {
    setApproveResult('01');
    setProcessTasks([]);
    setTaskId('');
    onClose();
  });

  /**
   * 当模态框打开时，获取流程数据
   */
  useEffect(() => {
    if (visible && initialValues) {
      if (initialValues.taskStatus === 'RUNNING_SUCCESS') {
        // RUNNING_SUCCESS 状态需要先启动流程
        setProcessTasks([]);
        setTaskId('');
      } else {
        fetchProcessData();
      }
    }
  }, [visible, initialValues, fetchProcessData]);

  if (!initialValues) {
    return null;
  }

  const isApprovalWaiting = initialValues.taskStatus === 'APPROVAL_WAITING';
  const isRunningSuccess = initialValues.taskStatus === 'RUNNING_SUCCESS';
  const isApproved = initialValues.taskStatus === 'APPROVAL_SUCCESS' || initialValues.taskStatus === 'APPROVAL_FAILURE';

  return (
    <BottomSheet isVisible={visible} onBackdropPress={handleClose}>
      <View className="bg-white rounded-t-3xl px-4 pb-safe" style={{ maxHeight: wp(90) }}>
        {/* 标题 */}
        <View className="flex-row items-center justify-between py-4 border-b border-gray-100">
          <Text className="text-lg font-semibold text-text">审核</Text>
          <TouchableOpacity onPress={handleClose} activeOpacity={0.7}>
            <Icon name="close" type="material" size={wp(6)} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          {/* 基本信息 */}
          <View className="py-4">
            <View className="mb-3">
              <Text className="text-sm text-textLight mb-1">类型</Text>
              <Text className="text-base text-text">{initialValues.ruleType || '—'}</Text>
            </View>

            <View className="mb-3">
              <Text className="text-sm text-textLight mb-1">支付渠道</Text>
              <Text className="text-base text-text">{initialValues.paymentChannel || '—'}</Text>
            </View>

            <View className="mb-3">
              <Text className="text-sm text-textLight mb-1">账期</Text>
              <Text className="text-base text-text">{initialValues.settlementDate || '—'}</Text>
            </View>

            {!isApprovalWaiting && (
              <View className="mb-3">
                <Text className="text-sm text-textLight mb-1">审批结果</Text>
                <Text className="text-base text-text">
                  {initialValues.taskStatus === 'APPROVAL_SUCCESS' ? '通过' : '拒绝'}
                </Text>
              </View>
            )}
          </View>

          {/* 审批结果选择（仅 APPROVAL_WAITING 状态） */}
          {isApprovalWaiting && (
            <View className="py-4 border-t border-gray-100">
              <Text className="text-sm text-textLight mb-3">
                审批结果 <Text className="text-error">*</Text>
              </Text>
              <View className="flex-row">
                <TouchableOpacity
                  onPress={() => setApproveResult('01')}
                  className={`flex-1 mr-2 px-4 py-3 rounded-lg border-2 ${
                    approveResult === '01' ? 'border-primary bg-primary/10' : 'border-gray-200'
                  }`}
                  activeOpacity={0.7}
                >
                  <Text
                    className={`text-center font-medium ${
                      approveResult === '01' ? 'text-primary' : 'text-text'
                    }`}
                  >
                    通过
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setApproveResult('00')}
                  className={`flex-1 ml-2 px-4 py-3 rounded-lg border-2 ${
                    approveResult === '00' ? 'border-error bg-error/10' : 'border-gray-200'
                  }`}
                  activeOpacity={0.7}
                >
                  <Text
                    className={`text-center font-medium ${
                      approveResult === '00' ? 'text-error' : 'text-text'
                    }`}
                  >
                    拒绝
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 流程时间轴 */}
          <View className="py-4 border-t border-gray-100">
            <Text className="text-sm text-textLight mb-3">流程进度</Text>
            {processLoading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-sm text-textLight mt-2">加载中...</Text>
              </View>
            ) : processTasks.length > 0 ? (
              <View>
                {processTasks.map((task, index) => (
                  <View key={task.taskId || index} className="mb-4">
                    <View className="flex-row items-start">
                      <View className="w-2 h-2 rounded-full bg-primary mt-2 mr-3" />
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-text mb-1">
                          {task.taskAssignee || '—'}
                        </Text>
                        <Text className="text-xs text-textLight">
                          {task.taskStatus === 'TASK_STATUS_UNFINIED'
                            ? `${task.taskAssignee} 待审核`
                            : `由 ${task.taskAssignee} 执行分佣计算 ${task.lastUpdated || ''}`}
                        </Text>
                      </View>
                    </View>
                    {index < processTasks.length - 1 && (
                      <View className="w-0.5 h-4 bg-gray-200 ml-1 mt-1" />
                    )}
                  </View>
                ))}
              </View>
            ) : (
              <View className="py-4 items-center">
                <Text className="text-sm text-textLight">暂无流程数据</Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* 操作按钮 */}
        <View className="py-4 border-t border-gray-100">
          {isRunningSuccess ? (
            <UnifiedButton
              title="启动任务"
              onPress={handleStartProcess}
              variant="solid"
              color="primary"
              loading={loading}
            />
          ) : isApproved ? (
            <UnifiedButton
              title="已审批完成"
              onPress={handleClose}
              variant="outlined"
              color="primary"
              disabled
            />
          ) : (
            <UnifiedButton
              title="提交审核"
              onPress={handleSubmit}
              variant="solid"
              color="primary"
              loading={loading}
            />
          )}
        </View>
      </View>
    </BottomSheet>
  );
}
