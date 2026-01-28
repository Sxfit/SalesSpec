/**
 * @rneui/themed 主题配置
 * 基于纷享销客 App 的设计规范
 */

import { createTheme, Colors } from '@rneui/themed';
import { defaultTheme } from './index';

// 从现有主题获取颜色配置
const { colors } = defaultTheme;

/**
 * 纷享销客品牌浅色主题配置
 */
const lightColors: Partial<Colors> = {
  // 主色调 - 纷享销客橙色
  primary: colors.primary,         // #FF6B35
  
  // 次要色 - 用于次要操作
  secondary: colors.primaryDark,   // #E55A2B
  
  // 背景色
  background: colors.background,   // #F7F8FA
  white: colors.white,             // #FFFFFF
  
  // 灰色系
  grey0: colors.white,             // 最浅灰 #FFFFFF
  grey1: colors.backgroundLight,   // #F5F5F5
  grey2: colors.borderLight,       // #F1F1F1
  grey3: colors.border,            // #E5E5E5
  grey4: colors.textDisabled,      // #D9D9D9
  grey5: colors.grayLight,         // #979797
  
  // 灰色输出
  greyOutline: colors.border,      // #E5E5E5
  
  // 文本搜索背景
  searchBg: colors.backgroundLight, // #F5F5F5
  
  // 功能色
  success: colors.success,          // #1CC860
  warning: colors.warning,          // #FE7E04
  error: colors.error,              // #FC5A5A
  
  // 禁用状态
  disabled: colors.textDisabled,    // #D9D9D9
  
  // 分割线
  divider: colors.divider,          // #E0E0E0
  
  // 黑色（用于文本）
  black: colors.text,               // #192A3E
  
  // 平台特定颜色
  platform: {
    ios: {
      primary: colors.primary,
      secondary: colors.primaryDark,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      grey: colors.grayLight,
      searchBg: colors.backgroundLight,
    },
    android: {
      primary: colors.primary,
      secondary: colors.primaryDark,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      grey: colors.grayLight,
      searchBg: colors.backgroundLight,
    },
    web: {
      primary: colors.primary,
      secondary: colors.primaryDark,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      grey: colors.grayLight,
      searchBg: colors.backgroundLight,
    },
    default: {
      primary: colors.primary,
      secondary: colors.primaryDark,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      grey: colors.grayLight,
      searchBg: colors.backgroundLight,
    },
  },
};

/**
 * 纷享销客品牌深色主题配置
 */
const darkColors: Partial<Colors> = {
  // 主色调 - 深色模式下稍微调亮
  primary: colors.primaryLight,     // #FF8C5A
  
  // 次要色
  secondary: colors.primary,        // #FF6B35
  
  // 深色背景
  background: '#121212',
  white: '#1E1E1E',
  
  // 深色灰度
  grey0: '#1E1E1E',
  grey1: '#2C2C2C',
  grey2: '#383838',
  grey3: '#484848',
  grey4: '#5C5C5C',
  grey5: '#7C7C7C',
  
  // 灰色边框
  greyOutline: '#383838',
  
  // 搜索背景
  searchBg: '#2C2C2C',
  
  // 功能色（深色模式稍微调亮）
  success: '#2DD36F',
  warning: '#FFA642',
  error: '#FF6B6B',
  
  // 禁用状态
  disabled: '#5C5C5C',
  
  // 分割线
  divider: '#383838',
  
  // 深色模式文本（浅色）
  black: '#FFFFFF',
  
  // 平台特定颜色
  platform: {
    ios: {
      primary: colors.primaryLight,
      secondary: colors.primary,
      success: '#2DD36F',
      warning: '#FFA642',
      error: '#FF6B6B',
      grey: '#7C7C7C',
      searchBg: '#2C2C2C',
    },
    android: {
      primary: colors.primaryLight,
      secondary: colors.primary,
      success: '#2DD36F',
      warning: '#FFA642',
      error: '#FF6B6B',
      grey: '#7C7C7C',
      searchBg: '#2C2C2C',
    },
    web: {
      primary: colors.primaryLight,
      secondary: colors.primary,
      success: '#2DD36F',
      warning: '#FFA642',
      error: '#FF6B6B',
      grey: '#7C7C7C',
      searchBg: '#2C2C2C',
    },
    default: {
      primary: colors.primaryLight,
      secondary: colors.primary,
      success: '#2DD36F',
      warning: '#FFA642',
      error: '#FF6B6B',
      grey: '#7C7C7C',
      searchBg: '#2C2C2C',
    },
  },
};

/**
 * 纷享销客 App 主题
 * 使用 @rneui/themed 的 createTheme 方法
 */
