/**
 * 商品选择器组件
 * 用于在合同表单中选择商品并添加到商品清单
 */
import { BottomSheet, Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi, type CountryOption } from '../../../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../../../utils/enumCache';
import { orderApi } from '../../../../../api/order';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';
import type { ProductListItem } from './ProductListTable';

/**
 * 商品信息接口
 */
export interface Product {
  id: string;
  productName: string;
  instanceCode?: string;
  productType?: number;
  applyArea?: string | string[];
  currency?: string;
  stdPrice?: number;
  minSalePrice?: number;
  salePrice?: number;
  unit?: string;
  unitName?: string;
  [key: string]: unknown;
}

/**
 * 商品选择器组件属性
 */
export interface ProductSelectorProps {
  /** 是否显示 */
  visible: boolean;
  /** 确认回调 */
  onConfirm: (products: Product[]) => void;
  /** 取消回调 */
  onCancel: () => void;
  /** 订单类型 */
  orderType?: string;
  /** 币种 */
  currency?: string;
  /** 适用区域 */
  applyArea?: string;
  /** 适用区域变化回调 */
  onApplyAreaChange?: (value?: string) => Promise<boolean> | boolean | undefined;
}

/**
 * 商品类型映射
 */
const productTypeMap: Record<number, string> = {
  1: 'SaaS软件',
  2: '实物硬件',
  3: '服务',
  4: '权益商品',
  5: '生态软件',
  6: '私有化软件',
};

/**
 * 商品类型选项
 */
const productTypeOptions = [
  { label: '全部', value: '' },
  { label: 'SaaS软件', value: '1' },
  { label: '实物硬件', value: '2' },
  { label: '服务', value: '3' },
  { label: '权益商品', value: '4' },
  { label: '生态软件', value: '5' },
  { label: '私有化软件', value: '6' },
];

/**
 * 商品选择器组件
 */
