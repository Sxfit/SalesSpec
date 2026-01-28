/**
 * 公海池统计卡片组件
 * 展示关键指标：今日新增、累计线索、未分配线索
 */

import React from 'react';
import { ScrollView, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { StatCard } from '../../../../components/ui';
import { colors, spacing } from '../../../../theme';

interface OceanStatsCardsProps {
  /** 总线索数 */
  total: number;
  /** 今日新增（可选，需要从 API 获取） */
  todayNew?: number;
  /** 未分配线索数（可选，需要从 API 获取） */
  unassigned?: number;
}

/**
 * 公海池统计卡片组件
 */
export default function OceanStatsCards({
  total,
  todayNew = 0,
  unassigned = 0,
}: OceanStatsCardsProps) {
  return (
    <View className="px-4 py-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: spacing.md }}
      >
        <View className="flex-row gap-3">
          {/* 今日新增线索 */}
          <StatCard
            title="今日新增线索"
            value={todayNew.toLocaleString()}
            trend="up"
            icon={{
              name: 'account-plus',
              type: 'material-community',
              color: colors.primary,
            }}
            modernStyle
            containerStyle={{
              minWidth: wp(40),
            }}
          />

          {/* 累计线索 */}
          <StatCard
            title="累计线索"
            value={total.toLocaleString()}
            trend="neutral"
            icon={{
              name: 'chart-line',
              type: 'material-community',
              color: colors.success,
            }}
            modernStyle
            containerStyle={{
              minWidth: wp(40),
            }}
          />

          {/* 未分配线索 */}
          <StatCard
            title="未分配线索"
            value={unassigned.toLocaleString()}
            trend="neutral"
            icon={{
              name: 'flag-outline',
              type: 'material-community',
              color: colors.warning,
            }}
            modernStyle
            containerStyle={{
              minWidth: wp(40),
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
