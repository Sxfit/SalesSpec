/**
 * 发票管理相关 API
 * 提供开票申请、审核等功能
 * 基础路径: /sales-backend-shop
 */
import type { PaginationResponse } from '../types/api';
import { processDateTimeFields } from '../utils/date';
import { get, post } from './client';

/**
 * 发票查询参数
 */
export interface InvoicePageQuery {
  pageNo?: number;
  pageSize?: number;
  pageNum?: number;                      // 兼容字段
  limit?: number;                        // 兼容字段
  invoiceApplicationNo?: string;        // 申请单号（搜索）
  orderNo?: string;                      // 关联订单号（搜索）
  status?: number;                       // 开票状态（1-待审核, 2-开票中, 3-开票完成, 4-已红冲, 5-开票失败）
  invoiceMethod?: string;                // 开票方式（system-系统开具, external-外部开具）
  invoiceType?: string;                  // 开票类型（domestic-国内发票, overseas-海外发票）
  [key: string]: unknown;
}

/**
 * 发票审核数据
 */
export interface InvoiceApprovalData {
  [key: string]: unknown;
}

/**
 * 发票记录查询参数
 */
export interface InvoiceRecordQuery {
  [key: string]: unknown;
}

/**
 * 发票详情查询参数
 */
export interface InvoiceDetailQuery {
  id: string;
  [key: string]: unknown;
}

/**
 * 创建发票申请数据
 */
export interface CreateInvoiceData {
  orderNo?: string;                      // 订单号
  invoiceMethod?: string;                 // 开票方式（system-系统开具, external-外部开具）
  invoiceType?: string;                   // 发票类型（domestic-国内, overseas-海外）
  invoiceCategory?: string;               // 发票类型（GENERAL-普通发票, SPECIAL-专用发票）
  headerName?: string;                    // 抬头名称
  buyerTaxCode?: string;                  // 单位税号
  invoiceAmount?: number;                 // 开票金额
  [key: string]: unknown;
}

/**
 * 发票信息（开票记录）
 */
export interface Invoice {
  id: string;
  invoiceNo?: string;                    // 开票编号
  orderId?: string;                       // 订单ID
  orderNo?: string;                       // 关联订单号
  invoiceMethod?: string;                 // 开票方式（system-系统开具, external-外部开具）
  invoiceType?: string;                   // 开票类型（domestic-国内发票, overseas-海外发票）
  status?: number;                         // 开票状态（1-待审核, 2-开票中, 3-开票完成, 4-已红冲, 5-开票失败）
  salesName?: string;                     // 销售方名称
  salesAddress?: string;                   // 销售方地址
  salesTaxCode?: string;                  // 销售方税号
  salesPhone?: string;                    // 销售方电话
  salesPhoneArea?: string;                // 销售方电话区号
  salesPhoneRegion?: string;              // 销售方电话地区
  salesEmail?: string;                     // 销售方邮箱
  salesInfo?: string;                      // 销售方信息
  buyerTitle?: string;                     // 购买方抬头
  buyerAddress?: string;                   // 购买方地址
  buyerTaxCode?: string;                  // 购买方税号
  buyerPhone?: string;                    // 购买方电话
  buyerPhoneArea?: string;                // 购买方电话区号
  contactPhoneRegion?: string;            // 联系人电话地区
  buyerEmail?: string;                     // 购买方邮箱
  buyerInfo?: string;                      // 购买方信息
  buyerBankAccountNo?: string;            // 购买方银行账号
  buyerBankName?: string;                  // 购买方银行名称
  buyerBankAccount?: string;              // 购买方银行账户
  taxDocUrl?: string;                      // 税务文件URL（JSON字符串）
  processId?: string;                      // 流程ID
  applyNumber?: string;                    // 申请编号
  failureMessage?: string;                 // 失败消息
  templateRuleId?: string;                 // 模板规则ID
  createdTime?: string;                    // 创建时间
  updatedTime?: string;                    // 更新时间
  createdUser?: string;                    // 创建人
  applyUser?: string;                      // 申请人
  applyTime?: string | null;               // 申请时间
  domesticInvoiceType?: string;            // 国内发票类型
  paymentId?: string;                      // 支付ID
  currency?: string;                       // 币种
  completeTime?: string | null;            // 完成时间
  invoiceDetails?: unknown;                // 发票明细
  approvalStatus?: number;                 // 审批状态（2-审批中）
  templateName?: string | null;           // 模板名称
  salesBank?: string;                      // 销售方银行
  salesBankAccount?: string;              // 销售方银行账号
  salesBankAccountName?: string;           // 销售方银行账户名
  invoiceAmount?: number;                  // 开票金额
  buyerUen?: string | null;               // 购买方UEN
  salesUen?: string;                      // 销售方UEN
  paymentAgreement?: unknown;              // 支付协议
  supplementaryAgreement?: unknown;        // 补充协议
  // 兼容旧字段
  invoiceApplicationNo?: string;           // 申请单号
  applicant?: string;                      // 申请人
  relatedGroup?: string;                   // 相关客户
  associatedSalesOrders?: string;          // 关联销售订单
  applyDate?: string;                      // 申请日期
  invoicingDate?: string;                  // 开票日期
  reviewStatus?: string;                   // 审核状态
  [key: string]: unknown;
}

