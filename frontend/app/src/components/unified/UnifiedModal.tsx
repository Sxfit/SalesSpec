/**
 * UnifiedModal - 统一的模态框组件
 * 解决 iOS 和 Android 平台之间 Modal 动画和行为差异
 * 
 * 主要解决的问题：
 * 1. 动画效果不一致
 * 2. 背景遮罩效果差异
 * 3. 关闭行为不统一
 * 4. SafeArea 处理差异
 */

import { Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  Modal as RNModal,
  ModalProps as RNModalProps,
  StatusBar,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme';
import { cn } from '../../utils/styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * 模态框位置
 */
export type ModalPosition = 'center' | 'bottom' | 'top' | 'fullscreen';

/**
 * 动画类型
 */
export type AnimationType = 'fade' | 'slide' | 'scale';

/**
 * 统一模态框组件属性
 */
export interface UnifiedModalProps extends Omit<RNModalProps, 'animationType' | 'transparent'> {
  /** 是否可见 */
  visible: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 子组件 */
  children: React.ReactNode;
  /** 模态框位置 */
  position?: ModalPosition;
  /** 动画类型 */
  animationType?: AnimationType;
  /** 是否显示关闭按钮 */
  showCloseButton?: boolean;
  /** 点击背景是否关闭 */
  closeOnBackdropPress?: boolean;
  /** 背景颜色 */
  backdropColor?: string;
  /** 背景透明度 */
  backdropOpacity?: number;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 内容样式 */
  contentStyle?: ViewStyle;
  /** 关闭按钮位置 */
  closeButtonPosition?: 'inside' | 'outside';
}

/**
 * UnifiedModal 组件
 */
export const UnifiedModal: React.FC<UnifiedModalProps> = ({
  visible,
  onClose,
  children,
  position = 'center',
  animationType = 'slide',
  showCloseButton = true,
  closeOnBackdropPress = true,
  backdropColor = '#000000',
  backdropOpacity = 0.5,
  containerStyle,
  contentStyle,
  closeButtonPosition = 'inside',
  ...restProps
}) => {
  // 动画值
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // 获取初始偏移量
  const getInitialOffset = () => {
    switch (position) {
      case 'bottom':
        return SCREEN_HEIGHT;
      case 'top':
        return -SCREEN_HEIGHT;
      case 'center':
      case 'fullscreen':
      default:
        return 0;
    }
  };

  // 显示动画
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 8,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 65,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: getInitialOffset(),
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim, scaleAnim]);

  // 重置动画值
  useEffect(() => {
    if (!visible) {
      slideAnim.setValue(getInitialOffset());
      scaleAnim.setValue(0.8);
    }
  }, [visible, slideAnim, scaleAnim]);

  // 处理背景点击
  const handleBackdropPress = useCallback(() => {
    if (closeOnBackdropPress) {
      onClose();
    }
  }, [closeOnBackdropPress, onClose]);

  // 获取内容容器 className
  const getContentContainerClassName = (): string => {
    const baseClasses = 'bg-white overflow-hidden';

    switch (position) {
      case 'center':
        return cn(baseClasses, 'rounded-2xl mx-6 max-w-[500px]');
      case 'bottom':
        return cn(baseClasses, 'w-full rounded-t-2xl');
      case 'top':
        return cn(baseClasses, 'w-full rounded-b-2xl');
      case 'fullscreen':
        return 'bg-white w-full h-full';
      default:
        return cn(baseClasses, 'rounded-2xl');
    }
  };

  // 获取内容容器内联样式（用于动态尺寸）
  const getContentContainerStyle = (): ViewStyle => {
    const style: ViewStyle = {};

    switch (position) {
      case 'center':
        style.maxHeight = SCREEN_HEIGHT * 0.8;
        break;
      case 'bottom':
      case 'top':
        style.maxHeight = SCREEN_HEIGHT * 0.9;
        break;
      case 'fullscreen':
        style.width = '100%';
        style.height = '100%';
        break;
    }

    return style;
  };

  // 获取容器对齐 className
  const getContainerAlignClassName = (): string => {
    switch (position) {
      case 'bottom':
        return 'justify-end';
      case 'top':
        return 'justify-start';
      case 'center':
        return 'justify-center items-center';
      case 'fullscreen':
        return 'justify-center items-stretch';
      default:
        return 'justify-center items-center';
    }
  };

  // 获取动画样式
  const getAnimationStyle = () => {
    const baseStyle = {
      opacity: fadeAnim,
    };

    switch (animationType) {
      case 'slide':
        return {
          ...baseStyle,
          transform: [{ translateY: slideAnim }],
        };
      case 'scale':
        return {
          ...baseStyle,
          transform: [{ scale: scaleAnim }],
        };
      case 'fade':
      default:
        return baseStyle;
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
      {...restProps}
    >
      <SafeAreaView className="flex-1" edges={position === 'fullscreen' ? [] : ['top', 'bottom']}>
        {/* 背景遮罩 */}
        <Animated.View
          className="absolute inset-0"
          style={{
              backgroundColor: backdropColor,
              opacity: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, backdropOpacity],
              }),
          }}
        >
          <Pressable className="absolute inset-0" onPress={handleBackdropPress} />
        </Animated.View>

        {/* 内容容器 */}
        <View className={cn('flex-1', getContainerAlignClassName())} style={containerStyle}>
          <Animated.View
            className={getContentContainerClassName()}
            style={[
              getContentContainerStyle(),
              contentStyle,
              getAnimationStyle(),
            ]}
          >
            {/* 外部关闭按钮 */}
            {showCloseButton && closeButtonPosition === 'outside' && (
              <TouchableOpacity
                className="absolute z-10"
                style={{
                  top: (Platform.select({ ios: 44, android: StatusBar.currentHeight || 0 }) ?? 0) + spacing.md,
                  right: spacing.md,
                }}
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon
                  name="close"
                  type="material-community"
                  size={28}
                  color={colors.white}
                />
              </TouchableOpacity>
            )}

            {/* 内容 */}
            <View>
              {children}
            </View>

            {/* 内部关闭按钮 */}
            {showCloseButton && closeButtonPosition === 'inside' && (
              <TouchableOpacity
                className="absolute top-4 right-4 z-10 bg-backgroundLight rounded-full p-1"
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon
                  name="close"
                  type="material-community"
                  size={24}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </Animated.View>
        </View>
      </SafeAreaView>
    </RNModal>
  );
};

export default UnifiedModal;
