import { useNavigation } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import React, { useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { navigateToTodo } from '../../../navigation/helpers';
import { colors } from '../../../theme';

// 消息项数据类型
interface MessageItem {
  id: string;
  title: string;
  subtitle?: string;
  timestamp: string;
  iconColor: string;
  iconName: string;
  iconType?: string;
  tag?: string;
  badge?: string;
  customIcon?: React.ReactNode;
}

// 模拟数据
const mockMessages: MessageItem[] = [
  {
    id: '2',
    title: 'CRM消息',
    timestamp: '星期二',
    iconColor: '#9C27B0',
    iconName: 'bell',
    iconType: 'material-community',
  },
  {
    id: '3',
    title: '文件传输助手',
    subtitle: '欢迎使用文件传输助手!个人信息和文件在桌...',
    timestamp: '9月29日',
    iconColor: colors.success,
    iconName: 'folder-arrow-right',
    iconType: 'material-community',
  },
  {
    id: '4',
    title: '公共区域公海池',
    subtitle: '公海助手发出一条客户被转移到公海消息',
    timestamp: '星期二',
    iconColor: colors.info,
    iconName: 'account-group',
    iconType: 'material-community',
    tag: '公海',
  },
  {
    id: '5',
    title: '纷享客服',
    subtitle: '由于您长时间未回复,本次会话已结束,如有...',
    timestamp: '星期一',
    iconColor: colors.info,
    iconName: 'headset',
    iconType: 'material-community',
  },
  {
    id: '6',
    title: '文件助手',
    subtitle: '你有一条CRM导出资源下载消息',
    timestamp: '11月5日',
    iconColor: '#00BCD4',
    iconName: 'folder',
    iconType: 'material-community',
  },
  {
    id: '7',
    title: '日程通知',
    timestamp: '星期一',
    iconColor: colors.success,
    iconName: 'calendar',
    iconType: 'material-community',
    badge: '5',
  },
  {
    id: '8',
    title: '邀请同事',
    subtitle: '邀请更多同事加入平台',
    timestamp: '9月29日',
    iconColor: colors.info,
    iconName: 'account-plus',
    iconType: 'material-community',
  },
];


function PublicPoolIcon() {
  return (
    <View className="items-center justify-center">
      <Text className="text-base font-semibold text-white mb-0.5">R</Text>
      <Text className="text-xs text-white">睿食拓</Text>
    </View>
  );
}

const CorporateHeaderLeft = React.memo(() => {
  const handlePress = useMemoizedFn(() => {
    console.log('Menu clicked');
  });

  return (
    <TouchableOpacity
      className="w-18 items-center pl-4"
      onPress={handlePress}
    >
      <Icon
        name="account-details-outline"
        type="material-community"
        size={wp(6)}
        color={colors.text}
      />
    </TouchableOpacity>
  );
});

CorporateHeaderLeft.displayName = 'CorporateHeaderLeft';

const CorporateHeaderRight = React.memo(() => {
  const handlePress = useMemoizedFn(() => {
    console.log('Add clicked');
  });

  return (
    <TouchableOpacity
      className="w-18 items-center pr-4"
      onPress={handlePress}
    >
      <Icon
        name="plus"
        type="material-community"
        size={wp(6)}
        color={colors.text}
      />
    </TouchableOpacity>
  );
});

CorporateHeaderRight.displayName = 'CorporateHeaderRight';

const MessageItemComponent = React.memo<{ item: MessageItem; onPress: (id: string) => void }>(
  ({ item, onPress }) => {
    const handlePress = useMemoizedFn(() => {
      onPress(item.id);
    });

    const renderIcon = useMemo(() => {
      if (item.id === '4') {
        return <PublicPoolIcon />;
      }
      if (item.badge) {
        return <Text className="absolute text-sm font-semibold text-white">{item.badge}</Text>;
      }
      return (
        <Icon
          name={item.iconName}
          type={item.iconType || 'material-community'}
          size={wp(6)}
          color={colors.white}
        />
      );
    }, [item]);

    return (
      <TouchableOpacity
        className="flex-row items-center bg-white px-4 py-3 border-b border-border"
        onPress={handlePress}
      >
        {/* 图标 */}
        <View
          className="w-12 h-12 rounded-full items-center justify-center mr-3 relative"
          style={{ backgroundColor: item.iconColor }}
        >
          {renderIcon}
        </View>

        {/* 内容 */}
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text className="text-base font-medium text-text mr-2">{item.title}</Text>
            {item.tag && (
              <View className="bg-[#F5F5F5] px-2 py-0.5 rounded">
                <Text className="text-xs text-textLight">{item.tag}</Text>
              </View>
            )}
          </View>
          {item.subtitle && (
            <Text className="text-sm text-textSecondary mt-0.5" numberOfLines={1}>
              {item.subtitle}
            </Text>
          )}
        </View>

        {/* 时间戳 */}
        <Text className="text-xs text-textLight ml-2">{item.timestamp}</Text>
      </TouchableOpacity>
    );
  },
);

MessageItemComponent.displayName = 'MessageItemComponent';

export default function CorporateMessage() {
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');

  const filteredMessages = useMemo(() => {
    if (!searchText.trim()) {
      return mockMessages;
    }
    const query = searchText.toLowerCase();
    return mockMessages.filter(
      (msg) =>
        msg.title.toLowerCase().includes(query) ||
        msg.subtitle?.toLowerCase().includes(query) ||
        msg.tag?.toLowerCase().includes(query),
    );
  }, [searchText]);

  const handleMessagePress = useMemoizedFn((id: string) => {
    console.log('Message clicked:', id);
  });

  const handleSearchChange = useMemoizedFn((text: string) => {
    setSearchText(text);
  });

  const handleMicrophonePress = useMemoizedFn(() => {
    console.log('Microphone clicked');
  });

  const handleFilterPress = useMemoizedFn(() => {
    console.log('Filter clicked');
  });

  const renderMessageItem = useCallback(
    ({ item }: { item: MessageItem }) => (
      <MessageItemComponent item={item} onPress={handleMessagePress} />
    ),
    [handleMessagePress],
  );

  const keyExtractor = useCallback((item: MessageItem) => item.id, []);

  useMount(() => {
    navigation.setOptions({
      title: '企信',
      headerLeft: () => <CorporateHeaderLeft />,
      headerRight: () => <CorporateHeaderRight />,
    });
  });

  return (
    <GradientScreenContainer edges={[]}>
      {/* 搜索栏 */}
      <View className="flex-row items-center bg-white mx-4 mt-2 mb-2 px-3 py-2.5 rounded-lg border border-border">
        <Icon
          name="magnify"
          type="material-community"
          size={wp(5)}
          color={colors.textLight}
          style={{ marginRight: wp(1) }}
        />
        <TextInput
          className="flex-1 text-sm text-text ml-2"
          placeholder="搜索"
          placeholderTextColor={colors.textLight}
          value={searchText}
          onChangeText={handleSearchChange}
        />
        <TouchableOpacity onPress={handleMicrophonePress}>
          <Icon
            name="microphone"
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleFilterPress}
          style={{ marginLeft: wp(2) }}
        >
          <Icon
            name="filter-variant"
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        className="flex-row items-center  px-4 py-3 border-b border-border"
        onPress={() => {
          // 处理点击消息项
          // console.log('Message clicked:', item.id);
          navigateToTodo();
        }}
      >
        {/* 图标 */}
        <View className="w-12 h-12 rounded-full items-center justify-center mr-3 relative" style={{ backgroundColor: colors.green }}>
          <Icon
            name="check"
            type='material-community'
            size={wp(6)}
            color={colors.white}
          />
        </View>

        {/* 内容 */}
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text className="text-base font-medium text-text mr-2">待办事项</Text>

          </View>
          <Text className="text-sm text-textSecondary mt-0.5" numberOfLines={1}>
            您的待办事项已处理完毕
          </Text>
        </View>

        {/* 时间戳 */}
        <Text className="text-xs text-textLight ml-2">11月1日</Text>
      </TouchableOpacity>
      {/* 消息列表 */}
      <FlatList
        data={filteredMessages}
        renderItem={renderMessageItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingBottom: wp(4) }}
        showsVerticalScrollIndicator={false}
      />
    </GradientScreenContainer>
  );
}
