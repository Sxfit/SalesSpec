/**
 * 租户管理相关 API
 * 提供租户的创建、查询、更新等功能
 * 基础路径: /sales-order、/operation-manager、/http
 */
import type { PaginationResponse } from '../types/api';
import { processDateTimeFields } from '../utils/date';
import { get, post, put } from './client';

/**
 * 租户列表查询参数
 */
export interface CorporationListQuery {
  pageNum: number;                    // 页码
  pageSize: number;                   // 每页大小
  region?: string;
  serviceType?: number;               // 1-正式 2-试用 3-测试
  primaryCountry?: string;
  salerOrgId?: number;
  enableStatus?: number;              // 1-正常 2-停用
  corporationName?: string;
  corporationId?: string;
  customerId?: string;
}

/**
 * 创建租户数据
 */
export interface CreateCorporationData {
  tenantInfo: Record<string, unknown>;   // 租户基础 & 国际化 & 销售配置等复合结构
  productAuth: {
    corporationId: null;
    orderId?: string;
    orderNo?: string;
    authInfoList: Array<{
      productId: string;
      authorizedQuantity: number;
    }>;
  };
  paymentConfigData?: {
    configUpdType: 'all';
    corporationId: null;
    paymentConfig: { channels: unknown[] };
  } | null;
}

/**
 * 更新租户数据
 */
export interface UpdateCorporationData {
  corporationId: string;
  corporationName: string;
  enableStatus: number;
  primaryCountry: string;
  contacts: string;
  corporationCode: string;
  saleChannel: string;
  contactsEmail: string;
  contactsPhoneAreaCode: string;
  contactsPhoneRegion: string;
  contactsPhone: string;
  address: string;
  customerDepartment: string;
  customerPersonnelList: unknown[];
  timeZone: string;
  supportedCountry: string[];
  supportedCurrency: string[];
  currency: string;
  salesEntity: string;
  payee: string;
  invoiceIssuer: string;
  saleCompany: string;
  supportedLanguages: string[];
  languageCode: string;
  [key: string]: unknown;
}

/**
 * 产品授权数据
 */
export interface ProductAuthData {
  corporationId: null | string;
  orderId?: string;
  orderNo?: string;
  authInfoList: Array<{
    productId: string;
    authorizedQuantity: number;
  }>;
}

/**
 * 租户信息
 */
export interface Corporation {
  id: string;
  code?: string;
  name?: string;
  corporationName?: string;  // 兼容字段
  corporationCode?: string;   // 兼容字段
  region?: string;
  serviceType?: number;       // 1-正式 2-试用 3-测试
  primaryCountry?: string;
  address?: string;          // JSON 字符串格式
  contacts?: string;
  contactsEmail?: string;
  contactsPhone?: string;
  createdTime?: string;
  enableStatus?: number;     // 1-正常 2-停用
  salerOrgId?: string;
  salerOrgName?: string;
  customerId?: string;
  customerName?: string;
  salerId?: string;
  salerName?: string;
  currency?: string;
  currencySymbol?: string;
  syncStatus?: number;       // 1-已同步
  approvalStatus?: number;   // 1-已审批
  omId?: string;
  [key: string]: unknown;
}

/**
 * 租户详情
 */
