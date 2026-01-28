/**
 * FloatingActionButton - 悬浮操作按钮
 * 现代科技感的 FAB 组件
 */

import React from 'react';
import { View, ViewStyle, Platform, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Icon } from '@rneui/themed';
import { colors, spacing } from '../../../theme';

/**
 * FAB 位置
 */
export type FABPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';

/**
 * FAB 组件属性
 */
export interface FloatingActionButtonProps {
  /** 图标名称 */
  icon: {
    name: string;
    type?: string;
    size?: number;
    color?: string;
  };
  /** 点击回调 */
  onPress?: () => void;
  /** 位置 */
  position?: FABPosition;
  /** 是否显示 */
  visible?: boolean;
  /** 是否使用现代阴影 */
  modernShadow?: boolean;
  /** 背景颜色 */
  backgroundColor?: string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * FloatingActionButton 组件
 */
export function FloatingActionButton({
  icon,
  onPress,
  position = 'bottom-right',
  visible = true,
  modernShadow = true,
  backgroundColor = colors.primary,
  containerStyle,
  testID,
}: FloatingActionButtonProps) {
  const scale = useSharedValue(visible ? 1 : 0);
  const opacity = useSharedValue(visible ? 1 : 0);

  React.useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      scale.value = withSpring(0, { damping: 15, stiffness: 300 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  // 获取位置样式
  const getPositionStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      position: 'absolute',
    };

    switch (position) {
      case 'bottom-right':
        return { ...baseStyle, bottom: spacing.xl, right: spacing.xl };
      case 'bottom-left':
        return { ...baseStyle, bottom: spacing.xl, left: spacing.xl };
      case 'top-right':
        return { ...baseStyle, top: spacing.xl, right: spacing.xl };
      case 'top-left':
        return { ...baseStyle, top: spacing.xl, left: spacing.xl };
      case 'center':
        return { ...baseStyle, top: '50%', left: '50%', marginTop: -28, marginLeft: -28 };
      default:
        return { ...baseStyle, bottom: spacing.xl, right: spacing.xl };
    }
  };

  const shadowStyle = modernShadow
    ? Platform.select({
        ios: {
          shadowColor: backgroundColor,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
        android: {
          elevation: 8,
          shadowColor: backgroundColor,
        },
      })
    : {};

  return (
    <Animated.View
      style={[
        getPositionStyle(),
        animatedStyle,
        containerStyle,
      ]}
      testID={testID}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor,
          ...shadowStyle,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityRole="button"
        accessibilityLabel={icon.name}
      >
        <Icon
          name={icon.name}
          type={icon.type || 'material-community'}
          size={icon.size || 24}
          color={icon.color || colors.white}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default FloatingActionButton;
