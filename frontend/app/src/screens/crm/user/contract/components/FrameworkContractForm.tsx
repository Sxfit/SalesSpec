/**
 * 框架合同表单组件
 * 实现框架合同特定字段
 */
import { BottomSheet, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, type BrandData } from '../../../../../api/brand';
import { orderApi, type Order } from '../../../../../api/order';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 框架合同表单数据接口
 */
export interface FrameworkContractFormData {
  relatedOrder?: string;                    // 关联订单ID（支持多选）
  relatedOrderNames?: string;                // 关联订单名称（显示用）
  buyer?: string;                           // 购买方（甲方）
  buyerAddress?: string;                    // 通信地址（购买方）
  buyerContact?: string;                    // 联系人（购买方）
  buyerPhone?: string;                      // 电话号码（购买方）
  buyerEmail?: string;                      // 电子邮件（购买方）
  sellerContact?: string;                   // 联系人（销售方）
  sellerPhone?: string;                     // 电话号码（销售方）
  sellerEmail?: string;                     // 电子邮件（销售方）
  authorizedBrand?: string[];               // 授权品牌ID列表
  authorizedBrandNames?: string;            // 授权品牌名称（显示用）
  authorizedRegion?: string;                // 授权使用地区
  quotationValidityPeriod?: string;         // 报价有效期
  totalAmountInWords?: string;             // 合同总金额（人民币大写）
  paymentTerms?: string;                    // 约定支付方式（支付条款）
  supplementaryAgreement?: string;          // 补充协议
  signingDate?: string;                     // 签订日期
  agreementEffectiveAndRenewalDate?: string; // 协议生效日期和自动续约日期
  onlineRateLocalVisaMastercard?: string;   // 线上费率-Local Visa/MasterCard
  onlineRateOverseasVisaMastercard?: string; // 线上费率-Overseas Visa/MasterCard
  onlineRateAmex?: string;                  // 线上费率-American Express (Amex)
  onlineRateJcb?: string;                   // 线上费率-JCB
  [key: string]: unknown;
}

/**
 * 框架合同表单组件属性
 */
export interface FrameworkContractFormProps {
  /** 表单值 */
  values: FrameworkContractFormData;
  /** 设置字段值 */
  setFieldValue: (field: string, value: any) => void;
  /** 是否只读 */
  onlyRead?: boolean;
  /** 客户详情数据（用于自动填充购买方信息） */
  customerDetail?: {
    customerName?: string;
    customerAddress?: string;
    contact?: string;
    contactPhone?: string;
    contactEmail?: string;
    customerBrandList?: Array<{ brandId?: string; brandName?: string }>;
  };
  /** 客户ID（用于获取订单列表） */
  customerId?: string;
  /** 关联订单变化回调（多选） */
  onRelatedOrderChange?: (orderIds: string[], orderNames: string) => void;
  /** 从订单加载商品清单回调 */
  onLoadProductsFromOrder?: (orderId: string) => Promise<void>;
}

/**
 * 框架合同表单组件
 */
