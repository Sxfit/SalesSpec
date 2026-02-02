/**
 * 通用配置接口 API
 * 提供系统配置、字典数据等通用功能
 * 基础路径: /operation-manager、/sales-bridge
 */
import { get, post } from './client';

/**
 * 语言选项
 */
export interface LanguageOption {
  code: string;
  name: string;
  [key: string]: unknown;
}

/**
 * 时区选项
 */
export interface TimeZoneOption {
  code: string;
  name: string;
  offset?: string;
  [key: string]: unknown;
}

/**
 * 格式选项
 */
export interface FormatOption {
  code: string;
  name: string;
  example?: string;
  [key: string]: unknown;
}

/**
 * 国家选项
 */
export interface CountryOption {
  id?: string;
  code?: string;
  name?: string;
  countryCode?: string;                   // 国家代码
  text?: string;                          // 国家名称
  fullName?: string;                      // 全名
  [key: string]: unknown;
}

/**
 * 币种选项
 */
export interface CurrencyOption {
  id: string;
  code: string;
  name: string;
  currencyCode: string;
  currencyNumberCode: string;
  internationalSystemOfUnits: string;
  currencySymbol: string;
  text: string;
  isDeleted: string;
  isArchived: boolean;
  createTime: string;
  updateTime: string;
  [key: string]: unknown;
}

/**
 * 合作伙伴选项
 */
export interface PartnerOption {
  id: string;
  name: string;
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
 * 员工选项
 */
export interface EmployeeOption {
  id: string;
  name: string;
  orgId?: string;
  orgName?: string;
  [key: string]: unknown;
}

/**
 * 签约主体
 */
export interface ContractSubject {
  id: string;
  name: string;
  [key: string]: unknown;
}

/**
 * 销售渠道
 */
export interface SaleChannel {
  code: string;
  name: string;
  [key: string]: unknown;
}

/**
 * 用户资料信息（旧版 Vulcan 结构，仅兼容存量调用）
 */
export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  organizationId?: string;
  organizationName?: string;
  corporationId?: string;
  corporationName?: string;
  [key: string]: unknown;
}

/**
 * 云帆 CRM 当前用户（GET /api/v1/users/{id} 响应，用于 token 校验）
 */
export interface CurrentUser {
  id?: number;
  username?: string;
  nickname?: string;
  status?: number;
  [key: string]: unknown;
}

/**
 * 通用配置 API
 */