export interface CorporationDetail {
  id: string;
  corporationCode: string;
  identifying: string;
  corporationName: string;
  corporationLabel: string;
  region: string;
  postalCode: string;
  contactsPhoneAreaCode: string;
  contactsPhoneRegion: string;
  accountOpeningTime: string;
  expirationTime: string;
  authorizationMark: boolean;
  balanceInvoicingMethod: string;
  businessScopeType: number;
  cardAccountSplitting: boolean;
  invoiceIssuer: string;
  payee: string;
  serviceType: number;
  shopType: number;
  teantScheme: number;
  enableStatus: number;
  isArchived: boolean;
  enableAi: boolean;
  enableLocationUser: number;
  singlePrepaidCard: boolean;
  fiskaly: boolean;
  currencySymbol: string;
  taxRateSts: string;
  contacts?: string;
  contactsEmail?: string;
  contactsPhone?: string;
  address?: string;
  timeZone?: string;
  currency?: string;
  supportedLanguages?: string[];
  supportedCountry?: string[];
  supportedCurrency?: string[];
  platformLanguage?: string;
  languageCode?: string;
  internationalSystemOfUnits?: string;
  displayUnit?: string;
  dateFormat?: string;
  dateFormatCo?: string;
  timeFormat?: string;
  timeFormatCo?: string;
  numberFormat?: string;
  numberFormatCo?: string;
  pinCodeFormat?: string;
  customerDepartment?: string;
  customerPersonnelList?: string[];
  customerDepartmentName?: string;
  customerPersonnelListName?: string;
  saleChannel?: string[];
  saleCompany?: string;
  salesEntity?: string;
  salesPersonList?: string;
  partner?: string;
  partnerList?: string;
  creationPathway?: string;
  sourceMethod?: string;
  equipmentSource?: string;
  loginAccountType?: number;
  groupCustomerType?: number;
  note?: string;
  qualifications?: string;
  dailyGenerateImageMaxCount?: number;
  dailyGenerateTextMaxCount?: number;
  status?: boolean;
  omId?: string;
  salerOrgId?: string;
  salerOrgName?: string;
  customerId?: string;
  customerName?: string;
  approvalStatus?: number;
  adminLoginPhone?: string;
  adminLoginEmail?: string;
  primaryCountry?: string;
  salerId?: string;
  salerName?: string;
  syncStatus?: number;
  syncMsg?: string;
  addressFormat?: string;
  nameFormat?: string;
  regionFormat?: string;
  adminLoginPhoneAreaCode?: string;
  adminLoginPhoneRegion?: string;
  [key: string]: unknown;
}

/**
 * 租户简单信息
 */
export interface CorporationSimple {
  id: string;
  name: string;
}

/**
 * 客户信息
 */
export interface Customer {
  customerId: string;
  customerName: string;
  customerType: string;
  countryRegion: string;
  salerOrgId: string;
  salerOrgName: string;
  salerId: string;
  salerName: string;
  customerStatus: number;
  orgChannel: string | null;
  contact: string;
  contactPhone: string;
  contactPhoneArea: string;
  contactPhoneRegion: string;
  contactEmail: string | null;

  [key: string]: unknown;
}

/**
 * 订单信息
 */
export interface Order {
  orderId: string;
  orderNo: string;
  customerId: string;
  customerName: string;
  orderAmount: number;
  createdTime: string;
  salerId: string;
  salerOrgId: string;

  [key: string]: unknown;
}

/**
 * 商品信息
 */
export interface Product {

  productId: string;
  productName: string;
  productCode: string;
  productType: number;
  applyArea: string[];
  unit: string;
  unitName: string;
  maxTrialCount: number;
  isAuthProduct: number;
  canOptional: boolean;
  maxQty: number;
  addQuantity: number;
  incrementQuantity: number;
  totalQuantity: number;
  incrementAmount: number;
  inDeliveryQuantity: number;
  deliveredQuantity: number;
  lastDeliveryTime: string;
  details: unknown[];
  [key: string]: unknown;
}

/**
 * 店铺查询参数
 */
export interface ShopPageQuery {
  page?: {
    pageNo: number;
    pageSize: number;
  };
  path?: string;                       // 店铺路径根节点
  orgTypes?: number[];                 // 组织类型
  corporationId?: string;              // 租户ID
  corporationName?: string;            // 租户名称
  region?: string;                     // 环境大区（CN、SEA、EU、US）
  [key: string]: unknown;
}

/**
 * 店铺信息
 */
