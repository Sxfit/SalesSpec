/**
 * 渠道统计概览页面
 * 展示渠道线索统计和表现明细
 */

import { Icon } from '@rneui/themed';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { Card } from '../../../components/ui';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors, spacing } from '../../../theme';
import ChannelPerformanceCard from './components/ChannelPerformanceCard';
import DonutChart from './components/DonutChart';
import TimeRangeSelector from './components/TimeRangeSelector';

/**
 * 时间段类型
 */
export type TimeRange = 'thisMonth' | 'lastMonth' | 'custom';

/**
 * 渠道统计数据
 */
interface ChannelStatistics {
  total: number;
  trend: number; // 趋势百分比
  channels: Array<{
    id: string;
    name: string;
    count: number;
    percentage: number;
    conversionRate: number;
    trend?: number;
    isMain?: boolean;
    isHighConversion?: boolean;
    color: string;
    icon: string;
  }>;
}

/**
 * 渠道统计概览页面
 */
export default function ChannelStatisticsScreen() {
  const navigation = useAppNavigation();
  const [timeRange, setTimeRange] = useState<TimeRange>('thisMonth');
  
  // 模拟数据（实际应从 API 获取）
  const [statistics, setStatistics] = useState<ChannelStatistics>({
    total: 2840,
    trend: 18.4,
    channels: [
      {
        id: '1',
        name: '主动来电',
        count: 1278,
        percentage: 45,
        conversionRate: 24,
        isMain: true,
        color: colors.text,
        icon: 'phone',
      },
      {
        id: '2',
        name: '社交媒体',
        count: 852,
        percentage: 30,
        conversionRate: 12,
        trend: 3.2,
        color: '#00BCD4',
        icon: 'globe',
      },
      {
        id: '3',
        name: '客户转介绍',
        count: 710,
        percentage: 25,
        conversionRate: 38,
        isHighConversion: true,
        color: '#FF6B9D',
        icon: 'account-group',
      },
    ],
  });

  // 配置导航栏
  const headerLeft = useMemo(
    () => () =>
      (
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

  const headerRight = useMemo(
    () => () =>
      (
        <TouchableOpacity
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter-variant"
            type="material-community"
            size={wp(6)}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '渠道统计概览',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight,
    });
  }, [navigation, headerLeft, headerRight]);

  /**
   * 处理时间段变化
   */
  const handleTimeRangeChange = (range: TimeRange) => {
    setTimeRange(range);
    // TODO: 根据时间段重新获取数据
  };

  /**
   * 处理查看全部
   */
  const handleViewAll = () => {
    // TODO: 导航到详细页面
  };

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        {/* 时间段选择器 */}
        <TimeRangeSelector
          value={timeRange}
          onChange={handleTimeRangeChange}
        />

        {/* 总线索量统计卡片 */}
        <Card
          modernShadow
          containerStyle={{
            marginTop: spacing.md,
            marginBottom: spacing.lg,
            padding: spacing.lg,
          }}
        >
          {/* 标题 */}
          <View className="flex-row items-center mb-4">
            <View
              className="w-2 h-2 rounded-full mr-2"
              style={{ backgroundColor: colors.primary }}
            />
            <Text className="text-base font-semibold text-text">总线索量</Text>
          </View>

          {/* 主要指标 */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-3xl font-bold text-text">
              {statistics.total.toLocaleString()}
            </Text>
            <View
              className="flex-row items-center px-3 py-1 rounded-full"
              style={{ backgroundColor: colors.success + '20' }}
            >
              <Icon
                name="trending-up"
                type="material-community"
                size={16}
                color={colors.success}
              />
              <Text
                className="text-sm font-medium ml-1"
                style={{ color: colors.success }}
              >
                +{statistics.trend}%
              </Text>
            </View>
          </View>

          {/* 饼图 */}
          <View className="mb-4">
            <Text className="text-sm text-textSecondary mb-3 text-center">
              各渠道占比
            </Text>
            <DonutChart
              data={statistics.channels.map(ch => ({
                label: ch.name,
                value: ch.percentage,
                color: ch.color,
              }))}
              size={wp(60)}
            />
          </View>

          {/* 图例 */}
          <View className="gap-2">
            {statistics.channels.map((channel, index) => (
              <View key={channel.id} className="flex-row items-center">
                <View
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: channel.color }}
                />
                <Text className="text-sm text-text flex-1">{channel.name}</Text>
                <Text className="text-sm font-medium text-text">
                  {channel.percentage}%
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* 表现明细 */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-text">表现明细</Text>
            <TouchableOpacity
              onPress={handleViewAll}
              className="flex-row items-center"
              activeOpacity={0.7}
            >
              <Text className="text-sm text-primary mr-1">查看全部</Text>
              <Icon
                name="chevron-right"
                type="material-community"
                size={16}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          {/* 渠道表现卡片列表 */}
          <View className="gap-3">
            {statistics.channels.map((channel) => (
              <ChannelPerformanceCard
                key={channel.id}
                channel={channel}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </GradientScreenContainer>
  );
}
