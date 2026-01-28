/**
 * 合同签署详情页面
 * 显示合同电子签章的签署详情信息
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Linking,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { contractApi } from '../../../../api/contract';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ContractSigningDetailRouteParams {
  contractId?: string;
  id?: string;
  signingStatus?: string;
}

/**
 * 签署详情项
 */
interface SignDetailItem {
  firstName?: string;        // 签署人姓
  lastName?: string;          // 签署人名
  name?: string;              // 签署人全名
  signTime?: string;          // 签署时间
  signOrder?: number;         // 签署顺序
  role?: string;              // 签署角色
  status?: string;             // 签署状态：0-未签署，2-已签署
  signdocument?: string;      // 签署文件链接
  resultDocument?: string;    // 签署结果文件链接
  [key: string]: unknown;
}

/**
 * 签署详情卡片组件
 */
interface SignDetailCardProps {
  item: SignDetailItem;
  index: number;
}

function SignDetailCard({ item, index }: SignDetailCardProps) {
  /**
   * 获取签署人全名
   */
  const getSignerName = () => {
    const firstName = item.firstName || '';
    const lastName = item.lastName || '';
    const fullName = `${firstName}${lastName}`.trim();
    return fullName || item.name || '—';
  };

  /**
   * 获取签署状态文本
   */
  const getSigningStatusText = () => {
    if (item.status === '0') return '未签署';
    if (item.status === '2') return '已签署';
    return '—';
  };

  /**
   * 获取签署状态颜色
   */
  const getSigningStatusColor = () => {
    if (item.status === '2') return colors.success;
    if (item.status === '0') return colors.textLight;
    return colors.textLight;
  };

  /**
   * 打开文件链接
   */
  const handleOpenFile = useMemoizedFn(async (url?: string) => {
    if (!url) {
      showToast('文件链接不存在');
      return;
    }

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        showToast('无法打开该文件链接');
      }
    } catch (error) {
      logger.error('打开文件链接失败:', error);
      showToast('打开文件链接失败');
    }
  });

  const statusText = getSigningStatusText();
  const statusColor = getSigningStatusColor();

  return (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-base font-semibold text-text">
          {getSignerName()}
        </Text>
        <View
          className="px-2 py-1 rounded"
          style={{ backgroundColor: statusColor + '20' }}
        >
          <Text className="text-xs font-medium" style={{ color: statusColor }}>
            {statusText}
          </Text>
        </View>
      </View>

      {item.signOrder !== undefined && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">签署顺序：</Text>
          <Text className="text-sm text-text flex-1">{item.signOrder}</Text>
        </View>
      )}

      {item.role && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">签署角色：</Text>
          <Text className="text-sm text-text flex-1">{item.role}</Text>
        </View>
      )}

      {item.signTime && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">签署时间：</Text>
          <Text className="text-sm text-text flex-1">{formatDateTime(item.signTime)}</Text>
        </View>
      )}

      {item.signdocument && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">预览文件：</Text>
          <TouchableOpacity
            onPress={() => {
              handleOpenFile(item.signdocument);
            }}
            className="flex-1"
          >
            <Text className="text-sm text-primary" numberOfLines={1}>
              点击查看
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === '2' && (item.resultDocument || item.signdocument) && (
        <View className="flex-row items-center">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">结果文件：</Text>
          <TouchableOpacity
            onPress={() => {
              handleOpenFile(item.resultDocument || item.signdocument);
            }}
            className="flex-1"
          >
            <Text className="text-sm text-primary" numberOfLines={1}>
              点击查看
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function ContractSigningDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ContractSigningDetailRouteParams | undefined;
  const contractId = params?.contractId || params?.id;
  const signingStatus = params?.signingStatus;

  const [signDetails, setSignDetails] = useState<SignDetailItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () =>
      (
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
          <Text className="text-xl font-semibold text-text ml-2">签署详情</Text>
        </View>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取合同详情（包含签署详情）
   */
  const fetchContractDetail = useCallback(async () => {
    if (!contractId) {
      showToast('合同ID不存在');
      return;
    }

    try {
      setLoading(true);
      const response = await contractApi.getContractDetail({ id: contractId });
      
      // 从合同详情中获取签署详情
      const details = (response as any).signDetails || [];
      setSignDetails(Array.isArray(details) ? details : []);
    } catch (error) {
      logger.error('获取合同详情失败:', error);
      showToast('获取合同详情失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contractId]);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContractDetail();
  }, [fetchContractDetail]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchContractDetail();
      }
    }, [fetchContractDetail]),
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item, index }: { item: SignDetailItem; index: number }) => (
      <SignDetailCard item={item} index={index} />
    ),
    [],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无签署详情"
        searchEmptyText="未找到相关签署信息"
        icon="file-sign-outline"
      />
    ),
    [loading],
  );

  if (loading && signDetails.length === 0) {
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
        {/* 签署状态总览 */}
        {signDetails.length > 0 && (
          <View className="px-4 pt-4 pb-2">
            <View className="bg-white rounded-xl p-3 shadow-sm">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">签署状态</Text>
                <View
                  className="px-2 py-1 rounded"
                  style={{
                    backgroundColor:
                      signingStatus === '2'
                        ? colors.success + '20'
                        : signingStatus === '1'
                          ? colors.warning + '20'
                          : colors.textLight + '20',
                  }}
                >
                  <Text
                    className="text-xs font-medium"
                    style={{
                      color:
                        signingStatus === '2'
                          ? colors.success
                          : signingStatus === '1'
                            ? colors.warning
                            : colors.textLight,
                    }}
                  >
                    {signingStatus === '0'
                      ? '未签署'
                      : signingStatus === '1'
                        ? '签署中'
                        : signingStatus === '2'
                          ? '已签署'
                          : '—'}
                  </Text>
                </View>
              </View>
              <Text className="text-xs text-textLight mt-2">
                共 {signDetails.length} 位签署人
              </Text>
            </View>
          </View>
        )}

        <FlatList
          data={signDetails}
          keyExtractor={(item, index) => `sign-${index}-${item.signOrder || ''}`}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: wp(4),
            paddingTop: wp(2),
            paddingBottom: wp(4),
          }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GradientScreenContainer>
  );
}