export const fxxkTheme = createTheme({
  // 浅色模式颜色
  lightColors,
  // 深色模式颜色
  darkColors,
  // 默认模式
  mode: 'light',
  
  // 组件主题覆盖
  components: {
    // ============ 按钮组件 ============
    Button: (props, theme) => ({
      // 主按钮样式
      buttonStyle: {
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 24,
      },
      // 标题样式
      titleStyle: {
        fontSize: 16,
        fontWeight: '600',
      },
      // 禁用按钮样式
      disabledStyle: {
        backgroundColor: theme.colors.disabled,
        opacity: 0.6,
      },
      disabledTitleStyle: {
        color: colors.textLight,
      },
      // 按类型设置不同样式
      ...(props.type === 'outline' && {
        buttonStyle: {
          borderRadius: 8,
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderWidth: 1.5,
          borderColor: theme.colors.primary,
          backgroundColor: 'transparent',
        },
        titleStyle: {
          fontSize: 16,
          fontWeight: '600',
          color: theme.colors.primary,
        },
      }),
      ...(props.type === 'clear' && {
        titleStyle: {
          fontSize: 16,
          fontWeight: '500',
          color: theme.colors.primary,
        },
      }),
    }),
    
    // ============ 输入框组件 ============
    Input: {
      inputContainerStyle: {
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
      },
      inputStyle: {
        fontSize: 16,
        color: colors.text,
      },
      placeholderTextColor: colors.textSecondary,
      labelStyle: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.textSecondary,
        marginBottom: 8,
      },
      errorStyle: {
        fontSize: 12,
        color: colors.error,
      },
    },
    
    // ============ 文本组件 ============
    Text: (props, theme) => ({
      style: {
        color: theme.colors.black,
        fontSize: 14,
      },
      // H1 标题
      ...(props.h1 && {
        h1Style: {
          fontSize: 24,
          fontWeight: '700',
          color: theme.colors.black,
        },
      }),
      // H2 标题
      ...(props.h2 && {
        h2Style: {
          fontSize: 20,
          fontWeight: '600',
          color: theme.colors.black,
        },
      }),
      // H3 标题
      ...(props.h3 && {
        h3Style: {
          fontSize: 18,
          fontWeight: '600',
          color: theme.colors.black,
        },
      }),
      // H4 标题
      ...(props.h4 && {
        h4Style: {
          fontSize: 16,
          fontWeight: '500',
          color: theme.colors.black,
        },
      }),
    }),
    
    // ============ 卡片组件 ============
    Card: {
      containerStyle: {
        borderRadius: 12,
        borderWidth: 0,
        padding: 16,
        margin: 0,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      },
    },
    
    // ============ 列表项组件 ============
    ListItem: {
      containerStyle: {
        backgroundColor: 'transparent',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 0.5,
        borderBottomColor: colors.borderLight,
      },
    },
    
    // ============ 图标组件 ============
    Icon: (props, theme) => ({
      color: props.color || theme.colors.black,
      size: props.size || 24,
    }),
    
    // ============ 头像组件 ============
    Avatar: (props) => ({
      rounded: true,
      size: props.size || 40,
      containerStyle: {
        backgroundColor: colors.backgroundLight,
      },
    }),
    
    // ============ 徽章组件 ============
    Badge: (props, theme) => ({
      badgeStyle: {
        borderRadius: 10,
        paddingHorizontal: 6,
        height: 20,
        minWidth: 20,
        backgroundColor: props.status === 'success' 
          ? theme.colors.success 
          : props.status === 'warning'
          ? theme.colors.warning
          : props.status === 'error'
          ? theme.colors.error
          : theme.colors.primary,
      },
      textStyle: {
        fontSize: 12,
        fontWeight: '600',
      },
    }),
    
    // ============ 复选框组件 ============
    CheckBox: (props, theme) => ({
      containerStyle: {
        backgroundColor: 'transparent',
        borderWidth: 0,
        padding: 0,
        margin: 0,
      },
      textStyle: {
        fontSize: 14,
        fontWeight: '400',
        color: theme.colors.black,
      },
      checkedColor: theme.colors.primary,
      uncheckedColor: colors.border,
    }),
    
    // ============ 开关组件 ============
    Switch: (props, theme) => ({
      color: theme.colors.primary,
      trackColor: {
        false: colors.border,
        true: theme.colors.primary,
      },
    }),
    
    // ============ 搜索栏组件 ============
    SearchBar: (props, theme) => ({
      containerStyle: {
        backgroundColor: 'transparent',
        borderTopWidth: 0,
        borderBottomWidth: 0,
        paddingHorizontal: 0,
      },
      inputContainerStyle: {
        backgroundColor: theme.colors.searchBg,
        borderRadius: 8,
        height: 40,
      },
      inputStyle: {
        fontSize: 14,
        color: theme.colors.black,
      },
      placeholderTextColor: colors.textSecondary,
      searchIcon: {
        color: colors.textSecondary,
        size: 20,
      },
      clearIcon: {
        color: colors.textSecondary,
        size: 20,
      },
    }),
    
    // ============ 分割线组件 ============
    Divider: (props, theme) => ({
      color: theme.colors.divider,
      width: 0.5,
      style: {
        marginVertical: props.orientation === 'vertical' ? 0 : 8,
        marginHorizontal: props.orientation === 'vertical' ? 8 : 0,
      },
    }),
    
    // ============ 骨架屏组件 ============
    Skeleton: (props, theme) => ({
      animation: 'pulse',
      skeletonStyle: {
        backgroundColor: theme.colors.grey2,
      },
    }),
    
    // ============ 头部组件 ============
    Header: (props, theme) => ({
      backgroundColor: theme.colors.white,
      containerStyle: {
        borderBottomWidth: 0.5,
        borderBottomColor: theme.colors.divider,
      },
      centerComponent: {
        style: {
          fontSize: 18,
          fontWeight: '600',
          color: theme.colors.black,
        },
      },
      leftComponent: {
        color: theme.colors.black,
      },
      rightComponent: {
        color: theme.colors.primary,
      },
    }),
    
    // ============ 底部表单组件 ============
    BottomSheet: {
      containerStyle: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
      },
    },
    
    // ============ 遮罩层组件 ============
    Overlay: {
      overlayStyle: {
        borderRadius: 12,
        padding: 20,
        backgroundColor: colors.white,
      },
      backdropStyle: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
      },
    },
    
    // ============ FAB 组件 ============
    FAB: (props, theme) => ({
      color: theme.colors.primary,
      style: {
        backgroundColor: theme.colors.primary,
      },
      titleStyle: {
        color: colors.white,
        fontWeight: '600',
      },
    }),
    
    // ============ 芯片组件 ============
    Chip: (props, theme) => ({
      containerStyle: {
        borderRadius: 16,
      },
      buttonStyle: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: props.type === 'outline' 
          ? 'transparent' 
          : theme.colors.primary,
        borderWidth: props.type === 'outline' ? 1 : 0,
        borderColor: theme.colors.primary,
      },
      titleStyle: {
        fontSize: 12,
        fontWeight: '500',
        color: props.type === 'outline' 
          ? theme.colors.primary 
          : colors.white,
      },
    }),
    
    // ============ Tab组件 ============
    Tab: (props, theme) => ({
      indicatorStyle: {
        backgroundColor: theme.colors.primary,
        height: 3,
      },
      containerStyle: {
        backgroundColor: theme.colors.white,
      },
    }),
    
    // ============ TabItem组件 ============
    TabItem: (props, theme) => ({
      titleStyle: (active: boolean) => ({
        fontSize: 14,
        fontWeight: active ? '600' : '400',
        color: active ? theme.colors.primary : colors.textSecondary,
      }),
      containerStyle: {
        backgroundColor: 'transparent',
      },
    }),
    
    // ============ 滑块组件 ============
    Slider: (props, theme) => ({
      thumbStyle: {
        backgroundColor: theme.colors.primary,
        width: 20,
        height: 20,
      },
      trackStyle: {
        height: 4,
        borderRadius: 2,
      },
      minimumTrackTintColor: theme.colors.primary,
      maximumTrackTintColor: theme.colors.grey3,
    }),
    
    // ============ 对话框组件 ============
    Dialog: {
      overlayStyle: {
        borderRadius: 16,
        padding: 20,
        backgroundColor: colors.white,
        width: '85%',
        maxWidth: 400,
      },
    },
    
    // ============ 图片组件 ============
    Image: {
      containerStyle: {
        backgroundColor: colors.backgroundLight,
      },
      placeholderStyle: {
        backgroundColor: colors.backgroundLight,
      },
    },
    
    // ============ 工具提示组件 ============
    Tooltip: (_props, _theme) => ({
      backgroundColor: colors.grayDark,
      containerStyle: {
        borderRadius: 8,
        padding: 12,
      },
      pointerStyle: {
        borderTopColor: colors.grayDark,
      },
    }),
    
    // ============ 进度条组件 ============
    LinearProgress: (_props, theme) => ({
      color: theme.colors.primary,
      trackColor: theme.colors.grey2,
      style: {
        height: 4,
        borderRadius: 2,
      },
    }),
    
    // ============ 速度拨号组件 ============
    SpeedDial: (props, theme) => ({
      color: theme.colors.primary,
      buttonStyle: {
        backgroundColor: theme.colors.primary,
      },
      titleStyle: {
        color: colors.white,
      },
    }),
  },
});

/**
 * 导出主题类型
 */
export type FxxkTheme = typeof fxxkTheme;

/**
 * 深色主题配置
 */
export const fxxkDarkTheme = createTheme({
  ...fxxkTheme,
  mode: 'dark',
});

export default fxxkTheme;
