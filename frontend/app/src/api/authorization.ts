/**
 * 授权管理相关 API
 * 提供授权申请、审核等功能
 * 基础路径: /sales-backend-shop
 */
import type { PaginationResponse } from '../types/api';
import { processDateTimeFields } from '../utils/date';
import { get, post } from './client';

/**
 * 授权分页查询参数
 */
export interface AuthorizationPageQuery {
  pageNo?: number;
  pageSize?: number;
  pageNum?: number;                    // 兼容字段
  salerOrgId?: string;                 // 归属销售组织ID
  productName?: string;                // 产品名称
  productCode?: string;                // 产品编号
  region?: string;                     // 区域环境（CN、SEA、EU、US）
  country?: string;                    // 国家地区
  authStatus?: number;                 // 授权状态：1-已授权, 2-过期停用, 3-待续期, 4-未授权, 5-过期缓冲期
  startTime?: string;                  // 起始时间
  endTime?: string;                    // 结束时间
  tenantType?: string;                 // 租户类型
  principalType?: string;              // 实体类型（CORPORATION、SHOP、DC等）
  dateType?: string;                   // 日期类型（activeDate、expireDate）
  tenantName?: string;                 // 租户名称
  tenantId?: string;                   // 租户ID
  principalUid?: string;               // 实体ID
  orderNo?: string;                    // 订单编号
  businessId?: string;                 // 业务ID
  // 授权申请查询参数
  customerName?: string;                // 客户名称
  reviewStatus?: string;                // 审核状态：00-待审核，01-已完成
  applicant?: string;                  // 申请人
  applyDateStart?: string;             // 申请开始时间
  applyDateEnd?: string;               // 申请结束时间
  [key: string]: unknown;
}

/**
 * 授权申请数据
 */
export interface CreateAuthorizationData {
  [key: string]: unknown;
}

/**
 * 授权审核数据
 */
export interface AuthorizationApprovalData {
  [key: string]: unknown;
}

/**
 * 授权记录查询参数
 */
export interface AuthorizationRecordQuery {
  [key: string]: unknown;
}

/**
 * 权益额度分页查询参数
 */
export interface EquityQuotaPageQuery {
  pageNum?: number;
  pageSize?: number;
  startTime?: string;                    // 起始时间
  endTime?: string;                      // 结束时间
  tenantName?: string;                   // 租户名称
  tenantId?: string;                     // 租户ID
  salerOrgId?: string;                   // 归属销售组织ID
  productName?: string;                  // 产品名称
  productCode?: string;                  // 产品编号
  region?: string;                       // 区域环境（CN、SEA、EU、US）
  country?: string;                      // 国家地区
  status?: number;                       // 授权状态
  tenantType?: number;                   // 租户类型
  principalType?: string;                // 实体类型（SHOP、CORPORATION等）
  principalUid?: string;                 // 实体ID
  principalName?: string;                // 实体名称
  [key: string]: unknown;
}

/**
 * 权益额度信息
 */
export interface EquityQuota {
  id: string;
  tenantId?: string;                     // 租户ID
  tenantName?: string;                   // 租户名称
  principalType?: string;                // 实体类型（SHOP、CORPORATION等）
  principalUid?: string;                 // 实体ID
  principalName?: string | null;         // 实体名称
  salerOrgId?: string;                   // 归属销售组织ID
  salerOrgName?: string;                 // 归属销售组织名称
  productCategory?: string;              // 商品或服务分类
  productName?: string;                  // 商品名称
  productCode?: string;                  // 商品编号
  status?: number;                       // 授权状态（1-已授权等）
  activeDate?: string;                   // 激活时间
  expireDate?: string;                   // 到期时间
  remainingDays?: string;                // 剩余天数
  region?: string;                       // 区域环境（CN、SEA、EU、US）
  tenantType?: number;                   // 租户类型
  tenantTypeName?: string;                // 租户类型名称
  country?: string;                      // 国家地区
  bizSceneCode?: string;                 // 业务场景代码
  bindAmount?: number;                   // 绑定数量
  billingType?: string;                  // 计费类型
  createTime?: string;                   // 创建时间
  updateTime?: string;                   // 更新时间
  [key: string]: unknown;
}

/**
 * 授权信息
 */
export interface Authorization {
  id: string;                          // 授权ID
  tenantId?: string;                   // 租户ID
  tenantName?: string;                 // 租户名称
  entityId?: string;                   // 实体ID（principalUid）
  entityName?: string;                 // 实体名称（principalName）
  entityType?: string;                 // 实体类型（principalType）
  ownerOrg?: string;                   // 归属销售组织（salerOrgName）
  regionEnv?: string;                  // 区域环境（region）
  tenantType?: string;                 // 租户类型
  country?: string;                    // 国家地区
  productCategory?: string;            // 商品或服务分类
  productName?: string;                // 商品名称
  productCode?: string;                // 商品编码
  authStatus?: number | string;        // 授权状态
  authStatusText?: string;              // 授权状态文本
  authStartTime?: string;              // 授权开始时间（activeDate）
  authEndTime?: string;                // 授权结束时间（expireDate）
  serviceDays?: string;                // 剩余天数（remainingDays）
  remark?: string;                     // 备注
  createTime?: string;                 // 创建时间
  updateTime?: string;                 // 更新时间
  [key: string]: unknown;
}

