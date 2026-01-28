/**
 * 客户相关 API
 * 提供客户信息的查询、管理等功能
 */
import type { ListResponse, PaginationResponse } from '../types/api';
import client, { get, post } from './client';

/**
 * 客户查询参数接口
 */
export interface CustomerListQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 客户详情查询参数
 */
export interface CustomerInfoQuery {
  customerId: string;
  [key: string]: unknown;
}

/**
 * 客户品牌列表查询参数
 */
export interface BrandListQuery {
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 客户项目列表查询参数
 */
export interface ProjectListQuery {
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 客户产品列表查询参数
 */
export interface ProductListQuery {
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 客户合同列表查询参数
 */
export interface ContractListQuery {
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 客户统计查询参数
 */
export interface CustomerSummaryQuery {
  customerId?: string;
  [key: string]: unknown;
}

/**
 * 客户信息（列表项）
 */
export interface Customer {
  id: string; // 客户ID
  customerId?: string; // 客户ID（兼容字段）
  customerName: string; // 客户名称
  customerType?: string; // 客户类型：domestic_customer, cn_food_global, overseas_customer, channel_customer
  countryCode?: string; // 注册国家代码（如：CN）
  countryRegion?: string; // 国家/地区（如：CN）
  contact?: string; // 关键联系人
  entIdentityType?: string; // 企业识别号类型（如：cn_uscc）
  entIdentityCode?: string; // 企业识别码
  belongOrgName?: string; // 归属销售组织名称
  belongEmpName?: string; // 归属销售人员名称
  salerOrgId?: string; // 销售组织ID
  salerOrgName?: string; // 销售组织名称
  salerId?: string; // 销售人员ID
  salerName?: string; // 销售人员名称
  customerStatus?: number; // 客户状态：0-待审核, 1-正常, 2-未生效
  dealStatus?: number; // 成交状态：0-未成交, 1-已成交, 2-多次成交
  dataSource?: number; // 数据来源：1-本平台, 其他-外部导入
  orgChannel?: number; // 组织渠道
  externalCustomerId?: string; // 外部客户ID
  contactPhone?: string; // 联系电话
  contactPhoneArea?: string; // 联系电话区号
  contactPhoneRegion?: string; // 联系电话地区
  contactEmail?: string | null; // 联系邮箱
  phone?: string;
  email?: string;
  address?: string;
  status?: string;
  [key: string]: unknown;
}

/**
 * 客户统计信息
 */
export interface CustomerStatistics {
  total?: number;
  todayNew?: number;
  [key: string]: unknown;
}

/**
 * 客户简易信息
 */
export interface CustomerSimple {
  customerId: string;
  customerName: string;
  [key: string]: unknown;
}

/**
 * 客户详情
 */
export interface CustomerDetail extends Customer {
  customerBrandList?: CustomerBrand[];
  brandList?: Brand[];
  projectList?: Project[];
  productList?: Product[];
  contractList?: Contract[];
  [key: string]: unknown;
}

/**
 * 客户品牌列表
 */
export interface CustomerBrand {

