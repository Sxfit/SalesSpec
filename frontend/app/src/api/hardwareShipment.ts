/**
 * 硬件发货相关 API
 * 提供硬件发货列表、详情、创建等功能
 * 基础路径: /sales-order/api/shipment
 */
import type { PaginationResponse } from '../types/api';
import { get, post } from './client';

/**
 * 发货状态枚举（数字类型）
 */
export type ShipmentStatus = number; // 1-待发货, 2-已发货, 3-已签收, 4-已取消

/**
 * 发货方式枚举（数字类型）
 */
export type ShipmentMethod = number; // 1-快递, 2-物流, 3-自提

/**
 * 硬件发货列表查询参数
 */
export interface HardwareShipmentListQuery {
  pageNum?: number;
  pageSize?: number;
  salerOrgId?: string;                    // 归属销售组织ID
  status?: ShipmentStatus;                 // 发货状态
  shipmentMethod?: ShipmentMethod;         // 发货方式
  createdTimeStart?: string;               // 创建时间开始
  createdTimeEnd?: string;                 // 创建时间结束
  shipmentTimeStart?: string;              // 发货时间开始
  shipmentTimeEnd?: string;                // 发货时间结束
  receiveTimeStart?: string;               // 签收时间开始
  receiveTimeEnd?: string;                 // 签收时间结束
  createdUser?: string;                    // 创建人
  handlerUser?: string;                     // 经办人
  receiverName?: string;                    // 收货人
  partyAName?: string;                      // 甲方名称
  [key: string]: unknown;
}

/**
 * 发货列表项类型
 */
export interface ShipmentListItem {
  id?: string;                              // 发货明细ID
  shipmentId?: string;                      // 发货ID
  orderDetailId: number;                    // 订单明细ID
  orderId?: string;                         // 订单ID
  productId: number | string;              // 商品ID
  productCode?: string;                     // 商品编号
  productType: number;                      // 商品类型
  productName: string;                      // 商品名称
  instanceCode: string;                     // 商品实例编号
  quantity: number;                         // 发货数量
  returnQuantity?: number;                  // 退货数量
  receivedQuantity?: number;                // 已签收数量
  deviceSns?: string;                       // 设备序列号
  [key: string]: unknown;
}

/**
 * 收货地址对象结构
 */
export interface ReceiverAddressObject {
  type?: string;                            // 类型（如 "json"）
  value?: string;                           // JSON字符串格式的地址数据
  null?: boolean;                           // 是否为空
}

/**
 * 硬件发货记录
 */
export interface HardwareShipment {
  id: string;                              // 发货ID
  orderId?: string;                         // 订单ID
  orderNo?: string;                         // 订单号
  shipmentNo?: string;                     // 发货单号
  hsCode?: string;                         // HS编码
  salerOrgId?: string;                     // 归属销售组织ID
  salerOrgName?: string;                    // 归属销售组织名称
  status?: ShipmentStatus;                  // 发货状态（数字：1-待发货, 2-已发货, 3-已签收, 4-已取消）
  shipmentMethod?: ShipmentMethod;          // 发货方式（数字：1-快递, 2-物流, 3-自提）
  handlerUser?: string;                     // 经办人
  partyAName?: string;                      // 甲方名称
  shipmentName?: string;                    // 发货人名称
  recipientName?: string;                   // 收件人名称
  recipientPhone?: string;                  // 收件人电话
  recipientPhoneArea?: string;              // 收件人电话区号
  receiverName?: string;                    // 收货人
  receiverPhone?: string;                   // 收货人电话
  receiverPhoneArea?: string;               // 收货人电话区号
  receiverAddress?: string | ReceiverAddressObject; // 收货地址（字符串或对象）
  logisticsCompany?: string | number;        // 物流公司（可能是数字ID或字符串名称）
  logisticsNo?: string;                     // 物流单号
  region?: string;                          // 区域
  shipmentTime?: string | null;             // 发货时间
  expectedDeliveryDate?: string;            // 预计送达日期
  receiveDate?: string | null;              // 签收时间
  createdTime?: string;                     // 创建时间
  createdUser?: string;                     // 创建人
  details?: ShipmentListItem[];             // 发货明细列表
  [key: string]: unknown;
}

