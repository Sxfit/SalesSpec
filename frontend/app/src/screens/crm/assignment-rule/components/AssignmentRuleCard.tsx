/**
 * 分配规则卡片组件
 * 用于在列表中展示单个分配规则信息，支持状态切换
 */
import { Badge, Icon } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';

interface AssignmentRuleCardProps {
  item: AssignmentRuleEntity;
  onPress?: (item: AssignmentRuleEntity) => void;
  onToggleStatus?: (item: AssignmentRuleEntity) => void;
}

/**
 * 分配策略映射
 */
const assignStrategyMap: Record<string, { label: string; color: string }> = {
  RANDOM: { label: '随机平均', color: '#1890ff' },
  SEQUENCE: { label: '顺序平均', color: '#52c41a' },
  WEIGHTED: { label: '自定义比例', color: '#722ed1' },
};

/**
 * 回收模式映射
 */
const recycleModeMap: Record<string, { label: string; color: string }> = {
  NONE: { label: '不回收', color: '#8c8c8c' },
  SINGLE: { label: '单次回收', color: '#fa8c16' },
};

/**
 * 状态映射
 */
const statusMap: Record<number, { label: string; color: string }> = {
  1: { label: '启用', color: colors.success },
  0: { label: '停用', color: colors.textLight },
};

/**
 * 分配规则卡片组件
 */
export default function AssignmentRuleCard({
  item,
  onPress,
  onToggleStatus,
}: AssignmentRuleCardProps) {
  const statusInfo = item.enabled !== undefined ? statusMap[item.enabled] : null;
  const strategyInfo = item.assignStrategy
    ? assignStrategyMap[item.assignStrategy]
    : null;
  const recycleInfo = item.recycleMode ? recycleModeMap[item.recycleMode] : null;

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
      accessibilityLabel={`分配规则：${item.ruleName || '未知'}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          {/* 规则名称和状态 */}
          <View className="flex-row items-center justify-between mb-2">
            <Text
              className="text-base font-semibold text-gray-800 flex-1"
              numberOfLines={1}
            >
              {item.ruleName || '未知规则'}
            </Text>
            {statusInfo && (
              <Badge
                value={statusInfo.label}
                badgeStyle={{
                  backgroundColor: statusInfo.color,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
            )}
          </View>

          {/* 业务线 */}
          {item.businessLine && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">业务线：</Text>
              <Text className="text-sm text-gray-700">
                {item.businessLine === 'CHANNEL'
                  ? '渠道'
                  : item.businessLine === 'DIRECT'
                  ? '直营'
                  : item.businessLine === 'ALL'
                  ? '通用'
                  : item.businessLine}
              </Text>
            </View>
          )}

          {/* 分配策略 */}
          {strategyInfo && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">分配方式：</Text>
              <Badge
                value={strategyInfo.label}
                badgeStyle={{
                  backgroundColor: strategyInfo.color,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
            </View>
          )}

          {/* 回收模式 */}
          {recycleInfo && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">回收规则：</Text>
              <Badge
                value={recycleInfo.label}
                badgeStyle={{
                  backgroundColor: recycleInfo.color,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
              {item.recycleTimeoutHours !== undefined &&
                item.recycleTimeoutHours > 0 && (
                  <Text className="text-sm text-gray-500 ml-1">
                    ({item.recycleTimeoutHours}小时)
                  </Text>
                )}
            </View>
          )}

          {/* 目标员工 */}
          {item.targetOwnerNames && (
            <View className="flex-row items-start mb-1">
              <Text className="text-sm text-gray-500 w-20">目标员工：</Text>
              <Text
                className="text-sm text-gray-700 flex-1"
                numberOfLines={2}
              >
                {item.targetOwnerNames}
              </Text>
            </View>
          )}

          {/* 适用线索来源 */}
          {item.leadSourceCodes && (
            <View className="flex-row items-start mb-1">
              <Text className="text-sm text-gray-500 w-20">适用来源：</Text>
              <Text
                className="text-sm text-gray-700 flex-1"
                numberOfLines={2}
              >
                {item.leadSourceCodes}
              </Text>
            </View>
          )}

          {/* 更新时间 */}
          {item.updateTime && (
            <View className="flex-row items-center mt-2">
              <Text className="text-xs text-gray-400">
                更新时间：{formatDateTime(item.updateTime)}
              </Text>
            </View>
          )}
        </View>

        {/* 状态切换按钮 */}
        {onToggleStatus && (
          <TouchableOpacity
            onPress={() => onToggleStatus?.(item)}
            className="p-2"
            accessibilityRole="button"
            accessibilityLabel={item.enabled === 1 ? '停用' : '启用'}
          >
            <Icon
              name={item.enabled === 1 ? 'toggle-on' : 'toggle-off'}
              type="material-community"
              size={wp(7)}
              color={item.enabled === 1 ? colors.success : colors.textLight}
            />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

/**
 * 分配规则实体（临时定义，实际应从 API 类型导入）
 */
interface AssignmentRuleEntity {
  id: string;
  ruleName?: string;
  businessLine?: string;
  assignStrategy?: string;
  leadSourceCodes?: string;
  targetOwnerNames?: string;
  recycleMode?: string;
  recycleTimeoutHours?: number;
  enabled?: number;
  updateTime?: string;
}
