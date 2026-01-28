/**
 * 销售组织相关 API
 * 提供销售组织的查询和管理功能
 */
import type { ListResponse, PaginationResponse } from '../types/api';
import client from './client';

/**
 * 销售组织列表查询参数
 */
export interface PartnerListQuery {
  pageNum?: number;
  pageSize?: number;
  partnerName?: string;
  [key: string]: unknown;
}

/**
 * 销售组织详情查询参数
 */
export interface PartnerDetailQuery {
  partnerId: string | number;
  [key: string]: unknown;
}

/**
 * 支付方式查询参数
 */
export interface PaymentMethodsQuery {
  partnerId?: string | number;
  [key: string]: unknown;
}

/**
 * 销售组织信息
 */
export interface Partner {
  partnerId: string | number;
  partnerName: string;
  status?: string;
  contactPerson?: string;
  contactPhone?: string;
  [key: string]: unknown;
}

/**
 * 销售组织详情
 */
export interface PartnerDetail extends Partner {
  address?: string;
  [key: string]: unknown;
}

/**
 * 销售组织统计数量
 */
export interface PartnerCount {
  pendingCooperation?: number;
  pendingRenewal?: number;
  [key: string]: unknown;
}

/**
 * 支付方式
 */
export interface PaymentMethod {
  methodId: string;
  methodName: string;
  [key: string]: unknown;
}

/**
 * 销售组织相关 API
 */
export const partnerApi = {
  /**
   * 销售组织列表查询
   * @param query - 查询参数
   * @returns 分页销售组织列表
   */
  list: (query: PartnerListQuery): Promise<PaginationResponse<Partner>> =>
    client.post('/sales-bridge/web/partner/list', query),

  /**
   * 销售组织详情查询
   * @param query - 查询参数（包含 partnerId）
   * @returns 销售组织详情
   */
  detail: (query: PartnerDetailQuery): Promise<PartnerDetail> =>
    client.post('/sales-bridge/web/partner/detail', query),

  /**
   * 销售组织待合作、待续约数量
   * @param query - 查询参数
   * @returns 统计数量
   */
  count: (query: PartnerListQuery): Promise<PartnerCount> =>
    client.post('/sales-bridge/web/partner/count', query),

  /**
   * 获取销售组织可用的支付方式列表
   * @param query - 查询参数
   * @returns 支付方式列表
   */
  paymentMethods: (query: PaymentMethodsQuery): Promise<ListResponse<PaymentMethod>> =>
    client.post('/sales-bridge/web/partner/paymentMethods', query),
};

