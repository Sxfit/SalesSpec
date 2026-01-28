/**
 * MetricCard - 指标卡片组件
 * 用于展示关键指标和 KPI
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { Card } from '../Card';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 指标卡片组件属性
 */
export interface MetricCardProps {
  /** 指标标签 */
  label: string;
  /** 指标值 */
  value: string | number;
  /** 单位 */
  unit?: string;
  /** 描述文本 */
  description?: string;
  /** 渐变颜色 */
  gradientColors?: string[];
  /** 图标名称 */
  icon?: string;
  /** 是否使用现代样式 */
  modernStyle?: boolean;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * MetricCard 组件
 */
export function MetricCard({
  label,
  value,
  unit,
  description,
  gradientColors = [colors.primary, colors.primaryLight],
  icon,
  modernStyle = true,
  containerStyle,
  testID,
}: MetricCardProps) {
  const animatedValue = useSharedValue(0);

  React.useEffect(() => {
    animatedValue.value = withSpring(1, { damping: 15, stiffness: 100 });
  }, [animatedValue]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(animatedValue.value, [0, 1], [0, 1]),
      transform: [
        {
          scale: interpolate(animatedValue.value, [0, 1], [0.9, 1]),
        },
      ],
    };
  });

  return (
    <Animated.View style={animatedStyle}>
      <Card
        modernShadow={modernStyle}
        containerStyle={
          [
            {
              overflow: 'hidden',
              padding: 0,
            },
            containerStyle,
          ] as any
        }
        testID={testID}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            padding: spacing.lg,
            borderRadius: borderRadius.lg,
          }}
        >
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm text-white/80 font-medium">{label}</Text>
            {icon && (
              <View
                className="w-8 h-8 rounded-full items-center justify-center bg-white/20"
              >
                <Text className="text-white text-lg">{icon}</Text>
              </View>
            )}
          </View>
          <View className="flex-row items-baseline mb-1">
            <Text className="text-3xl font-bold text-white mr-1">
              {value}
            </Text>
            {unit && (
              <Text className="text-base text-white/80 font-medium">
                {unit}
              </Text>
            )}
          </View>
          {description && (
            <Text className="text-xs text-white/70">{description}</Text>
          )}
        </LinearGradient>
      </Card>
    </Animated.View>
  );
}

export default MetricCard;
