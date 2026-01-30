import { useNavigation } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import type { RootStackParamList } from '../../../navigation';
import { navigate } from '../../../navigation';
import { colors } from '../../../theme';
import {
  clueMenuItems,
  opportunityMenuItems,
  orderMenuItems,
  productMenuItems,
  shareMenuItems,
} from './crm/menus';
import { customerMenuItems } from './crm/menus/customer';
import { tenantMenuItems } from './crm/menus/tenant';
import type { MenuItem } from './crm/types';

/**
 * 菜单项组件属性
 */
interface MenuItemCardProps {
  item: MenuItem;
  onPress: (item: MenuItem) => void;
}

/**
 * 菜单项组件 - 使用 memo 优化渲染性能
 */
const MenuItemCard = memo<MenuItemCardProps>(({ item, onPress }) => {
  const handlePress = useCallback(() => {
    onPress(item);
  }, [item, onPress]);

  return (
    <TouchableOpacity
      testID={`crm-menu-${item.id}`}
      className="items-center py-3.5 px-1 justify-center"
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={item.title}
    >
      <View className="mb-2 w-10 h-10 items-center justify-center">
        <Icon name={item.iconName} type={item.iconType} size={wp(8)} color={item.iconColor} />
      </View>
      <Text
        className="text-base text-text text-center mt-0.5"
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {item.title}
      </Text>
    </TouchableOpacity>
  );
});

MenuItemCard.displayName = 'MenuItemCard';


/**
 * CRM 页面主组件
 */
function CrmComponent() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');

  /**
   * 处理菜单项点击 - 使用 useCallback 缓存
   * 根据配置跳转到对应页面或触发自定义操作
   */
  const handleMenuPress = useCallback((item: MenuItem) => {
    if (item.onPress) {
      item.onPress();
    } else if (item.path) {
      // 所有菜单项的路由都是列表页，不需要参数（undefined类型）
      // 对于 undefined 类型的路由，可以传递 undefined 作为第二个参数
      navigate(item.path as keyof RootStackParamList, undefined);
    }
  }, []);

  /**
   * 初始化导航栏 - 仅在组件挂载时执行一次
   */
  useMount(() => {
    navigation.setOptions({
      title: '通用--CRM默认',
    });
  });

  /**
   * 渲染菜单网格的通用函数
   */
  const renderMenuGrid = useCallback(
    (items: MenuItem[]) => (
      <View className="flex-row flex-wrap">
        {items.map(item => (
          <View key={item.id} className="w-1/4 aspect-square justify-center items-center">
            <MenuItemCard item={item} onPress={handleMenuPress} />
          </View>
        ))}
      </View>
    ),
    [handleMenuPress],
  );

  /**
   * 使用 useMemo 缓存搜索框组件
   */
  const searchBar = useMemo(
    () => (
      <View className="flex-row items-center bg-white mt-2 mb-2 px-3 py-2.5 min-h-11">
        <Icon
          name="magnify"
          type="material-community"
          size={wp(5)}
          color={colors.textLight}
          style={{ marginRight: wp(2) }}
        />
        <TextInput
          className="flex-1 text-base text-text p-0 m-0"
          placeholder="搜索"
          placeholderTextColor={colors.textLight}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>
    ),
    [searchText],
  );

  return (
    <GradientScreenContainer edges={[]}>
      {searchBar}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: wp(4), flexGrow: 1 }}
      >
        {/* 商品及服务管理 */}
        {productMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">商品及服务管理</Text>
            </View>
            {renderMenuGrid(productMenuItems)}
          </View>
        )}

        {/* 线索管理 */}
        {clueMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">线索管理</Text>
            </View>
            {renderMenuGrid(clueMenuItems)}
          </View>
        )}

        {/* 客户管理 */}
        {customerMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">用户管理</Text>
            </View>
            {renderMenuGrid(customerMenuItems)}
          </View>
        )}

        {/* 机会管理 */}
        {opportunityMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">机会管理</Text>
            </View>
            {renderMenuGrid(opportunityMenuItems)}
          </View>
        )}

        {/* 合同管理 */}
        {orderMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">合同管理</Text>
            </View>
            {renderMenuGrid(orderMenuItems)}
          </View>
        )}

        {/* 租户管理 */}
        {tenantMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">租户管理</Text>
            </View>
            {renderMenuGrid(tenantMenuItems)}
          </View>
        )}

        {/* 用户管理 */}
        {/* {userMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">用户管理</Text>
            </View>
            {renderMenuGrid(userMenuItems)}
          </View>
        )} */}

        {/* 财务管理 */}
        {shareMenuItems.length > 0 && (
          <View className="mt-2 bg-white p-2">
            <View className="flex-row items-center justify-between px-4 mb-2.5 mt-1">
              <Text className="text-lg font-semibold text-text">财务管理</Text>
            </View>
            {renderMenuGrid(shareMenuItems)}
          </View>
        )}
      </ScrollView>
    </GradientScreenContainer>
  );
}

/**
 * 使用 memo 包装主组件，避免不必要的重渲染
 */
export default memo(CrmComponent);
