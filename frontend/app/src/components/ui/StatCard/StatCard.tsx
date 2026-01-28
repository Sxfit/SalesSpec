/**
 * StatCard - 统计卡片组件
 * 用于展示数据统计信息
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Card } from '../Card';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 统计卡片组件属性
 */
export interface StatCardProps {
  /** 标题 */
  title: string;
  /** 数值 */
  value: string | number;
  /** 变化值（带符号，如 +10%） */
  change?: string;
  /** 变化趋势（up/down/neutral） */
  trend?: 'up' | 'down' | 'neutral';
  /** 图标 */
  icon?: {
    name: string;
    type?: string;
    color?: string;
  };
  /** 背景渐变颜色 */
  gradientColors?: string[];
  /** 是否使用现代样式 */
  modernStyle?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * StatCard 组件
 */
export function StatCard({
  title,
  value,
  change,
  trend = 'neutral',
  icon,
  gradientColors,
  modernStyle = true,
  containerStyle,
  testID,
}: StatCardProps) {
  const animatedValue = useSharedValue(0);

  React.useEffect(() => {
    animatedValue.value = withSpring(1, { damping: 15, stiffness: 100 });
  }, [animatedValue]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(animatedValue.value, [0, 1], [0, 1]),
      transform: [
        {
          translateY: interpolate(animatedValue.value, [0, 1], [20, 0]),
        },
      ],
    };
  });

  const trendColor = {
    up: colors.success,
    down: colors.error,
    neutral: colors.textSecondary,
  }[trend];

  const trendIcon = {
    up: 'trending-up',
    down: 'trending-down',
    neutral: 'minus',
  }[trend];

  return (
    <Animated.View style={animatedStyle}>
      <Card
        modernShadow={modernStyle}
        containerStyle={
          [
            {
              backgroundColor: gradientColors?.[0] || colors.white,
              overflow: 'hidden',
            },
            containerStyle,
          ] as any
        }
        testID={testID}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-sm text-textSecondary mb-1">{title}</Text>
            <Text className="text-2xl font-bold text-text mb-1">{value}</Text>
            {change && (
              <View className="flex-row items-center">
                <Icon
                  name={trendIcon}
                  type="material-community"
                  size={16}
                  color={trendColor}
                />
                <Text
                  className="text-sm font-medium ml-1"
                  style={{ color: trendColor }}
                >
                  {change}
                </Text>
              </View>
            )}
          </View>
          {icon && (
            <View
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{
                backgroundColor: `${icon.color || colors.primary}15`,
              }}
            >
              <Icon
                name={icon.name}
                type={icon.type || 'material-community'}
                size={24}
                color={icon.color || colors.primary}
              />
            </View>
          )}
        </View>
      </Card>
    </Animated.View>
  );
}

export default StatCard;
