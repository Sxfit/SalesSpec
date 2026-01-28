/**
 * Avatar - 头像组件
 * 用于显示用户头像、图标或文字
 */

import React from 'react';
import { View, Text, Image, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';

/**
 * 头像尺寸
 */
export type AvatarSize = 'small' | 'medium' | 'large' | 'xlarge';

/**
 * 头像形状
 */
export type AvatarShape = 'circle' | 'rounded';

/**
 * 头像组件属性
 */
export interface AvatarProps {
  /** 头像图片源 */
  source?: { uri: string } | number;
  /** 头像文字（当没有图片时显示） */
  title?: string;
  /** 头像图标（当没有图片和文字时显示） */
  icon?: {
    name: string;
    type?: string;
    color?: string;
    size?: number;
  };
  /** 头像尺寸 */
  size?: AvatarSize;
  /** 头像形状 */
  shape?: AvatarShape;
  /** 背景颜色 */
  backgroundColor?: string;
  /** 文字颜色 */
  textColor?: string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 图片样式 */
  imageStyle?: ImageStyle;
  /** 文字样式 */
  titleStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * 获取头像尺寸
 */
const getSizeStyles = (size: AvatarSize) => {
  const sizeMap = {
    small: {
      width: 32,
      height: 32,
      fontSize: 12,
      iconSize: 16,
    },
    medium: {
      width: 40,
      height: 40,
      fontSize: 14,
      iconSize: 20,
    },
    large: {
      width: 56,
      height: 56,
      fontSize: 18,
      iconSize: 28,
    },
    xlarge: {
      width: 80,
      height: 80,
      fontSize: 24,
      iconSize: 40,
    },
  };
  return sizeMap[size];
};

/**
 * Avatar 组件
 */
export function Avatar({
  source,
  title,
  icon,
  size = 'medium',
  shape = 'circle',
  backgroundColor,
  textColor,
  containerStyle,
  imageStyle,
  titleStyle,
  testID,
}: AvatarProps) {
  const sizeStyles = getSizeStyles(size);
  const borderRadiusValue = shape === 'circle' ? sizeStyles.width / 2 : borderRadius.md;

  // 获取背景颜色
  const bgColor = backgroundColor || colors.backgroundLight;
  // 获取文字颜色
  const txtColor = textColor || colors.text;

  // 获取首字母或前两个字符
  const getInitials = (text?: string): string => {
    if (!text) return '';
    const words = text.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return text.substring(0, 2).toUpperCase();
  };

  return (
    <View
      className={cn(
        'items-center justify-center overflow-hidden',
        shape === 'circle' ? 'rounded-full' : 'rounded-lg',
      )}
      style={[
        {
          width: sizeStyles.width,
          height: sizeStyles.height,
          backgroundColor: bgColor,
          borderRadius: borderRadiusValue,
        },
        containerStyle,
      ]}
      testID={testID}
    >
      {source ? (
        <Image
          source={source}
          style={[
            {
              width: sizeStyles.width,
              height: sizeStyles.height,
              borderRadius: borderRadiusValue,
            },
            imageStyle,
          ]}
          resizeMode="cover"
        />
      ) : title ? (
        <Text
          className="font-semibold"
          style={[
            {
              fontSize: sizeStyles.fontSize,
              color: txtColor,
            },
            titleStyle,
          ]}
        >
          {getInitials(title)}
        </Text>
      ) : icon ? (
        <Icon
          name={icon.name}
          type={icon.type || 'material-community'}
          size={icon.size || sizeStyles.iconSize}
          color={icon.color || txtColor}
        />
      ) : null}
    </View>
  );
}

export default Avatar;