/**
 * 授权申请信息（用于订购管理模块的授权申请列表）
 */
export interface AuthorizationRequest {
  taskId?: string;                     // 任务ID（用于操作）
  authorizationRequestNo?: string;      // 申请单号
  applicant?: string;                   // 申请人
  customerName?: string;                // 客户名称
  associatedSalesOrders?: string;      // 关联销售订单
  groupId?: string;                    // 集团
  authorizationContent?: string;       // 授权内容
  applyDate?: string;                   // 申请日期
  authorizationDate?: string;          // 授权日期
  reviewStatus?: string;                // 审核状态：00-待审核，01-已完成
  dataStatus?: string;                  // 审批流状态：APPROVING-审批中，APPROVE_SUCCESS-审批通过，APPROVE_FAILURE-审批拒绝等
  errorMessage?: string;                // 错误信息
  id?: string;                         // 记录ID
  createTime?: string;                  // 创建时间
  updateTime?: string;                  // 更新时间
  [key: string]: unknown;
}

/**
 * 授权管理 API
 * 模块基础路径: /sales-backend-shop
 */
export const authorizationApi = {
  /**
   * 查询授权分页列表
   * POST /sales-backend-shop/authorization/queryAuthorizationPage
   * @param query - 查询参数
   * @returns 授权分页列表（可能是Authorization或AuthorizationRequest）
   */
  queryAuthorizationPage: <T = Authorization | AuthorizationRequest>(
    query: AuthorizationPageQuery,
  ): Promise<PaginationResponse<T>> =>
    post('/sales-backend-shop/authorization/queryAuthorizationPage', query),

  /**
   * 查询租户列表
   * POST /panel/operation-manager/corporation/listCorporation
   * 用于获取租户下拉列表，供授权管理页面筛选使用
   * @param query - 查询参数
   * @returns 租户列表
   */
  queryTenantList: (query?: Record<string, unknown>): Promise<unknown[]> =>
    post('/panel/operation-manager/corporation/listCorporation', query),

  /**
   * 创建授权请求
   * POST /sales-backend-shop/authorization/createAuthorizationRequest/AUTO
   * @param data - 授权数据
   * @returns 授权ID
   */
  createAuthorization: (data: CreateAuthorizationData): Promise<{ id: string }> =>
    post('/sales-backend-shop/authorization/createAuthorizationRequest/AUTO', data),

  /**
   * 授权审核
   * POST /sales-backend-shop/authorization/approval
   * @param data - 审核数据
   * @returns 操作结果
   */
  authorizationApproval: (data: AuthorizationApprovalData): Promise<void> =>
    post('/sales-backend-shop/authorization/approval', data),

  /**
   * 授权记录
   * GET /sales-backend-shop/authorization/record
   * 查询授权操作历史记录
   * @param query - 查询参数
   * @returns 授权记录列表
   */
  authorizationRecord: (query?: AuthorizationRecordQuery): Promise<unknown[]> =>
    get('/sales-backend-shop/authorization/record', { params: query }),

  /**
   * 查询权益额度列表（授权管理）
   * POST /sales-order/api/corporation/equity-quota/list
   * @param query - 查询参数
   * @returns 权益额度分页列表
   */
  getEquityQuotaList: async (query: EquityQuotaPageQuery): Promise<PaginationResponse<EquityQuota>> => {
    const response = (await post<{
      page: {
        total: number | string;
        pageNo: number;
        pageSize: number;
        pageCount: number;
      };
      list: EquityQuota[];
    }>('/sales-order/api/corporation/equity-quota/list', query));

    // API 客户端已处理最外层 { code, msg, data }，这里直接处理 data 内部结构
    const pageData = response.page;
    const list = response.list || [];

    // 处理日期时间字段
    const processedList = list.map((item: EquityQuota) =>
      processDateTimeFields(item, ['activeDate', 'expireDate', 'createTime', 'updateTime']),
    );

    return {
      list: processedList,
      total: typeof pageData.total === 'string' ? parseInt(pageData.total, 10) : (pageData.total || 0),
      pageNum: pageData.pageNo || query.pageNum || 1,
      pageSize: pageData.pageSize || query.pageSize || 10,
      pages: pageData.pageCount,
    };
  },

  /**
   * 获取待续费商品列表
   * POST /sales-order/api/tenant-renewal/pending-list
   * @param query - 查询参数
   * @returns 待续费商品列表
   */
  getPendingRenewalProductList: (query: {
    pageNum?: number;
    pageSize?: number;
    productCode?: string;
    principalType?: string;
    tenantId?: number;
    [key: string]: unknown;
  }): Promise<{
    tenants: Array<{
      tenantId: number;
      tenantName: string;
      authDetails: Array<{
        id: string;
        tenantId?: number;
        tenantName?: string;
        productCode?: string;
        productName?: string;
        authStartTime?: string;
        authEndTime?: string;
        [key: string]: unknown;
      }>;
    }>;
  }> => post('/sales-order/api/tenant-renewal/pending-list', query),
};
