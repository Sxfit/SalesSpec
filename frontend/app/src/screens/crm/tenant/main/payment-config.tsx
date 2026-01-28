/**
 * 租户支付渠道配置页面
 * 支持查看、添加、编辑、删除支付渠道配置
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { paymentApi, type PayChannel, type PaymentChannel } from '../../../../api/payment';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface PaymentConfigRouteParams {
  corporationId?: string;
  id?: string;
}

/**
 * 支付渠道配置项
 */
interface PaymentChannelConfig extends PaymentChannel {
  channelName?: string;
  currency?: string;
  methodTypes?: string[];
  [key: string]: unknown;
}

/**
 * 支付渠道卡片组件
 */
interface PaymentChannelCardProps {
  item: PaymentChannelConfig;
  onPress?: () => void;
  onDelete?: () => void;
}

function PaymentChannelCard({ item, onPress, onDelete }: PaymentChannelCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 overflow-hidden"
      activeOpacity={0.7}
    >
      {/* 顶部区域 */}
      <View className="flex-row items-center justify-between p-4 pb-3">
        <View className="flex-1 pr-4">
          <Text className="text-base font-semibold text-text" numberOfLines={1}>
            {item.channelName || item.channelId || '未知渠道'}
          </Text>
          {item.channelId && (
            <View className="flex-row items-center mt-1">
              <Icon name="identifier" type="material-community" size={wp(3)} color={colors.textLight} />
              <Text className="text-xs text-textLight ml-1">{item.channelId}</Text>
            </View>
          )}
        </View>
        <View className="bg-primary/10 px-3 py-1 rounded-full">
          <Text className="text-xs font-medium text-primary">
            排序: {item.sort ?? '-'}
          </Text>
        </View>
      </View>

      {/* 分割线 */}
      <View className="border-t border-gray-100 mx-4" />

      {/* 底部信息 */}
      <View className="flex-row items-center p-4 pt-3">
        {item.currency && (
          <View className="flex-row items-center flex-1">
            <Icon name="currency-usd" type="material-community" size={wp(3.5)} color={colors.success} />
            <Text className="text-sm text-textLight ml-1.5">
              {item.currency}
            </Text>
          </View>
        )}
        {onDelete && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="bg-error/10 px-3 py-1.5 rounded-lg"
            accessibilityRole="button"
            accessibilityLabel="删除"
          >
            <Icon name="delete-outline" type="material-community" size={wp(4)} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function PaymentConfigScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as PaymentConfigRouteParams | undefined;
  const corporationId = params?.corporationId || params?.id;
  const { show: showLoading, hide: hideLoading } = useLoading();

  const [channels, setChannels] = useState<PaymentChannelConfig[]>([]);
  const [availableChannels, setAvailableChannels] = useState<PayChannel[]>([]);
  const [loading, setLoading] = useState(false);
  const [addChannelModalVisible, setAddChannelModalVisible] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<PayChannel | null>(null);

  /**
   * 获取支付配置列表
   */
  const fetchPaymentConfig = useCallback(async () => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    try {
      setLoading(true);
      const response = await paymentApi.queryCorporation({ corporationId });
      // PC端返回的格式可能是扁平结构，需要适配
      const rawChannels = response.paymentConfig?.channels || [];
      
      // 如果返回的是扁平结构（包含 channelCode, currency 等），需要转换
      // 如果已经是简化结构（只有 channelId, sort），直接使用
      const processedChannels: PaymentChannelConfig[] = rawChannels.map((ch: any) => ({
        channelId: ch.channelId || ch.channelCode,
        sort: ch.sort || 0,
        channelName: ch.channelName,
        currency: ch.currency,
        ...ch,
      }));
      
      setChannels(processedChannels);
    } catch (error) {
      logger.error('获取支付配置失败:', error);
      showToast('获取支付配置失败');
    } finally {
      setLoading(false);
    }
  }, [corporationId]);

  /**
   * 获取可用支付渠道列表
   */
  const fetchAvailableChannels = useCallback(async () => {
    try {
      const response = await paymentApi.queryOperationlistPayChannel();
      // API可能返回 { code, msg, data: { list: [...] } } 格式
      // 但根据API定义，queryOperationlistPayChannel 直接返回 PayChannel[]
      // 如果实际返回格式不同，需要适配
      let channels: PayChannel[] = [];
      if (Array.isArray(response)) {
        channels = response;
      } else if (response && typeof response === 'object') {
        // 处理可能的包装格式
        if ('data' in response) {
          const data = (response as any).data;
          if (data && 'list' in data && Array.isArray(data.list)) {
            channels = data.list;
          } else if (Array.isArray(data)) {
            channels = data;
          }
        } else if ('list' in response && Array.isArray((response as any).list)) {
          channels = (response as any).list;
        }
      }
      setAvailableChannels(channels);
    } catch (error) {
      logger.error('获取可用支付渠道失败:', error);
      showToast('获取可用支付渠道失败');
    }
  }, []);

  /**
   * 保存支付配置
   */
  const savePaymentConfig = useMemoizedFn(async (newChannels: PaymentChannelConfig[]) => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    try {
      showLoading();
      // 构建保存数据，只包含必要的字段
      const channelsToSave = newChannels.map((ch) => ({
        channelId: ch.channelId,
        sort: ch.sort || 0,
      }));
      
      await paymentApi.saveOperationlistCorporation({
        corporationId,
        configUpdType: 'all',
        paymentConfig: {
          channels: channelsToSave,
        },
      });
      showToast('保存成功');
      await fetchPaymentConfig();
    } catch (error) {
      logger.error('保存支付配置失败:', error);
      showToast('保存支付配置失败');
    } finally {
      hideLoading();
    }
  });

  /**
   * 删除支付渠道
   */
  const handleDeleteChannel = useMemoizedFn(async (channelId: string) => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    try {
      showLoading();
      await paymentApi.corporationconfigremove({
        corporationId,
        channelId,
      });
      showToast('删除成功');
      await fetchPaymentConfig();
    } catch (error) {
      logger.error('删除支付渠道失败:', error);
      showToast('删除支付渠道失败');
    } finally {
      hideLoading();
    }
  });

  /**
   * 添加支付渠道
   */
  const handleAddChannel = useMemoizedFn(async (channel: PayChannel) => {
    if (!corporationId) {
      showToast('租户ID不存在');
      return;
    }

    // 检查是否已添加
    const isAlreadyAdded = channels.some((ch) => ch.channelId === channel.channelId);
    if (isAlreadyAdded) {
      showToast('该支付渠道已添加');
      return;
    }

    const newChannel: PaymentChannelConfig = {
      channelId: channel.channelId,
      sort: channels.length + 1,
      channelName: channel.channelName,
    };

    await savePaymentConfig([...channels, newChannel]);
    setAddChannelModalVisible(false);
    setSelectedChannel(null);
  });

  /**
   * 渲染可用支付渠道项
   */
  const renderAvailableChannelItem = useCallback(
    ({ item: channel }: { item: PayChannel }) => {
      const isAdded = channels.some((ch) => ch.channelId === channel.channelId);
      return (
        <TouchableOpacity
          onPress={() => {
            if (!isAdded) {
              handleAddChannel(channel);
            }
          }}
          disabled={isAdded}
          className={`bg-white rounded-xl p-4 mb-2 ${
            isAdded ? 'opacity-50' : 'opacity-100'
          }`}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-base font-semibold text-text">
                {channel.channelName || channel.channelId}
              </Text>
              {channel.supportedCurrency && channel.supportedCurrency.length > 0 && (
                <Text className="text-sm text-textLight mt-1">
                  支持币种：{channel.supportedCurrency.join(', ')}
                </Text>
              )}
            </View>
            {isAdded && (
              <View className="ml-2">
                <Text className="text-xs text-textLight">已添加</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [channels, handleAddChannel],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '支付渠道配置',
      headerTitleAlign: 'center',
      headerLeft: () => (
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={goBack}
            style={{ marginLeft: wp(-1) }}
            accessibilityRole="button"
            accessibilityLabel="返回"
          >
            <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
          </TouchableOpacity>
          <Divider
            width={1}
            style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
            color="#999999"
            orientation="vertical"
          />
        </View>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            setAddChannelModalVisible(true);
            fetchAvailableChannels();
          }}
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="添加支付渠道"
        >
          <Icon name="plus" type="material-community" size={wp(6)} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, fetchAvailableChannels]);

  useEffect(() => {
    if (corporationId) {
      fetchPaymentConfig();
    }
  }, [corporationId, fetchPaymentConfig]);

  if (loading && channels.length === 0) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {channels.length === 0 ? (
          <View className="flex-1 items-center justify-center px-4">
            <Icon
              name="credit-card-outline"
              type="material-community"
              size={wp(15)}
              color={colors.textLight}
            />
            <Text className="text-base text-textLight mt-4 text-center">
              暂无支付渠道配置
            </Text>
            <Text className="text-sm text-textLight mt-2 text-center">
              点击右上角"+"按钮添加支付渠道
            </Text>
          </View>
        ) : (
          <FlatList
            data={channels}
            keyExtractor={(item, index) => item.channelId || `channel-${index}`}
            renderItem={({ item }) => (
              <PaymentChannelCard
                item={item}
                onDelete={() => {
                  handleDeleteChannel(item.channelId);
                }}
              />
            )}
            contentContainerStyle={{ padding: wp(4), paddingBottom: wp(16) }}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* 添加支付渠道底部弹窗 */}
        <BottomSheet
          isVisible={addChannelModalVisible}
          onBackdropPress={() => {
            setAddChannelModalVisible(false);
            setSelectedChannel(null);
          }}
        >
          <View className="bg-white rounded-t-3xl p-4" style={{ maxHeight: wp(80) }}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择支付渠道</Text>
              <TouchableOpacity
                onPress={() => {
                  setAddChannelModalVisible(false);
                  setSelectedChannel(null);
                }}
              >
                <Icon name="close" type="material-community" size={wp(6)} color={colors.text} />
              </TouchableOpacity>
            </View>

            {availableChannels.length === 0 ? (
              <View className="items-center justify-center py-8">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-textLight mt-4">加载中...</Text>
              </View>
            ) : (
              <FlatList
                data={availableChannels}
                keyExtractor={(item) => item.channelId}
                renderItem={renderAvailableChannelItem}
                style={{ maxHeight: wp(60) }}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </BottomSheet>
      </View>
    </GradientScreenContainer>
  );
}
