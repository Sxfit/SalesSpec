/**
 * GlassCard - 玻璃态卡片组件
 * 现代科技感的玻璃态效果卡片
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import { Card, CardProps } from '../Card';
import { colors, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 玻璃态卡片组件属性
 */
export interface GlassCardProps extends Omit<CardProps, 'glassmorphism'> {
  /** 模糊强度 */
  blurIntensity?: number;
  /** 边框颜色 */
  borderColor?: string;
}

/**
 * GlassCard 组件
 */
export function GlassCard({
  blurIntensity = 0.85,
  borderColor = 'rgba(255, 255, 255, 0.3)',
  modernShadow = true,
  ...cardProps
}: GlassCardProps) {
  return (
    <Card
      {...cardProps}
      glassmorphism
      modernShadow={modernShadow}
      containerStyle={
        [
          {
            backgroundColor: `rgba(255, 255, 255, ${blurIntensity})`,
            borderWidth: 1,
            borderColor,
            overflow: 'hidden',
          },
          cardProps.containerStyle,
        ] as any
      }
    />
  );
}

export default GlassCard;
