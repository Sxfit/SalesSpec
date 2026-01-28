/**
 * 授权记录模态框组件
 * 提供授权申请的操作历史记录查看功能
 */
import { BottomSheet, Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { authorizationApi, type AuthorizationRequest } from '../../../../../api/authorization';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 授权记录项
 */
interface AuthorizationRecordItem {
  taskName?: string;
  operator?: string;
  time?: string;
  [key: string]: unknown;
}

/**
 * 记录模态框属性
 */
interface RecordModalProps {
  visible: boolean;
  authorizationRequest: AuthorizationRequest | null;
  onClose: () => void;
}

/**
 * 格式化日期时间
 */
function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

/**
 * 授权记录模态框组件
 */
export default function RecordModal({
  visible,
  authorizationRequest,
  onClose,
}: RecordModalProps) {
  const [records, setRecords] = useState<AuthorizationRecordItem[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * 获取授权记录
   */
  const fetchAuthorizationRecord = useCallback(async () => {
    if (!authorizationRequest?.authorizationRequestNo) {
      showToast('申请单号不存在');
      return;
    }

    try {
      setLoading(true);
      const res = await authorizationApi.authorizationRecord({
        authorizationRequestNo: authorizationRequest.authorizationRequestNo,
      });

      // 处理响应数据
      let recordList: AuthorizationRecordItem[] = [];
      if (Array.isArray(res)) {
        recordList = res as AuthorizationRecordItem[];
      } else if (res && typeof res === 'object' && 'data' in res) {
        const data = (res as any).data;
        recordList = Array.isArray(data) ? (data as AuthorizationRecordItem[]) : [];
      } else if (res && typeof res === 'object' && 'code' in res && (res as any).code === '000') {
        const data = (res as any).data;
        recordList = Array.isArray(data) ? (data as AuthorizationRecordItem[]) : [];
      }

      setRecords(recordList);
    } catch (error) {
      logger.error('获取授权记录失败', error);
      showToast('获取授权记录失败');
    } finally {
      setLoading(false);
    }
  }, [authorizationRequest]);

  /**
   * 当模态框显示时获取记录
   */
  useEffect(() => {
    if (visible && authorizationRequest) {
      fetchAuthorizationRecord();
    } else {
      setRecords([]);
    }
  }, [visible, authorizationRequest, fetchAuthorizationRecord]);

  return (
    <BottomSheet isVisible={visible} onBackdropPress={onClose}>
      <View className="bg-white rounded-t-3xl" style={{ maxHeight: wp(120) }}>
        {/* 头部 */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
          <Text className="text-lg font-semibold text-text">操作记录</Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="close" type="material" size={wp(6)} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: wp(4) }}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View className="items-center justify-center py-10">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="text-textLight mt-4">加载中...</Text>
            </View>
          ) : records.length === 0 ? (
            <View className="items-center justify-center py-10">
              <Text className="text-textLight">暂无操作记录</Text>
            </View>
          ) : (
            <View className="space-y-4">
              {records.map((record, index) => (
                <View key={index} className="bg-gray-50 rounded-xl p-3">
                  <View className="flex-row items-start mb-2">
                    <View
                      className="w-2 h-2 rounded-full mr-2 mt-2"
                      style={{ backgroundColor: colors.primary }}
                    />
                    <View className="flex-1">
                      <Text className="text-sm font-medium text-text mb-1">
                        {record.taskName || '操作'}
                      </Text>
                      {record.operator && (
                        <Text className="text-xs text-textLight mb-1">
                          操作人：{record.operator}
                        </Text>
                      )}
                      {record.time && (
                        <Text className="text-xs text-textLight">
                          时间：{formatDateTime(record.time)}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </BottomSheet>
  );
}
