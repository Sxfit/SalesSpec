/**
 * 支付配置相关 API
 * 提供租户支付配置管理功能
 * 基础路径: /sales-order
 */
import { get, post } from './client';

/**
 * 支付通道配置
 */
export interface PaymentChannel {
  channelId: string;                  // 通道ID（必填）
  sort: number;                       // 排序（必填）
  [key: string]: unknown;
}

/**
 * 支付配置数据
 */
export interface PaymentConfigData {
  channels: PaymentChannel[];         // 支付通道配置列表
}

/**
 * 租户支付配置查询参数
 */
export interface CorporationPaymentQuery {
  corporationId: string;              // 租户ID（必填）
}

/**
 * 租户支付配置保存数据
 */
export interface SaveCorporationPaymentData {
  corporationId: string;              // 租户ID（必填）
  configUpdType: string;              // 配置更新类型：'all'-全量更新, 'partial'-部分更新
  paymentConfig: PaymentConfigData;
}

/**
 * 移除支付通道数据
 */
export interface RemovePaymentChannelData {
  corporationId: string;              // 租户ID（必填）
  channelId: string;                  // 通道ID（必填）
}

/**
 * 支付通道排序数据
 */
export interface ChannelSortData {
  corporationId: string;              // 租户ID（必填）
  channels: Array<{                   // 通道排序列表
    channelId: string;                // 通道ID
    sort: number;                     // 新排序
  }>;
}

/**
 * 支付通道信息
 */
export interface PayChannel {
  channelId: string;                  // 通道ID
  channelName: string;                // 通道名称
  paymentMethod: string;              // 支付方式
  supportedCurrency: string[];        // 支持的币种
  supportedRegion: string[];          // 支持的地区
  [key: string]: unknown;
}

/**
 * 租户支付配置详情
 */
export interface CorporationPaymentConfig {
  corporationId: string;
  paymentConfig: {
    channels: PaymentChannel[];       // 支付通道配置
  };
}

/**
 * 支付配置 API
 * 模块基础路径: /sales-order
 */
export const paymentApi = {
  /**
   * 查询租户支付配置
   * POST /sales-order/api/corporation/payment/config/query
   * @param query - 查询参数
   * @returns 支付配置详情
   */
  queryCorporation: (query: CorporationPaymentQuery): Promise<CorporationPaymentConfig> =>
    post('/sales-order/api/corporation/payment/config/query', query),

  /**
   * 保存租户支付配置
   * POST /sales-order/api/corporation/payment/config/save
   * @param data - 支付配置数据
   * @returns 操作结果
   */
  saveOperationlistCorporation: (data: SaveCorporationPaymentData): Promise<void> =>
    post('/sales-order/api/corporation/payment/config/save', data),

  /**
   * 移除支付通道
   * POST /sales-order/api/corporation/payment/config/remove
   * @param data - 移除数据
   * @returns 操作结果
   */
  corporationconfigremove: (data: RemovePaymentChannelData): Promise<void> =>
    post('/sales-order/api/corporation/payment/config/remove', data),

  /**
   * 查询支付通道列表
   * POST /http/listPayChannelV2
   * 通过HTTP网关查询支付通道列表
   * @param query - 查询参数
   * @returns 支付通道列表
   */
  queryOperationlistPayChannel: (query?: Record<string, unknown>): Promise<PayChannel[]> =>
    post('/http/listPayChannelV2', query),

  /**
   * 支付通道适用区域列表
   * POST /http/listCountry4AddChannel
   * 获取可用于配置支付通道的国家/地区列表
   * @returns 国家/地区列表
   */
  queryOperationlistCountry4AddChannel: (): Promise<unknown[]> =>
    post('/http/listCountry4AddChannel'),

  /**
   * 支付通道排序
   * POST /sales-order/api/corporation/payment/config/channelSort
   * @param data - 排序数据
   * @returns 操作结果
   */
  corporationConfigChannelSort: (data: ChannelSortData): Promise<void> =>
    post('/sales-order/api/corporation/payment/config/channelSort', data),
};

/**
 * 支付方法信息
 */
export interface PaymentMethodItem {
  id: number;                         // 支付方式ID
  payMethod: string;                  // 支付方式：alipay,wechatpay,suixingpay,adyen,transfer
  payeeName: string;                  // 收款商户主体
  payeeAccount: string;               // 收款商户账号
  objectId: string;                   // 收款ID（商户号/ID/APPID/开户账户）
  currency: string[];                 // 适用币种
  region: string[];                   // 展业地区
  // 线下转账扩展字段
  accountName?: string;
  accountNumber?: string;
  bankAddress?: string;
  bankCode?: string;
  bankName?: string;
  branchCode?: string;
  swiftCode?: string;
}

/**
 * 支付方法查询参数
 */
export interface PaymentMethodQuery {
  corporationId?: string;             // 租户ID（可选）
  currency?: string;                  // 币种（可选）
  region?: string;                    // 地区（可选）
}

