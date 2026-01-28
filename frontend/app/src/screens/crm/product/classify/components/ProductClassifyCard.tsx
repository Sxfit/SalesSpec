/**
 * 商品分类卡片组件
 */
import React, { memo, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { ProductClassify } from '../../../../../api/productClassify';
import { formatDateTime } from '../../../../../utils/date';
import { EnumType, getEnumLabel } from '../../../../../utils/enumCache';

interface ProductClassifyCardProps {
  item: ProductClassify;
  onPress: () => void;
}

/**
 * 格式化枚举值（兼容数组和单个值）
 * @param value - 枚举值或枚举值数组
 * @param enumType - 枚举类型
 * @returns 格式化后的文本
 */
const formatEnumValue = (
  value: string | string[] | null | undefined,
  enumType: EnumType | string,
): string => {
  if (!value) return '—';

  // 单个值
  if (typeof value === 'string') {
    return getEnumLabel(enumType, value);
  }

  // 数组值
  if (Array.isArray(value) && value.length > 0) {
    return value
      .map((item) => getEnumLabel(enumType, item))
      .filter((item) => item !== '—')
      .join(', ') || '—';
  }

  return '—';
};

/**
 * 格式化是/否值
 */
const formatXORValue = (value: string | null | undefined): string => {
  if (!value) return '—';
  return getEnumLabel(EnumType.XOR, value);
};

function ProductClassifyCard({ item, onPress }: ProductClassifyCardProps) {
  // 商品分类名称（优先使用 productClassifyName，兼容 classifyName）
  const classifyName = item.productClassifyName || item.classifyName || item.productClassifyAlias || '未命名分类';
  // 商品分类编码（优先使用 productClassifyCode，兼容 classifyCode）
  const classifyCode = item.productClassifyCode || item.classifyCode || '';
  // 商品类型名称
  const productTypeName = item.productTypeName || '';
  // 商品类型编码
  const productTypeCode = item.productTypeCode || '';

  // 交付方式（使用枚举翻译）
  const deliveryMethodText = useMemo(
    () => formatEnumValue(item.deliveryMethod, EnumType.DELIVERY),
    [item.deliveryMethod],
  );

  // 计费方式（使用枚举翻译）
  const billingMethodText = useMemo(
    () => formatEnumValue(item.billingMethod, EnumType.BILLING_METHOD),
    [item.billingMethod],
  );

  // 计费主体（使用枚举翻译）
  const billingEntityText = useMemo(
    () => formatEnumValue(item.billingEntity, EnumType.BILLING_ENTITY),
    [item.billingEntity],
  );

  // 售卖单位（使用枚举翻译）
  const sellingUnitText = useMemo(
    () => formatEnumValue(item.sellingUnit, EnumType.SELLING_UNIT),
    [item.sellingUnit],
  );

  // 是否上架（使用枚举翻译）
  const onShelfText = useMemo(
    () => formatXORValue(item.onShelf),
    [item.onShelf],
  );

  // 是否权限控制（使用枚举翻译）
  const controlAuthText = useMemo(
    () => formatXORValue(item.controlAuth),
    [item.controlAuth],
  );

  // 是否独立销售（使用枚举翻译）
  const aloneSaleText = useMemo(
    () => formatXORValue(item.aloneSale),
    [item.aloneSale],
  );

  // 是否支持发票（使用枚举翻译）
  const supportInvoiceText = useMemo(
    () => formatXORValue(item.supportInvoice),
    [item.supportInvoice],
  );

  // 状态
  const status = item.status || '';
  const statusText = useMemo(() => {
    if (!status) return '—';
    return status === 'EFFECTIVE' ? '有效' : status === 'INVALID' ? '无效' : status;
  }, [status]);

  // 创建时间
  const createTime = item.createTime || '';
  // 更新时间
  const updateTime = item.updateTime || '';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl px-4 py-4 mb-3 shadow-sm border border-gray-100"
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`商品分类：${classifyName}`}
    >
      <View className="relative z-10">
        {/* 标题区域 */}
        <View className="mb-3">
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={2}>
            {String(classifyName)}
          </Text>
          {classifyCode && (
            <Text className="text-xs text-textLight mt-1">编码：{String(classifyCode)}</Text>
          )}
          {productTypeName && (
            <Text className="text-xs text-textLight mt-1">商品类型：{String(productTypeName)}</Text>
          )}
          {productTypeCode && (
            <Text className="text-xs text-textLight mt-1">商品类型编码：{String(productTypeCode)}</Text>
          )}
        </View>

        {/* 商品分类信息 */}
        <View className="mb-2">
          {deliveryMethodText && deliveryMethodText !== '—' && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">交付方式：</Text>
              <Text className="text-sm text-text flex-1">{deliveryMethodText}</Text>
            </View>
          )}
          {billingMethodText && billingMethodText !== '—' && (
            <View className="flex-row items-start mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">计费方式：</Text>
              <Text className="text-sm text-text flex-1">{billingMethodText}</Text>
            </View>
          )}
          {billingEntityText && billingEntityText !== '—' && (
            <View className="flex-row items-start mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">计费主体：</Text>
              <Text className="text-sm text-text flex-1">{billingEntityText}</Text>
            </View>
          )}
          {sellingUnitText && sellingUnitText !== '—' && (
            <View className="flex-row items-start mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">售卖单位：</Text>
              <Text className="text-sm text-text flex-1">{sellingUnitText}</Text>
            </View>
          )}
          {createTime && (
            <View className="flex-row items-center mb-1">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">创建时间：</Text>
              <Text className="text-sm text-text flex-1">{formatDateTime(createTime)}</Text>
            </View>
          )}
          {updateTime && (
            <View className="flex-row items-center">
              <Text className="text-xs text-textLight w-20 flex-shrink-0">更新时间：</Text>
              <Text className="text-sm text-text flex-1">{formatDateTime(updateTime)}</Text>
            </View>
          )}
        </View>

        {/* 状态信息 */}
        <View className="flex-row items-center justify-between pt-2 border-t border-gray-100">
          <View className="flex-row items-center flex-wrap flex-1">
            {status && (
              <View
                className={`px-2 py-1 rounded mr-2 mb-1 ${
                  status === 'EFFECTIVE' ? 'bg-success/20' : 'bg-error/20'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    status === 'EFFECTIVE' ? 'text-success' : 'text-error'
                  }`}
                >
                  状态：{statusText}
                </Text>
              </View>
            )}
            {onShelfText && onShelfText !== '—' && (
              <View className="px-2 py-1 rounded bg-gray-100 mr-2 mb-1">
                <Text className="text-xs text-text font-medium">上架：{onShelfText}</Text>
              </View>
            )}
            {controlAuthText && controlAuthText !== '—' && (
              <View className="px-2 py-1 rounded bg-gray-100 mr-2 mb-1">
                <Text className="text-xs text-text font-medium">权限控制：{controlAuthText}</Text>
              </View>
            )}
            {aloneSaleText && aloneSaleText !== '—' && (
              <View className="px-2 py-1 rounded bg-gray-100 mr-2 mb-1">
                <Text className="text-xs text-text font-medium">独立销售：{aloneSaleText}</Text>
              </View>
            )}
            {supportInvoiceText && supportInvoiceText !== '—' && (
              <View className="px-2 py-1 rounded bg-gray-100 mb-1">
                <Text className="text-xs text-text font-medium">支持发票：{supportInvoiceText}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default memo(ProductClassifyCard);
