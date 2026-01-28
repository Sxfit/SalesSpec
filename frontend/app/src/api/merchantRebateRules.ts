/**
 * 商户返佣规则相关 API
 * 提供返佣规则管理和审批流程功能
 * 基础路径: /sales-backend-shop
 */
import type { PaginationResponsePage } from '../types/api';
import { get, post } from './client';

/**
 * 返佣规则查询参数
 */
export interface RebatePageQuery {
  pageNum: number;
  pageSize: number;
  [key: string]: unknown;
}

/**
 * 返佣规则数据
 */
export interface RebateData {
  id?: string;
  [key: string]: unknown;
}

/**
 * 审批提交数据
 */
export interface ApprovalSubmitData {
  [key: string]: unknown;
}

/**
 * 返佣规则信息
 */
export interface Rebate {
  id: string;
  corporationId: number;
  zoneCode: string;
  groupName: string;
  groupId: string;
  ruleBeginTime: string;
  ruleEndTime: string;
  ruleType: string;
  paymentChannel: string;
  ruleProperty: {
    effectiveRate: string;
    commissionRate: string;
  }[];
  ruleStatus: string;
  operationStatus: string;
  modify: string;
  createTime: string;
  updateTime: string;
  ext: string;
  inprogressValue: {
    id: string | null;
    corporationId: number | null;
    zoneCode: string | null;
    groupName: string | null;
    groupId: string | null;
    ruleBeginTime: string | null;
    ruleEndTime: string | null;
    ruleType: string | null;
    paymentChannel: string | null;
    ruleProperty: string | null;
    ruleStatus: string | null;
  };
  processInstanceId: string | null;
  [key: string]: unknown;
}

/**
 * 返佣规则详情
 */
export interface RebateDetail extends Rebate {
  [key: string]: unknown;
}

/**
 * 流程详情
 */
export interface ProcessDetail {
  id: string;
  [key: string]: unknown;
}

/**
 * 商户返佣规则 API
 * 模块基础路径: /sales-backend-shop
 */
export const merchantRebateRulesApi = {
  /**
   * 分页查询返佣规则
   * POST /sales-backend-shop/profit/searchRebateByPage
   * @param query - 查询参数
   * @returns 返佣规则分页列表
   */
  searchRebateByPage: (query: RebatePageQuery): Promise<PaginationResponsePage<Rebate>> =>
    post('/sales-backend-shop/profit/searchRebateByPage', query),

  /**
   * 按ID查询返佣规则详情
   * GET /sales-backend-shop/profit/searchRebateById
   * @param id - 规则ID
   * @returns 返佣规则详情
   */
  searchRebateById: (id: string): Promise<RebateDetail> =>
    get('/sales-backend-shop/profit/searchRebateById', { params: { id } }),

  /**
   * 创建返佣规则
   * POST /sales-backend-shop/profit/createRebate
   * @param data - 返佣规则数据
   * @returns 规则ID
   */
  createRebate: (data: RebateData): Promise<{ id: string }> =>
    post('/sales-backend-shop/profit/createRebate', data),

  /**
   * 更新返佣规则
   * POST /sales-backend-shop/profit/updateRebate
   * @param data - 返佣规则数据
   * @returns 操作结果
   */
  updateRebate: (data: RebateData): Promise<void> =>
    post('/sales-backend-shop/profit/updateRebate', data),

  /**
   * 删除返佣规则
   * GET /sales-backend-shop/profit/deleteRebate
   * @param id - 规则ID
   * @returns 操作结果
   */
  deleteRebate: (id: string): Promise<void> =>
    get('/sales-backend-shop/profit/deleteRebate', { params: { id } }),

  /**
   * 启动执行任务流程
   * GET /sales-backend-shop/profit/startProcess2Task
   * @param params - 启动参数
   * @returns 流程ID
   */
  startProcess2Task: (params?: Record<string, unknown>): Promise<{ processId: string }> =>
    get('/sales-backend-shop/profit/startProcess2Task', { params }),

  /**
   * 查询流程详情
   * GET /sales-backend-shop/profit/searchProcess
   * @param params - 查询参数
   * @returns 流程详情
   */
  searchProcess: (params?: Record<string, unknown>): Promise<ProcessDetail> =>
    get('/sales-backend-shop/profit/searchProcess', { params }),

  /**
   * 提交审批结果
   * GET /sales-backend-shop/profit/approvalSubmit
   * @param params - 审批数据
   * @returns 操作结果
   */
  approvalSubmit: (params: ApprovalSubmitData): Promise<void> =>
    get('/sales-backend-shop/profit/approvalSubmit', { params }),
};
