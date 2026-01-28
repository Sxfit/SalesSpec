/**
 * 商品选择器组件
 * 用于订单创建时选择商品
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon, SearchBar } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { orderApi, OrderProduct } from '../../../../api/order';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty, ListFooter, ListHeader } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

const PAGE_SIZE = 20;

/**
 * 商品选择器路由参数
 */
interface ProductSelectorParams {
  orderType?: number;
  currency?: string;
  applyArea?: string;
  onSelect?: (products: OrderProduct[]) => void;
}

interface ProductSelectorProps {
  route: {
    params?: ProductSelectorParams;
  };
}


/**
 * 商品卡片组件
 */
interface ProductCardProps {
  item: OrderProduct;
  onPress: (item: OrderProduct) => void;
  isSelected?: boolean;
  onToggleSelect?: (item: OrderProduct, selected: boolean) => void;
}

/**
 * 商品类型映射
 */
const productTypeMap: Record<number, { label: string; color: string }> = {
  1: { label: '软件', color: '#4CAF50' },
  2: { label: '硬件', color: '#2196F3' },
  3: { label: '服务', color: '#FF9800' },
  4: { label: '权益商品', color: '#9C27B0' },
  5: { label: '生态软件', color: '#00BCD4' },
  6: { label: '私有化软件', color: '#795548' },
};

/**
 * 交付方式映射
 */
const deliveryMethodMap: Record<string, string> = {
  TENANT: '租户',
  HARDWARE: '硬件',
  BOTH: '租户+硬件',
};

/**
 * 格式化金额
 */
