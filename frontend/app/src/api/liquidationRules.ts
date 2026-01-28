/**
 * 清算规则相关 API
 * 提供分润规则管理功能
 * 基础路径: /sales-backend-shop
 */
import { PaginationResponsePage } from '../types/api';
import { get, post } from './client';

/**
 * 分润规则查询参数
 */
export interface ProfitPageQuery {
  pageSize: number;
  pageNum: number;
  [key: string]: unknown;
}

/**
 * 分润规则数据
 */
export interface ProfitData {
  id?: string;
  ruleName: string;                   // 规则名称
  [key: string]: unknown;
}

/**
 * 分润规则信息
 */
export interface Profit {
  id: string;
  ruleName: string;

  ruleType: string;
  ruleBeginTime: string;
  ruleEndTime: string;
  paymentChannel: string;
  executeType: string;
  executeExpression: string;
  rebateRuleEnable: string;

  ruleStatus: string;
  operationStatus: string;
  modify: string;
  createTime: string;
  updateTime: string;

  [key: string]: unknown;
}

/**
 * 分润规则详情
 */
export interface ProfitDetail extends Profit {
  [key: string]: unknown;
}

/**
 * 清算规则 API
 * 模块基础路径: /sales-backend-shop
 */
export const liquidationRulesApi = {
  /**
   * 创建分润规则
   * POST /sales-backend-shop/profit/createProfit
   * @param data - 分润规则数据
   * @returns 规则ID
   */
  createProfit: (data: ProfitData): Promise<{ id: string }> =>
    post('/sales-backend-shop/profit/createProfit', data),

  /**
   * 更新分润规则
   * POST /sales-backend-shop/profit/updateProfit
   * @param data - 分润规则数据
   * @returns 操作结果
   */
  updateProfit: (data: ProfitData): Promise<void> =>
    post('/sales-backend-shop/profit/updateProfit', data),

  /**
   * 删除分润规则
   * GET /sales-backend-shop/profit/deleteProfit
   * @param id - 规则ID
   * @returns 操作结果
   */
  deleteProfit: (id: string): Promise<void> =>
    get('/sales-backend-shop/profit/deleteProfit', { params: { id } }),

  /**
   * 分页查询分润规则
   * POST /sales-backend-shop/profit/searchProfitByPage
   * @param query - 查询参数
   * @returns 分润规则分页列表
   */
  searchProfitByPage: (query: ProfitPageQuery): Promise<PaginationResponsePage<Profit>> =>
    post('/sales-backend-shop/profit/searchProfitByPage', query),

  /**
   * 按ID查询分润规则详情
   * GET /sales-backend-shop/profit/searchProfitById
   * @param id - 规则ID
   * @returns 分润规则详情
   */
  searchProfitById: (id: string): Promise<ProfitDetail> =>
    get('/sales-backend-shop/profit/searchProfitById', { params: { id } }),

  /**
   * 查询客成列表（OM）
   * POST /http/customerList
   * 通过HTTP网关查询客成列表
   * @param query - 查询参数
   * @returns 客成列表
   */
  customerList: (query?: Record<string, unknown>): Promise<unknown[]> =>
    post('/http/customerList', query),

  /**
   * 获取国家列表（HTTP）
   * POST /http/listCountry
   * 通过HTTP网关获取国家列表
   * @returns 国家列表
   */
  listCountry: (): Promise<unknown[]> => post('/http/listCountry'),
};