export default function ProductSelector({
  visible,
  onConfirm,
  onCancel,
  orderType = '1',
  currency = 'CNY',
  applyArea,
  onApplyAreaChange,
}: ProductSelectorProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterProductType, setFilterProductType] = useState<string>('');
  const [filterApplyArea, setFilterApplyArea] = useState<string>(applyArea || '');
  const [countryList, setCountryList] = useState<CountryOption[]>([]);
  const [productTypeModalVisible, setProductTypeModalVisible] = useState(false);
  const [applyAreaModalVisible, setApplyAreaModalVisible] = useState(false);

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
   * 获取商品列表
   */
  const fetchProductList = useMemoizedFn(async (page: number, isRefresh = false) => {
    if (loading && !isRefresh) return;

    try {
      setLoading(true);

      const query: any = {
        pageNum: page,
        pageSize,
        orderType,
        currency,
      };

      if (filterProductType) {
        query.productType = Number(filterProductType);
      }

      if (filterApplyArea) {
        query.applyArea = filterApplyArea;
      }

      if (searchText.trim()) {
        query.productName = searchText.trim();
      }

      // 使用订单商品列表API
      const response = await orderApi.listOrderProduct({
        pageNum: page,
        pageSize,
        orderType: orderType === '2' ? 2 : 1,
        currency,
        productType: filterProductType ? Number(filterProductType) : undefined,
        applyArea: filterApplyArea || undefined,
        productInstanceAlias: searchText.trim() || undefined,
        isShelved: 0,
      });
      
      const rawList = response.list || [];
      const pageInfo = response.page || {};
      const totalCount = typeof pageInfo.total === 'string' ? parseInt(pageInfo.total, 10) : (pageInfo.total || 0);
      
      // 根据订单类型，从 priceInfo 中计算标准单价 stdPrice 和最低售价 salePrice
      const productList: Product[] = rawList.map((item: any) => {
        const priceInfo = item.priceInfo;
        let stdPrice: number | undefined = item.stdPrice;
        let salePrice: number | undefined = item.salePrice ?? item.minSalePrice;

        if (priceInfo) {
          if (orderType === '1') {
            // 客户采购：
            // 标准单价：直客建议价
            stdPrice = priceInfo.directCustomerSuggestedPrice ?? stdPrice;
            // 最低售价：直客最低价
            salePrice = priceInfo.directCustomerLowestPrice ?? salePrice;
          } else if (orderType === '2') {
            // 销售组织采购：
            // 标准单价：渠道销售价
            stdPrice = priceInfo.channelSalePrice ?? stdPrice;
            // 最低售价：渠道成本价
            salePrice = priceInfo.channelCostPrice ?? salePrice;
          }
        }

        return {
          ...item,
          stdPrice,
          salePrice,
          minSalePrice: salePrice,
        };
      });

      if (isRefresh || page === 1) {
        setProducts(productList);
      } else {
        setProducts(prev => [...prev, ...productList]);
      }

      setTotal(totalCount);
      setHasMore(productList.length === pageSize && (page * pageSize < totalCount));
      setPageNum(page);
    } catch (error) {
      logger.error('获取商品列表失败:', error);
      showToast('获取商品列表失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  });

  /**
   * 搜索防抖处理
   */
  const { run: debouncedSearch } = useDebounceFn(
    () => {
      fetchProductList(1, true);
    },
    { wait: 500 },
  );

  /**
   * 当搜索文本变化时，触发搜索
   */
  useEffect(() => {
    if (visible) {
      debouncedSearch();
    }
  }, [searchText, debouncedSearch, visible]);

  /**
   * 当筛选条件变化时，重新加载
   */
  useEffect(() => {
    if (visible) {
      fetchProductList(1, true);
    }
  }, [filterProductType, filterApplyArea, orderType, currency, visible, fetchProductList]);

  /**
   * Modal打开时加载数据
   */
  useEffect(() => {
    if (visible) {
      setSelectedProductIds([]);
      fetchProductList(1, true);
    }
  }, [visible, fetchProductList]);

  /**
   * 处理商品选择
   */
  const handleProductToggle = useMemoizedFn((product: Product) => {
    const productId = product.id;
    setSelectedProductIds(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  });

  /**
   * 处理确认
   */
  const handleConfirm = useMemoizedFn(() => {
    const selectedProducts = products.filter(p => selectedProductIds.includes(p.id));
    if (selectedProducts.length === 0) {
      showToast('请至少选择一个商品');
      return;
    }
    onConfirm(selectedProducts);
  });

  /**
   * 处理加载更多
   */
  const handleLoadMore = useMemoizedFn(() => {
    if (!loading && hasMore) {
      fetchProductList(pageNum + 1);
    }
  });

  /**
   * 处理刷新
   */
  const handleRefresh = useMemoizedFn(() => {
    setRefreshing(true);
    fetchProductList(1, true);
  });

  /**
   * 处理适用区域变化
   */
  const handleApplyAreaChange = useMemoizedFn(async (area: string) => {
    if (onApplyAreaChange) {
      const result = await onApplyAreaChange(area);
      if (result === false) {
        return; // 如果回调返回false，不更新
      }
    }
    setFilterApplyArea(area);
    setApplyAreaModalVisible(false);
  });

  /**
   * 渲染商品项
   */
  const renderProductItem = useMemoizedFn(({ item }: { item: Product }) => {
    const isSelected = selectedProductIds.includes(item.id);
    const productTypeLabel = item.productType ? productTypeMap[item.productType] || '未知' : '—';
    const price = item.salePrice || item.minSalePrice || item.stdPrice || 0;

    return (
      <TouchableOpacity
        onPress={() => handleProductToggle(item)}
        className="bg-white rounded-2xl px-4 py-3 mb-3 shadow-sm"
        activeOpacity={0.7}
      >
        <View className="flex-row items-center">
          <View
            className="w-5 h-5 rounded border-2 mr-3 items-center justify-center"
            style={{
              borderColor: isSelected ? colors.primary : colors.textLight,
            }}
          >
            {isSelected && (
              <View
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: colors.primary }}
              />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-text mb-1" numberOfLines={1}>
              {item.productName}
            </Text>
            {item.instanceCode && (
              <Text className="text-xs text-textLight mb-1">编码：{item.instanceCode}</Text>
            )}
            <View className="flex-row items-center flex-wrap">
              <Text className="text-xs text-textLight mr-3">类型：{productTypeLabel}</Text>
              {price > 0 && (
                <Text className="text-xs text-textLight">价格：{price} {item.currency || currency}</Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  });

  return (
    <BottomSheet
      isVisible={visible}
      onBackdropPress={onCancel}
    >
      <View className="bg-white rounded-t-3xl" style={{ maxHeight: '80%' }}>
        {/* 头部 */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <Text className="text-lg font-semibold text-text">选择商品</Text>
          <TouchableOpacity onPress={onCancel}>
            <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* 搜索栏 */}
        <View className="px-4 py-2 border-b border-gray-200">
          <SearchBar
            placeholder="搜索商品名称"
            value={searchText}
            onChangeText={setSearchText}
            platform="default"
            containerStyle={{
              backgroundColor: 'transparent',
              borderTopWidth: 0,
              borderBottomWidth: 0,
              paddingHorizontal: 0,
            }}
            inputContainerStyle={{
              backgroundColor: colors.backgroundLight,
            }}
          />
        </View>

        {/* 筛选条件 */}
        <View className="flex-row items-center px-4 py-2 border-b border-gray-200">
          <TouchableOpacity
            onPress={() => setProductTypeModalVisible(true)}
            className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mr-2"
            activeOpacity={0.7}
          >
            <Text className="text-sm text-text mr-1">
              {productTypeOptions.find(opt => opt.value === filterProductType)?.label || '商品类型'}
            </Text>
            <Icon name="chevron-down" type="material-community" size={wp(3.5)} color={colors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setApplyAreaModalVisible(true)}
            className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2"
            activeOpacity={0.7}
          >
            <Text className="text-sm text-text mr-1">
              {countryList.find(c => c.code === filterApplyArea)?.name || '适用区域'}
            </Text>
            <Icon name="chevron-down" type="material-community" size={wp(3.5)} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {/* 商品列表 */}
        <View style={{ flex: 1, maxHeight: wp(120) }}>
          {loading && pageNum === 1 ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="small" color={colors.primary} />
              <Text className="text-sm text-textLight mt-2">加载中...</Text>
            </View>
          ) : products.length > 0 ? (
            <FlatList
              data={products}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                  colors={[colors.primary]}
                />
              }
              ListFooterComponent={
                loading && pageNum > 1 ? (
                  <View className="py-4 items-center">
                    <ActivityIndicator size="small" color={colors.primary} />
                  </View>
                ) : null
              }
              contentContainerStyle={{ padding: wp(4) }}
            />
          ) : (
            <View className="py-8 items-center">
              <Text className="text-sm text-textLight">暂无商品数据</Text>
            </View>
          )}
        </View>

        {/* 底部操作栏 */}
        <View className="flex-row items-center justify-between px-4 py-3 border-t border-gray-200">
          <Text className="text-sm text-text">
            已选择 {selectedProductIds.length} 个商品
          </Text>
          <View className="flex-row">
            <TouchableOpacity
              onPress={onCancel}
              className="px-4 py-2 mr-2"
              activeOpacity={0.7}
            >
              <Text className="text-base text-text">取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              className="px-4 py-2 bg-primary rounded-lg"
              activeOpacity={0.7}
            >
              <Text className="text-base text-white">确认</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 商品类型选择器 */}
        <BottomSheet
          isVisible={productTypeModalVisible}
          onBackdropPress={() => setProductTypeModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择商品类型</Text>
              <TouchableOpacity onPress={() => setProductTypeModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {productTypeOptions.map(option => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    setFilterProductType(option.value);
                    setProductTypeModalVisible(false);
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

        {/* 适用区域选择器 */}
        <BottomSheet
          isVisible={applyAreaModalVisible}
          onBackdropPress={() => setApplyAreaModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择适用区域</Text>
              <TouchableOpacity onPress={() => setApplyAreaModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                onPress={() => handleApplyAreaChange('')}
                className="py-3 border-b border-gray-100"
                activeOpacity={0.7}
              >
                <Text className="text-base text-text">全部</Text>
              </TouchableOpacity>
              {countryList.map(country => (
                <TouchableOpacity
                  key={country.code}
                  onPress={() => handleApplyAreaChange(country.code || '')}
                  className="py-3 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-base text-text">{country.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>
    </BottomSheet>
  );
}



