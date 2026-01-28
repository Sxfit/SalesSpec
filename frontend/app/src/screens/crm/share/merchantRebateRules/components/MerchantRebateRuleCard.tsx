/**
 * 商户返利规则卡片组件
 */
import { Icon } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { Rebate } from '../../../../../api/merchantRebateRules';
import { colors } from '../../../../../theme';

interface MerchantRebateRuleCardProps {
  item: Rebate;
  onPress: () => void;
  onEdit?: (item: Rebate) => void;
  onDelete?: (item: Rebate) => void;
}

/**
 * 格式化日期时间
 */
const formatDateTime = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(/\//g, '-');
  } catch {
    return '-';
  }
};

/**
 * 获取返利类型文本
 */
const getRuleTypeText = (ruleType: string | null | undefined): string => {
  if (!ruleType) return '-';
  if (ruleType === '1') return '固定返利';
  if (ruleType === '2') return '阶梯返利';
  return '-';
};

/**
 * 获取状态文本和颜色
 */
const getStatusInfo = (ruleStatus: string | null | undefined): { text: string; color: string; bgColor: string } => {
  if (!ruleStatus) return { text: '-', color: colors.textLight, bgColor: colors.backgroundLight };
  if (ruleStatus === '1') return { text: '启用', color: colors.success, bgColor: `${colors.success}20` };
  if (ruleStatus === '2') return { text: '停用', color: colors.error, bgColor: `${colors.error}20` };
  return { text: '-', color: colors.textLight, bgColor: colors.backgroundLight };
};

/**
 * 获取返利规则描述（阶梯说明）
 */
const getRuleDescription = (ruleProperty: Rebate['ruleProperty']): string => {
  if (!ruleProperty || !Array.isArray(ruleProperty) || ruleProperty.length === 0) return '-';

  return ruleProperty
    .map((item, index) => {
      const effectiveRate = item.effectiveRate || '0';
      const commissionRate = item.commissionRate || '0';
      return `返利${index + 1}：实付金额≥${effectiveRate}%，返佣${commissionRate}%`;
    })
    .join('；');
};

function MerchantRebateRuleCard({ item, onPress, onEdit, onDelete }: MerchantRebateRuleCardProps) {
  const ruleTypeText = getRuleTypeText(item.ruleType);
  const statusInfo = getStatusInfo(item.ruleStatus);
  const ruleDescription = getRuleDescription(item.ruleProperty);
  const timeRange = item.ruleBeginTime && item.ruleEndTime
    ? `${formatDateTime(item.ruleBeginTime)} - ${formatDateTime(item.ruleEndTime)}`
    : '-';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`商户返利规则：${item.groupName || '未知规则'}`}
    >
      {/* 规则名称和状态 */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-text flex-1" numberOfLines={1}>
          {item.groupName || '未知规则'}
        </Text>
        <View
          className="px-3 py-1 rounded-full ml-2"
          style={{ backgroundColor: statusInfo.bgColor }}
        >
          <Text className="text-xs font-medium" style={{ color: statusInfo.color }}>
            {statusInfo.text}
          </Text>
        </View>
      </View>

      {/* 返利类型 */}
      <View className="flex-row items-center mb-2">
        <Text className="text-xs text-textLight w-16">返利类型</Text>
        <Text className="text-sm text-text flex-1">{ruleTypeText}</Text>
      </View>

      {/* 生效时间 */}
      <View className="flex-row items-start mb-2">
        <Text className="text-xs text-textLight w-16 mt-0.5">生效时间</Text>
        <Text className="text-sm text-text flex-1" numberOfLines={2}>
          {timeRange}
        </Text>
      </View>

      {/* 返利规则描述 */}
      <View className="flex-row items-start mb-3">
        <Text className="text-xs text-textLight w-16 mt-0.5">返利规则</Text>
        <Text className="text-sm text-text flex-1" numberOfLines={2}>
          {ruleDescription}
        </Text>
      </View>

      {/* 分割线 */}
      <View className="h-px bg-gray-100 mb-3" />

      {/* 操作按钮 */}
      <View className="flex-row items-center justify-end">
        <TouchableOpacity
          className="flex-row items-center px-4 py-2"
          onPress={() => onEdit?.(item)}
          accessibilityRole="button"
          accessibilityLabel="编辑"
        >
          <Icon name="pencil" type="material-community" size={wp(4)} color={colors.primary} />
          <Text className="text-sm text-primary ml-1">编辑</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-row items-center px-4 py-2 ml-2"
          onPress={() => onDelete?.(item)}
          accessibilityRole="button"
          accessibilityLabel="删除"
        >
          <Icon name="delete" type="material-community" size={wp(4)} color={colors.error} />
          <Text className="text-sm text-error ml-1">删除</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default memo(MerchantRebateRuleCard);

