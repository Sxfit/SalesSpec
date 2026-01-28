/**
 * 销售合同表单组件
 * 根据合同类型动态展示销售合同个性字段
 */
import { BottomSheet, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, type BrandData } from '../../../../../api/brand';
import { commonApi, type CountryOption } from '../../../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../../../utils/enumCache';
import { orderApi, type Order } from '../../../../../api/order';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 销售合同表单数据接口
 */
export interface SalesContractFormData {
  relatedOrder?: string;                    // 关联订单ID
  relatedOrderName?: string;                 // 关联订单名称
  buyer?: string;                           // 购买方（甲方）
  buyerAddress?: string;                    // 通信地址（购买方）
  buyerCountry?: string;                    // 购买方国家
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
  productDescription?: string;              // 产品说明
  totalAmountInWords?: string;              // 合同总金额（人民币大写）
  paymentTerms?: string;                    // 约定支付方式（支付条款）
  cardNotPresentPercentage?: string;        // Card Not Present - Percentage
  cardNotPresentTransactionalFee?: string;  // Card Not Present - Transactional Fee
  cardPresentPercentage?: string;           // Card Present - Percentage
  cardPresentTransactionalFee?: string;     // Card Present - Transactional Fee
  [key: string]: unknown;
}

/**
 * 销售合同表单组件属性
 */
export interface SalesContractFormProps {
  /** 表单值 */
  values: SalesContractFormData;
  /** 设置字段值 */
  setFieldValue: (field: string, value: any) => void;
  /** 表单错误 */
  errors?: Record<string, string>;
  /** 是否只读 */
  onlyRead?: boolean;
  /** 客户详情数据（用于自动填充购买方信息） */
  customerDetail?: {
    customerName?: string;
    customerAddress?: string;
    countryCode?: string;
    contact?: string;
    contactPhone?: string;
    contactEmail?: string;
    customerBrandList?: Array<{ brandId?: string; brandName?: string }>;
  };
  /** 合同类型 */
  contractType?: string;
  /** 客户ID（用于获取订单列表） */
  customerId?: string;
  /** 关联订单变化回调 */
  onRelatedOrderChange?: (orderId: string, orderName: string) => void;
  /** 从订单加载商品清单回调 */
  onLoadProductsFromOrder?: (orderId: string) => Promise<void>;
}

/**
 * 销售合同表单组件
 */
export default function SalesContractForm({
  values,
  setFieldValue,
  errors = {},
  onlyRead = false,
  customerDetail,
  contractType,
  customerId,
  onRelatedOrderChange,
  onLoadProductsFromOrder,
}: SalesContractFormProps) {
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [orderList, setOrderList] = useState<Order[]>([]);
  const [brandList, setBrandList] = useState<BrandData[]>([]);
  const [countryList, setCountryList] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * 获取国家列表
   */
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        // 优先从缓存获取
        let countries: any[] = [];
        if (isCommonDataCached('country')) {
          countries = getCountryList();
        } else {
          // 缓存未命中，降级到 API 调用
          countries = await commonApi.getListCountry();
        }
        setCountryList(Array.isArray(countries) ? countries : []);
      } catch (error) {
        logger.error('获取国家列表失败:', error);
      }
    };
    fetchCountries();
  }, []);

  /**
   * 获取品牌列表
   */
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await brandApi.list({});
        const brands = Array.isArray(response) 
          ? response 
          : ('list' in response && Array.isArray(response.list) ? response.list : []);
        setBrandList(brands);
      } catch (error) {
        logger.error('获取品牌列表失败:', error);
      }
    };
    fetchBrands();
  }, []);

  /**
   * 从客户详情填充购买方信息
   */
  useEffect(() => {
    if (customerDetail && !onlyRead) {
      if (customerDetail.customerName && !values.buyer) {
        setFieldValue('buyer', customerDetail.customerName);
      }
      if (customerDetail.customerAddress && !values.buyerAddress) {
        setFieldValue('buyerAddress', customerDetail.customerAddress);
      }
      if (customerDetail.countryCode && !values.buyerCountry) {
        setFieldValue('buyerCountry', customerDetail.countryCode);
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

  /**
   * 选择器字段组件
   */
  const SelectorField = React.memo<{
    label: string;
    value: string | undefined;
    options: Array<{ label: string; value: string }>;
    onSelect: (value: string) => void;
    isRequired?: boolean;
  }>(({ label, value, options, onSelect, isRequired = false }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const selectedOption = options.find(opt => opt.value === value);

    return (
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          {isRequired && (
            <View className="w-3">
              <Text className="text-error ml-1">*</Text>
            </View>
          )}
          <Text className="text-sm text-text">{label}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead}
        >
          <Text
            className={`flex-1 text-sm ${selectedOption ? 'text-text' : 'text-textLight'}`}
          >
            {selectedOption ? selectedOption.label : `请选择${label}`}
          </Text>
          {!onlyRead && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={modalVisible}
          onBackdropPress={() => setModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择{label}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map(option => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    onSelect(option.value);
                    setModalVisible(false);
                  }}
                  className="py-3 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-base text-text">{option.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>
    );
  });

  return (
    <View className="mt-4">
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text">销售合同信息</Text>
      </View>

      {/* 关联订单 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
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
            className={`flex-1 text-sm ${values.relatedOrderName ? 'text-text' : 'text-textLight'}`}
          >
            {values.relatedOrderName || (customerId ? '请选择关联订单' : '请先选择客户')}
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
              <Text className="text-lg font-semibold text-text">选择关联订单</Text>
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
                  const isSelected = values.relatedOrder === orderId;
                  return (
                    <TouchableOpacity
                      key={orderId}
                      onPress={async () => {
                        setFieldValue('relatedOrder', orderId);
                        setFieldValue('relatedOrderName', orderNo);
                        setOrderModalVisible(false);
                        
                        // 触发关联订单变化回调
                        if (onRelatedOrderChange) {
                          onRelatedOrderChange(orderId, orderNo);
                        }
                        
                        // 从订单加载商品清单
                        if (onLoadProductsFromOrder) {
                          try {
                            await onLoadProductsFromOrder(orderId);
                            showToast('已从订单加载商品清单');
                          } catch (error) {
                            logger.error('加载订单商品清单失败:', error);
                            showToast('加载订单商品清单失败');
                          }
                        }
                      }}
                      className="py-3 border-b border-gray-100 flex-row items-center"
                      activeOpacity={0.7}
                    >
                      <View
                        className="w-4 h-4 rounded-full border-2 mr-2 items-center justify-center"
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

      {/* 购买方国家 */}
      <SelectorField
        label="购买方国家"
        value={values.buyerCountry}
        options={countryList.map(c => ({ label: c.name || '', value: c.code || '' })).filter(opt => opt.label && opt.value)}
        onSelect={(value) => setFieldValue('buyerCountry', value)}
        isRequired={false}
      />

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
          <Text className="text-sm text-text">报价有效期</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入报价有效期"
            value={values.quotationValidityPeriod}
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
            onChangeText={(text) => setFieldValue('quotationValidityPeriod', text)}
          />
        </View>
      </View>

      {/* 产品说明 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">产品说明</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入产品说明"
            value={values.productDescription}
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
            onChangeText={(text) => setFieldValue('productDescription', text)}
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
    </View>
  );
}