/**
 * 创建收款数据
 */
export interface CreatePaymentData {
  orderId: string;                    // 订单ID（必填）
  orderNo: string;                    // 订单编号（必填）
  paymentType: string;                // 支付类型：ONLINE_PAY-线上支付, OFFLINE_TRANSFER-线下转账
  paymentMethod: string;              // 支付方式：alipay,wechatpay,suixingpay,adyen,transfer
  paymentAccountId: string;           // 支付账号ID（必填）
  paymentRatio: string;               // 收款比例：ONE_TIME,HW_FULL,SW_20,SW_30,SW_40,CUSTOM
  paymentAmount: number;              // 支付金额（必填）
  merchantEntity: string;             // 收款商户主体
  merchantAccount: string;            // 收款商户账号
  trdPaymentAccountId: string;        // 第三方支付账号ID
  bankOrPlatform?: string;            // 开户银行/收款平台
  swiftCode?: string;                 // SWIFT Code
  bankCode?: string;                  // 银行代码
  bankAddress?: string;               // 银行地址
  paymentDetails: Array<{             // 支付明细
    orderDetailId: string;
    productId: string;
    productName: string;
    paymentAmount: number;
  }>;
}

/**
 * 继续支付数据
 */
export interface ContinuePaymentData {
  paymentId: string;                  // 支付ID（必填）
}

/**
 * 支付列表查询参数
 */
export interface PaymentListQuery {
  pageNo: number;
  pageSize: number;
  orderNo?: string;                   // 订单编号
  paymentNo?: string;                 // 支付编号
  status?: number;                    // 支付状态：0-待支付,1-部分支付完成,2-支付完成,3-核款完成,4-已取消,5-支付超时
  [key: string]: unknown;
}

/**
 * 支付审核数据
 */
export interface PaymentReviewData {
  paymentId: string;                  // 支付ID（必填）
  reviewResult: string;               // 审核结果
  reviewDesc?: string;                // 审核意见
}

/**
 * 银行汇款审核数据
 */
export interface BankTransferAuditData {
  paymentId: string;                  // 支付ID（必填）
  paymentFile?: string;               // 付款截图URL
  paymentAccountNo?: string;          // 付款方账户
  paymentBank?: string;               // 付款方银行
  paymentName?: string;               // 付款方名称
  paymentTime?: string;               // 付款时间
  channelTransactionNo?: string;      // 支付通道流水号
  [key: string]: unknown;
}

/**
 * 支付信息
 */
export interface PaymentInfoType {
  paymentChannel: string;
  swiftCode: string;
  bankCode: string;
  bankAddress: string;
  branchCode: string;
  salerName: string | null;
  salerOrgName: string | null;
  trdPaymentAccountId: string;
  paymentAccountId: string;
  orderInfo: {
    id: string;
    orderNo: string;
    createTime: string | null;
    salerName: string;
    salerOrgName: string;
    currency: string;
    status: string;
    contractCode: string | null;
    channel: string;
    orderSource: number;
    externalOrderId: string;
    contractId: string;
    orderType: number;
    payStatus: number;
    refundStatus: number;
    invoiceStatus: number;
    authStatus: number;
    deliveryStatus: number;
    customerName: string;
    customerId: string;
    salerId: string;
    salerOrgId: string;
    orderAmount: number;
    taxAmount: number;
    reallyAmount: number;
    discountAmount: number;
    quantity: number | null;
    pendingPaymentAmount: number;
    invoiceTemplateRuleList: null;
    salesOrgType: string | null;
    extensionStatus: string | null;
  };

  id: string; // 支付ID
  paymentNo: string; // 支付编号
  orderId: string; // 订单ID
  orderNo: string; // 订单编号
  paymentAmount: number; // 支付金额
  currency: string; // 币种
  paymentMethod: string; // 支付方式
  paymentType: string; // 支付类型：ONLINE_PAY, OFFLINE_TRANSFER
  status: number; // 支付状态
  paymentRatio: string; // 收款比例
  merchantEntity: string; // 收款商户主体
  merchantAccount: string; // 收款商户账号
  bankOrPlatform?: string; // 开户银行/收款平台
  paymentDetails: Array<{
    // 支付明细
    id: string;
    orderDetailId: string;
    productId: string;
    productName: string;
    paymentAmount: number;
    orderId: string;
    packageId: string;
    packageComboId: string;
    productModel: number;
    productCode: string;
    productType: number;
    applyArea: string;
    currency: string;
    stdPrice: number;
    unit: string;
    quantity: number;
    warrantQuantity: number;
    salePrice: number;
    taxPrice: number;
    taxRate: number;
    totalAmount: number;
    reallyAmount: number;
    originalContent: string | null;
    receivedAmount: number;
    amountInTransit: number;
    version: string | null;
    pendingPaymentAmount: number;
  }>;
  // 线上支付相关
  payload?: string; // 调起支付信息（二维码/链接）
  payExpireTime?: string; // 二维码或链接失效时间
  // 线下转账相关
  paymentFile?: string; // 付款截图
  paymentAccountNo?: string; // 付款方账户
  paymentBank?: string; // 付款方银行
  paymentName?: string; // 付款方名称
  paymentTime?: string; // 付款时间
  channelTransactionNo?: string; // 支付通道流水号
  platformTransactionNo?: string; // 平台支付流水号
  // 审核相关
  reviewDate?: string; // 核验完成时间
  reviewEmp?: string; // 核款人
  // 其他
  createdTime: string; // 创建时间
  paymentDate?: string; // 支付日期
  paymentTimeout?: string; // 收款超时时间
  cnyExchangeRate?: number; // 当日兑换人民币汇率
  usdExchangeRate?: number; // 当日兑换美元汇率
  salerId?: string; // 销售人员ID
  salerOrgId?: string; // 销售组织ID
  createdUser?: string; // 付款发起人
  paymentRemark?: string; // 支付备注
}

