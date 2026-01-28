/**
 * 合同产品清单表格组件
 * 移动端适配版本，使用 FlatList 展示产品列表
 */
import { Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
    Alert,
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../../../theme';
import { formatDate } from '../../../../../utils/date';

/**
 * 产品列表项接口
 */
export interface ProductListItem {
  id?: string;
  type?: string;
  productName?: string;
  specification?: string;
  period?: number;
  quantity?: number;
  taxUnitPrice?: number;
  amount?: number;
  renewalTime?: string;
  [key: string]: unknown;
}

/**
 * 产品清单表格组件属性
 */
export interface ProductListTableProps {
  /** 产品列表数据 */
  dataSource: ProductListItem[];
  /** 销售合同类型 */
  contractType?: string;
  /** 是否禁用操作 */
  disabled?: boolean;
  /** 数量是否可编辑，默认 true */
  editableQuantity?: boolean;
  /** 单价是否可编辑，默认 true */
  editableUnitPrice?: boolean;
  /** 续费时间是否可编辑，默认 true */
  editableRenewalTime?: boolean;
  /** 删除商品回调 */
  onDelete?: (index: number) => void;
  /** 数量变化回调 */
  onQuantityChange?: (index: number, quantity: number) => void;
  /** 单价变化回调 */
  onUnitPriceChange?: (index: number, price: number) => void;
  /** 续费时间变化回调 */
  onRenewalTimeChange?: (index: number, time: string) => void;
  /** 金额合计变化回调 */
  onTotalAmountChange?: (totalAmount: number) => void;
}

/**
 * 判断字段是否应该显示
 * 根据销售合同类型判断
 */
function shouldShowField(contractType?: string, options?: { domestic?: boolean; overseas?: boolean }): boolean {
  if (!contractType) return true;
  
  // 国内版本：包含"国内"或"CN"
  const isDomestic = contractType.includes('国内') || contractType.includes('CN');
  // 海外版本：包含"海外"或"Overseas"
  const isOverseas = contractType.includes('海外') || contractType.includes('Overseas');
  
  if (options?.domestic && !isDomestic) return false;
  if (options?.overseas && !isOverseas) return false;
  
  return true;
}

/**
 * 产品卡片组件
 */
interface ProductCardProps {
  item: ProductListItem;
  index: number;
  contractType?: string;
  disabled?: boolean;
  editableQuantity?: boolean;
  editableUnitPrice?: boolean;
  editableRenewalTime?: boolean;
  onDelete?: (index: number) => void;
  onQuantityChange?: (index: number, quantity: number) => void;
  onUnitPriceChange?: (index: number, price: number) => void;
  onRenewalTimeChange?: (index: number, time: string) => void;
}

function ProductCard({
  item,
  index,
  contractType,
  disabled = false,
  editableQuantity = true,
  editableUnitPrice = true,
  editableRenewalTime = true,
  onDelete,
  onQuantityChange,
  onUnitPriceChange,
  onRenewalTimeChange,
}: ProductCardProps) {
  const quantity = item.quantity || 0;
  const taxUnitPrice = item.taxUnitPrice || 0;
  const amount = quantity * taxUnitPrice;

  const handleQuantityChange = useCallback((text: string) => {
    const newQuantity = parseFloat(text) || 0;
    onQuantityChange?.(index, newQuantity);
  }, [index, onQuantityChange]);

  const handlePriceChange = useCallback((text: string) => {
    const newPrice = parseFloat(text) || 0;
    onUnitPriceChange?.(index, newPrice);
  }, [index, onUnitPriceChange]);

  const handleDelete = useCallback(() => {
    Alert.alert('确认删除', '确定要删除这个产品吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          onDelete?.(index);
        },
      },
    ]);
  }, [index, onDelete]);

  return (
    <View className="bg-white rounded-xl p-4 mb-3 border border-gray-100">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-base font-semibold text-text flex-1" numberOfLines={2}>
          {item.productName || '未知产品'}
        </Text>
        {!disabled && onDelete && (
          <TouchableOpacity
            onPress={handleDelete}
            className="ml-2 p-1"
            activeOpacity={0.7}
          >
            <Icon
              name="delete-outline"
              type="material-community"
              size={wp(5)}
              color={colors.error}
            />
          </TouchableOpacity>
        )}
      </View>

      <View className="space-y-2">
        {/* 类型（仅国内版本） */}
        {shouldShowField(contractType, { domestic: true }) && item.type && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">类型：</Text>
            <Text className="text-sm text-text flex-1">{item.type}</Text>
          </View>
        )}

        {/* 规格（仅国内版本） */}
        {shouldShowField(contractType, { domestic: true }) && item.specification && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">规格：</Text>
            <Text className="text-sm text-text flex-1">{item.specification}</Text>
          </View>
        )}

        {/* 期限（仅国内版本） */}
        {shouldShowField(contractType, { domestic: true }) && item.period && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">期限：</Text>
            <Text className="text-sm text-text flex-1">固定 {item.period}</Text>
          </View>
        )}

        {/* 数量（可编辑） */}
        {shouldShowField(contractType, { domestic: true, overseas: true }) && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">数量：</Text>
            {editableQuantity && !disabled ? (
              <TextInput
                value={String(quantity)}
                onChangeText={handleQuantityChange}
                keyboardType="numeric"
                className="flex-1 text-sm text-text border-b border-border py-1"
                placeholder="0"
                placeholderTextColor={colors.textLight}
              />
            ) : (
              <Text className="text-sm text-text flex-1">{quantity}</Text>
            )}
          </View>
        )}

        {/* 含税单价（可编辑） */}
        {shouldShowField(contractType, { domestic: true, overseas: true }) && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">含税单价：</Text>
            {editableUnitPrice && !disabled ? (
              <TextInput
                value={String(taxUnitPrice)}
                onChangeText={handlePriceChange}
                keyboardType="numeric"
                className="flex-1 text-sm text-text border-b border-border py-1"
                placeholder="0.00"
                placeholderTextColor={colors.textLight}
              />
            ) : (
              <Text className="text-sm text-text flex-1">¥{taxUnitPrice.toFixed(2)}</Text>
            )}
          </View>
        )}

        {/* 金额（自动计算） */}
        {shouldShowField(contractType, { domestic: true, overseas: true }) && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">金额：</Text>
            <Text className="text-sm font-semibold text-primary flex-1">
              ¥{amount.toFixed(2)}
            </Text>
          </View>
        )}

        {/* 续费时间（可编辑，如适用） */}
        {editableRenewalTime && (
          <View className="flex-row items-center">
            <Text className="text-sm text-textLight w-24 flex-shrink-0">续费时间：</Text>
            {!disabled ? (
              <TextInput
                value={item.renewalTime || ''}
                onChangeText={(text) => {
                  onRenewalTimeChange?.(index, text);
                }}
                className="flex-1 text-sm text-text border-b border-border py-1"
                placeholder="请输入续费时间（YYYY-MM-DD）"
                placeholderTextColor={colors.textLight}
              />
            ) : (
              <Text className="text-sm text-text flex-1">
                {item.renewalTime ? formatDate(item.renewalTime) : '—'}
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

/**
 * 商品清单表格组件
 */
export default function ProductListTable({
  dataSource = [],
  contractType,
  disabled = false,
  editableQuantity = true,
  editableUnitPrice = true,
  editableRenewalTime = true,
  onDelete,
  onQuantityChange,
  onUnitPriceChange,
  onRenewalTimeChange,
  onTotalAmountChange,
}: ProductListTableProps) {
  // 计算金额合计
  const totalAmount = useMemo(
    () =>
      dataSource.reduce((sum, item) => {
        const quantity = Number(item.quantity) || 0;
        const taxUnitPrice = Number(item.taxUnitPrice) || 0;
        const amount = quantity * taxUnitPrice;
        return sum + amount;
      }, 0),
    [dataSource],
  );

  // 当金额合计变化时，通知父组件
  useEffect(() => {
    onTotalAmountChange?.(totalAmount);
  }, [totalAmount, onTotalAmountChange]);

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item, index }: { item: ProductListItem; index: number }) => (
      <ProductCard
        item={item}
        index={index}
        contractType={contractType}
        disabled={disabled}
        editableQuantity={editableQuantity}
        editableUnitPrice={editableUnitPrice}
        editableRenewalTime={editableRenewalTime}
        onDelete={onDelete}
        onQuantityChange={onQuantityChange}
        onUnitPriceChange={onUnitPriceChange}
        onRenewalTimeChange={onRenewalTimeChange}
      />
    ),
    [
      contractType,
      disabled,
      editableQuantity,
      editableUnitPrice,
      editableRenewalTime,
      onDelete,
      onQuantityChange,
      onUnitPriceChange,
      onRenewalTimeChange,
    ],
  );

  if (dataSource.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text className="text-sm text-textLight">暂无商品</Text>
      </View>
    );
  }

  return (
    <View>
      <FlatList
        data={dataSource}
        keyExtractor={(item, index) => item.id || `product-${index}`}
        renderItem={renderItem}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />
      {/* 合计行 */}
      {dataSource.length > 0 && (
        <View className="mt-4 pt-4 border-t border-gray-200 items-end">
          <Text className="text-base font-semibold text-text">
            金额合计：<Text className="text-primary">¥{totalAmount.toFixed(2)}</Text>
          </Text>
        </View>
      )}
    </View>
  );
}
