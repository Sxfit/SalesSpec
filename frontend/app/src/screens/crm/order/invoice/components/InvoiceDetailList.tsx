/**
 * 发票明细列表组件
 * 对齐PC端：InvoiceDetails表格组件
 */

import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { CountryMap } from '../constants';
import type { InvoiceDetailItem } from '../types';

interface InvoiceDetailListProps {
  details: InvoiceDetailItem[];
  countryMap: CountryMap;
}

/**
 * 格式化金额（保留2位小数）
 */
function formatAmount(value: number): string {
  if (value == null || isNaN(value)) return '';
  return value.toFixed(2);
}

/**
 * 获取适用地区文本（通过国家代码映射）
 */
function getApplyAreaText(value: string, countryMap: CountryMap): string {
  if (!value) return '';
  return countryMap[value] || value;
}

/**
 * 发票明细列表组件
 * 使用横向滚动展示多列数据
 */
export default function InvoiceDetailList({ details, countryMap }: InvoiceDetailListProps) {
  if (!details || details.length === 0) {
    return null;
  }

  // 列定义（对齐PC端）
  const columns = useMemo(
    () => [
      { key: 'productType', title: '商品类型', width: wp(20) },
      { key: 'productName', title: '商品名称', width: wp(25) },
      { key: 'instanceCode', title: '商品编号', width: wp(20) },
      { key: 'applyArea', title: '适用地区', width: wp(15) },
      { key: 'currency', title: '币种', width: wp(10) },
      { key: 'salePrice', title: '销售单价', width: wp(15), align: 'right' },
      { key: 'taxInclusivePrice', title: '含税单价', width: wp(15), align: 'right' },
      { key: 'taxRate', title: '税率', width: wp(10) },
      { key: 'purchaseQuantity', title: '购买数量', width: wp(12), align: 'right' },
      { key: 'currentQuantity', title: '本次开票数量', width: wp(14), align: 'right' },
    ],
    [],
  );

  // 计算总宽度
  const totalWidth = useMemo(() => columns.reduce((sum, col) => sum + col.width, 0), [columns]);

  /**
   * 渲染表头
   */
  const renderHeader = () => (
    <View className="flex-row bg-gray-100 py-2 px-2 rounded-t-lg" style={{ width: totalWidth }}>
      {columns.map((col) => (
        <View key={col.key} style={{ width: col.width }} className="px-1">
          <Text className="text-xs font-medium text-text" numberOfLines={1}>
            {col.title}
          </Text>
        </View>
      ))}
    </View>
  );

  /**
   * 渲染单元格
   */
  const renderCell = (item: InvoiceDetailItem, col: any) => {
    let value: string | number = '';

    switch (col.key) {
      case 'productType':
        value = item.productType || '';
        break;
      case 'productName':
        value = item.productName || '';
        break;
      case 'instanceCode':
        value = item.instanceCode || '';
        break;
      case 'applyArea':
        value = getApplyAreaText(item.applyArea, countryMap);
        break;
      case 'currency':
        value = item.currency || '';
        break;
      case 'salePrice':
        value = formatAmount(item.salePrice);
        break;
      case 'taxInclusivePrice':
        value = formatAmount(item.taxInclusivePrice);
        break;
      case 'taxRate':
        value = item.taxRate || '';
        break;
      case 'purchaseQuantity':
        value = item.purchaseQuantity || 0;
        break;
      case 'currentQuantity':
        value = item.currentQuantity || 0;
        break;
      default:
        value = (item as any)[col.key] || '';
    }

    const textStyle = col.align === 'right' ? 'text-right' : 'text-left';

    return (
      <View style={{ width: col.width }} className="px-1">
        <Text className={`text-xs text-text ${textStyle}`} numberOfLines={1}>
          {col.align === 'right' && typeof value === 'number' ? value : String(value)}
        </Text>
      </View>
    );
  };

  /**
   * 渲染行
   */
  const renderRow = (item: InvoiceDetailItem, index: number) => (
    <View
      key={item.id || index}
      className="flex-row py-3 px-2 border-b border-gray-100"
      style={{ width: totalWidth }}
    >
      {columns.map((col) => (
        <React.Fragment key={col.key}>{renderCell(item, col)}</React.Fragment>
      ))}
    </View>
  );

  return (
    <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
      {/* 标题 */}
      <View className="flex-row items-center mb-4">
        <View className="w-1 h-5 bg-primary mr-2 rounded" />
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-lg font-semibold text-text">发票明细</Text>
            <Text className="text-sm text-textLight ml-2">（共{details.length}项）</Text>
          </View>
        </View>
      </View>

      {/* 横向滚动表格 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {/* 表头 */}
          {renderHeader()}

          {/* 数据行 */}
          {details.map((item, index) => renderRow(item, index))}
        </View>
      </ScrollView>
    </View>
  );
}
