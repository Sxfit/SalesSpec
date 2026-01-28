/**
 * 租户详情页面
 * 使用Tab结构展示租户的各个功能模块
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi, type CorporationDetail } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { Tab, type TabItem } from '../../../../components/ui';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import BasicInfoTab from './components/BasicInfoTab';
import OrderPerspectiveTab from './components/OrderPerspectiveTab';
import ProductPerspectiveTab from './components/ProductPerspectiveTab';
import StoreListTab from './components/StoreListTab';

interface TenantDetailRouteParams {
  corporationId?: string;
  id?: string;
}

/**
 * 服务类型映射
 */
const serviceTypeMap: Record<number, string> = {
  1: '正式',
  2: '试用',
  3: '测试',
};

/**
 * 启用状态映射
 */
const enableStatusMap: Record<number, string> = {
  1: '正常',
  2: '停用',
};

const TenantDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">租户详情</Text>
  </View>
));

export default function TenantDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as TenantDetailRouteParams | undefined;
  const corporationId = params?.corporationId || params?.id;

  // 租户详情数据
  const [corporationDetail, setCorporationDetail] = useState<CorporationDetail | null>(null);
  const [loading, setLoading] = useState(false);
  // 当前激活的Tab
  const [activeTab, setActiveTab] = useState<string>('basic');
  const { show: showLoading, hide: hideLoading } = useLoading();

  // 获取租户详情
  const fetchCorporationDetail = useCallback(async () => {
    if (!corporationId) {
      showToast('租户ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await tenantApi.getCorporationDetail(corporationId);
      logger.info('租户详情数据:', res);
      setCorporationDetail(res);
      logger.debug('租户详情加载成功', {
        corporationId,
        corporationName: res?.corporationName || res?.name,
      });
    } catch (error) {
      logger.error('获取租户详情失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      showToast(`获取租户详情失败: ${errorMessage}`);
      // 不自动返回，允许用户重试
    } finally {
      setLoading(false);
    }
  }, [corporationId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <TenantDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑租户');
            navigation.navigate('CorporationForm', {
              corporationId: corporationId,
              onSuccess: () => {
                fetchCorporationDetail();
              },
            } as any);
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, corporationId, fetchCorporationDetail]);

  useMount(() => {
    fetchCorporationDetail();
  });

  /**
   * Tab配置
   */
  const tabItems: TabItem[] = useMemo(
    () => [
      { key: 'basic', label: '基础信息' },
      // { key: 'order', label: '订单视角' },
      { key: 'product', label: '商品授权' },
      { key: 'store', label: '门店列表' },
      { key: 'payment', label: '支付配置' },
      { key: 'stakeholder', label: '干系人' },
      { key: 'associated', label: '关联租户' },
      { key: 'usage', label: '使用详情' },
    ],
    [],
  );

  /**
   * 处理Tab切换
   */
  const handleTabChange = useCallback(
    (key: string) => {
      setActiveTab(key);

      // 对于需要导航到独立页面的Tab，直接导航
      switch (key) {
        case 'payment':
          navigation.navigate('TenantPaymentConfig', {
            corporationId,
          } as any);
          break;
        case 'stakeholder':
          navigation.navigate('StakeholderList', {
            corporationId,
          } as any);
          break;
        case 'associated':
          navigation.navigate('AssociatedTenantList', {
            corporationId,
            customerId: (corporationDetail as any)?.customerId,
            customerName: (corporationDetail as any)?.customerName,
          } as any);
          break;
        case 'usage':
          navigation.navigate('TenantUsageDetail', {
            corporationId,
            customerId: (corporationDetail as any)?.customerId,
          } as any);
          break;
        default:
          // 其他Tab在当前页面显示
          break;
      }
    },
    [navigation, corporationId, corporationDetail],
  );

  /**
   * 渲染Tab内容
   * 注意：始终返回组件，即使数据未加载完成，让子组件自己处理加载状态
   */
  const renderTabContent = useMemo(() => {
    // 需要导航的Tab不显示内容
    if (['payment', 'stakeholder', 'associated', 'usage'].includes(activeTab)) {
      return null;
    }

    // 始终返回组件，让子组件自己处理 loading 和 null 状态
    // 这样可以确保子组件的 hooks 始终被调用，避免 hooks 数量不一致
    switch (activeTab) {
      case 'basic':
        return (
          <BasicInfoTab
            corporationDetail={corporationDetail}
            loading={loading}
            editable={true}
            onEdit={() => {
              navigation.navigate('CorporationForm', {
                corporationId,
                onSuccess: () => {
                  fetchCorporationDetail();
                },
              } as any);
            }}
            onTrialConversion={async () => {
              if (!corporationId) {
                showToast('租户ID不存在');
                return;
              }

              Alert.alert(
                '确认转正',
                '确定要将此试用租户转为正式租户吗？此操作不可撤销。',
                [
                  {
                    text: '取消',
                    style: 'cancel',
                  },
                  {
                    text: '确认',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        showLoading();
                        await tenantApi.convertTrialCorporation({ corporationId });
                        hideLoading();
                        showToast('试用转正成功');
                        // 刷新租户详情
                        fetchCorporationDetail();
                      } catch (error) {
                        hideLoading();
                        logger.error('试用转正失败:', error);
                        showToast('试用转正失败');
                      }
                    },
                  },
                ],
              );
            }}
          />
        );
      case 'order':
        return (
          <OrderPerspectiveTab
            corporationDetail={corporationDetail}
            loading={loading}
          />
        );
      case 'product':
        return (
          <ProductPerspectiveTab
            corporationDetail={corporationDetail}
            loading={loading}
          />
        );
      case 'store':
        return (
          <StoreListTab
            corporationDetail={corporationDetail}
            loading={loading}
          />
        );
      default:
        return null;
    }
  }, [activeTab, corporationDetail, loading, navigation, corporationId, fetchCorporationDetail]);

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">正在加载租户详情...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!corporationDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            <Icon name="exclamation-circle" type="font-awesome" size={wp(16)} color={colors.textLight} />
            <Text className="text-textLight mt-4 text-center">暂无租户详情数据</Text>
            <Text className="text-textLight/60 text-sm text-center mt-2">
              该租户可能已被删除或您没有访问权限
            </Text>
            <TouchableOpacity
              onPress={() => {
                fetchCorporationDetail();
              }}
              className="bg-primary px-6 py-3 rounded-2xl mt-6"
            >
              <Text className="text-white font-medium">重新加载</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* Tab导航栏 */}
        <Tab items={tabItems} activeKey={activeTab} onChange={handleTabChange} />

        {/* Tab内容 */}
        <View className="flex-1">
          {renderTabContent}
        </View>
      </View>
    </GradientScreenContainer>
  );
}
