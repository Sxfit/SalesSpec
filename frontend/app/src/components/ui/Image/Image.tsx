/**
 * Image - 图片组件
 * 增强的图片组件，支持占位符和错误处理
 */

import React, { useState } from 'react';
import { View, Image as RNImage, ActivityIndicator, ViewStyle, ImageStyle, ImageSourcePropType } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 图片组件属性
 */
export interface ImageProps {
  /** 图片源 */
  source: ImageSourcePropType | { uri: string };
  /** 占位符图片 */
  placeholder?: ImageSourcePropType | { uri: string };
  /** 是否显示加载指示器 */
  showLoadingIndicator?: boolean;
  /** 是否显示错误图标 */
  showErrorIcon?: boolean;
  /** 图片样式 */
  style?: ImageStyle;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 圆角半径 */
  borderRadius?: number;
  /** 是否圆形 */
  circular?: boolean;
  /** 测试 ID */
  testID?: string;
}

/**
 * Image 组件
 */
export function Image({
  source,
  placeholder,
  showLoadingIndicator = true,
  showErrorIcon = true,
  style,
  containerStyle,
  borderRadius: customBorderRadius,
  circular = false,
  testID,
}: ImageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [imageSource, setImageSource] = useState(source);

  const handleLoadStart = () => {
    setLoading(true);
    setError(false);
  };

  const handleLoadEnd = () => {
    setLoading(false);
  };

  const handleError = () => {
    setLoading(false);
    setError(true);
    if (placeholder) {
      setImageSource(placeholder);
    }
  };

  const borderRadiusValue = circular
    ? typeof style?.width === 'number'
      ? style.width / 2
      : typeof style?.height === 'number'
        ? style.height / 2
        : 50
    : customBorderRadius || borderRadius.md;

  return (
    <View
      className={cn(
        'items-center justify-center overflow-hidden',
        circular && 'rounded-full',
      )}
      style={[
        {
          borderRadius: borderRadiusValue,
          backgroundColor: colors.backgroundLight,
        },
        containerStyle,
      ]}
      testID={testID}
    >
      {!error ? (
        <RNImage
          source={imageSource}
          style={[
            {
              width: '100%',
              height: '100%',
              borderRadius: borderRadiusValue,
            },
            style,
          ]}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          resizeMode="cover"
        />
      ) : (
        showErrorIcon && (
          <View className="items-center justify-center p-4">
            <Icon
              name="image-off"
              type="material-community"
              size={32}
              color={colors.textSecondary}
            />
          </View>
        )
      )}
      {loading && showLoadingIndicator && !error && (
        <View className="absolute items-center justify-center">
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}
    </View>
  );
}

export default Image;