export interface Shop {
  shopId: string;                      // 店铺ID
  name: string;                        // 店铺名称
  brandName?: string;                  // 品牌名称
  operationMode?: string;              // 经营模式
  country?: string;                    // 国家
  city?: string;                      // 城市/省份
  timeZone?: string;                  // 时区
  address1?: string;                   // 地址
  storeStatus?: string;               // 经营状态
  onlineDate?: string;                // 上线时间
  lossState?: string;                 // 当前状态
  lastActiveDate?: string;            // 最后活跃时间
  [key: string]: unknown;
}

/**
 * 租户管理 API
 * 模块基础路径: /sales-order、/operation-manager、/http
 */
export const tenantApi = {
  /**
   * 销售组织
   * POST /operation-manager/corporation/listCorporation
   * 用于获取销售组织（公司）列表，常作为租户创建/编辑时的下拉选项
   * @param query - 查询参数
   * @returns 销售组织列表
   */
  getListOperationPersonInfo: (query?: Record<string, unknown>): Promise<unknown[]> =>
    post('/operation-manager/corporation/listCorporation', query),

  /**
   * 查询客户列表
   * POST /operation-manager/customer/list
   * @param query - 查询参数
   * @returns 客户列表
   */
  getCustomerList: (query?: Record<string, unknown>): Promise<Customer[]> =>
    post('/operation-manager/customer/list', query),

  /**
   * 根据客户ID查询合同列表
   * POST /operation-manager/customer/contracts
   * @param data - 查询数据
   * @returns 合同列表
   */
  getCustomerContracts: (data: { customerId: string }): Promise<unknown[]> =>
    post('/operation-manager/customer/contracts', data),

  /**
   * 根据客户ID查询商品列表
   * POST /operation-manager/customer/products
   * @param data - 查询数据
   * @returns 商品列表
   */
  getContractProducts: (data: { customerId: string }): Promise<Product[]> =>
    post('/operation-manager/customer/products', data),

  /**
   * 租户分页列表
   * GET /sales-order/api/corporation/list
   * @param query - 查询参数
   * @returns 租户分页列表
   * 响应格式：{ code: "000", msg: "ok", data: { page: { pageNo, pageSize, total, pageCount }, list: Corporation[] } }
   * 注意：API 客户端已处理最外层的 code/msg/data，这里直接返回 data 部分
   */
  getCorporationList: (
    query: CorporationListQuery,
  ): Promise<{
    page: {
      pageNo: number;
      pageSize: number;
      total: number;
      pageCount?: number;
    };
    list: Corporation[];
  }> => get('/sales-order/api/corporation/list', { params: query }),

  /**
   * 租户简单列表
   * GET /sales-order/api/corporation/simple-list
   * 用于下拉选择，返回字段为精简的 id、name 等
   * @returns 租户简单列表
   */
  getCorporationSimpleList: (): Promise<CorporationSimple[]> =>
    get('/sales-order/api/corporation/simple-list'),

  /**
   * 订单商品选择相关接口 - 查询客户列表
   * GET /sales-order/api/customer/list
   * @param query - 查询参数
   * @returns 客户列表
   */
  getCustomerListForOrder: (query?: Record<string, unknown>): Promise<Customer[]> =>
    get('/sales-order/api/customer/list', { params: query }),

  /**
   * 根据客户查看订单
   * GET /sales-order/api/order/listByCustomer
   * @param query - 查询参数
   * @returns 订单列表
   */
  getOrdersByCustomer: (query: { customerId: string }): Promise<Order[]> =>
    get('/sales-order/api/order/listByCustomer', { params: query }),

  /**
   * 获取订单商品列表
   * GET /sales-order/api/order/product/list
   * @param query - 查询参数
   * @returns 商品列表
   */
  getOrderProducts: (query: { orderId: string; productType: number }): Promise<Product[]> =>
    get('/sales-order/api/order/product/list', { params: query }),

  /**
   * 客户搜索
   * GET /sales-order/api/customer/customers/search
   * 用于试用租户申请时选择客户，支持关键字搜索
   * @param query - 查询参数
   * @returns 客户列表
   */
  getCustomerSearch: (query: { keyword?: string }): Promise<Customer[]> =>
    get('/sales-order/api/customer/customers/search', { params: query }),

  /**
   * 获取试用产品列表
   * GET /sales-order/api/trial-products
   * @returns 试用产品列表
   */
  getTrialProducts: (): Promise<Product[]> => get('/sales-order/api/trial-products'),

  /**
   * 新增试用授权
   * POST /sales-order/api/corporation/trial-product-auth
   * 租户详情页新增试用授权，仅用于已有租户
   * @param data - 授权数据
   * @returns 操作结果
   */
  createTrialProductAuth: (data: ProductAuthData): Promise<void> =>
    post('/sales-order/api/corporation/trial-product-auth', data),

  /**
   * 正式商品授权
   * POST /sales-order/api/corporation/product-auth
   * 用于已有租户
   * @param data - 授权数据
   * @returns 操作结果
   */
  createProductAuth: (data: ProductAuthData): Promise<void> =>
    post('/sales-order/api/corporation/product-auth', data),

  /**
   * 租户详情
   * GET /sales-order/api/corporation/detail/{corporationId}
   * @param corporationId - 租户ID
   * @returns 租户详情
   */
  getCorporationDetail: async (corporationId: string): Promise<CorporationDetail> => {
    const detail = await get<CorporationDetail>(
      `/sales-order/api/corporation/detail/${corporationId}`,
    );
    // 处理日期时间字段
    return processDateTimeFields(detail, ['accountOpeningTime', 'expirationTime']);
  },

  /**
   * 租户干系人
   * GET /sales-order/api/corporation/listStakeholders/{corporationId}
   * @param corporationId - 租户ID
   * @returns 干系人数据（包含 partyA 和 partyB）
   */
  getCorporationStakeholder: (
    corporationId: string,
  ): Promise<{
    partyA?: unknown[] | string; // 甲方干系人（客户方）
    partyB?: unknown[] | string; // 乙方干系人（我方）
  }> => get(`/sales-order/api/corporation/listStakeholders/${corporationId}`),

  /**
   * 租户视角订单列表
   * GET /sales-order/api/corporation/order-perspective
   * @param query - 查询参数
   * @returns 订单列表
   */
  getCorporationOrders: (query: { corporationId: string }): Promise<Order[]> =>
    get('/sales-order/api/corporation/order-perspective', { params: query }),

  /**
   * 权益额度列表
   * POST /sales-order/api/corporation/equity-quota/list
   * @param data - 查询数据
   * @returns 权益额度列表
   */
  getEquityQuotaList: (data: { corporationId: string }): Promise<unknown[]> =>
    post('/sales-order/api/corporation/equity-quota/list', data),

  /**
   * 按订单查看授权记录
   * GET /sales-order/api/corporation/list-order-perspective
   * @param query - 查询参数
   * @returns 授权记录列表
   */
  getOrderAuthorizationRecords: (query: { corporationId: string }): Promise<unknown[]> =>
    get('/sales-order/api/corporation/list-order-perspective', { params: query }),

  /**
   * 产品视角授权列表
   * GET /sales-order/api/corporation/product-authorization
   * @param query - 查询参数
   * @returns 产品授权列表
   */
  getCorporationProducts: (query: { corporationId: string }): Promise<unknown[]> =>
    get('/sales-order/api/corporation/product-authorization', { params: query }),

  /**
   * 创建租户
   * POST /sales-order/api/corporation/create
   * @param data - 租户数据
   * @returns 租户ID
   */
  createCorporation: (data: CreateCorporationData): Promise<{ id: string }> =>
    post('/sales-order/api/corporation/create', data),

  /**
   * 创建试用租户
   * POST /sales-order/api/corporation/create-trial
   * @param data - 试用租户数据
   * @returns 租户ID
   */
  createTrialCorporation: (data: CreateCorporationData): Promise<{ id: string }> =>
    post('/sales-order/api/corporation/create-trial', data),

  /**
   * 创建测试租户
   * POST /sales-order/api/corporation/create-test
   * @param data - 测试租户数据
   * @returns 租户ID
   */
  createTestCorporation: (data: CreateCorporationData): Promise<{ id: string }> =>
    post('/sales-order/api/corporation/create-test', data),

  /**
   * 试用租户转正
   * POST /sales-order/api/corporation/trial-to-formal
   * @param data - 转正数据
   * @returns 操作结果
   */
  convertTrialCorporation: (data: { corporationId: string }): Promise<void> =>
    post('/sales-order/api/corporation/trial-to-formal', data),

  /**
   * 更新租户信息
   * PUT /sales-order/api/corporation/update
   * @param data - 租户数据
   * @returns 操作结果
   */
  updateCorporation: (data: UpdateCorporationData): Promise<void> =>
    put('/sales-order/api/corporation/update', data),

  /**
   * 店铺列表查询
   * POST /sales-bridge/web/shop/list
   * @param data - 查询数据
   * @returns 店铺分页列表
   */
  queryShopList: async (data: ShopPageQuery): Promise<PaginationResponse<Shop>> => {
    const response = await post<{
      page: {
        total: number | string;
        pageNo: number;
        pageSize: number;
        pageCount: number;
      };
      list: Shop[];
    }>('/sales-bridge/web/shop/list', data);

    // API 客户端已处理最外层 { code, msg, data }，这里直接处理 data 内部结构
    const pageData = response.page;
    const list = response.list || [];

    // 处理日期时间字段
    const processedList = list.map((item: Shop) =>
      processDateTimeFields(item, ['onlineDate', 'lastActiveDate']),
    );

    return {
      list: processedList,
      total:
        typeof pageData.total === 'string' ? parseInt(pageData.total, 10) : pageData.total || 0,
      pageNum: pageData.pageNo || data.page?.pageNo || 1,
      pageSize: pageData.pageSize || data.page?.pageSize || 10,
      pages: pageData.pageCount,
    };
  },

  /**
   * 获取待续费汇总统计
   * POST /operation-manager/api/tenant-renewal/pending-summary
   * @param tenantId - 租户ID
   * @returns 待续费汇总统计
   */
  getPendingSummary: (
    tenantId: string | number,
  ): Promise<{
    pendingPrincipalCount: number; // 待续费门店数
    pendingProductCount: number; // 待续费产品数
    pendingAmount: number; // 待续费金额
  }> => post('/operation-manager/api/tenant-renewal/pending-summary', { tenantId }),

  /**
   * 获取产品使用情况列表
   * POST /operation-manager/api/tenant-renewal/product-usage
   * @param tenantId - 租户ID
   * @returns 产品使用情况列表
   */
  getProductUsage: (
    tenantId: string | number,
  ): Promise<
    Array<{
      productCode: string; // 产品编码
      productName: string; // 产品名称
      authorizedPrincipalCount: number; // 已授权主体数
      totalAuthorizedCount: number; // 累计授权数
      expiringIn365Days: number; // 365天内即将到期数量
      remainingAmount: number; // 剩余用量
      unit: string | null; // 单位
    }>
  > => post('/operation-manager/api/tenant-renewal/product-usage', { tenantId }),

  /**
   * 获取产品使用详情
   * POST /operation-manager/api/tenant-renewal/product-usage-detail
   * @param params - 查询参数
   * @returns 产品使用详情分页列表
   */
  getProductUsageDetail: (params: {
    pageNum: number;
    pageSize: number;
    tenantId: string | number;
    productCode: string;
  }): Promise<
    PaginationResponse<{
      id: number;
      principalUid: string; // 主体ID
      principalName: string; // 主体名称
      principalType: string; // 主体类型
      authStartTime: string; // 授权开始时间
      authEndTime: string; // 授权到期时间
    }>
  > => post('/operation-manager/api/tenant-renewal/product-usage-detail', params),
};