  brandDesc: string;
  brandEcology: string;
  brandId: string;
  brandName: string;
  [key: string]: unknown;
}

/**
 * 品牌信息
 */
export interface Brand {
  id: string;
  brandName: string;
  [key: string]: unknown;
}

/**
 * 项目信息
 */
export interface Project {
  projectId: string;
  projectName: string;
  [key: string]: unknown;
}

/**
 * 产品信息
 */
export interface Product {
  productId: string;
  productName: string;
  [key: string]: unknown;
}

/**
 * 合同信息
 */
export interface Contract {
  contractId: string;
  contractName: string;
  [key: string]: unknown;
}

/**
 * 客户汇总信息
 */
export interface CustomerSummary {
  customerId: string;
  customerName: string;
  brandCount?: number;
  projectCount?: number;
  productCount?: number;
  contractCount?: number;
  [key: string]: unknown;
}

/**
 * 品牌业态数据
 */
export interface BrandEcology {
  [key: string]: unknown;
}

/**
 * 客户 API
 */
export const customerApi = {
  /**
   * 客户面板统计信息
   * @returns 客户统计信息
   */
  todayStatistics: (): Promise<CustomerStatistics> =>
    client.get('/sales-bridge/web/customer/todayStatistics'),

  /**
   * 客户简易信息列表
   * @returns 客户简易信息列表
   */
  simple: (): Promise<CustomerSimple[]> => client.get('/sales-bridge/web/customer/simple'),

  /**
   * 客户分页列表
   * @param query - 查询参数
   * @returns 分页客户列表
   */
  list: (query: CustomerListQuery): Promise<PaginationResponse<Customer>> =>
    client.post('/sales-bridge/web/customer/list', query),

  /**
   * 客户品牌列表
   * @param query - 查询参数
   * @returns 品牌列表
   */
  brandList: (query: BrandListQuery): Promise<ListResponse<Brand>> =>
    client.post('/sales-bridge/web/customer/brandList', query),

  /**
   * 客户项目列表
   * @param query - 查询参数
   * @returns 项目列表
   */
  projectList: (query: ProjectListQuery): Promise<ListResponse<Project>> =>
    client.post('/sales-bridge/web/customer/projectList', query),

  /**
   * 客户产品列表
   * @param query - 查询参数
   * @returns 产品列表
   */
  productList: (query: ProductListQuery): Promise<ListResponse<Product>> =>
    client.post('/sales-bridge/web/customer/productList', query),

  /**
   * 客户合同列表
   * @param query - 查询参数
   * @returns 合同列表
   */
  contractList: (query: ContractListQuery): Promise<ListResponse<Contract>> =>
    client.post('/sales-bridge/web/customer/contractList', query),

  /**
   * 客户tab页统计
   * @param query - 查询参数
   * @returns 客户汇总信息
   */
  summary: (query: CustomerSummaryQuery): Promise<CustomerSummary> =>
    client.post('/sales-bridge/web/customer/summary', query),

  /**
   * 客户详情
   * @param query - 查询参数
   * @returns 客户详情
   */
  info: (query: CustomerInfoQuery): Promise<CustomerDetail> =>
    client.post('/sales-bridge/web/customer/info', query),

  /**
   * 品牌列表
   * @returns 品牌列表
   */
  brandListAll: (): Promise<Brand[]> => client.get('/sales-bridge/web/brand/list'),

  /**
   * 品牌业态数据
   * @returns 品牌业态数据
   */
  brandEcology: (): Promise<BrandEcology> =>
    client.get('/sales-bridge/web/customer/brand/ecology'),

  /**
   * 获取所有客户列表
   * @returns 客户列表
   */
  getAll: (): Promise<Customer[]> => client.get('/sales-bridge/api/customer/list'),

  /**
   * 选择客户（用于申请试用租户时选择客户）
   * @param keyword - 搜索关键词
   * @returns 客户列表
   */
  search: (keyword: string): Promise<Customer[]> =>
    client.get(`/sales-bridge/api/customer/customers/search?keyword=${keyword}`),
};

/**
 * 客户管理查询参数
 */
export interface CustomerManagementQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 创建/编辑客户数据
 */
export interface CreateOrModifyCustomerData {
  id?: number;                        // 客户ID（编辑时必填，数字类型）
  customerId?: string;                // 客户ID（兼容字段，字符串类型）
  customerName: string;               // 客户名称（必填）
  customerType: string;               // 客户类型（必填）
  registerCountry: string;            // 注册国家（必填）
  entIdentityType: string;           // 企业身份类型（必填）
  entIdentityCode: string;            // 企业身份代码（必填）
  belongOrgId: string;                // 所属组织ID（必填）
  belongOrgName: string;              // 所属组织名称（必填）
  belongEmpCode: string;              // 所属员工代码（必填）
  belongEmpName: string;              // 所属员工名称（必填）
  customerStatus: number;             // 客户状态（必填）
  dealStatus: number;                 // 成交状态（必填）
  dataSource: number;                 // 数据来源（必填）
  externalCustomerId?: string;         // 外部客户ID（可选）
  contactPhoneArea?: string;           // 联系电话区号（可选）
  brandIdList?: string[];             // 品牌ID列表（可选，用于品牌关联）
  [key: string]: unknown;
}

/**
 * 客户列表 API 响应结构（实际返回格式）
 */
export interface CustomerListApiResponse {
  code: string;
  msg: string;
  data: {
    pageNum: number;
    pageSize: number;
    total: string | number;            // 总数（可能是字符串）
    pageCount: number;
    data: Customer[];                   // 列表数据在 data.data 中
  };
}

/**
 * 客户列表 API 实际返回的 data 字段类型（client.post 返回的就是这个）
 */
export type CustomerListApiData = CustomerListApiResponse['data'];

/**
 * 客户列表分页响应（自定义格式，使用 data 字段而非 list）
 */
export interface CustomerListPaginationResponse<T> {
  data: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  pageCount?: number;
}

/**
 * 客户管理相关 API
 */
export const customerManagementApi = {
  /**
   * 查询客户列表
   * @param query - 查询参数
   * @returns 分页客户列表（已转换为自定义格式，使用 data 字段）
   */
  queryCustomerList: async (query: CustomerManagementQuery): Promise<CustomerListPaginationResponse<Customer>> => {
    // post 函数经过拦截器处理，返回的是 res.data，即 CustomerListApiData
    // 使用类型断言来处理类型推断问题
    const apiData = (await post<CustomerListApiData>(
      '/sales-bridge/web/customerManagement/queryCustomerList',
      query,
    )) as unknown as CustomerListApiData;
    
    // 验证并转换实际 API 返回格式为自定义格式
    if (!apiData) {
      return {
        data: [],
        total: 0,
        pageNum: query.pageNum || 1,
        pageSize: query.pageSize || 20,
      };
    }

    return {
      data: Array.isArray(apiData.data) ? apiData.data : [],
      total: typeof apiData.total === 'string' ? parseInt(apiData.total, 10) : (apiData.total || 0),
      pageNum: apiData.pageNum || query.pageNum || 1,
      pageSize: apiData.pageSize || query.pageSize || 20,
      pageCount: apiData.pageCount,
    };
  },

  /**
   * 创建/编辑客户
   * @param data - 客户数据
   * @returns 客户ID
   */
  createOrModifyCustomer: (data: CreateOrModifyCustomerData): Promise<{ customerId: string }> =>
    post('/sales-bridge/web/customerManagement/createOrModifyCustomer', data),

  /**
   * 查询客户详情
   * @param customerId - 客户ID
   * @returns 客户详情
   */
  queryCustomerDetail: (customerId: string): Promise<CustomerDetail> =>
    get(`/sales-bridge/web/customerManagement/queryCustomerDetail?customerId=${customerId}`),

  /**
   * 清除Redis缓存
   * @param type - 缓存类型 (0:机构列表缓存;1:员工列表缓存;2:国家码缓存)
   * @returns 操作结果
   */
  clearRedisCache: (type: number): Promise<{ success: boolean }> =>
    get(`/sales-bridge/web/customerManagement/clearRedisCache?type=${type}`),

  /**
   * 搜索客户（用于租户管理选择客户）
   * @param query - 查询参数
   * @returns 分页客户列表
   */
  searchCustomers: async (query: {
    customerName?: string;
    pageNum?: number;
    pageSize?: number;
  }): Promise<CustomerListPaginationResponse<Customer>> => {
    const params = new URLSearchParams();
    if (query.customerName) {
      params.append('customerName', query.customerName);
    }
    if (query.pageNum) {
      params.append('pageNum', String(query.pageNum));
    }
    if (query.pageSize) {
      params.append('pageSize', String(query.pageSize));
    }

    // 注意：API 层已经处理了最外层，返回的是 data 部分
    const apiData = (await get<{
      page: {
        total: number;
        pageNo: number;
        pageSize: number;
        pageCount: number;
      };
      list: Customer[];
    }>(`/sales-order/api/customer/customers/search?${params.toString()}`)) as unknown as {
      page: {
        total: number;
        pageNo: number;
        pageSize: number;
        pageCount: number;
      };
      list: Customer[];
    };

    if (!apiData) {
      return {
        data: [],
        total: 0,
        pageNum: query.pageNum || 1,
        pageSize: query.pageSize || 10,
      };
    }

    return {
      data: Array.isArray(apiData.list) ? apiData.list : [],
      total: apiData.page?.total || 0,
      pageNum: apiData.page?.pageNo || query.pageNum || 1,
      pageSize: apiData.page?.pageSize || query.pageSize || 10,
      pageCount: apiData.page?.pageCount,
    };
  },
};

