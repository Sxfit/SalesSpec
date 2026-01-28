/**
 * 合同卡片组件
 */
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { Contract } from '../../../../../api/contract';
import { colors } from '../../../../../theme';

interface ContractCardProps {
  item: Contract;
  onPress: () => void;
}

/**
 * 合同状态映射（根据 API 返回的状态值）
 */
const contractStatusMap: Record<string, string> = {
  '0': '草稿',
  '1': '待审核',
  '2': '已审核',
  // 兼容旧的状态值
  DRAFT: '草稿',
  SUBMITTED: '已提交',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
  EFFECTIVE: '已生效',
  EXPIRED: '已过期',
  CANCELLED: '已取消',
};

/**
 * 电子签状态映射
 */
const eSignStatusMap: Record<string, string> = {
  '0': '未签署',
  '1': '签署中',
  '2': '已签署',
};

/**
 * 合同介质映射
 */
const contractMediumMap: Record<string, string> = {
  '0': '纸质合同',
  '1': '电子合同',
  '2': '外部电子签合同',
};

/**
 * 合同来源映射
 */
const dataSourceMap: Record<number, string> = {
  1: '纷享销客',
  2: 'Hubspot',
  3: '合同导入',
  4: '本平台创建',
};

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime?: string): string => {
  if (!dateTime) return '—';
  try {
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateTime;
  }
};

function ContractCard({ item, onPress }: ContractCardProps) {
  // 合同类型（优先使用 contractType，如果没有则使用 contractName）
  const contractType = item.contractType || item.contractName || '未知合同';
  // 合同编号（优先使用 contractCode，兼容 contractNo）
  const contractCode = item.contractCode || item.contractNo || '';
  // 采购方
  const salesBuyer = item.salesBuyer || '';
  // 甲方
  const firstParty = item.firstPartyContactCompany || '';
  // 乙方
  const secondParty = item.secondPartyContactCompany || '';
  // 销售组织
  const salesOrgName = item.salesOrgName || '';
  // 负责人
  const ownerName = item.ownerName || '';
  // 创建时间
  const createdTime = item.createdTime || item.createTime || '';
  // 合同状态
  const status = item.status || '';
  // 电子签状态
  const eSignStatus = item.eSignStatus || '';
  // 合同介质
  const contractMedium = item.contractMedium || '';
  // 合同来源
  const dataSource = item.dataSource;

  const statusText = status ? contractStatusMap[status] || status : '—';
  const eSignStatusText = eSignStatus ? eSignStatusMap[eSignStatus] || eSignStatus : '—';
  const contractMediumText = contractMedium ? contractMediumMap[contractMedium] || contractMedium : '—';
  const dataSourceText = dataSource ? dataSourceMap[dataSource] || '—' : '—';

  // 状态颜色
  const getStatusColor = () => {
    switch (status) {
      case '0':
      case 'DRAFT':
        return colors.textLight;
      case '1':
      case 'SUBMITTED':
        return colors.warning;
      case '2':
      case 'APPROVED':
      case 'EFFECTIVE':
        return colors.success;
      case 'REJECTED':
      case 'CANCELLED':
        return colors.error;
      case 'EXPIRED':
        return colors.warning;
      default:
        return colors.textLight;
    }
  };

  // 电子签状态颜色
  const getESignStatusColor = () => {
    switch (eSignStatus) {
      case '0':
        return colors.textLight;
      case '1':
        return colors.warning;
      case '2':
        return colors.success;
      default:
        return colors.textLight;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`合同：${contractType}`}
    >
      <View className="relative z-10">
        {/* 标题区域 */}
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={2}>
            {contractType}
          </Text>
          {contractCode && (
            <Text className="text-xs text-textLight mt-1">合同编号：{contractCode}</Text>
          )}
        </View>

        {/* 合同信息 */}
        <View className="mb-2">
          {salesBuyer && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">采购方：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {salesBuyer}
              </Text>
            </View>
          )}
          {firstParty && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">甲方：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {firstParty}
              </Text>
            </View>
          )}
          {secondParty && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">乙方：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {secondParty}
              </Text>
            </View>
          )}
          {salesOrgName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">销售组织：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {salesOrgName}
              </Text>
            </View>
          )}
          {ownerName && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">负责人：</Text>
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                {ownerName}
              </Text>
            </View>
          )}
          {createdTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{formatDateTime(createdTime)}</Text>
            </View>
          )}
          {contractMediumText !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">合同介质：</Text>
              <Text className="text-sm text-text flex-1">{contractMediumText}</Text>
            </View>
          )}
          {dataSourceText !== '—' && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">合同来源：</Text>
              <Text className="text-sm text-text flex-1">{dataSourceText}</Text>
            </View>
          )}
        </View>

        {/* 状态信息 */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          <View className="flex-row items-center flex-wrap">
            {status && (
              <View className="px-2 py-1 rounded mr-2 mb-1">
                <Text className="text-xs font-medium" style={{ color: getStatusColor() }}>
                  合同状态：{statusText}
                </Text>
              </View>
            )}
            {eSignStatus && (
              <View className="px-2 py-1 rounded mb-1">
                <Text className="text-xs font-medium" style={{ color: getESignStatusColor() }}>
                  电子签：{eSignStatusText}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(ContractCard);