/**
 * 支付操作 API
 */
export const paymentOperationApi = {
  /**
   * 获取支付方式列表
   * POST /sales-bridge/web/partner/paymentMethods
   * @param query - 查询参数
   * @returns 支付方式列表
   */
  getPaymentMethodList: (query?: PaymentMethodQuery): Promise<PaymentMethodItem[]> =>
    post('/sales-bridge/web/partner/paymentMethods', query),

  /**
   * 创建收款
   * POST /sales-order/api/payment/create
   * @param data - 创建收款数据
   * @returns 支付ID
   */
  createPayment: (data: CreatePaymentData): Promise<{ id: string; paymentNo: string }> =>
    post('/sales-order/api/payment/create', data),

  /**
   * 继续支付
   * POST /sales-order/api/payment/continuePay
   * @param data - 继续支付数据
   * @returns 操作结果
   */
  continuePayment: (data: ContinuePaymentData): Promise<void> =>
    post('/sales-order/api/payment/continuePay', data),

  /**
   * 收款单列表
   * POST /sales-order/api/payment/page
   * @param query - 查询参数
   * @returns 收款单分页列表
   */
  getPaymentList: (query: PaymentListQuery): Promise<{
    page: {
      total: number;
      pageNo: number;
      pageSize: number;
    };
    list: PaymentInfoType[];
  }> =>
    post('/sales-order/api/payment/page', query),

  /**
   * 根据订单ID获取支付信息
   * GET /sales-order/api/payment/order
   * @param orderId - 订单ID
   * @returns 支付信息数组
   */
  getPaymentInfoByOrderId: (orderId: string): Promise<PaymentInfoType[]> =>
    get('/sales-order/api/payment/order', { params: { orderId } }),

  /**
   * 获取支付结果
   * POST /sales-order/api/payment/result
   * 查询支付结果，用于轮询支付状态
   * @param data - 查询数据
   * @returns 支付结果
   */
  getPaymentResult: (data: Record<string, unknown>): Promise<unknown> =>
    post('/sales-order/api/payment/result', data),

  /**
   * 提交审核（收款审核）
   * POST /sales-order/api/payment/review
   * @param data - 审核数据
   * @returns 操作结果
   */
  paymentReview: (data: PaymentReviewData): Promise<void> =>
    post('/sales-order/api/payment/review', data),

  /**
   * 银行汇款审核
   * POST /sales-order/api/payment/bankRemit
   * @param data - 审核数据
   * @returns 操作结果
   */
  bankTransferAudit: (data: BankTransferAuditData): Promise<void> =>
    post('/sales-order/api/payment/bankRemit', data),

  /**
   * 取消支付
   * POST /sales-order/api/payment/cancel
   * @param data - 取消支付数据
   * @returns 操作结果
   */
  cancelPayment: (data: { paymentId: string }): Promise<void> =>
    post('/sales-order/api/payment/cancel', data),

  /**
   * 根据ID获取支付信息
   * GET /sales-order/api/payment/detail
   * @param paymentId - 支付ID
   * @returns 支付详情
   */
  getPaymentInfoById: (paymentId: string): Promise<PaymentInfoType> =>
    get(`/sales-order/api/payment/detail?paymentId=${paymentId}`),

  /**
   * 获取开户银行/收款平台
   * GET /sales-order/api/payment/bankOrPlatform
   * @returns 开户银行/收款平台列表
   */
  getBankList: (): Promise<Array<{ id: string; name: string }>> =>
    get('/sales-order/api/payment/bankOrPlatform'),

  /**
   * 收款单导出
   * POST /sales-order/api/payment/export
   * @param query - 查询条件
   * @returns 导出文件下载链接
   */
  exportPaymentList: (query: PaymentListQuery): Promise<{ downloadUrl: string }> =>
    post('/sales-order/api/payment/export', query),
};