export default function FrameworkContractForm({
  values,
  setFieldValue,
  onlyRead = false,
  customerDetail,
  customerId,
  onRelatedOrderChange,
  onLoadProductsFromOrder,
}: FrameworkContractFormProps) {
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [brandList, setBrandList] = useState<BrandData[]>([]);
  const [loading, setLoading] = useState(false);

  // 获取品牌列表
  React.useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await brandApi.list({});
        const brands = Array.isArray(response) 
          ? response 
          : ('list' in response && Array.isArray(response.list) ? response.list : []);
        setBrandList(brands);
      } catch (error) {
        // 忽略错误
      }
    };
    fetchBrands();
  }, []);

  /**
   * 获取订单列表
   */
  const fetchOrderList = useMemoizedFn(async (customerId?: string) => {
    if (!customerId) return;
    try {
      setLoading(true);
      const response = await orderApi.listOrder({
        customerId,
        pageNum: 1,
        pageSize: 100,
      });
      const orders = (response as any).list || [];
      setOrderList(orders);
    } catch (error) {
      logger.error('获取订单列表失败:', error);
      showToast('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 当订单选择器打开时，获取订单列表
   */
  useEffect(() => {
    if (orderModalVisible && customerId) {
      fetchOrderList(customerId);
    }
  }, [orderModalVisible, customerId, fetchOrderList]);

  // 从客户详情填充购买方信息
  React.useEffect(() => {
    if (customerDetail && !onlyRead) {
      if (customerDetail.customerName && !values.buyer) {
        setFieldValue('buyer', customerDetail.customerName);
      }
      if (customerDetail.customerAddress && !values.buyerAddress) {
        setFieldValue('buyerAddress', customerDetail.customerAddress);
      }
      if (customerDetail.contact && !values.buyerContact) {
        setFieldValue('buyerContact', customerDetail.contact);
      }
      if (customerDetail.contactPhone && !values.buyerPhone) {
        setFieldValue('buyerPhone', customerDetail.contactPhone);
      }
      if (customerDetail.contactEmail && !values.buyerEmail) {
        setFieldValue('buyerEmail', customerDetail.contactEmail);
      }
      // 填充授权品牌
      if (customerDetail.customerBrandList && customerDetail.customerBrandList.length > 0 && !values.authorizedBrand) {
        const brandIds = customerDetail.customerBrandList
          .map(b => b.brandId)
          .filter((id): id is string => !!id);
        const brandNames = customerDetail.customerBrandList
          .map(b => b.brandName)
          .filter((name): name is string => !!name)
          .join(', ');
        if (brandIds.length > 0) {
          setFieldValue('authorizedBrand', brandIds);
          setFieldValue('authorizedBrandNames', brandNames);
        }
      }
    }
  }, [customerDetail, onlyRead, values, setFieldValue]);

  return (
    <View className="mt-4">
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text">框架合同信息</Text>
      </View>

      {/* 关联订单（支持多选） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">关联订单</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            if (!customerId) {
              showToast('请先选择客户');
              return;
            }
            setOrderModalVisible(true);
          }}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead || !customerId}
        >
          <Text
            className={`flex-1 text-sm ${values.relatedOrderNames ? 'text-text' : 'text-textLight'}`}
          >
            {values.relatedOrderNames || (customerId ? '请选择关联订单（可多选）' : '请先选择客户')}
          </Text>
          {!onlyRead && customerId && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={orderModalVisible}
          onBackdropPress={() => setOrderModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择关联订单（可多选）</Text>
              <TouchableOpacity onPress={() => setOrderModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            {loading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="text-sm text-textLight mt-2">加载中...</Text>
              </View>
            ) : orderList.length > 0 ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                {orderList.map(order => {
                  const orderId = order.orderId || order.id || '';
                  const orderNo = order.orderNo || orderId;
                  const currentOrderIds = Array.isArray(values.relatedOrder) 
                    ? values.relatedOrder 
                    : values.relatedOrder ? [values.relatedOrder] : [];
                  const isSelected = currentOrderIds.includes(orderId);
                  return (
                    <TouchableOpacity
                      key={orderId}
                      onPress={async () => {
                        const newOrderIds = isSelected
                          ? currentOrderIds.filter(id => id !== orderId)
                          : [...currentOrderIds, orderId];
                        const selectedOrders = orderList.filter(o => {
                          const oId = o.orderId || o.id || '';
                          return newOrderIds.includes(oId);
                        });
                        const orderNames = selectedOrders.map(o => o.orderNo || o.orderId || o.id || '').join(', ');
                        
                        setFieldValue('relatedOrder', newOrderIds);
                        setFieldValue('relatedOrderNames', orderNames);
                        
                        // 触发关联订单变化回调
                        if (onRelatedOrderChange) {
                          onRelatedOrderChange(newOrderIds, orderNames);
                        }
                        
                        // 如果选择了订单，从第一个订单加载商品清单
                        if (newOrderIds.length > 0 && onLoadProductsFromOrder) {
                          try {
                            await onLoadProductsFromOrder(newOrderIds[0]);
                            if (!isSelected) {
                              showToast('已从订单加载商品清单');
                            }
                          } catch (error) {
                            logger.error('加载订单商品清单失败:', error);
                          }
                        }
                      }}
                      className="py-3 border-b border-gray-100 flex-row items-center"
                      activeOpacity={0.7}
                    >
                      <View
                        className="w-4 h-4 rounded border-2 mr-2 items-center justify-center"
                        style={{
                          borderColor: isSelected ? colors.primary : colors.textLight,
                        }}
                      >
                        {isSelected && (
                          <View
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: colors.primary }}
                          />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className="text-base text-text">{orderNo}</Text>
                        {order.customerName && (
                          <Text className="text-xs text-textLight mt-1">客户：{order.customerName}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-sm text-textLight">暂无订单数据</Text>
              </View>
            )}
          </View>
        </BottomSheet>
      </View>

      {/* 购买方（甲方）信息 */}
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text mb-2">购买方（甲方）信息</Text>
      </View>

      {/* 购买方 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">购买方</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入购买方"
            value={values.buyer}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('buyer', text)}
          />
        </View>
      </View>

      {/* 通信地址（购买方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">通信地址</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入通信地址"
            value={values.buyerAddress}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('buyerAddress', text)}
          />
        </View>
      </View>

      {/* 联系人（购买方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">联系人</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入联系人"
            value={values.buyerContact}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('buyerContact', text)}
          />
        </View>
      </View>

      {/* 电话号码（购买方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电话号码</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电话号码"
            value={values.buyerPhone}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="phone-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('buyerPhone', text)}
          />
        </View>
      </View>

      {/* 电子邮件（购买方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电子邮件</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电子邮件"
            value={values.buyerEmail}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('buyerEmail', text)}
          />
        </View>
      </View>

      {/* 销售方（乙方）信息 */}
      <View className="mx-4 mb-4 mt-4">
        <Text className="text-base font-semibold text-text mb-2">销售方（乙方）信息</Text>
      </View>

      {/* 联系人（销售方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">联系人</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入联系人"
            value={values.sellerContact}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('sellerContact', text)}
          />
        </View>
      </View>

      {/* 电话号码（销售方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电话号码</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电话号码"
            value={values.sellerPhone}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="phone-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('sellerPhone', text)}
          />
        </View>
      </View>

      {/* 电子邮件（销售方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电子邮件</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电子邮件"
            value={values.sellerEmail}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('sellerEmail', text)}
          />
        </View>
      </View>

      {/* 授权品牌 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">授权品牌</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setBrandModalVisible(true);
          }}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead}
        >
          <Text
            className={`flex-1 text-sm ${values.authorizedBrandNames ? 'text-text' : 'text-textLight'}`}
          >
            {values.authorizedBrandNames || '请选择授权品牌'}
          </Text>
          {!onlyRead && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={brandModalVisible}
          onBackdropPress={() => setBrandModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择授权品牌（可多选）</Text>
              <TouchableOpacity onPress={() => setBrandModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {brandList.map(brand => {
                const brandId = (brand as any).id || (brand as any).brandId || '';
                const isSelected = values.authorizedBrand?.includes(brandId);
                return (
                  <TouchableOpacity
                    key={brandId}
                    onPress={() => {
                      const currentBrands = values.authorizedBrand || [];
                      const newBrands = isSelected
                        ? currentBrands.filter(id => id !== brandId)
                        : [...currentBrands, brandId];
                      setFieldValue('authorizedBrand', newBrands);
                      const selectedBrands = brandList.filter(b => {
                        const bId = (b as any).id || (b as any).brandId || '';
                        return newBrands.includes(bId);
                      });
                      setFieldValue('authorizedBrandNames', selectedBrands.map(b => b.brandName).join(', '));
                    }}
                    className="py-3 border-b border-gray-100 flex-row items-center"
                    activeOpacity={0.7}
                  >
                    <View
                      className="w-4 h-4 rounded border-2 mr-2 items-center justify-center"
                      style={{
                        borderColor: isSelected ? colors.primary : colors.textLight,
                      }}
                    >
                      {isSelected && (
                        <View
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: colors.primary }}
                        />
                      )}
                    </View>
                    <Text className="text-base text-text flex-1">{brand.brandName}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>

      {/* 授权使用地区 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">授权使用地区</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入授权使用地区"
            value={values.authorizedRegion}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('authorizedRegion', text)}
          />
        </View>
      </View>

      {/* 报价有效期 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">报价有效期（月）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入报价有效期"
            value={values.quotationValidityPeriod}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="numeric"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('quotationValidityPeriod', text)}
          />
        </View>
      </View>

      {/* 约定支付方式（支付条款） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">约定支付方式</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入约定支付方式"
            value={values.paymentTerms}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            multiline
            numberOfLines={3}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'top',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              minHeight: wp(12),
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('paymentTerms', text)}
          />
        </View>
      </View>

      {/* 补充协议 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">补充协议</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入补充协议"
            value={values.supplementaryAgreement}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            multiline
            numberOfLines={4}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'top',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              minHeight: wp(15),
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('supplementaryAgreement', text)}
          />
        </View>
      </View>

      {/* 签订日期 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">签订日期</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入签订日期"
            value={values.signingDate}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('signingDate', text)}
          />
        </View>
      </View>

      {/* 协议生效日期和自动续约日期 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">协议生效日期和自动续约日期</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入协议生效日期和自动续约日期"
            value={values.agreementEffectiveAndRenewalDate}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('agreementEffectiveAndRenewalDate', text)}
          />
        </View>
      </View>

      {/* 线上费率 */}
      <View className="mx-4 mb-4 mt-4">
        <Text className="text-base font-semibold text-text mb-2">线上费率</Text>
      </View>

      {/* Local Visa/MasterCard */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">Local Visa/MasterCard</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入费率"
            value={values.onlineRateLocalVisaMastercard}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('onlineRateLocalVisaMastercard', text)}
          />
        </View>
      </View>

      {/* Overseas Visa/MasterCard */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">Overseas Visa/MasterCard</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入费率"
            value={values.onlineRateOverseasVisaMastercard}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('onlineRateOverseasVisaMastercard', text)}
          />
        </View>
      </View>

      {/* American Express (Amex) */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">American Express (Amex)</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入费率"
            value={values.onlineRateAmex}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('onlineRateAmex', text)}
          />
        </View>
      </View>

      {/* JCB */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">JCB</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入费率"
            value={values.onlineRateJcb}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'center',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              lineHeight: Platform.select({
                ios: wp(3) * 1.2,
                android: wp(3) * 1.4,
              }) as number,
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('onlineRateJcb', text)}
          />
        </View>
      </View>
    </View>
  );
}
