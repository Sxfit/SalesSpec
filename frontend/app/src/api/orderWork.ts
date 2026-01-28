/**
 * 订购工单相关 API
 * 提供工单管理和审核功能
 * 基础路径: /panel/operation-manager
 */
import { get } from './client';

/**
 * 工单状态枚举项
 */
export interface WorkOrderStatusEnum {
  value: string;
  label: string;
  [key: string]: unknown;
}

/**
 * 工单列表查询参数
 */
export interface ListWorkOrderQuery {
  [key: string]: unknown;
}

/**
 * 工单详情查询参数
 */
export interface WorkOrderDetailQuery {
  [key: string]: unknown;
}

/**
 * 工单记录查询参数
 */
export interface WorkOrderRecordQuery {
  [key: string]: unknown;
}

/**
 * 收款人审核参数
 */
export interface PayeerCheckParams {
  [key: string]: unknown;
}

/**
 * 开通审核参数
 */
export interface OpenerCheckParams {
  [key: string]: unknown;
}

/**
 * 工单信息
 */
export interface WorkOrder {
  id: string;
  workOrderCode?: string;               // 申请单号
  corporationId?: string;               // 租户ID
  corporationName?: string;              // 租户名称
  buyer?: string;                        // 购买人
  accountName?: string;                  // 权益账户名称
  accountCode?: string;                  // 权益账户ID
  serviceTypeName?: string;              // 服务类型
  serviceGoodsName?: string;             // 服务
  buyNum?: number;                       // 购买数量
  buyEquity?: string;                    // 购买内容
  equityCurrencyCO?: {                  // 收款/支付货币
    currencyCode?: string;
    text?: string;
  };
  price?: number;                        // 单价
  orderAmount?: number;                  // 总价
  actualAmount?: number;                 // 实付金额
  workOrderStatusName?: string;          // 工单状态
  completeTime?: string;                 // 审批完成时间
  orderCode?: string;                    // 关联订单
  notes?: string;                        // 申请备注
  payee?: string;                        // 收款人
  paymentWayName?: string;               // 支付方式
  trdPaymentId?: string;                 // 支付单号
  paymentChannelName?: string;           // 支付通道
  [key: string]: unknown;
}

/**
 * 工单详情
 */
export interface WorkOrderDetail extends WorkOrder {
  [key: string]: unknown;
}

/**
 * 工单记录
 */
export interface WorkOrderRecord {
  id: string;
  [key: string]: unknown;
}

/**
 * 订购工单 API
 * 模块基础路径: /panel/operation-manager
 */
export const orderWorkApi = {
  /**
   * 获取订购工单状态枚举
   * GET /panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsWorkOrderStatus
   * @returns 工单状态枚举列表
   */
  getWorkOrderStatus: (): Promise<WorkOrderStatusEnum[]> =>
    get('/panel/operation-manager/equityaccount/enumdata/getAllServiceGoodsWorkOrderStatus'),

  /**
   * 查询订购工单列表
   * GET /panel/operation-manager/workorder/listWorkOrder
   * @param query - 查询参数
   * @returns 工单列表
   */
  getListWorkOrder: (query?: ListWorkOrderQuery): Promise<WorkOrder[]> =>
    get('/panel/operation-manager/workorder/listWorkOrder', { params: query }),

  /**
   * 查询订购工单详情
   * GET /panel/operation-manager/workorder/getWorkOrderDetial
   * @param query - 查询参数
   * @returns 工单详情
   */
  getWorkOrderDetial: (query: WorkOrderDetailQuery): Promise<WorkOrderDetail> =>
    get('/panel/operation-manager/workorder/getWorkOrderDetial', { params: query }),

  /**
   * 提交收款人审核
   * GET /panel/operation-manager/workorder/payeerCheck
   * @param params - 审核参数
   * @returns 操作结果
   */
  submitPayeerCheck: (params: PayeerCheckParams): Promise<void> =>
    get('/panel/operation-manager/workorder/payeerCheck', { params }),

  /**
   * 执行开通审核
   * GET /panel/operation-manager/workorder/openerCheck
   * @param params - 审核参数
   * @returns 操作结果
   */
  submitOpenerCheck: (params: OpenerCheckParams): Promise<void> =>
    get('/panel/operation-manager/workorder/openerCheck', { params }),

  /**
   * 查询订购工单执行记录
   * GET /panel/operation-manager/workorder/getWorkOrderRecord
   * @param query - 查询参数
   * @returns 工单记录列表
   */
  getWorkOrderRecord: (query?: WorkOrderRecordQuery): Promise<WorkOrderRecord[]> =>
    get('/panel/operation-manager/workorder/getWorkOrderRecord', { params: query }),
};
