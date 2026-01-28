/**
 * 订单相关 API
 * 提供订单的增删改查、工单管理等功能
 */
import type { PaginationResponse } from '../types/api';
import client from './client';

/**
 * 订单数据接口
 */
export interface OrderData {
  orderId?: string;
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 订单查询参数
 */
export interface OrderListQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 订单信息
 */
export interface Order {
  orderId: string;
  id?: string;                      // 订单ID（兼容字段）
  orderNo?: string;                 // 订单号
  orderName?: string;
  customerId: string;
  customerName?: string;
  status?: string;
  orderStatus?: string | number;     // 订单状态
  amount?: number;
  totalAmount?: number;             // 总金额
  createTime?: string;
  orderType?: number;                // 订单类型：1-客户采购, 2-销售组织采购, 3-权益充值
  belongSales?: string;              // 归属销售
  belongSalesOrg?: string;           // 归属销售组织
  productCount?: number;             // 产品项数量
  contractNo?: string;                // 关联合同编号
  orderSource?: number;              // 订单来源：1-纷享销客, 2-Hubspot, 3-合同导入, 4-本平台手动创建, 5-报价单
  [key: string]: unknown;
}

/**
 * 订单详情
 */
export interface OrderDetail {
  contractId: string;
  contractCode: string | null;
  channel: number;
  orderSource: number;
  customerName: string;
  customerId: string;
  customerCountryCode: string;
  salerPhone: string;
  salerEmail: string;
  salerName: string;
  salerId: string;
  salerOrgId: string;
  salerOrgName: string;
  partyAName: string;
  partyBName: string;
  partyBCode: string;
  partyCName: string;
  currency: string;
  orderAmount: number;
  taxAmount: number;
  reallyAmount: number;
  discountAmount: number;
  paymentMethod: string;
  paymentRemark: string;
  externalOrderId: string;

  products?: OrderProduct[];
  packageProducts?: OrderProduct[];
  receive?: {
    region: string;
    address: {
      type: string;
      value: string;
      null: boolean;
    };
    houseNo: string;
    postCode: string;
    receive: string;
    receivePhone: string;
    receivePhoneArea: string;
    receivePhoneRegion: string;
  };
  contractUrl?: string | null;
  orderNo?: string;
  orderType?: number;
  status?: number;
  payStatus: number;
  refundStatus?: number;
  invoiceStatus?: number;
  authStatus?: number;
  deliveryStatus?: number;
  receivedAmount?: number;
  contact?: string;
  contactPhoneArea?: string;
  contactPhoneRegion: string;
  contactPhone?: string;
  contactEmail?: string;
  originalFileName?: string | null;
  fileUrl?: string[];
  applyArea?: string;
  orgId?: string;
  pendingPaymentAmount?: number;
  salesOrgType?: string;

  [key: string]: unknown;
}

/**
 * 订单产品信息
 */
export interface OrderProduct {
  id: string;
  packageType: string;
  productType: number;
  productCode: string;
  productName: string;
  unitName: string;
  productEntity: string;
  productGroup: string;
  productGroupName: string;
  isShelved: number;
  instanceCode: string;
  isCrmCode: number;
  applyArea: string[];
  isTrialProduct: number;
  maxTrialCount: number;
  productHubspotCode: string;
  productInstanceAlias: string;
  billingMethod: string;
  productClassifyAlias: string;
  productTypeCode: string;
  deliveryMethod: string;
  stdPrice: number;
  taxPrice: number;
  salePrice: number;
  isAuthProduct: number;
  createTime: string;
  updateTime: string;
  taxRate: number;
  priceInfo: {
    directCustomerLowestPrice: number;
    stampDutyRate: number;
    sellingRegion: string;
    directCustomerSuggestedPrice: number;
    taxRate: number;
    taxItem: string;
    taxClassificationCode: string;
    channelCostPrice: number;
    currency: string;
    stampDutyItem: string;
    channelSalePrice: number;
    addOnRules: [];
  };
  details?: unknown;

