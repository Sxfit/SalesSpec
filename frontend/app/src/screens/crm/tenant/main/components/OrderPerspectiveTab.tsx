/**
 * 订单视角Tab组件
 * 从订单选择商品进行授权
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { tenantApi, type CorporationDetail, type ProductAuthData } from '../../../../../api/tenant';
import { useAppNavigation } from '../../../../../navigation';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';
import AuthorizedProductsList, {
  type TargetOrderData,
} from './AuthorizedProductsList';

interface OrderPerspectiveTabProps {
  corporationDetail: CorporationDetail | null;
  loading?: boolean;
}

/**
 * 订单视角Tab组件
 */
export default function OrderPerspectiveTab({
  corporationDetail,
  loading = false,
}: OrderPerspectiveTabProps) {
  const navigation = useAppNavigation();
  const [dataLoading, setDataLoading] = useState(false);
  const [orders, setOrders] = useState<TargetOrderData[]>([]);

  // 判断是否为代理商场景
  const isAgentScenario = useMemo(
    () => (corporationDetail as any)?.groupCustomerType === '1',
    [(corporationDetail as any)?.groupCustomerType],
  );

  // 判断是否为试用或测试租户
  const isTrialOrTest = useMemo(
    () =>
      corporationDetail?.serviceType === 2 || corporationDetail?.serviceType === 3,
    [corporationDetail?.serviceType],
  );

  /**
   * 将接口数据转换为前端需要的数据格式
   */
  const transformApiDataToTargetFormat = useCallback(
    (apiData: any[]): TargetOrderData[] => {
      return apiData.map((order) => {
        const effectiveDate = order.invoicingBeginTime
          ? new Date(order.invoicingBeginTime).toISOString().split('T')[0]
          : '';

        const products = (order.products || []).map((product: any) => ({
          productId: product.productId || product.id, // 保留 productId 用于详情导航
          productName: product.productName,
          unitName: product.unitName,
          purchaseQuantity: isAgentScenario
            ? product.usableQuantity || 0
            : product.quantity || 0,
          authorizedQuantity: product.authorizedQuantity || 0,
          unit: product.unit,
        }));

        return {
          effectiveDate,
          invoicingOrderNo: order.invoicingOrderNo || order.orderNo || '',
          isTrialOrder: order.isTrialOrder || 0,
          orderNo: order.orderNo || '',
          products,
          salesOrganization: '',
          status: order.status,
        };
      });
    },
    [isAgentScenario],
  );

  // 加载订单商品列表
  const loadOrders = useCallback(async () => {
    if (!corporationDetail?.id) return;

    try {
      setDataLoading(true);
      const res = await tenantApi.getCorporationOrders({
        corporationId: corporationDetail.id,
      });

      if (Array.isArray(res) && res.length > 0) {
        const data = transformApiDataToTargetFormat(res);
        setOrders(data);
      } else {
        setOrders([]);
      }
    } catch (error) {
      logger.error('获取订单列表失败:', error);
      showToast('获取订单列表失败');
      setOrders([]);
    } finally {
      setDataLoading(false);
    }
  }, [corporationDetail?.id, transformApiDataToTargetFormat]);

  useEffect(() => {
    if (corporationDetail?.id) {
      loadOrders();
    }
  }, [corporationDetail?.id, loadOrders]);

  // 处理商品授权提交
  const submitAuthProducts = useCallback(
    async (data: {
      orderId?: string;
      orderNo?: string;
      products: Array<{
        productId: string;
        authorizedQuantity: number;
        orderDetailId?: string;
      }>;
    }) => {
      if (!corporationDetail?.id) {
        showToast('租户ID不存在');
        return;
      }

      try {
        const authParams: ProductAuthData = {
          corporationId: corporationDetail.id,
          authInfoList: data.products.map((product) => ({
            productId: product.productId,
            authorizedQuantity: product.authorizedQuantity,
          })),
        };

        if (data.orderId) {
          authParams.orderId = data.orderId;
        }
        if (data.orderNo) {
          authParams.orderNo = data.orderNo;
        }

        const isTrial = corporationDetail.serviceType !== 1;
        if (isTrial) {
          await tenantApi.createTrialProductAuth(authParams);
        } else {
          await tenantApi.createProductAuth(authParams);
        }

        showToast('商品授权成功');
        // 刷新列表
        loadOrders();
      } catch (error) {
        logger.error('商品授权失败:', error);
        showToast('商品授权失败');
      }
    },
    [corporationDetail, loadOrders],
  );

  // 处理商品授权按钮点击
  const handleProductAuthorization = useCallback(() => {
    if (!corporationDetail?.id) {
      showToast('租户ID不存在');
      return;
    }

    // 导航到订单商品选择页面
    navigation.navigate('OrderProductSelector', {
      onSelect: async (orderData: {
        orderId: string;
        orderNo: string;
        products: Array<{ productId: string; authorizedQuantity: number }>;
      }) => {
        await submitAuthProducts({
          orderId: orderData.orderId,
          orderNo: orderData.orderNo,
          products: orderData.products,
        });
      },
    } as any);
  }, [corporationDetail?.id, navigation, submitAuthProducts]);

  // 处理试用申请按钮点击
  const handleTrialApplication = useCallback(() => {
    if (!corporationDetail?.id) {
      showToast('租户ID不存在');
      return;
    }

    // 导航到试用商品选择页面
    navigation.navigate('TrialProductSelector', {
      corporationId: corporationDetail.id,
      onSelect: async (products: Array<{ productId: string; authorizedQuantity: number }>) => {
        await submitAuthProducts({
          products,
        });
      },
    } as any);
  }, [corporationDetail?.id, navigation, submitAuthProducts]);

  // 处理产品详情
  const handleProductDetail = useCallback(
    (order: TargetOrderData, product: TargetOrderData['products'][0]) => {
      logger.debug('查看产品详情', { order, product });
      // 注意：product 中可能没有 productId，需要通过产品名称搜索产品实例
      // 这里暂时提示用户，实际实现需要根据产品名称或编码查找产品实例ID
      if ((product as any).productId) {
        navigation.navigate('ProductInstanceDetail', {
          instanceId: (product as any).productId,
        } as any);
      } else {
        showToast('产品ID不存在，无法查看详情');
      }
    },
    [navigation],
  );

  if (loading || !corporationDetail) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <Text className="text-textLight">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* 顶部按钮区域 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <View className="flex-row gap-2">
          {!isTrialOrTest && (
            <TouchableOpacity
              onPress={handleProductAuthorization}
              className="flex-1 bg-primary rounded-lg py-3 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-white font-medium">商品授权</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleTrialApplication}
            className={`${isTrialOrTest ? 'flex-1' : 'flex-1'} bg-backgroundLight rounded-lg py-3 items-center`}
            activeOpacity={0.7}
          >
            <Text className="text-text font-medium">试用申请</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 授权产品列表 */}
      <AuthorizedProductsList
        orders={orders}
        loading={dataLoading}
        isAgentScenario={isAgentScenario}
        onDetail={handleProductDetail}
      />
    </View>
  );
}