const formatPrice = (price: number | undefined | null): string => {
  if (price === undefined || price === null) return '—';
  return price.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/**
 * 格式化国家/地区显示
 */
const formatApplyArea = (applyArea: string[] | undefined | null): string => {
  if (!applyArea || !Array.isArray(applyArea) || applyArea.length === 0) return '全部';
  if (applyArea.length === 1) {
    const areaMap: Record<string, string> = {
      CN: '中国',
      HK: '中国香港',
      SG: '新加坡',
      US: '美国',
      MY: '马来西亚',
      TW: '中国台湾',
    };
    return areaMap[applyArea[0]] || applyArea[0];
  }
  return `${applyArea.length}个国家/地区`;
};

/**
 * 商品卡片组件
 */
const ProductCard = React.memo<ProductCardProps>(({ item, onPress, isSelected, onToggleSelect }) => {
  const productType = productTypeMap[item.productType] || { label: '其他', color: '#999999' };

  return (
    <TouchableOpacity
      className={`bg-white rounded-2xl px-4 py-4 mb-3 shadow-sm ${isSelected ? 'border-2 border-primary' : ''}`}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      {/* 顶部：商品名称和类型标签 */}
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1 mr-2">
          <Text className="text-lg font-bold text-text mb-1.5" numberOfLines={2}>
            {String(item.productName || item.productInstanceAlias || '—')}
          </Text>
          <View className="flex-row items-center flex-wrap gap-1.5">
            {/* 商品类型标签 */}
            <View
              className="rounded px-2 py-0.5"
              style={{ backgroundColor: `${productType.color}20` }}
            >
              <Text className="text-xs font-medium" style={{ color: productType.color }}>
                {productType.label}
              </Text>
            </View>
            {/* 授权商品标签 */}
            {item.isAuthProduct === 1 && (
              <View className="rounded px-2 py-0.5 bg-amber-100">
                <Text className="text-xs font-medium text-amber-600">授权商品</Text>
              </View>
            )}
            {/* 试用商品标签 */}
            {item.isTrialProduct === 1 && (
              <View className="rounded px-2 py-0.5 bg-purple-100">
                <Text className="text-xs font-medium text-purple-600">试用商品</Text>
              </View>
            )}
          </View>
        </View>
        {onToggleSelect && (
          <TouchableOpacity
            onPress={() => onToggleSelect(item, !isSelected)}
            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center mt-1 ${
              isSelected ? 'bg-primary border-primary' : 'border-gray-300'
            }`}
          >
            {isSelected && <Icon name="check" type="material-community" size={wp(4)} color="white" />}
          </TouchableOpacity>
        )}
      </View>

      {/* 商品编号和实例编码 */}
      <View className="flex-row items-center mb-2">
        <Text className="text-xs text-textLight mr-3">
          编码: {String(item.productCode || item.id || '—')}
        </Text>
        <Text className="text-xs text-textLight">
          型号: {String(item.instanceCode || item.productTypeCode || '—')}
        </Text>
      </View>

      {/* 分隔线 */}
      <View className="h-px bg-gray-100 mb-3" />

      {/* 商品详情信息 */}
      <View className="flex-row flex-wrap mb-3">
        {/* 产品分类 */}
        <View className="w-1/2 mb-2">
          <Text className="text-xs text-textLight mb-0.5">产品分类</Text>
          <Text className="text-sm text-text" numberOfLines={1}>
            {String(item.productClassifyAlias || item.productGroupName || '—')}
          </Text>
        </View>
        {/* 交付方式 */}
        <View className="w-1/2 mb-2">
          <Text className="text-xs text-textLight mb-0.5">交付方式</Text>
          <Text className="text-sm text-text">
            {deliveryMethodMap[item.deliveryMethod] || '租户'}
          </Text>
        </View>
        {/* 适用区域 */}
        <View className="w-1/2">
          <Text className="text-xs text-textLight mb-0.5">适用区域</Text>
          <Text className="text-sm text-text">{formatApplyArea(item.applyArea)}</Text>
        </View>
        {/* 计价方式 */}
        <View className="w-1/2">
          <Text className="text-xs text-textLight mb-0.5">计价方式</Text>
          <Text className="text-sm text-text">
            {item.billingMethod === 'BILLING_MONTH_YEAR' ? '按年' :
             item.billingMethod === 'BILLING_DAY' ? '按天' :
             item.billingMethod === 'BILLING_ONCE' ? '一次性' : '—'}
          </Text>
        </View>
      </View>

      {/* 价格信息 */}
      <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
        <View className="flex-row items-baseline">
          <Text className="text-xs text-textLight mr-1">销售价</Text>
          <Text className="text-xl font-bold text-primary">
            ¥{formatPrice(item.salePrice)}
          </Text>
          {item.taxPrice !== item.salePrice && (
            <Text className="text-xs text-textLight ml-1">
              (含税¥{formatPrice(item.taxPrice)})
            </Text>
          )}
        </View>
        <View className="flex-row items-center">
          <Text className="text-xs text-textLight mr-1">/</Text>
          <Text className="text-sm text-textLight">{String(item.unitName || '个')}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

ProductCard.displayName = 'ProductCard';

export default function ProductSelector({ route }: ProductSelectorProps) {
  const navigation = useAppNavigation();
  const { orderType, currency, applyArea, onSelect } = route.params || {};

  const [data, setData] = useState<OrderProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<OrderProduct[]>([]);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
          accessibilityLabel="返回"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '选择商品',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            if (selectedProducts.length > 0) {
              onSelect?.(selectedProducts);
              goBack();
            } else {
              showToast('请至少选择一个商品');
            }
          }}
          style={{ marginRight: wp(4) }}
        >
          <Text className={`text-base font-medium ${selectedProducts.length > 0 ? 'text-primary' : 'text-textLight'}`}>
            确定 ({selectedProducts.length})
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, selectedProducts.length, onSelect, applyArea, currency]);

  const fetchProductList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const params = {
          pageNum: page,
          pageSize: PAGE_SIZE,
          orderType,
          currency,
          applyArea,
          productName: searchText.trim() || undefined,
          productInstanceAlias: searchText.trim() || undefined,
          isShelved: 1, // 只显示已上架的商品
        };

        const response = await orderApi.listOrderProduct(params);

        const list: OrderProduct[] = Array.isArray(response.list) ? response.list : [];
        const totalCount = response.page?.total || 0;

        if (isRefresh || page === 1) {
          setData(list);
        } else {
          setData(prev => [...prev, ...list]);
        }

        setTotal(totalCount);
        setHasMore(list.length >= PAGE_SIZE && page * PAGE_SIZE < totalCount);
        setPageNum(page);

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取商品列表失败:', error);
        showToast('获取商品列表失败');
        return false;
      }
    },
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    setPageNum(1);
    await fetchProductList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  const loadMoreData = useMemoizedFn(async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = pageNum + 1;
    await fetchProductList({ page: nextPage, isRefresh: false });
    setLoadingMore(false);
  });

  const handleSearch = useDebounceFn(
    () => {
      setPageNum(1);
      fetchProductList({ page: 1, isRefresh: true });
    },
    { wait: 500 },
  );

  useEffect(() => {
    if (!isFirstRender.current) {
      handleSearch.run();
    } else {
      isFirstRender.current = false;
    }
  }, [searchText]);

  const handleProductPress = useCallback(
    (item: OrderProduct) => {
      const isSelected = selectedProducts.some(p => p.id === item.id);
      if (isSelected) {
        setSelectedProducts(prev => prev.filter(p => p.id !== item.id));
      } else {
        setSelectedProducts(prev => [...prev, item]);
      }
    },
    [selectedProducts],
  );

  const handleToggleSelect = useCallback((item: OrderProduct, selected: boolean) => {
    if (selected) {
      setSelectedProducts(prev => [...prev, item]);
    } else {
      setSelectedProducts(prev => prev.filter(p => p.id !== item.id));
    }
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: OrderProduct }) => {
      const isSelected = selectedProducts.some(p => p.id === item.id);
      return (
        <ProductCard
          item={item}
          onPress={handleProductPress}
          isSelected={isSelected}
          onToggleSelect={handleToggleSelect}
        />
      );
    },
    [handleProductPress, handleToggleSelect, selectedProducts],
  );

  const keyExtractor = useCallback(
    (item: OrderProduct) => item.id || `product-${Math.random()}`,
    [],
  );

  const renderHeader = useMemo(
    () => (total > 0 ? <ListHeader total={total} label="个商品" /> : null),
    [total],
  );

  const renderFooter = useMemo(
    () => (
      <ListFooter
        hasData={data.length > 0}
        hasMore={hasMore}
        loadingMore={loadingMore}
        noMoreText="没有更多商品了"
      />
    ),
    [data.length, hasMore, loadingMore],
  );

  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText={searchText}
        isLoading={loading}
        emptyText="暂无商品数据"
        searchEmptyText="未找到相关商品"
        icon="package-variant"
      />
    ),
    [searchText, loading],
  );

  useFocusEffect(
    useCallback(() => {
      fetchProductList({ page: 1 });
    }, [fetchProductList]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <View className="px-4 pt-2 pb-2">
          {/* 引导提示 */}
          <View className="bg-primary/10 rounded-2xl p-3 mb-3">
            <Text className="text-sm text-primary font-medium">
              请选择需要购买的商品，系统将根据商品信息计算订单金额
            </Text>
          </View>
          <SearchBar
            placeholder="搜索商品名称或编码"
            onChangeText={setSearchText}
            value={searchText}
            platform="default"
            containerStyle={{
              backgroundColor: 'transparent',
              borderTopWidth: 0,
              borderBottomWidth: 0,
              paddingHorizontal: 0,
            }}
            inputContainerStyle={{
              backgroundColor: colors.white,
              borderRadius: wp(2),
            }}
            searchIcon={{ size: wp(5) }}
            clearIcon={{ size: wp(5) }}
            onClear={() => {
              setSearchText('');
            }}
          />
        </View>

        <View className="flex-1 px-4 relative">
          <FlatList
            data={data}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: wp(2), paddingBottom: wp(4) }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.3}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
        </View>
      </View>
    </GradientScreenContainer>
  );
}
