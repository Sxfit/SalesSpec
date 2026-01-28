/**
 * UnifiedActivityIndicator - 统一的加载指示器组件
 * 解决 iOS 和 Android 平台之间 ActivityIndicator 样式差异
 * 
 * 主要解决的问题：
 * 1. iOS 和 Android 加载指示器默认样式不同
 * 2. 尺寸和颜色表现差异
 * 3. 提供更丰富的加载样式选项
 */

import React from 'react';
import {
  Platform,
  ActivityIndicator as RNActivityIndicator,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, spacing } from '../../theme';

/**
 * 加载指示器尺寸
 */
export type IndicatorSize = 'small' | 'medium' | 'large';

/**
 * 加载指示器样式类型
 */
export type IndicatorType = 'default' | 'dots' | 'spinner';

/**
 * 统一加载指示器组件属性
 */
export interface UnifiedActivityIndicatorProps {
  /** 是否显示 */
  animating?: boolean;
  /** 指示器尺寸 */
  size?: IndicatorSize;
  /** 指示器颜色 */
  color?: string;
  /** 指示器类型 */
  type?: IndicatorType;
  /** 加载文本 */
  text?: string;
  /** 文本位置 */
  textPosition?: 'bottom' | 'right';
  /** 是否显示遮罩层 */
  overlay?: boolean;
  /** 遮罩层颜色 */
  overlayColor?: string;
  /** 遮罩层透明度 */
  overlayOpacity?: number;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 文本样式 */
  textStyle?: TextStyle;
}

/**
 * 获取指示器尺寸数值
 */
const getIndicatorSize = (size: IndicatorSize): 'small' | 'large' | number => {
  if (Platform.OS === 'ios') {
    const sizeMap: Record<IndicatorSize, 'small' | 'large'> = {
      small: 'small',
      medium: 'large',
      large: 'large',
    };
    return sizeMap[size];
  } else {
    const sizeMap: Record<IndicatorSize, number> = {
      small: 20,
      medium: 36,
      large: 48,
    };
    return sizeMap[size];
  }
};

/**
 * 获取文本尺寸
 */
const getTextSize = (size: IndicatorSize): number => {
  const sizeMap = {
    small: 12,
    medium: 14,
    large: 16,
  };
  return sizeMap[size];
};

/**
 * UnifiedActivityIndicator 组件
 */
export const UnifiedActivityIndicator: React.FC<UnifiedActivityIndicatorProps> = ({
  animating = true,
  size = 'medium',
  color = colors.primary,
  type = 'default',
  text,
  textPosition = 'bottom',
  overlay = false,
  overlayColor = '#000000',
  overlayOpacity = 0.5,
  containerStyle,
  textStyle,
}) => {
  const indicatorSize = getIndicatorSize(size);
  const textSize = getTextSize(size);

  // 渲染加载指示器
  const renderIndicator = () => {
    switch (type) {
      case 'default':
      case 'spinner':
        return (
          <RNActivityIndicator
            animating={animating}
            size={indicatorSize}
            color={color}
          />
        );
      case 'dots':
        // TODO: 实现点状加载指示器
        return (
          <RNActivityIndicator
            animating={animating}
            size={indicatorSize}
            color={color}
          />
        );
      default:
        return (
          <RNActivityIndicator
            animating={animating}
            size={indicatorSize}
            color={color}
          />
        );
    }
  };

  // 渲染加载文本
  const renderText = () => {
    if (!text) return null;

    return (
      <Text
        style={[
          styles.text,
          {
            fontSize: textSize,
            color: overlay ? colors.white : colors.text,
            marginTop: textPosition === 'bottom' ? spacing.sm : 0,
            marginLeft: textPosition === 'right' ? spacing.sm : 0,
          },
          textStyle,
        ]}
      >
        {text}
      </Text>
    );
  };

  // 内容容器
  const content = (
    <View
      style={[
        textPosition === 'bottom' ? styles.containerVertical : styles.containerHorizontal,
        overlay && styles.overlayContent,
        containerStyle,
      ]}
    >
      {renderIndicator()}
      {renderText()}
    </View>
  );

  // 如果需要遮罩层
  if (overlay) {
    return (
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: overlayColor,
            opacity: overlayOpacity,
          },
        ]}
        pointerEvents={animating ? 'auto' : 'none'}
      >
        {content}
      </View>
    );
  }

  return content;
};

/**
 * 全屏加载指示器
 */
export const FullScreenLoader: React.FC<{
  visible?: boolean;
  text?: string;
  color?: string;
}> = ({ visible = true, text = '加载中...', color = colors.primary }) => {
  if (!visible) return null;

  return (
    <View style={styles.fullScreenOverlay}>
      <UnifiedActivityIndicator
        size="large"
        color={color}
        text={text}
        overlay={false}
        textStyle={{ color: colors.white }}
      />
    </View>
  );
};

/**
 * 样式定义
 */
const styles = StyleSheet.create({
  containerVertical: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerHorizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '500',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  overlayContent: {
    backgroundColor: '#000000',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: spacing.md,
    opacity: 0.9,
  },
  fullScreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});

export default UnifiedActivityIndicator;
