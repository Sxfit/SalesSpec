import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useMount } from 'ahooks';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  ScrollView,
  View,
} from 'react-native';
import GradientScreenContainer from '../../components/GradientScreenContainer';
import { UnifiedButton } from '../../components/unified';
import { navigateToLogin } from '../../navigation/exports';
import { getLanguage, setLanguage, SUPPORTED_LANGUAGES } from '../../utils/language';
import { logger } from '../../utils/logger';
import { clearAuthInfo } from '../../utils/requestHeaders';
import { getSystemTimezone, getTimezone, setTimezone } from '../../utils/timezone';
import { SettingListItem } from './components';

type RootStackParamList = {
  Login: undefined;
  Browser: { url: string; title?: string };
  ComponentDemo: undefined;
};

interface SettingItem {
  id: string;
  title: string;
  subtitle?: string;
  note?: string;
  onPress?: () => void;
}

export default function Setting() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { i18n } = useTranslation();
  
  // 语言和时区状态
  const [currentLanguage, setCurrentLanguage] = useState(getLanguage());
  const [currentTimezone, setCurrentTimezone] = useState(getTimezone());
  
  // 设置导航栏标题
  useMount(() => {
    navigation.setOptions({
      title: '设置',
      headerBackButtonDisplayMode: 'minimal',
    });
  });

  const handleLogoff = useCallback(async () => {
    try {
      // TODO: await client.get('logoff');
      await clearAuthInfo();
      navigateToLogin();
    } catch (error) {
      if (__DEV__) {
        logger.error('注销失败:', error);
      }
      Alert.alert('错误', '注销失败，请稍后重试');
    }
  }, []);

  const handleLogoffPress = useCallback(() => {
    Alert.alert('退出登录确认', '您确定要退出登录吗?', [
      {
        text: '取消',
        style: 'cancel',
      },
      {
        text: '确定',
        onPress: handleLogoff,
        style: 'destructive',
      },
    ]);
  }, [handleLogoff]);

  const showComingSoon = useCallback((title: string) => {
    Alert.alert('提示', `${title}功能开发中`);
  }, []);

  // 获取语言显示名称
  const getLanguageName = useCallback((lang: string) => {
    if (lang === SUPPORTED_LANGUAGES.ZH) return '简体中文';
    if (lang === SUPPORTED_LANGUAGES.EN) return 'English';
    return '简体中文';
  }, []);

  // 切换语言
  const handleLanguageChange = useCallback(() => {
    const newLang = currentLanguage === SUPPORTED_LANGUAGES.ZH 
      ? SUPPORTED_LANGUAGES.EN 
      : SUPPORTED_LANGUAGES.ZH;
    
    try {
      setLanguage(newLang);
      i18n.changeLanguage(newLang);
      setCurrentLanguage(newLang);
      Alert.alert('成功', `语言已切换为${getLanguageName(newLang)}`);
    } catch (_error) {
      Alert.alert('错误', '语言切换失败，请稍后重试');
    }
  }, [currentLanguage, i18n, getLanguageName]);

  // 获取时区显示名称
  const getTimezoneName = useCallback((tz: string) => {
    // 常见时区的中文名称映射
    const timezoneNames: Record<string, string> = {
      'Asia/Shanghai': '中国标准时间 (CST)',
      'Asia/Tokyo': '日本标准时间 (JST)',
      'America/New_York': '美国东部时间 (EST)',
      'America/Los_Angeles': '美国太平洋时间 (PST)',
      'Europe/London': '英国时间 (GMT)',
      'Europe/Paris': '欧洲中部时间 (CET)',
    };
    return timezoneNames[tz] || tz;
  }, []);

  // 重置时区为系统时区
  const handleTimezoneReset = useCallback(() => {
    Alert.alert(
      '重置时区',
      '是否重置为系统时区？',
      [
        {
          text: '取消',
          style: 'cancel',
        },
        {
          text: '确定',
          onPress: () => {
            try {
              const systemTz = getSystemTimezone();
              setTimezone(systemTz);
              setCurrentTimezone(systemTz);
              Alert.alert('成功', `时区已重置为：${getTimezoneName(systemTz)}`);
            } catch (_error) {
              Alert.alert('错误', '时区重置失败，请稍后重试');
            }
          },
        },
      ],
    );
  }, [getTimezoneName]);

  const settingItems: SettingItem[] = [
    // {
    //   id: 'external-card',
    //   title: '外部名片',
    //   onPress: () => showComingSoon('外部名片'),
    // },
    // {
    //   id: 'account-security',
    //   title: '账号与安全',
    //   onPress: () => showComingSoon('账号与安全'),
    // },
    // {
    //   id: 'link-account',
    //   title: '连接账户',
    //   onPress: () => showComingSoon('连接账户'),
    // },
    // {
    //   id: 'notification',
    //   title: '新消息通知',
    //   onPress: () => showComingSoon('新消息通知'),
    // },
    // {
    //   id: 'privacy',
    //   title: '隐私',
    //   onPress: () => showComingSoon('隐私'),
    // },
    // {
    //   id: 'general',
    //   title: '常规',
    //   onPress: () => showComingSoon('常规'),
    // },
    // {
    //   id: 'theme',
    //   title: '个性主题',
    //   onPress: () => showComingSoon('个性主题'),
    // },
    {
      id: 'language',
      title: '语言',
      subtitle: getLanguageName(currentLanguage),
      note: '点击切换中英文语言',
      onPress: handleLanguageChange,
    },
    {
      id: 'timezone',
      title: '时区',
      subtitle: getTimezoneName(currentTimezone),
      note: '点击重置为系统时区',
      onPress: handleTimezoneReset,
    },
    {
      id: 'component-demo',
      title: '组件库演示',
      subtitle: '查看所有 UI 组件',
      onPress: () => {
        navigation.navigate('ComponentDemo');
      },
    },
    // {
    //   id: 'invite',
    //   title: '邀请同事',
    //   onPress: () => showComingSoon('邀请同事'),
    // },
    // {
    //   id: 'about',
    //   title: '关于纷享销客',
    //   onPress: () => showComingSoon('关于纷享销客'),
    // },
  ];

  return (
      <GradientScreenContainer>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}>
          {/* 设置选项列表 */}
          <View className="bg-white mt-2">
            {settingItems.map((item, index) => (
              <SettingListItem
                key={item.id}
                title={item.title}
                subtitle={item.subtitle}
                note={item.note}
                onPress={() => item.onPress?.()}
                isFirst={index === 0}
              />
            ))}
          </View>

          {/* 底部退出登录按钮 */}
          <View className="mx-6 mt-8">
            <UnifiedButton
              title="退出登录"
              color="error"
              fullWidth
              onPress={handleLogoffPress}
            />
          </View>
          </ScrollView>
        </GradientScreenContainer>
  );
}