/**
 * 硬件发货详情查询参数
 */
export interface HardwareShipmentDetailQuery {
  shipmentId: string;
  [key: string]: unknown;
}

/**
 * 硬件发货信息查询参数（用于创建）
 */
export interface HardwareShipmentInfoQuery {
  orderId: string;
  [key: string]: unknown;
}

/**
 * 创建硬件发货数据
 */
export interface CreateHardwareShipmentData {
  orderId: string;                         // 订单ID
  salerOrgId?: string;                      // 归属销售组织ID
  handlerUser?: string;                      // 经办人
  receiverName?: string;                     // 收货人
  receiverPhone?: string;                    // 收货人电话
  receiverPhoneArea?: string;                // 收货人电话区号
  receiverAddress?: string;                  // 收货地址
  shipmentMethod?: ShipmentMethod;           // 发货方式
  logisticsCompany?: string;                // 物流公司
  logisticsNo?: string;                      // 物流单号
  details?: Array<{                          // 发货明细
    orderDetailId: number;
    productId: number;
    instanceCode: string;
    quantity: number;
    deviceSns?: string;
  }>;
  [key: string]: unknown;
}

/**
 * 登记发货/签收数据
 */
export interface RecordShipmentData {
  shipmentId: string;
  logisticsCompany?: string;                // 物流公司
  logisticsNo?: string;                      // 物流单号
  shipmentTime?: string;                     // 发货时间
  [key: string]: unknown;
}

/**
 * 取消发货数据
 */
export interface CancelShipmentData {
  shipmentId: string;
  [key: string]: unknown;
}

/**
 * 硬件发货 API
 */
export const hardwareShipmentApi = {
  /**
   * 获取硬件发货列表
   * POST /sales-order/api/shipment/list
   * @param query - 查询参数
   * @returns 发货分页列表
   */
  getList: (query: HardwareShipmentListQuery): Promise<PaginationResponse<HardwareShipment>> =>
    post('/sales-order/api/shipment/list', query),

  /**
   * 获取硬件发货详情
   * GET /sales-order/api/shipment/detail
   * @param query - 查询参数（包含 shipmentId）
   * @returns 发货详情
   */
  getDetail: (query: HardwareShipmentDetailQuery): Promise<HardwareShipment> =>
    get('/sales-order/api/shipment/detail', { params: query }),

  /**
   * 获取硬件发货信息（用于创建）
   * GET /sales-order/api/shipment/create
   * @param query - 查询参数（包含 orderId）
   * @returns 发货信息（包含可发货商品列表）
   */
  getInfo: (query: HardwareShipmentInfoQuery): Promise<HardwareShipment> =>
    get('/sales-order/api/shipment/create', { params: query }),

  /**
   * 创建硬件发货
   * POST /sales-order/api/shipment/submit
   * @param data - 发货数据
   * @returns 发货ID
   */
  create: (data: CreateHardwareShipmentData): Promise<{ id: string }> =>
    post('/sales-order/api/shipment/submit', data),

  /**
   * 登记发货
   * POST /sales-order/api/shipment/confirm
   * @param data - 登记数据
   * @returns 操作结果
   */
  recordShipment: (data: RecordShipmentData): Promise<void> =>
    post('/sales-order/api/shipment/confirm', data),

  /**
   * 登记签收
   * POST /sales-order/api/shipment/confirmReceive
   * @param data - 签收数据
   * @returns 操作结果
   */
  recordReceipt: (data: RecordShipmentData): Promise<void> =>
    post('/sales-order/api/shipment/confirmReceive', data),

  /**
   * 取消发货
   * POST /sales-order/api/shipment/cancel
   * @param data - 取消数据
   * @returns 操作结果
   */
  cancel: (data: CancelShipmentData): Promise<void> =>
    post('/sales-order/api/shipment/cancel', data),
};