  [key: string]: unknown;
}

/**
 * 订单管理列表查询参数
 */
export interface OrderManagementListQuery {
  pageNum: number;
  pageSize: number;
  status?: string | null;
  customerName?: string | null;
  orderNo?: string | null;
  belongOrgId?: string | null;
  [key: string]: unknown;
}

/**
 * 订单管理列表项
 */
export interface OrderManagementItem {
  id: string;
  orderNo: string;
  createTime: string;
  salerName?: string;
  salerOrgName?: string;
  currency?: string;
  status?: string;              // 订单状态：0-待提交, 1-待审核, 2-执行中, 3-已交付, 4-已取消
  contractCode?: string | null;
  channel?: string;             // 订单来源：1-纷享销客, 2-Hubspot, 3-合同导入, 4-本平台手动创建, 5-报价单
  orderSource?: number;
  externalOrderId?: string;
  contractId?: string;
  orderType?: number;           // 订单类型：1-客户采购, 2-销售组织采购, 3-权益充值
  payStatus?: number;           // 支付状态：1-未支付, 2-部分支付, 3-已支付
  refundStatus?: number;        // 退款状态：1-未退款, 2-部分退款, 3-已退款
  invoiceStatus?: number;       // 发票状态：1-未开票, 2-部分开票, 3-已开票
  authStatus?: number;          // 授权状态：1-未授权, 2-部分授权, 3-已授权
  deliveryStatus?: number;      // 交付状态：1-未交付, 2-部分交付, 3-已交付
  customerName?: string;
  customerId?: string;
  salerId?: string;
  salerOrgId?: string;
  orderAmount?: number;
  taxAmount?: number;
  reallyAmount?: number;
  discountAmount?: number;
  quantity?: string;
  pendingPaymentAmount?: number;
  invoiceTemplateRuleList?: Array<{
    id: string;
    salesOrgType: string;
    salesOrgArea: string;
    buyerArea: string;
    orderCurrency: string;
    templateId: string;
    agentFlag: number;
    isOversea: number;
    templateName?: string | null;
    [key: string]: unknown;
  }>;
  salesOrgType?: string;
  extensionStatus?: string | null;
  [key: string]: unknown;
}

/**
 * 订单相关 API
 */
export const orderApi = {
  /**
   * 添加订单
   * @param data - 订单数据
   * @returns 订单ID
   */
  add: (data: OrderData): Promise<{ orderId: string }> =>
    client.post('/sales-bridge/api/order/add', data),

  /**
   * 订单列表查询
   * @param query - 查询参数
   * @returns 分页订单列表
   */
  listOrder: (query: OrderListQuery): Promise<PaginationResponse<Order>> =>
    client.post('/sales-bridge/api/order/listOrder', query),

  /**
   * 根据客户获取订单信息
   * @param customerId - 客户ID
   * @returns 订单列表
   */
  listByCustomer: (customerId: string): Promise<Order[]> =>
    client.get(`/sales-bridge/api/order/listByCustomer?customerId=${customerId}`),

  /**
   * 根据订单获取产品信息
   * @param orderId - 订单ID
   * @returns 产品列表
   */
  getProductList: (orderId: string): Promise<OrderProduct[]> =>
    client.get(`/sales-bridge/api/order/product/list?orderId=${orderId}`),

  /**
   * 保存订单
   * @param data - 订单数据
   * @returns 订单ID
   */
  saveOrder: (data: OrderData): Promise<{ orderId: string }> =>
    client.post('/sales-bridge/api/order/saveOrder', data),

  /**
   * 订单列表（分页）
   * @param query - 查询参数
   * @returns 分页订单列表
   */
  orderList: (query: OrderListQuery): Promise<PaginationResponse<Order>> =>
    client.post('/sales-bridge/api/order/orderList', query),

  /**
   * 订单管理列表
   * POST /sales-order/api/order/orderList
   * @param query - 查询参数
   * @returns 订单管理分页列表
   * 响应格式：{ code: "000", msg: "ok", data: { page: { pageNo, pageSize, total, pageCount }, list: OrderManagementItem[] } }
   * 注意：API 客户端已处理最外层的 code/msg/data，这里直接返回 data 部分
   */
  getOrderManagementList: (
    query: OrderManagementListQuery,
  ): Promise<{
    page: {
      pageNo: number;
      pageSize: number;
      total: number;
      pageCount?: number;
    };
    list: OrderManagementItem[];
  }> => client.post('/sales-order/api/order/orderList', query),

  /**
   * 获取订单详情
   * @param orderId - 订单ID
   * @returns 订单详情
   */
  getOrderDetailV2: (orderId: string): Promise<OrderDetail> =>
    client.get(`/sales-order/api/order/getOrderDetailV2?orderId=${orderId}`),

  /**
   * 获取订单商品列表（用于商品选择器）
   * POST /sales-order/api/product/listOrderProduct
   * @param query - 查询参数
   * @returns 商品分页列表
   */
  listOrderProduct: (query: {
    pageNum?: number;
    pageSize?: number;
    orderType?: number;
    currency?: string;
    productType?: number;
    applyArea?: string;
    productInstanceAlias?: string;
    productName?: string;
    isShelved?: number;
    [key: string]: unknown;
  }): Promise<{
    page: {
      pageNo: number;
      pageSize: number;
      total: number;
      pageCount?: number;
    };
    list: OrderProduct[];
  }> => client.post('/sales-order/api/product/listOrderProduct', query),

  /**
   * 获取订单详情
   * @param orderId - 订单ID
   * @returns 订单详情
   */
  getOrderDetail: (orderId: string): Promise<OrderDetail> =>
    client.get(`/sales-bridge/api/order/getOrderDetail?orderId=${orderId}`),

  /**
   * 手动创建工单
   * @param data - 工单数据
   * @returns 工单ID
   */
  manualCreateOrder: (data: OrderData): Promise<{ orderId: string }> =>
    client.post('/sales-order/api/order/manualCreateOrder', data),

  /**
   * 编辑订单
   * @param data - 订单数据
   * @returns 操作结果
   */
  updateOrder: (data: OrderData): Promise<{ success: boolean }> =>
    client.post('/sales-bridge/api/order/updateOrder', data),
};

/**
 * 工单查询参数
 */
export interface PartnerOrderListQuery {
  pageNum?: number;
  pageSize?: number;
  [key: string]: unknown;
}

/**
 * 工单提交数据
 */
export interface PartnerOrderSubmitData {
  orderId?: string;
  isDraft?: boolean;
  [key: string]: unknown;
}

/**
 * 工单详情查询参数
 */
export interface PartnerOrderDetailQuery {
  orderId: string;
  [key: string]: unknown;
}

/**
 * 工单审核数据
 */
export interface PartnerOrderReviewData {
  orderId: string;
  auditResult: 'agree' | 'reject';
  remark?: string;
  [key: string]: unknown;
}

/**
 * 工单名称校验数据
 */
export interface PartnerOrderCheckNameData {
  orderName: string;
  orderId?: string;
  [key: string]: unknown;
}

/**
 * 工单企业识别码校验数据
 */
export interface PartnerOrderCheckCreditCodeData {
  creditCode: string;
  orderId?: string;
  [key: string]: unknown;
}

/**
 * 工单企业信息查验数据
 */
export interface PartnerOrderCompanyCheckData {
  creditCode: string;
  companyName: string;
  [key: string]: unknown;
}

/**
 * 组织树查询参数
 */
export interface OrgTreeQuery {
  [key: string]: unknown;
}

/**
 * 工单导入数据
 */
export interface PartnerOrderImportData {
  [key: string]: unknown;
}

/**
 * 工单信息
 */
export interface PartnerOrder {
  orderId: string;
  orderName: string;
  status?: string;                      // 订单状态：0-待提交, 1-待审核, 2-执行中, 3-已交付, 4-已取消
  auditStatus?: string;                  // 审核状态：0-待审核, 1-已审核, 2-已拒绝
  isDraft?: boolean;                     // 是否为草稿
  createTime?: string;                   // 创建时间
  customerName?: string;                 // 客户名称
  orderAmount?: number;                  // 订单金额
  orderType?: number;                    // 订单类型：1-客户采购, 2-销售组织采购, 3-权益充值
  [key: string]: unknown;
}

/**
 * 工单详情
 */
export interface PartnerOrderDetail extends PartnerOrder {
  [key: string]: unknown;
}

/**
 * 工单统计信息
 */
export interface PartnerOrderStatistics {
  total?: number;
  pending?: number;
  approved?: number;
  rejected?: number;
  [key: string]: unknown;
}

/**
 * 工单名称校验结果
 */
export interface PartnerOrderCheckNameResult {
  available: boolean;
  message?: string;
}

/**
 * 工单企业识别码校验结果
 */
export interface PartnerOrderCheckCreditCodeResult {
  available: boolean;
  message?: string;
}

/**
 * 工单企业信息查验结果
 */
export interface PartnerOrderCompanyCheckResult {
  valid: boolean;
  message?: string;
  [key: string]: unknown;
}

/**
 * 组织树节点
 */
export interface OrgTreeNode {
  id: string;
  name: string;
  children?: OrgTreeNode[];
  [key: string]: unknown;
}

/**
 * 工单相关 API
 */
export const partnerOrderApi = {
  /**
   * 工单分页列表
   * @param query - 查询参数
   * @returns 分页工单列表
   */
  list: (query: PartnerOrderListQuery): Promise<PaginationResponse<PartnerOrder>> =>
    client.post('/sales-bridge/partner/order/list', query),

  /**
   * 销售组织工单提交（新增/修改，支持草稿）
   * @param data - 工单数据
   * @returns 工单ID
   */
  submit: (data: PartnerOrderSubmitData): Promise<{ orderId: string }> =>
    client.post('/sales-bridge/partner/order/submit', data),

  /**
   * 工单统计
   * @returns 工单统计信息
   */
  statistics: (): Promise<PartnerOrderStatistics> =>
    client.get('/sales-bridge/partner/order/statistics'),

  /**
   * 查看工单详情
   * @param query - 查询参数（包含 orderId）
   * @returns 工单详情
   */
  getDetail: (query: PartnerOrderDetailQuery): Promise<PartnerOrderDetail> =>
    client.post('/sales-bridge/partner/order/getDetail', query),

  /**
   * 销售组织工单名称唯一性校验
   * @param data - 校验数据
   * @returns 校验结果
   */
  checkName: (data: PartnerOrderCheckNameData): Promise<PartnerOrderCheckNameResult> =>
    client.post('/sales-bridge/partner/order/checkName', data),

  /**
   * 销售组织工单企业识别码唯一性校验
   * @param data - 校验数据
   * @returns 校验结果
   */
  checkCreditCode: (data: PartnerOrderCheckCreditCodeData): Promise<PartnerOrderCheckCreditCodeResult> =>
    client.post('/sales-bridge/partner/order/checkCreditCode', data),

  /**
   * 销售组织企业信息查验
   * @param data - 查验数据
   * @returns 查验结果
   */
  companyCheck: (data: PartnerOrderCompanyCheckData): Promise<PartnerOrderCompanyCheckResult> =>
    client.post('/sales-bridge/partner/order/companyCheck', data),

  /**
   * 是否校验企业信息开关
   * @returns 开关状态
   */
  isCompanyCheck: (): Promise<{ enabled: boolean }> =>
    client.get('/sales-bridge/partner/order/isCompanyCheck'),

  /**
   * 工单审核
   * @param data - 审核数据
   * @returns 操作结果
   */
  review: (data: PartnerOrderReviewData): Promise<{ success: boolean }> =>
    client.post('/sales-bridge/partner/order/review', data),

  /**
   * 销售组织导入-代理
   * @param data - 导入数据
   * @returns 导入结果
   */
  importProxyData: (data: PartnerOrderImportData): Promise<{ success: boolean; count?: number }> =>
    client.post('/sales-bridge/partner/order/importProxyData', data),

  /**
   * 用户销售组织树
   * @param query - 查询参数
   * @returns 组织树
   */
  orgTree: (query: OrgTreeQuery): Promise<OrgTreeNode[]> =>
    client.post('/sales-bridge/partner/order/orgTree', query),

  /**
   * 销售组织导入-直营
   * @param data - 导入数据
   * @returns 导入结果
   */
  importData: (data: PartnerOrderImportData): Promise<{ success: boolean; count?: number }> =>
    client.post('/sales-bridge/partner/order/importData', data),
};

