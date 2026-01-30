/**
 * 通知详情页
 * 展示标题、内容、时间、关联业务类型与 ID，支持跳转至关联业务
 */
import { useRoute } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import React, { useCallback, useLayoutEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { NotifyItem } from '../../../api/notify';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';
import { showToast } from '../../../utils/toast';

interface NotifyDetailRouteParams {
  item?: NotifyItem;
}

/** 业务类型到路由的映射（bizType 数字 -> 屏幕名 + 参数名） */
const BIZ_TYPE_NAV: Record<number, { screen: string; paramKey: string; label: string }> = {
  1: { screen: 'ApprovalDetail', paramKey: 'approvalId', label: '审批单' },
  2: { screen: 'ClueDetail', paramKey: 'clueId', label: '线索' },
  3: { screen: 'TodoDetail', paramKey: 'todoId', label: '待办' },
  4: { screen: 'ContractManagementDetail', paramKey: 'contractId', label: '合同' },
  5: { screen: 'CustomerDetail', paramKey: 'customerId', label: '客户' },
};

const getNotifyTypeLabel = (noteType?: string): string => {
  const typeMap: Record<string, string> = {
    IMPLEMENT_COMPLETE: '实施完成',
  };
  return typeMap[noteType || ''] || '通知';
};

export default function NotifyDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as NotifyDetailRouteParams | undefined;
  const item = params?.item;

  const headerLeft = useCallback(
    () => (
      <TouchableOpacity
        onPress={goBack}
        style={{ marginLeft: wp(-1) }}
        accessibilityRole="button"
        accessibilityLabel="返回"
      >
        <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
      </TouchableOpacity>
    ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft,
      headerTitle: '通知详情',
      headerTitleAlign: 'center',
    });
  }, [navigation, headerLeft]);

  const handleJumpToBiz = useCallback(() => {
    if (!item?.bizId || item?.bizType == null) {
      showToast('无关联业务信息');
      return;
    }
    const bizType = item.bizType as number;
    const bizId = item.bizId;
    const nav = BIZ_TYPE_NAV[bizType];
    if (!nav) {
      showToast('暂不支持跳转至该类型业务');
      return;
    }
    navigation.navigate(nav.screen as any, { [nav.paramKey]: bizId, id: bizId } as any);
  }, [item, navigation]);

  if (!item) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-textLight">暂无通知内容</Text>
          <TouchableOpacity
            className="mt-4 bg-primary px-6 py-2 rounded"
            onPress={goBack}
          >
            <Text className="text-white">返回</Text>
          </TouchableOpacity>
        </View>
      </GradientScreenContainer>
    );
  }

  const typeLabel = getNotifyTypeLabel(item.noteType);
  const nav = item.bizType != null ? BIZ_TYPE_NAV[item.bizType as number] : null;

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: wp(4), paddingBottom: wp(16) }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
          <View className="flex-row items-center justify-between mb-3">
            <View
              className="px-3 py-1 rounded-lg"
              style={{ backgroundColor: colors.primary + '20' }}
            >
              <Text className="text-sm font-medium" style={{ color: colors.primary }}>
                {typeLabel}
              </Text>
            </View>
            <Text className="text-xs text-textLight">
              {item.createTime ? formatDateTime(item.createTime) : '—'}
            </Text>
          </View>

          <Text className="text-base text-text mb-4" selectable>
            {item.notifyContent || '—'}
          </Text>

          {(item.bizType != null || item.bizId) && (
            <View className="pt-3 border-t border-border">
              <Text className="text-sm text-textLight mb-1">关联业务</Text>
              <Text className="text-sm text-text">
                {nav ? nav.label : `类型 ${item.bizType}`}
                {item.bizId ? ` · ID ${item.bizId}` : ''}
              </Text>
            </View>
          )}
        </View>

        {nav && item.bizId && (
          <TouchableOpacity
            onPress={handleJumpToBiz}
            className="py-3 rounded-xl items-center"
            style={{ backgroundColor: colors.primary }}
            activeOpacity={0.8}
          >
            <View className="flex-row items-center">
              <Text className="text-white font-medium mr-2">跳转到关联业务</Text>
              <Icon name="open-in-new" type="material-community" size={wp(4)} color={colors.white} />
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>
    </GradientScreenContainer>
  );
}
