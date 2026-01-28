import type {
  BottomTabBarProps,
  BottomTabNavigationEventMap,
} from '@react-navigation/bottom-tabs';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import type { NavigationHelpers, ParamListBase } from '@react-navigation/native';
import { useLinkBuilder } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import React, { useCallback, useMemo } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { iconSizes, tabBarSizes } from '../../constants/sizes';
import { colors } from '../../theme';
import Crm from './tabs/Crm';
import My from './tabs/My';
import Workbench from './tabs/Workbench';

// Tab 配置
const TAB_CONFIG = {
  // HomeTab: {
  //   label: '企信',
  //   icon: {
  //     focused: 'message-text',
  //     unfocused: 'message-text-outline',
  //   },
  // },
  WorkbenchTab: {
    label: '工作台',
    icon: {
      focused: 'briefcase',
      unfocused: 'briefcase-outline',
    },
  },
  CrmTab: {
    label: 'CRM',
    icon: {
      focused: 'chart-box',
      unfocused: 'chart-box-outline',
    },
  },
  MyTab: {
    label: '我',
    icon: {
      focused: 'account',
      unfocused: 'account-outline',
    },
  },
} as const;


interface MyTabBarProps extends BottomTabBarProps {
  state: BottomTabBarProps['state'];
  descriptors: BottomTabBarProps['descriptors'];
  navigation: NavigationHelpers<ParamListBase, BottomTabNavigationEventMap>;
}

const TabBarItem = React.memo<{
  route: BottomTabBarProps['state']['routes'][number];
  index: number;
  isFocused: boolean;
  options: BottomTabBarProps['descriptors'][string]['options'];
  config: typeof TAB_CONFIG[keyof typeof TAB_CONFIG] | undefined;
  label: string;
  navigation: NavigationHelpers<ParamListBase, BottomTabNavigationEventMap>;
  buildHref: ReturnType<typeof useLinkBuilder>['buildHref'];
}>(({ route, isFocused, options, config, label, navigation, buildHref }) => {
  const handlePress = useCallback(() => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      // Tab 导航使用 navigation.navigate
      navigation.navigate(route.name, route.params);
    }
  }, [isFocused, navigation, route.key, route.name, route.params]);

  const handleLongPress = useCallback(() => {
    navigation.emit({
      type: 'tabLongPress',
      target: route.key,
    });
  }, [navigation, route.key]);

  const iconName = useMemo(
    () => (isFocused ? config?.icon.focused : config?.icon.unfocused) || 'circle',
    [isFocused, config],
  );

  const iconColor = useMemo(
    () => (isFocused ? colors.primary : colors.textSecondary),
    [isFocused],
  );

  // 优化的文本样式 - 减少字符串拼接
  const textStyle = useMemo(
    () => ({
      fontSize: 12,
      marginTop: 4,
      color: isFocused ? colors.primary : colors.textSecondary,
      fontWeight: (isFocused ? '600' : '400') as '600' | '400',
    }),
    [isFocused],
  );

  return (
    <PlatformPressable
      href={buildHref(route.name, route.params)}
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel || label}
      accessibilityRole="tab"
      testID={options.tabBarButtonTestID}
      onPress={handlePress}
      onLongPress={handleLongPress}
      className="flex-1 items-center justify-center"
    >
      <View className="items-center justify-center">
        <Icon
          name={iconName}
          type="material-community"
          size={iconSizes.md}
          color={iconColor}
        />
        <Text style={textStyle}>
          {label}
        </Text>
      </View>
    </PlatformPressable>
  );
}, (prevProps, nextProps) => {
  // 自定义比较函数 - 只在关键属性变化时重新渲染
  return (
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.label === nextProps.label &&
    prevProps.route.key === nextProps.route.key
  );
});

TabBarItem.displayName = 'TabBarItem';

const MyTabBar = React.memo<MyTabBarProps>(({ state, descriptors, navigation }) => {
  const { buildHref } = useLinkBuilder();
  const insets = useSafeAreaInsets();

  const tabBarStyle = useMemo(
    () => ({
      paddingBottom: Math.max(insets.bottom, tabBarSizes.paddingBottom),
      height: tabBarSizes.height + Math.max(insets.bottom, tabBarSizes.paddingBottom),
    }),
    [insets.bottom],
  );

  // 预计算所有标签的配置信息 - 避免在渲染循环中重复计算
  const tabItems = useMemo(
    () =>
      state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const config = TAB_CONFIG[route.name as keyof typeof TAB_CONFIG];
        const label: string =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : config?.label || options.title || route.name;

        return {
          route,
          index,
          isFocused: state.index === index,
          options,
          config,
          label,
        };
      }),
    [state.routes, state.index, descriptors],
  );

  return (
    <View
      className="flex-row bg-white border-t border-border pt-2 shadow-lg"
      style={tabBarStyle}
    >
      {tabItems.map((item) => (
        <TabBarItem
          key={item.route.key}
          route={item.route}
          index={item.index}
          isFocused={item.isFocused}
          options={item.options}
          config={item.config}
          label={item.label}
          navigation={navigation}
          buildHref={buildHref}
        />
      ))}
    </View>
  );
}, (prevProps, nextProps) => {
  // 自定义比较 - 只在激活的标签改变时重新渲染
  return (
    prevProps.state.index === nextProps.state.index &&
    prevProps.state.routes.length === nextProps.state.routes.length
  );
});

MyTabBar.displayName = 'MyTabBar';


const HomeTabs = createBottomTabNavigator({
  tabBar: (props) => <MyTabBar {...props} />,
  screens: {
    // HomeTab: {
    //   screen: CorporateMessage,
    //   options: {
    //     // 冻结未激活的标签页以提升性能
    //     lazy: true,
    //     // 卸载未激活的屏幕以释放内存（可选，根据需求调整）
    //     unmountOnBlur: false,
    //   },
    // },
    WorkbenchTab: {
      screen: Workbench,
      options: {
        lazy: true,
        unmountOnBlur: false,
        tabBarButtonTestID: 'tab-workbench',
      },
    },
    CrmTab: {
      screen: Crm,
      options: {
        lazy: true,
        unmountOnBlur: false,
        tabBarButtonTestID: 'tab-crm',
      },
    },
    MyTab: {
      screen: My,
      options: {
        lazy: true,
        unmountOnBlur: false,
        tabBarButtonTestID: 'tab-my',
      },
    },
  },
  screenOptions: {
    headerTransparent: true,
    headerTitleAlign: 'center',
    contentStyle: {
      backgroundColor: 'transparent', // 屏幕内容区域背景色
    },
    // 启用懒加载以提升初始渲染性能
    lazy: true,
    // 保留未激活屏幕状态
    unmountOnBlur: false,
    // 冻结未激活的标签页
    freezeOnBlur: true,
  },
});

export default HomeTabs;