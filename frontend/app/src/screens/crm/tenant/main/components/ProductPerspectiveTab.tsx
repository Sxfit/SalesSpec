/**
 * 商品视角Tab组件
 * 直接选择商品进行授权
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi, type CorporationDetail, type ProductAuthData } from '../../../../../api/tenant';
import { ListEmpty, ListHeader } from '../../../../../components/list';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

interface ProductPerspectiveTabProps {
  corporationDetail: CorporationDetail | null;
  loading?: boolean;
}

interface ProductItem {
  productId: string;
  productName: string;
  productCode?: string;
  unitName?: string;
  unwarrantQuantity?: number; // 可授权数量（直销场景）
  warrantQuantity?: number; // 已授权数量
  quantity?: number; // 已购买数量（直销场景）
  totalWarrantQuantity?: number; // 累计授权数量
  stockQuantity?: number; // 库存数量（代理商场景）
}

/**
 * 商品视角Tab组件
 */
export default function ProductPerspectiveTab({
  corporationDetail,
  loading = false,
}: ProductPerspectiveTabProps) {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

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

  // 加载商品授权列表
  const loadProducts = useCallback(async () => {
    if (!corporationDetail?.id) return;

    try {
      setDataLoading(true);
      const res = await tenantApi.getCorporationProducts({
        corporationId: corporationDetail.id,
      });

      if (Array.isArray(res)) {
        setProducts(res as ProductItem[]);
      } else {
        setProducts([]);
      }
    } catch (error) {
      logger.error('获取商品列表失败:', error);
      showToast('获取商品列表失败');
      setProducts([]);
    } finally {
      setDataLoading(false);
    }
  }, [corporationDetail?.id]);

  useEffect(() => {
    if (corporationDetail?.id) {
      loadProducts();
    }
  }, [corporationDetail?.id, loadProducts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }, [loadProducts]);

  // 处理商品授权按钮点击
  const handleProductAuthorization = useCallback(() => {
    if (!corporationDetail?.id) {
      showToast('租户ID不存在');
      return;
    }

    // 导航到商品选择页面（使用订单商品选择器，但不需要订单）
    // 可以创建一个通用的商品选择页面，或者复用合同中的 ProductSelector
    // 这里暂时使用一个简化的方案：直接调用 API 获取商品列表并让用户选择
    showToast('商品选择器功能开发中，请使用订单商品选择器');
  }, [corporationDetail?.id]);

  // 处理商品授权提交
  const submitAuthProducts = useCallback(
    async (data: {
      products: Array<{
        productId: string;
        authorizedQuantity: number;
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

        const isTrial = corporationDetail.serviceType !== 1;
        if (isTrial) {
          await tenantApi.createTrialProductAuth(authParams);
        } else {
          await tenantApi.createProductAuth(authParams);
        }

        showToast('商品授权成功');
        // 刷新列表
        loadProducts();
      } catch (error) {
        logger.error('商品授权失败:', error);
        showToast('商品授权失败');
      }
    },
    [corporationDetail, loadProducts],
  );

  const renderProductItem = useCallback(
    ({ item }: { item: ProductItem }) => (
      <View className="bg-white rounded-2xl px-4 py-4 mb-3 shadow-sm">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-text mb-1">
              {item.productName || '未知商品'}
            </Text>
            {item.productCode && (
              <Text className="text-sm text-textLight">编码: {item.productCode}</Text>
            )}
          </View>
        </View>

        <View className="border-t border-gray-100 pt-3">
          <View className="flex-row flex-wrap">
            {item.unitName && (
              <View className="w-1/2 mb-2">
                <Text className="text-xs text-textLight">单位</Text>
                <Text className="text-sm text-text">{item.unitName}</Text>
              </View>
            )}
            {isAgentScenario ? (
              <>
                {item.stockQuantity !== undefined && (
                  <View className="w-1/2 mb-2">
                    <Text className="text-xs text-textLight">库存数量</Text>
                    <Text className="text-sm text-text">{item.stockQuantity}</Text>
                  </View>
                )}
                {item.warrantQuantity !== undefined && (
                  <View className="w-1/2 mb-2">
                    <Text className="text-xs text-textLight">已授权数量</Text>
                    <Text className="text-sm text-text font-medium">
                      {item.warrantQuantity}
                    </Text>
                  </View>
                )}
              </>
            ) : (
              <>
                {item.unwarrantQuantity !== undefined && (
                  <View className="w-1/2 mb-2">
                    <Text className="text-xs text-textLight">可授权数量</Text>
                    <Text className="text-sm text-text">{item.unwarrantQuantity}</Text>
                  </View>
                )}
                {item.warrantQuantity !== undefined && (
                  <View className="w-1/2 mb-2">
                    <Text className="text-xs text-textLight">已授权数量</Text>
                    <Text className="text-sm text-text font-medium">
                      {item.warrantQuantity}
                    </Text>
                  </View>
                )}
                {item.quantity !== undefined && (
                  <View className="w-1/2 mb-2">
                    <Text className="text-xs text-textLight">已购买数量</Text>
                    <Text className="text-sm text-text">{item.quantity}</Text>
                  </View>
                )}
              </>
            )}
            {item.totalWarrantQuantity !== undefined && (
              <View className="w-1/2 mb-2">
                <Text className="text-xs text-textLight">累计授权数量</Text>
                <Text className="text-sm text-text">{item.totalWarrantQuantity}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    ),
    [isAgentScenario],
  );

  if (loading || !corporationDetail) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-textLight mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* 顶部按钮区域 */}
      <View className="bg-white px-4 py-3 border-b border-gray-100">
        <TouchableOpacity
          onPress={handleProductAuthorization}
          className="bg-primary rounded-lg py-3 items-center"
          activeOpacity={0.7}
        >
          <Text className="text-white font-medium">商品授权</Text>
        </TouchableOpacity>
      </View>

      {/* 商品列表 */}
      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.productId || `product-${Math.random()}`}
        ListHeaderComponent={
          products.length > 0 ? (
            <ListHeader total={products.length} label="个商品" />
          ) : null
        }
        ListEmptyComponent={
          dataLoading ? (
            <View className="py-8">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <ListEmpty isLoading={dataLoading} emptyText="暂无商品数据" />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{
          paddingBottom: wp(16),
          paddingHorizontal: wp(4),
          paddingTop: wp(2),
        }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