/**
 * 发票管理 API
 * 模块基础路径: /sales-backend-shop
 */
export const invoiceApi = {
  /**
   * 查询开票列表（开票记录）
   * GET /sales-order/api/invoice/page
   * @param query - 查询参数
   * @returns 发票分页列表
   */
  queryInvoicePage: async (query: InvoicePageQuery): Promise<PaginationResponse<Invoice>> => {
    const response = (await get<{
      page: {
        total: number | string;
        pageNo: number;
        pageSize: number;
        pageCount: number;
      };
      list: Invoice[];
    }>('/sales-order/api/invoice/page', { params: query }));

    // API 客户端已处理最外层 { code, msg, data }，这里直接处理 data 内部结构
    const pageData = response.page;
    const list = response.list || [];

    // 处理日期时间字段
    const processedList = list.map((item: Invoice) =>
      processDateTimeFields(item, ['createdTime', 'updatedTime', 'applyTime', 'completeTime']),
    );

    return {
      list: processedList,
      total: typeof pageData.total === 'string' ? parseInt(pageData.total, 10) : (pageData.total || 0),
      pageNum: pageData.pageNo || query.pageNum || query.pageNo || 1,
      pageSize: pageData.pageSize || query.pageSize || 10,
      pages: pageData.pageCount,
    };
  },

  /**
   * 查询开票详情
   * GET /sales-order/api/invoice/detail
   * @param query - 查询参数（包含 id）
   * @returns 发票详情
   */
  getInvoiceDetail: (query: InvoiceDetailQuery): Promise<Invoice> =>
    get('/sales-order/api/invoice/detail', { params: query }),

  /**
   * 创建开票申请
   * POST /sales-order/api/invoice/add
   * @param data - 发票申请数据
   * @returns 发票ID
   */
  createInvoice: (data: CreateInvoiceData): Promise<{ id: string }> =>
    post('/sales-order/api/invoice/add', data),

  /**
   * 开票审核
   * POST /sales-backend-shop/invoice/approval
   * @param data - 审核数据
   * @returns 操作结果
   */
  invoiceApproval: (data: InvoiceApprovalData): Promise<void> =>
    post('/sales-backend-shop/invoice/approval', data),

  /**
   * 开票记录
   * GET /sales-backend-shop/invoice/record
   * 查询开票操作历史记录
   * @param query - 查询参数
   * @returns 开票记录列表
   */
  invoiceRecord: (query?: InvoiceRecordQuery): Promise<unknown[]> =>
    get('/sales-backend-shop/invoice/record', { params: query }),
};
