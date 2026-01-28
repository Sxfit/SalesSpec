/**
 * 尺寸常量
 * 统一管理响应式尺寸，基于 widthPercentageToDP
 */
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';

/**
 * 字体大小常量
 */
export const fontSizes = {
  xs: wp(2.5), // 10px
  sm: wp(3), // 12px
  base: wp(3.5), // 14px
  md: wp(4), // 16px
  lg: wp(4.5), // 18px
  xl: wp(5), // 20px
  '2xl': wp(6), // 24px
  '3xl': wp(8), // 32px
  '4xl': wp(8.4), // 33.6px
} as const;

/**
 * 间距常量
 */
export const spacing = {
  xs: wp(1), // 4px
  sm: wp(2), // 8px
  md: wp(3), // 12px
  lg: wp(4), // 16px
  xl: wp(5), // 20px
  '2xl': wp(6), // 24px
  '3xl': wp(8), // 32px
} as const;

/**
 * 图标尺寸常量
 */
export const iconSizes = {
  xs: wp(4), // 16px
  sm: wp(5), // 20px
  md: wp(6), // 24px
  lg: wp(8), // 32px
  xl: wp(10), // 40px
  '2xl': wp(12), // 48px
} as const;

/**
 * 按钮高度常量
 */
export const buttonHeights = {
  sm: wp(10), // 40px
  md: wp(12), // 48px
  lg: wp(14), // 56px
  xl: wp(18), // 72px
} as const;

/**
 * 按钮宽度常量
 */
export const buttonWidths = {
  sm: wp(20), // 80px
  md: wp(30), // 120px
  lg: wp(40), // 160px
  full: '100%', // 100%
} as const;

/**
 * Tab Bar 相关尺寸
 */
export const tabBarSizes = {
  height: wp(18), // 72px
  iconSize: wp(6), // 24px
  labelSize: wp(3), // 12px
  paddingBottom: wp(2), // 8px
} as const;

