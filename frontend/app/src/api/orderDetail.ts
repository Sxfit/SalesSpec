/**
 * 订单详情相关 API
 * 提供订单详情查询、枚举数据获取等功能
 * 基础路径: /panel/operation-manager
 */
import type { PaginationResponse } from '../types/api';
import { get, post } from './client';

/**
 * 订单详情查询参数
 */
export interface OrderDetailListQuery {
  pageNo?: number;
  pageSize?: number;
  corporationId?: string;              // 集团ID
  serviceType?: string;                 // 服务类型
  buyType?: string;                    // 交易类型
  orderStatus?: string;                 // 订单状态
  orderId?: string;                    // 订单号
  payee?: string;                      // 收款人
  qryStartTime?: string;               // 开始时间
  qryEndTime?: string;                 // 结束时间
  [key: string]: unknown;
}

/**
 * 订单详情信息
 */
export interface OrderDetail {
  orderId: string;                      // 订单号
  corporationName?: string;              // 租户名称
  corporationId?: string;                // 租户ID
  buyer?: string;                        // 购买人
  accountName?: string;                  // 权益账户名称
  accountCode?: string;                  // 权益账户ID
  buyTypeName?: string;                  // 交易类型
  serviceGoodsName?: string;             // 服务
  serviceTypeName?: string;              // 服务类型
  buyNum?: number;                      // 购买数量
  equityCurrencyCO?: {                  // 收款/支付币种
    currencyCode?: string;
    text?: string;
  };
  price?: number;                       // 单价
  orderAmount?: number;                  // 总价
  actualAmount?: number;                 // 实付金额
  buyEquity?: string;                    // 购买内容
  paymentWayName?: string;               // 支付方式
  trdPaymentId?: string;                 // 支付单号
  paymentChannelName?: string;           // 支付通道
  payee?: string;                        // 收款人
  orderCompleteTime?: string;           // 订单完成时间
  orderStatusName?: string;              // 订单状态
  collectNotes?: string;                 // 备注
  [key: string]: unknown;
}

/**
 * 枚举项
 */
export interface EnumItem {
  code: string;
  desc?: string;
  value?: string;
  label?: string;
  name?: string;
  [key: string]: unknown;
}

/**
 * 订单详情 API
 */
export const orderDetailApi = {
  /**
   * 查询订单详情列表
   * GET /panel/operation-manager/workorder/listOrder
   * @param query - 查询参数
   * @returns 订单详情分页列表
   */
  getListOrder: (query: OrderDetailListQuery): Promise<PaginationResponse<OrderDetail>> =>
    get('/panel/operation-manager/workorder/listOrder', { params: query }),

  /**
   * 获取集团列表
   * POST /panel/operation-manager/corporation/listCorporation
   * @param query - 查询参数
   * @returns 集团列表
   */
  getListCorporation: (query?: { page?: { pageNo: number; pageSize: number } }): Promise<{ data?: { list?: Array<{ id: string; name: string }> } }> =>
    post('/panel/operation-manager/corporation/listCorporation', query),

  /**
   * 获取所有服务类型
   * POST /panel/operation-manager/equityaccount/enumdata/getAllServiceType
   * @returns 服务类型枚举列表
   */
  getAllServiceType: (): Promise<EnumItem[]> =>
    post('/panel/operation-manager/equityaccount/enumdata/getAllServiceType', {}),

  /**
   * 获取所有订单状态
   * GET /panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsOrderStatus
   * @returns 订单状态枚举列表
   */
  getAllServiceGoodsOrderStatus: (): Promise<EnumItem[]> =>
    get('/panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsOrderStatus'),

  /**
   * 获取购买类型
   * GET /panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsOrderBuyType
   * @returns 购买类型枚举列表
   */
  getServiceGoodsOrderBuyType: (): Promise<EnumItem[]> =>
    get('/panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsOrderBuyType'),
};