export const commonApi = {
  /**
   * 系统支持语言列表
   * POST /operation-manager/dictionary/listLanguage
   * 获取系统支持的所有语言列表，用于租户国际化配置
   * @returns 语言列表
   */
  listTenantSupportLanguages: (): Promise<LanguageOption[]> =>
    post('/operation-manager/dictionary/listLanguage', {}),

  /**
   * 时间格式列表
   * POST /operation-manager/format/listTimeFormatAll
   * 获取时间格式选项列表（如：12小时制、24小时制）
   * @returns 时间格式列表
   */
  listTimeFormat: (): Promise<FormatOption[]> =>
    post('/operation-manager/format/listTimeFormatAll', {}),

  /**
   * 时区列表
   * POST /operation-manager/dictionary/listTimeZone
   * 获取时区列表，用于租户配置
   * @returns 时区列表
   */
  listTenantTimeZone: (): Promise<TimeZoneOption[]> =>
    post('/operation-manager/dictionary/listTimeZone', {}),

  /**
   * 日期格式列表
   * POST /operation-manager/format/listDataFormatAll
   * 获取日期格式选项（如：YYYY-MM-DD、MM/DD/YYYY）
   * @returns 日期格式列表
   */
  listDateFormat: (): Promise<FormatOption[]> =>
    post('/operation-manager/format/listDataFormatAll', {}),

  /**
   * 电话区号列表
   * POST /operation-manager/format/listPhoneFormatAll
   * 获取所有电话区号列表
   * @returns 电话区号列表
   */
  getAllPhoneFormat: (): Promise<FormatOption[]> =>
    post('/operation-manager/format/listPhoneFormatAll', {}),

  /**
   * 数字格式列表
   * POST /operation-manager/format/listNumberFormat
   * 获取数字格式选项（如：千分位分隔符、小数位数）
   * @returns 数字格式列表
   */
  listNumberFormatOpt: (): Promise<FormatOption[]> =>
    post('/operation-manager/format/listNumberFormat', {}),

  /**
   * 合作伙伴列表
   * POST /operation-manager/partner/listPartners
   * 获取合作伙伴列表，用于租户配置中的合作伙伴选择
   * @returns 合作伙伴列表
   */
  listPartners: (): Promise<PartnerOption[]> => post('/operation-manager/partner/listPartners', {}),

  /**
   * 销售公司 & 销售人员组织树
   * POST /sales-bridge/web/employee/orgTree
   * 获取销售组织和销售人员的树形结构，用于租户配置
   * @param query - 查询参数
   * @returns 组织树
   */
  listSalesCompany: (query?: Record<string, unknown>): Promise<OrgTreeNode[]> =>
    post('/sales-bridge/web/employee/orgTree', query),

  /**
   * 客成人员列表
   * GET /sales-bridge/web/employee/listPermissionEmployee
   * 获取客户成功部门人员列表
   * @param params - 查询参数 { orgId: 组织ID }
   * @returns 客成人员列表
   */
  listCustomerDepartment: (params?: { orgId?: string }): Promise<EmployeeOption[]> =>
    get('/sales-bridge/web/employee/listPermissionEmployee', { params }),

  /**
   * 查询销售渠道
   * POST /operation-manager/corporation/querySaleChannel
   * 根据业态查询对应的销售渠道
   * @param data - 查询数据
   * @returns 销售渠道列表
   */
  querySaleChannel: (data?: Record<string, unknown>): Promise<SaleChannel[]> =>
    post('/operation-manager/corporation/querySaleChannel', data),

  /**
   * 国家列表
   * POST /operation-manager/dictionary/listCountry
   * 获取国家列表，用于地址选择等场景
   * @returns 国家列表
   */
  getListCountry: (): Promise<CountryOption[]> =>
    post('/operation-manager/dictionary/listCountry', {}),

  /**
   * 币种列表
   * POST /operation-manager/dictionary/listCurrencyQuery
   * 查询币种列表（查询用）
   * @returns 币种列表
   */
  queryCurrencyList: (): Promise<CurrencyOption[]> =>
    post('/operation-manager/dictionary/listCurrencyQuery', {}),

  /**
   * 支持的币种
   * POST /operation-manager/dictionary/listCurrency
   * 获取租户支持的币种列表
   * @returns 币种列表
   */
  listTenantCurrency: (): Promise<CurrencyOption[]> =>
    post('/operation-manager/dictionary/listCurrency', {}),

  /**
   * 地址格式列表
   * POST /operation-manager/format/listAddressFormatAll
   * 获取地址格式选项列表
   * @returns 地址格式列表
   */
  listAddressFormatAll: (): Promise<FormatOption[]> =>
    post('/operation-manager/format/listAddressFormatAll', {}),

  /**
   * 地区列表
   * POST /operation-manager/dictionary/listArea
   * 获取地区列表（省市区等）
   * @returns 地区列表
   */
  listArea: (): Promise<unknown[]> => post('/operation-manager/dictionary/listArea', {}),

  /**
   * 签约主体列表
   * POST /sales-bridge/web/partner/subjects
   * 获取所有签约主体列表
   * @returns 签约主体列表
   */
  listContractSubject: (query?: Record<string, unknown>): Promise<ContractSubject[]> =>
    post('/sales-bridge/web/partner/subjects', query),

  /**
   * 获取用户信息（旧版 Vulcan，仅兼容存量调用）
   * @deprecated 使用 getCurrentUser(userId) 校验云帆 CRM 登录态
   */
  getUserProfile: (): Promise<UserProfile> => get('/vulcan/profile/getInfo'),

  /**
   * 获取当前用户（云帆 CRM）
   * GET /api/v1/users/{id}，需携带 auth-token，用于校验 token 是否有效
   * @param userId - 用户 ID（来自登录响应或本地存储）
   * @returns 用户信息
   */
  getCurrentUser: (userId: number): Promise<CurrentUser> => get(`users/${userId}`),
};
