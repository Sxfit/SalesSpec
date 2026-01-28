/**
 * 渠道表现卡片组件
 * 展示单个渠道的表现明细
 */

import { Icon } from '@rneui/themed';
import React from 'react';
import { Text, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Card, LinearProgress } from '../../../../components/ui';
import { colors, spacing } from '../../../../theme';

interface ChannelPerformanceCardProps {
  /** 渠道数据 */
  channel: {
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
  };
}

/**
 * 渠道表现卡片组件
 */
export default function ChannelPerformanceCard({
  channel,
}: ChannelPerformanceCardProps) {
  const getIconType = (iconName: string) => {
    const iconMap: Record<string, string> = {
      phone: 'phone',
      globe: 'globe',
      'account-group': 'account-group',
    };
    return iconMap[iconName] || 'chart-line';
  };

  return (
    <Card
      modernShadow
      containerStyle={{
        padding: spacing.md,
      }}
    >
      <View className="flex-row items-start">
        {/* 左侧图标 */}
        <View
          className="w-12 h-12 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: channel.color }}
        >
          <Icon
            name={getIconType(channel.icon)}
            type="material-community"
            size={24}
            color={colors.white}
          />
        </View>

        {/* 中间内容 */}
        <View className="flex-1">
          {/* 标题和标签 */}
          <View className="flex-row items-center mb-2">
            <Text className="text-base font-semibold text-text mr-2">
              {channel.name}
            </Text>
            {channel.isMain && (
              <View
                className="px-2 py-0.5 rounded"
                style={{ backgroundColor: colors.backgroundLight }}
              >
                <Text className="text-xs text-textSecondary">主渠道</Text>
              </View>
            )}
            {channel.isHighConversion && (
              <View
                className="px-2 py-0.5 rounded"
                style={{ backgroundColor: channel.color + '20' }}
              >
                <Text
                  className="text-xs font-medium"
                  style={{ color: channel.color }}
                >
                  高转化
                </Text>
              </View>
            )}
          </View>

          {/* 线索数和趋势 */}
          <View className="flex-row items-center mb-3">
            <Text className="text-sm text-textSecondary">
              {channel.count.toLocaleString()} 条线索
            </Text>
            {channel.trend !== undefined && (
              <View className="flex-row items-center ml-2">
                <Icon
                  name="trending-up"
                  type="material-community"
                  size={14}
                  color={colors.success}
                />
                <Text
                  className="text-xs font-medium ml-1"
                  style={{ color: colors.success }}
                >
                  {channel.trend}%
                </Text>
              </View>
            )}
          </View>

          {/* 进度条 */}
          <LinearProgress
            value={channel.percentage}
            color={channel.color}
            height={4}
            animated
          />
        </View>

        {/* 右侧转化率 */}
        <View className="ml-3 items-end">
          <Text
            className="text-base font-semibold"
            style={{ color: channel.color }}
          >
            {channel.conversionRate}%
          </Text>
          <Text className="text-xs text-textSecondary mt-1">转化</Text>
        </View>
      </View>
    </Card>
  );
}
