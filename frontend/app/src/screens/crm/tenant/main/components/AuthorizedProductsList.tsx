/**
 * 授权产品列表组件（移动端版本）
 * 用于展示订单及其产品授权信息
 */
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Icon } from '@rneui/themed';
import { colors } from '../../../../../theme';

export interface TargetOrderData {
  invoicingOrderNo: string;
  orderNo: string;
  effectiveDate?: string;
  isTrialOrder?: number;
  status?: string;
  salesOrganization?: string;
  products: Array<{
    productId?: string;
    productName: string;
    unitName?: string;
    purchaseQuantity?: number;
    authorizedQuantity?: number;
    unit?: string;
  }>;
}

interface AuthorizedProductsListProps {
  orders: TargetOrderData[];
  loading?: boolean;
  isAgentScenario?: boolean;
  onDetail?: (order: TargetOrderData, product: TargetOrderData['products'][0]) => void;
}

/**
 * 授权产品列表组件
 */
export default function AuthorizedProductsList({
  orders,
  loading = false,
  isAgentScenario = false,
  onDetail,
}: AuthorizedProductsListProps) {
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  const toggleOrder = (orderNo: string) => {
    setExpandedOrders((prev) => {
      const next = new Set(prev);
      if (next.has(orderNo)) {
        next.delete(orderNo);
      } else {
        next.add(orderNo);
      }
      return next;
    });
  };

  const quantityColumnTitle = isAgentScenario ? '库存数量' : '购买数量';

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-textLight mt-4">加载中...</Text>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <Text className="text-textLight">暂无授权产品</Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
    >
      {orders.map((order) => {
        const isExpanded = expandedOrders.has(order.invoicingOrderNo);
        const hasProducts = order.products && order.products.length > 0;

        return (
          <View key={order.invoicingOrderNo} className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            {/* 订单头部 */}
            <TouchableOpacity
              onPress={() => toggleOrder(order.invoicingOrderNo)}
              className="flex-row items-center justify-between"
              activeOpacity={0.7}
            >
              <View className="flex-1">
                <View className="flex-row items-center mb-1">
                  <Text className="text-base font-semibold text-text mr-2">
                    订单号: {order.orderNo || order.invoicingOrderNo}
                  </Text>
                  {order.isTrialOrder === 1 && (
                    <View className="px-2 py-0.5 bg-warning/20 rounded">
                      <Text className="text-xs text-warning">试用</Text>
                    </View>
                  )}
                </View>
                {order.effectiveDate && (
                  <Text className="text-sm text-textLight">生效日期: {order.effectiveDate}</Text>
                )}
                {hasProducts && (
                  <Text className="text-sm text-textLight mt-1">
                    商品数量: {order.products.length}
                  </Text>
                )}
              </View>
              <Icon
                name={isExpanded ? 'down' : 'right'}
                type="antdesign"
                size={wp(4)}
                color={colors.textLight}
              />
            </TouchableOpacity>

            {/* 订单商品列表 */}
            {isExpanded && hasProducts && (
              <View className="mt-4 border-t border-gray-100 pt-4">
                <View className="mb-2">
                  <Text className="text-sm font-semibold text-text">商品列表</Text>
                </View>
                {order.products.map((product, index) => (
                  <View
                    key={`${order.invoicingOrderNo}-${index}`}
                    className={`bg-backgroundLight rounded-lg px-3 py-3 mb-2 ${
                      index === order.products.length - 1 ? 'mb-0' : ''
                    }`}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-sm font-medium text-text flex-1">
                        {product.productName || '未知商品'}
                      </Text>
                      {onDetail && (
                        <TouchableOpacity
                          onPress={() => onDetail(order, product)}
                          className="ml-2"
                          activeOpacity={0.7}
                        >
                          <Icon
                            name="info-circle"
                            type="antdesign"
                            size={wp(4.5)}
                            color={colors.primary}
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                    <View className="flex-row flex-wrap">
                      {product.unitName && (
                        <View className="mr-4 mb-1">
                          <Text className="text-xs text-textLight">单位</Text>
                          <Text className="text-sm text-text">{product.unitName}</Text>
                        </View>
                      )}
                      {!order.isTrialOrder && product.purchaseQuantity !== undefined && (
                        <View className="mr-4 mb-1">
                          <Text className="text-xs text-textLight">{quantityColumnTitle}</Text>
                          <Text className="text-sm text-text">{product.purchaseQuantity}</Text>
                        </View>
                      )}
                      {product.authorizedQuantity !== undefined && (
                        <View className="mr-4 mb-1">
                          <Text className="text-xs text-textLight">已授权数量</Text>
                          <Text className="text-sm text-text font-medium">
                            {product.authorizedQuantity}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

