/**
 * 主题配置
 * 统一管理应用的颜色、字体、间距等样式常量
 */

export interface ThemeColors {
  // 主色调
  primary: string;
  primaryLight: string;
  primaryDark: string;
  
  // 功能色
  success: string;
  successLight: string;
  warning: string;
  error: string;
  info: string;
  
  // 文本颜色
  text: string;
  textSecondary: string;
  textLight: string;
  textDisabled: string;
  
  // 背景色
  background: string;
  backgroundSecondary: string;
  backgroundLight: string;
  backgroundBrand: string;
  white: string;
  green: string;
  
  // 边框颜色
  border: string;
  borderLight: string;
  divider: string;
  
  // 其他常用色
  gray: string;
  grayLight: string;
  grayDark: string;
  purple: string;
  yellow: string;
  
    // 渐变色
    gradientStart: string;
    gradientEnd: string;
    
    // 全局背景渐变色（用于所有页面）
    backgroundGradient: string[];
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface ThemeTypography {
  h1: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
  h2: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
  h3: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
  body: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
  bodySmall: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
  caption: { fontSize: number; fontWeight: import('react-native').TextStyle['fontWeight'] };
}

export interface ThemeBorderRadius {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface ThemeShadow {
  sm: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  md: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  lg: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface Theme {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  typography: ThemeTypography;
  borderRadius: ThemeBorderRadius;
  shadow: ThemeShadow;
}

/**
 * 默认主题配置
 * 基于纷享销客的设计规范
 */
export const defaultTheme: Theme = {
  colors: {
    // 主色调 - 橙色系（纷享销客品牌色）
    primary: '#FF6B35',
    primaryLight: '#FF8C5A',
    primaryDark: '#E55A2B',

    // 功能色
    success: '#1CC860',
    successLight: '#4CAF50',
    warning: '#FE7E04',
    error: '#FC5A5A',
    info: '#2196F3',

    // 文本颜色
    text: '#192A3E',
    textSecondary: '#666666',
    textLight: '#999999',
    textDisabled: '#D9D9D9',

    // 背景色
    background: '#F7F8FA',
    backgroundSecondary: '#FFFFFF',
    backgroundLight: '#F5F5F5',
    // 品牌浅色背景（用于工作圈等页面）
    backgroundBrand: '#DFF0FF',
    white: '#FFFFFF',

    // 边框颜色
    border: '#E5E5E5',
    borderLight: '#F1F1F1',
    divider: '#E0E0E0',

    // 其他常用色
    gray: '#6A6A6A',
    grayLight: '#979797',
    grayDark: '#333333',
    purple: '#9C27B0',
    yellow: '#FFC107',

    // 渐变色
    gradientStart: '#E9FFF2',
    gradientEnd: '#FFFFFF',

    // 全局背景渐变色（从浅蓝到浅粉，从上到下）
    backgroundGradient: ['#d6edfb', '#f6f5fa', '#f8e6da'],
    green: '#1CC860',
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  typography: {
    h1: {
      fontSize: 24,
      fontWeight: '700',
    },
    h2: {
      fontSize: 20,
      fontWeight: '600',
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400',
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
    },
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

/**
 * 导出主题常量供直接使用
 */
export const colors = defaultTheme.colors;
export const spacing = defaultTheme.spacing;
export const typography = defaultTheme.typography;
export const borderRadius = defaultTheme.borderRadius;
export const shadow = defaultTheme.shadow;

/**
 * 导出 @rneui/themed 主题配置
 */
// 注意：不要在这里 re-export `./rneuiTheme`，否则 `rneuiTheme.ts` 若再引用本文件会形成循环依赖。
