/**
 * 商品类型枚举（对齐后端数值类型）
 */
enum ProductType {
  /** 软件 */
  SOFTWARE = 1,
  /** 硬件 */
  HARDWARE = 2,
  /** 服务 */
  SERVICE = 3,
  /** 权益账户 */
  EQUITY_ACCOUNT = 4,
  /** 套餐 */
  PACKAGE = 999,
}

/**
 * 商品类型选项配置
 */
const PRODUCT_TYPE_OPTIONS = [
  { label: '软件', value: ProductType.SOFTWARE },
  { label: '硬件', value: ProductType.HARDWARE },
  { label: '服务', value: ProductType.SERVICE },
  { label: '权益账户', value: ProductType.EQUITY_ACCOUNT },
  { label: '套餐', value: ProductType.PACKAGE },
];

/**
 * 试用商品选择页面
 * 用于选择试用商品进行授权
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi, type Product } from '../../../../api/tenant';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty, ListFooter, ListHeader } from '../../../../components/list';
import { UnifiedModal } from '../../../../components/unified/UnifiedModal';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface TrialProductSelectorProps {
  route: {
    params?: {
      corporationId?: string;
      orderId?: string; // 订单ID
      onSelect?: (products: Array<{ productId: string; authorizedQuantity: number }>) => void;
    };
  };
}

interface ProductItem extends Product {
  id?: string; // Using productId as id
  name?: string; // Using productName as name
  selected?: boolean;
  authorizedQuantity?: number;
}

/**
 * 商品卡片组件
 */
interface ProductCardProps {
  item: ProductItem;
  onToggle: (item: ProductItem) => void;
  onQuantityChange: (productId: string, quantity: number) => void;
}

