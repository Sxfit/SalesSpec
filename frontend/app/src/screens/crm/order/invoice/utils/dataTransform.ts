/**
 * 发票详情数据转换工具
 * 对齐PC端：pc/sales-shop-manager/src/pages/user/orderManagement/orderInvoicing/detail/index.tsx
 */

import type { InvoiceDetailItem, InvoiceFile } from '../types';
import { APPROVAL_STATUS_MAP, INVOICE_STATUS_MAP, PRODUCT_TYPE_MAP } from '../constants';

/**
 * 标准化国家代码（去除引号）
 * 对齐PC端：normalizeCountryCode 函数
 */
export function normalizeCountryCode(value: any): string | undefined {
  if (value == null) return undefined;
  const strVal = String(value).trim();
  if (!strVal) return undefined;

  if (
    (strVal.startsWith('"') && strVal.endsWith('"')) ||
    (strVal.startsWith("'") && strVal.endsWith("'"))
  ) {
    return strVal.slice(1, -1);
  }

  return strVal;
}

/**
 * 将API返回的商品数据转换为明细列表项
 * 对齐PC端：mapProductsToDetails 函数（第85-127行）
 */
export function mapProductsToDetails(products: any[] = []): InvoiceDetailItem[] {
  return (products || []).map((item, index) => {
    const uninvoiced =
      item.unInvoiceQuantity ?? item.uninvoicedQuantity ?? item.quantity ?? item.currentQuantity ?? 0;

    return {
      ...item,
      rawProduct: item,
      id: item.id || item.productId || item.productCode || String(index + 1),
      orderDetailId: item.orderDetailId || item.id,
      invoiceId: item.invoiceId,
      orderId: item.orderId,
      productId: item.productId,
      productCode: item.productCode || item.productNo,
      productInstanceCode: item.productInstanceCode || item.instanceCode || item.productNo,
      productType: PRODUCT_TYPE_MAP[item.productType] || PRODUCT_TYPE_MAP[item.type] || item.productType || item.type || '',
      productName: item.productName || item.name || '',
      instanceCode: item.instanceCode || item.productNo || item.productId || '',
      applyArea: normalizeCountryCode(item.applyArea || item.area || item.applyRegion) || '',
      currency: item.currency || '',
      salePrice: item.salePrice ?? item.price ?? 0,
      taxInclusivePrice: item.taxInclusivePrice ?? item.salePrice ?? item.price ?? 0,
      taxType: item.taxType || '',
      taxRate: item.taxRate || item.tax || '',
      purchaseQuantity: item.quantity ?? item.purchaseQuantity ?? 0,
      uninvoicedQuantity: uninvoiced,
      currentQuantity: item.currentQuantity ?? uninvoiced,
    };
  });
}

/**
 * 解析税务文件URL（JSON字符串）
 * 对齐PC端：taxDocUrl 解析逻辑（第259-276行）
 */
export function parseTaxDocUrl(taxDocUrl?: string): InvoiceFile[] {
  if (!taxDocUrl) return [];

  try {
    const fileList = JSON.parse(taxDocUrl) as Array<{ name: string; url: string }>;
    if (Array.isArray(fileList) && fileList.length > 0) {
      return fileList;
    }
  } catch (error) {
    console.error('解析 taxDocUrl 失败:', error);
  }

  return [];
}

/**
 * 格式化日期时间
 * 对齐PC端：formatDateTime 函数（第129-133行）
 */
export function formatDateTime(value?: string | number): string {
  if (!value) return '';
  const date = new Date(value);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).replace(/\//g, '-');
}

/**
 * 获取开票状态文本
 * 对齐PC端：getInvoiceStatusText 函数（第143-147行）
 */
export function getInvoiceStatusText(status?: string | number): string {
  if (status === undefined || status === null || status === '') return '';
  const key = String(status);
  return INVOICE_STATUS_MAP[key] || key;
}

/**
 * 获取审批状态文本
 * 对齐PC端：getApprovalStatusText 函数（第157-161行）
 */
export function getApprovalStatusText(status?: string | number): string {
  if (status === undefined || status === null || status === '') return '';
  const key = String(status);
  return APPROVAL_STATUS_MAP[key] || key;
}
