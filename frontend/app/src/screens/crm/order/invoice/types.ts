/**
 * 发票详情页面类型定义
 * 对齐PC端：pc/sales-shop-manager/src/pages/user/orderManagement/orderInvoicing/types/detail.ts
 */

import type { Invoice } from '../../../../api/invoice';

/**
 * 发票明细项（对齐PC端）
 */
export interface InvoiceDetailItem {
  id: string;
  productType: string; // 商品类型
  productName: string; // 商品名称
  instanceCode: string; // 商品编号
  applyArea: string; // 适用地区
  currency: string; // 币种
  salePrice: number; // 销售单价
  taxInclusivePrice: number; // 含税销售单价
  taxType: string; // 税种
  taxRate: string; // 税率
  purchaseQuantity: number; // 购买数量
  uninvoicedQuantity: number; // 未开票数量
  currentQuantity: number; // 本次开票数量
  rawProduct?: any; // 原始商品对象，用于提交时透传
  [key: string]: any;
}

/**
 * 发票文件项（从taxDocUrl解析）
 */
export interface InvoiceFile {
  name: string;
  url: string;
}

/**
 * 发票详情扩展类型（包含额外字段）
 * 对齐PC端：pc/sales-shop-manager/src/pages/user/orderManagement/orderInvoicing/types/detail.ts
 */
export interface InvoiceDetailExtended extends Invoice {
  orderNo?: string; // 订单编号
  invoiceNo?: string; // 开票编号
  invoiceMethod?: string; // 开票方式
  invoiceType?: string; // 发票类型（domestic/overseas）
  invoiceCategory?: string; // 发票类别（普通/专票）
  currency?: string; // 币种
  invoicingEntity?: string; // 开票主体
  buyerTitle?: string; // 抬头名称
  buyerTaxCode?: string; // 单位税号
  registrationPhone?: string; // 注册电话
  salesPhone?: string; // 销售电话
  salesPhoneArea?: string; // 销售电话区号
  salesPhoneRegion?: string; // 销售电话地区
  openingBank?: string; // 开户行
  bankAccount?: string; // 银行账号
  salesName?: string; // 销售名称
  salesAddress?: string; // 销售地址
  salesTaxCode?: string; // 销售税号
  salesEmail?: string; // 销售邮箱
  salesInfo?: string; // 销售信息
  senderName?: string; // 发送方名称
  senderAddress?: string; // 发送方地址
  senderUen?: string; // 发送方UEN
  senderTaxRate?: string; // 发送方税率
  createdUser?: string; // 申请人
  createdTime?: string; // 创建时间
  applyTime?: string | null; // 申请时间
  applyUser?: string; // 申请人
  failureMessage?: string; // 开票失败原因
  status?: number; // 开票状态
  approvalStatus?: number; // 审批状态
  taxDocUrl?: string; // 外部开票文件（JSON字符串）
  templateName?: string | null; // 模板名称（海外发票）
  products?: any[]; // 产品列表
  invoiceDetails?: InvoiceDetailItem[]; // 开票明细列表
  taxDocFiles?: InvoiceFile[]; // 解析后的文件列表
  [key: string]: any; // 兼容其他后端字段
}
