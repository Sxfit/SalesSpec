/**
 * 清算明细卡片组件
 * 用于展示清算明细列表中的单个明细记录
 */
import { Text, TouchableOpacity, View } from 'react-native';
import type { SettlementDetail } from '../../../../../api/liquidationRecords';

/**
 * 清算明细卡片属性
 */
interface LiquidationDetailCardProps {
  item: SettlementDetail;
  onPress?: (item: SettlementDetail) => void;
}

/**
 * 清算明细卡片组件
 */
export default function LiquidationDetailCard({
  item,
  onPress,
}: LiquidationDetailCardProps) {
  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
    >
      <View className="space-y-2">
        {item.groupName && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              集团名称：
            </Text>
            <Text className="text-sm text-text flex-1 font-semibold" numberOfLines={1}>
              {item.groupName}
            </Text>
          </View>
        )}

        {item.groupType && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              集团类型：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.groupType}
            </Text>
          </View>
        )}

        {item.dataOwnDepartment && (
          <View className="flex-row items-start">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              归属分公司/渠道：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={2}>
              {item.dataOwnDepartment}
            </Text>
          </View>
        )}

        {item.dataOwner && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              销售/渠道经理：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.dataOwner}
            </Text>
          </View>
        )}

        {item.paymentChannel && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              支付平台：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.paymentChannel}
            </Text>
          </View>
        )}

        {item.taskId && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">
              任务ID：
            </Text>
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              {item.taskId}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
