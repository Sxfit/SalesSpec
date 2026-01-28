import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import type { AxiosRequestConfig } from 'axios';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useMMKVString } from 'react-native-mmkv';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { get } from '../../../api/client';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import type { RootStackParamList } from '../../../navigation';
import { navigate, navigateToSetting } from '../../../navigation/exports';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { STORAGE_KEYS, userStorage } from '../../../utils/mmkv';

/**
 * 菜单项类型定义
 */
interface MenuItem {
  id: string;
  title: string;
  iconName: string;
  iconType: string;
  iconColor: string;
  badge?: string;
  onPress?: () => void;
}
/**
 * 个人信息接口
 * 根据 API 返回结构提取需要的字段
 */
interface ProfileInfo {
  name?: string;
  corporation?: {
    name?: string;
  };
}

/**
 * 我的页面主组件
 * 展示用户个人信息和相关功能入口
 */
export default function My() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [username, setUsername] = useMMKVString(STORAGE_KEYS.USER_NAME, userStorage);
  const [corporationName, setCorporationName] = useMMKVString(
    STORAGE_KEYS.USER_CORPORATION_NAME,
    userStorage,
  );

  /**
   * 菜单项配置
   */
  const menuItems: MenuItem[] = [
    {
      id: '1',
      title: '我的通知',
      iconName: 'bell-outline',
      iconType: 'material-community',
      iconColor: colors.warning,
      onPress: () => {
        navigate('NotifyList');
      },
    },
    {
      id: '2',
      title: '我的待办',
      iconName: 'clock-outline',
      iconType: 'material-community',
      iconColor: colors.info,
      onPress: () => {
        navigate('MyTodoList');
      },
    },
    {
      id: '3',
      title: '我负责的任务',
      iconName: 'star',
      iconType: 'material-community',
      iconColor: colors.info,
      onPress: () => {
        navigate('MyTaskList');
      },
    },
    {
      id: '4',
      title: '我逾期的任务',
      iconName: 'alert-circle',
      iconType: 'material-community',
      iconColor: colors.error,
      onPress: () => {
        navigate('MyOverdueTaskList');
      },
    },
    {
      id: '8',
      title: '设置',
      iconName: 'cog-outline',
      iconType: 'material-community',
      iconColor: colors.info,
      onPress: () => {
        navigateToSetting();
      },
    },
  ];

  /**
   * 初始化导航栏和加载个人信息
   */
  useMount(() => {
    navigation.setOptions({
      title: '我',
    });

    /**
     * 加载个人信息
     */
    void (async () => {
      try {
        const profile = await get<ProfileInfo>('/vulcan/profile/getInfo', {
          hideLoading: true,
        } as AxiosRequestConfig);

        if (profile?.name) {
          setUsername(profile.name);
        }

        const corpName = profile?.corporation?.name;
        if (corpName) {
          setCorporationName(corpName);
        }
      } catch (error) {
        if (__DEV__) {
          logger.error('Failed to load profile info:', error);
        }
      }
    })();
  });

  return (
    <GradientScreenContainer edges={[]}>
      <View className="flex-1">
        {/* 用户资料区域 */}
        <TouchableOpacity
          className="flex-row items-center px-4 mb-4"
          onPress={() => {
            console.log('点击用户资料');
          }}
        >
          {/* 头像 */}
          <View className="w-16 h-16 rounded-full bg-[#E0E0E0] items-center justify-center mr-4">
            <Icon name="account" type="material-community" size={wp(8)} color={colors.textLight} />
          </View>

          {/* 用户信息 */}
          <View className="flex-1">
            <Text className="text-lg font-semibold text-text mb-1">{username}</Text>
            <View className="flex-row items-center">
              <Text className="text-base text-text mr-1">{corporationName}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* 菜单列表 */}
        <View className="bg-white mt-20 mx-4 rounded-lg">
          {menuItems.map(item => (
            <TouchableOpacity
              key={item.id}
              className="flex-row items-center px-4 py-4 border-b border-border"
              onPress={item.onPress}
            >
              <Icon
                name={item.iconName}
                type={item.iconType}
                size={wp(5)}
                color={item.iconColor}
                style={{ marginRight: wp(3) }}
              />
              <View className="flex-1 flex-row items-center">
                <Text className="text-base text-text flex-1">{item.title}</Text>
                {item.badge && (
                  <View className="bg-orange rounded-lg min-w-[5%] h-[5%] items-center justify-center px-1.5 mr-2">
                    <Text className="text-base text-white font-semibold">{item.badge}</Text>
                  </View>
                )}
                <Icon
                  name="chevron-right"
                  type="material-community"
                  size={wp(5)}
                  color={colors.textLight}
                  style={{ marginLeft: wp(2) }}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>


      </View>
    </GradientScreenContainer>
  );
}
