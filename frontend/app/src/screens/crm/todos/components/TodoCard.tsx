/**
 * 待办任务卡片组件
 * 用于在列表中展示单个待办任务信息，支持状态显示和操作
 */
import { Badge, Icon } from '@rneui/themed';
import dayjs from 'dayjs';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';

interface TodoCardProps {
  item: TodoEntity;
  onPress?: (item: TodoEntity) => void;
  onEdit?: (item: TodoEntity) => void;
  onComplete?: (item: TodoEntity) => void;
  onDelete?: (item: TodoEntity) => void;
}

/**
 * 拜访方式映射
 */
const visitMethodMap: Record<string, { label: string; color: string }> = {
  '1': { label: '电话沟通', color: '#1890ff' },
  '2': { label: '发邮件', color: '#52c41a' },
  '3': { label: '实地拜访', color: '#722ed1' },
  '4': { label: '微信沟通', color: '#13c2c2' },
  '99': { label: '其他', color: '#8c8c8c' },
};

/**
 * 获取待办状态
 */
const getTodoStatus = (
  status: number | undefined,
  startTime?: string,
  endTime?: string,
): { label: string; color: string; icon: string } => {
  if (status === 1) {
    return { label: '已完成', color: colors.success, icon: 'checkcircle' };
  }

  const now = dayjs();
  const start = startTime ? dayjs(startTime) : null;
  const end = endTime ? dayjs(endTime) : null;

  if (start && now.isBefore(start)) {
    return { label: '即将开始', color: '#1890ff', icon: 'clockcircle' };
  }
  if (start && end && now.isAfter(start) && now.isBefore(end)) {
    return { label: '进行中', color: '#fa8c16', icon: 'playcircle' };
  }
  if (end && now.isAfter(end)) {
    return { label: '已过期', color: '#ff4d4f', icon: 'closecircle' };
  }
  return { label: '未完成', color: colors.textLight, icon: 'clockcircle' };
};

/**
 * 获取拜访方式标签
 */
const getVisitMethodLabel = (method?: string): string => {
  if (!method) return '-';
  const map: Record<string, string> = {
    '1': '电话',
    '2': '邮件',
    '3': '实地',
    '4': '微信',
    '99': '其他',
  };
  return map[method] || method;
};

/**
 * 待办任务卡片组件
 */
export default function TodoCard({
  item,
  onPress,
  onEdit,
  onComplete,
  onDelete,
}: TodoCardProps) {
  const statusInfo = getTodoStatus(item.todoStatus, item.startTime, item.endTime);
  const visitMethodInfo = item.visitMethod ? visitMethodMap[item.visitMethod] : null;

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-lg p-4 mb-3 shadow-sm"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      }}
      accessibilityRole="button"
      accessibilityLabel={`待办：${item.todoContent || '未知待办'}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          {/* 待办内容和状态 */}
          <View className="flex-row items-center justify-between mb-2">
            <Text
              className="text-base font-semibold text-gray-800 flex-1"
              numberOfLines={2}
            >
              {item.todoContent || '未知待办'}
            </Text>
            <Badge
              value={statusInfo.label}
              badgeStyle={{
                backgroundColor: statusInfo.color,
                paddingHorizontal: wp(2),
                paddingVertical: wp(0.5),
              }}
              textStyle={{ fontSize: wp(2.5), color: colors.white }}
            />
          </View>

          {/* 待办编号 */}
          {item.todoNo && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">编号：</Text>
              <Text className="text-sm text-gray-700">{item.todoNo}</Text>
            </View>
          )}

          {/* 品牌信息 */}
          {item.brandName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">品牌：</Text>
              <Text className="text-sm text-gray-700">{item.brandName}</Text>
              {item.brandCountry && (
                <Text className="text-sm text-gray-400"> ({item.brandCountry})</Text>
              )}
            </View>
          )}

          {/* 联系人 */}
          {item.contactName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">联系人：</Text>
              <Text className="text-sm text-gray-700">{item.contactName}</Text>
              {item.contactPhone && (
                <Text className="text-sm text-gray-400"> {item.contactPhone}</Text>
              )}
            </View>
          )}

          {/* 时间信息 */}
          {(item.startTime || item.endTime) && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">时间：</Text>
              <Text className="text-sm text-gray-700">
                {item.startTime ? formatDateTime(item.startTime) : '-'}
                {' ~ '}
                {item.endTime ? formatDateTime(item.endTime) : '-'}
              </Text>
            </View>
          )}

          {/* 拜访方式和归属人 */}
          <View className="flex-row items-center justify-between mt-2">
            <View className="flex-row items-center">
              {visitMethodInfo && (
                <Badge
                  value={visitMethodInfo.label}
                  badgeStyle={{
                    backgroundColor: visitMethodInfo.color,
                    paddingHorizontal: wp(2),
                    paddingVertical: wp(0.5),
                  }}
                  textStyle={{ fontSize: wp(2.5), color: colors.white }}
                />
              )}
              {item.belongEmployeeName && (
                <Text className="text-xs text-gray-400 ml-2">
                  归属人：{item.belongEmployeeName}
                </Text>
              )}
            </View>
          </View>

          {/* 操作按钮 */}
          {item.todoStatus !== 1 && (
            <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100 gap-4">
              <TouchableOpacity
                onPress={() => onEdit?.(item)}
                className="flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel="编辑"
              >
                <Icon name="edit" type="antdesign" size={wp(4)} color={colors.primary} />
                <Text className="text-sm text-primary ml-1">编辑</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onComplete?.(item)}
                className="flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel="完成"
              >
                <Icon name="checkcircle" type="antdesign" size={wp(4)} color={colors.success} />
                <Text className="text-sm text-success ml-1">完成</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onDelete?.(item)}
                className="flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel="删除"
              >
                <Icon name="delete" type="antdesign" size={wp(4)} color={colors.danger} />
                <Text className="text-sm text-danger ml-1">删除</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

/**
 * 待办任务实体（临时定义）
 */
interface TodoEntity {
  id: string;
  todoNo?: string;
  todoContent?: string;
  brandName?: string;
  brandCountry?: string;
  contactName?: string;
  contactPhone?: string;
  startTime?: string;
  endTime?: string;
  todoStatus?: number;
  visitMethod?: string;
  belongEmployeeName?: string;
  createTime?: string;
}