const ProductCard = React.memo<ProductCardProps>(({ item, onToggle, onQuantityChange }) => {
  const [quantityModalVisible, setQuantityModalVisible] = useState(false);
  const [tempQuantity, setTempQuantity] = useState(String(item.authorizedQuantity || 1));

  const handleConfirmQuantity = useCallback(() => {
    const qty = parseInt(tempQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      showToast('请输入有效的数量');
      return;
    }
    const productId = item.id || '';
    onQuantityChange(productId, qty);
    setQuantityModalVisible(false);
  }, [tempQuantity, item, onQuantityChange]);

  return (
    <>
      <TouchableOpacity
        className={`bg-white rounded-2xl px-4 py-4 mb-3 shadow-sm border-2 ${
          item.selected ? 'border-primary' : 'border-transparent'
        }`}
        onPress={() => onToggle(item)}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-1">
            <Text className="text-base font-semibold text-text mb-1" numberOfLines={2}>
              {item.name || '未知商品'}
            </Text>
            {(item as any).productCode && (
              <Text className="text-sm text-textLight">编码: {(item as any).productCode}</Text>
            )}
          </View>
          <View
            className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
              item.selected ? 'bg-primary border-primary' : 'border-gray-300 bg-white'
            }`}
          >
            {item.selected && (
              <Icon name="check" type="material-community" size={16} color={colors.white} />
            )}
          </View>
        </View>

        {item.selected && (
          <View className="mt-3 pt-3 border-t border-gray-100">
            <TouchableOpacity
              onPress={() => {
                setTempQuantity(String(item.authorizedQuantity || 1));
                setQuantityModalVisible(true);
              }}
              className="flex-row items-center justify-between"
            >
              <Text className="text-sm text-textLight">授权数量</Text>
              <View className="flex-row items-center">
                <Text className="text-base text-primary font-medium mr-2">
                  {item.authorizedQuantity || 1}
                </Text>
                <Icon
                  name="chevron-right"
                  type="material-community"
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* 数量输入Modal */}
      <UnifiedModal
        visible={quantityModalVisible}
        onClose={() => setQuantityModalVisible(false)}
        position="center"
        animationType="fade"
        showCloseButton={true}
      >
        <View className="bg-white rounded-2xl px-6 py-6" style={{ width: wp(80) }}>
          <Text className="text-lg font-semibold text-text mb-4">设置授权数量</Text>
          <Text className="text-sm text-textLight mb-4">{item.name}</Text>
          <TextInput
            className="bg-backgroundLight rounded-xl px-4 py-3 text-base text-text mb-4"
            value={tempQuantity}
            onChangeText={setTempQuantity}
            placeholder="请输入数量"
            keyboardType="numeric"
            autoFocus
          />
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => setQuantityModalVisible(false)}
              className="flex-1 bg-backgroundLight rounded-xl py-3 items-center"
            >
              <Text className="text-base text-text">取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirmQuantity}
              className="flex-1 bg-primary rounded-xl py-3 items-center"
            >
              <Text className="text-base text-white font-medium">确定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </UnifiedModal>
    </>
  );
});

ProductCard.displayName = 'ProductCard';

export default function OpenProductSelectorScreen({ route }: TrialProductSelectorProps) {
  const navigation = useAppNavigation();
  const { onSelect, orderId } = route.params || {};
  const [data, setData] = useState<ProductItem[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Record<string, ProductItem>>({});
  const [total, setTotal] = useState(0);
  const [_pageNum, _setPageNum] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, _setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);
  const [productType, setProductType] = useState(1);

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
      headerTitle: '选择试用商品',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={handleConfirm}
          disabled={Object.keys(selectedProducts).length === 0}
        >
          <Text
            className={`text-base font-medium ${
              Object.keys(selectedProducts).length > 0 ? 'text-primary' : 'text-textDisabled'
            }`}
          >
            确定
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft, selectedProducts]);

  const fetchProductList = useMemoizedFn(
    async ({ page, isRefresh = false }: { page: number; isRefresh?: boolean }) => {
      if (loading && !isRefresh) return false;

      try {
        setLoading(true);

        const products = await tenantApi.getOrderProducts({
          orderId: orderId || '',
          productType,
        });

        const productList: ProductItem[] = (Array.isArray(products) ? products : []).map(
          (product: Product) => {
            // Parse applyArea if it's a string
            let applyAreaParsed: string[] = [];
            if (typeof product.applyArea === 'string') {
              try {
                applyAreaParsed = JSON.parse(product.applyArea);
              } catch {
                applyAreaParsed = [];
              }
            } else if (Array.isArray(product.applyArea)) {
              applyAreaParsed = product.applyArea;
            }

            return {
              ...product,
              id: product.productId, // Map productId to id for consistency
              name: product.productName, // Map productName to name for consistency
              applyArea: applyAreaParsed,
              selected: selectedProducts[product.productId || ''] !== undefined,
              authorizedQuantity:
                selectedProducts[product.productId || '']?.authorizedQuantity || 1,
            };
          },
        );

        if (isRefresh || page === 1) {
          setData(productList);
        } else {
          setData(prev => [...prev, ...productList]);
        }

        setTotal(productList.length);
        setHasMore(false); // 试用商品列表通常不需要分页
        _setPageNum(page);

        setLoading(false);
        return true;
      } catch (error) {
        setLoading(false);
        logger.error('获取试用商品列表失败:', error);
        showToast('获取试用商品列表失败');
        return false;
      }
    },
  );

  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    _setPageNum(1);
    await fetchProductList({ page: 1, isRefresh: true });
    setRefreshing(false);
  });

  const handleSearch = useDebounceFn(
    () => {
      _setPageNum(1);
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
  }, []);

  const handleToggleProduct = useCallback(
    (item: ProductItem) => {
      const productId = item.id || '';
      if (selectedProducts[productId]) {
        const newSelected = { ...selectedProducts };
        delete newSelected[productId];
        setSelectedProducts(newSelected);
      } else {
        setSelectedProducts({
          ...selectedProducts,
          [productId]: {
            ...item,
            selected: true,
            authorizedQuantity: 1,
          },
        });
      }
      setData(prev => prev.map(p => (p.id === productId ? { ...p, selected: !p.selected } : p)));
    },
    [selectedProducts],
  );

  const handleQuantityChange = useCallback(
    (productId: string, quantity: number) => {
      if (selectedProducts[productId]) {
        setSelectedProducts({
          ...selectedProducts,
          [productId]: {
            ...selectedProducts[productId],
            authorizedQuantity: quantity,
          },
        });
      }
    },
    [selectedProducts],
  );

  const handleConfirm = useCallback(() => {
    const products = Object.values(selectedProducts).map(p => ({
      productId: p.id || '',
      productName: p.name || '',
      productCode: p.productCode || '',
      productType: p.productType || '',
      productCategory: p.productCategory || '',
      productCategoryName: p.productCategoryName || '',
      productCategoryCode: p.productCategoryCode || '',
      productCategoryType: p.productCategoryType || '',
      productCategoryTypeName: p.productCategoryTypeName || '',
      authorizedQuantity: p.authorizedQuantity || 1,
    }));

    if (products.length === 0) {
      showToast('请至少选择一个商品');
      return;
    }
    goBack();
    if (onSelect) {
      onSelect(products);
    }
   
  }, [selectedProducts, onSelect]);

  const renderItem = useCallback(
    ({ item }: { item: ProductItem }) => (
      <ProductCard
        item={item}
        onToggle={handleToggleProduct}
        onQuantityChange={handleQuantityChange}
      />
    ),
    [handleToggleProduct, handleQuantityChange],
  );

  const keyExtractor = useCallback(
    (item: ProductItem) => item.id || `product-${Math.random()}`,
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
        searchText=""
        isLoading={loading}
        emptyText="暂无试用商品"
        searchEmptyText="未找到相关商品"
        icon="package-variant"
      />
    ),
    [loading],
  );

  useFocusEffect(
    useCallback(() => {
      fetchProductList({ page: 1 });
    }, [productType]),
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <View className="flex-1 px-4 relative">
          {/* 商品类型选择器 */}
          <View className="mb-3">
            <View className="flex-row flex-wrap gap-2">
              {PRODUCT_TYPE_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    if (productType !== option.value) {
                      setProductType(option.value);
                    }
                  }}
                  className={`px-4 py-2 rounded-full border ${
                    productType === option.value
                      ? 'bg-primary border-primary'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      productType === option.value ? 'text-white' : 'text-text'
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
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
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
          />
        </View>
      </View>
    </GradientScreenContainer>
  );
}
