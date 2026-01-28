/**
 * 分佣清算记录相关 API
 * 提供清算任务、结算明细等功能
 * 基础路径: /sales-backend-shop
 */
import type { PaginationResponse, PaginationResponsePage } from '../types/api';
import { get, post } from './client';

/**
 * 执行任务查询参数
 */
export interface ExecuteTaskPageQuery {
  pageNo?: number;
  pageNum?: number;                    // 兼容字段
  pageSize?: number;
  ruleType?: string;                   // 类型
  paymentChannel?: string;              // 支付通道
  settlementDate?: string;               // 清算账期
  taskStatus?: string;                  // 审核状态
  ruleBeginTime?: string;               // 规则开始时间
  ruleEndTime?: string;                 // 规则结束时间
  [key: string]: unknown;
}

/**
 * 结算明细查询参数
 */
export interface SettlementDetailPageQuery {
  pageNum: number;
  pageSize: number;
  executeRecordId: string;
  taskId?: string; // 任务ID
  [key: string]: unknown;
}

/**
 * 任务执行数据
 */
export interface ExecTaskData {
  taskId: string;                     // 任务ID（必填）
  [key: string]: unknown;
}

/**
 * 执行任务信息
 */
export interface ExecuteTask {

  id?: string; // 任务ID（兼容字段）
  ruleType?: string; // 类型
  paymentChannel?: string; // 支付通道
  settlementDate?: string; // 清算账期
  taskStatus?: string; // 状态：RUNNING-运行中, RUNNING_FAILURE-运行失败, RUNNING_SUCCESS-运行成功, APPROVAL_WAITING-审批中, APPROVAL_SUCCESS-审批成功, APPROVAL_FAILURE-审批拒绝
  createTime?: string; // 创建时间
  updateTime?: string; // 更新时间
  processInstanceId?: string; // 流程实例ID
  downloadUrlApprove?: string; // 审批通过下载URL
  downloadUrlNoApprove?: string; // 审批拒绝下载URL
  corporationId: number;
  zoneCode?: string;
  executeDate?: string;
  executeType?: string;
  taskExecutor?: string;
  [key: string]: unknown;
}

/**
 * 结算明细信息
 */
export interface SettlementDetail {
  id?: string;                         // 明细ID
  taskId?: string;                     // 任务ID
  groupName?: string;                  // 集团名称
  groupType?: string;                  // 集团类型
  dataOwnDepartment?: string;           // 归属分公司/渠道
  dataOwner?: string;                   // 销售/渠道经理
  paymentChannel?: string;             // 支付平台
  createTime?: string;                 // 创建时间
  updateTime?: string;                 // 更新时间
  [key: string]: unknown;
}

/**
 * 结算日期
 */
export interface SettlementDate {
  date: string;
  [key: string]: unknown;
}

/**
 * 分佣清算记录 API
 * 模块基础路径: /sales-backend-shop
 */
export const liquidationRecordsApi = {
  /**
   * 分页查询执行任务
   * POST /sales-backend-shop/profit/searchExecuteTaskPage
   * @param query - 查询参数
   * @returns 执行任务分页列表
   */
  searchExecuteTaskPage: (
    query: ExecuteTaskPageQuery,
  ): Promise<PaginationResponsePage<ExecuteTask>> =>
    post('/sales-backend-shop/profit/searchExecuteTaskPage', query),

  /**
   * 获取文件下载链接
   * GET /sales-backend-shop/profit/downloadFile
   * @param taskId - 任务ID
   * @returns 文件下载URL
   */
  downloadFile: async (taskId: string): Promise<string> => {
    const response = (await get('/sales-backend-shop/profit/downloadFile', {
      params: { taskId },
    })) as { code: string; data: string } | string | { url: string };

    // 处理不同的响应格式
    if (typeof response === 'string') {
      return response;
    }
    if (response && typeof response === 'object') {
      if ('code' in response && response.code === '000' && 'data' in response) {
        return response.data;
      }
      if ('url' in response) {
        return response.url;
      }
    }
    throw new Error('无法获取下载链接');
  },

  /**
   * 分页查询结算明细
   * POST /sales-backend-shop/profit/searchSettlementDetailPage
   * @param query - 查询参数
   * @returns 结算明细分页列表
   */
  searchSettlementDetailPage: (
    query: SettlementDetailPageQuery,
  ): Promise<PaginationResponse<SettlementDetail>> =>
    post('/sales-backend-shop/profit/searchSettlementDetailPage', query),

  /**
   * 执行任务提交
   * POST /sales-backend-shop/profit/execTask
   * @param data - 任务执行数据
   * @returns 操作结果
   */
  execTask: (data: ExecTaskData): Promise<void> =>
    post('/sales-backend-shop/profit/execTask', data),

  /**
   * 查询结算日期列表
   * GET /sales-backend-shop/profit/searchSettlementDate
   * 获取可用的结算日期列表，用于筛选
   * @returns 结算日期列表
   */
  searchSettlementDate: (): Promise<SettlementDate[]> =>
    get('/sales-backend-shop/profit/searchSettlementDate'),

  /**
   * 启动执行任务流程
   * GET /sales-backend-shop/profit/startProcess2Task
   * @param params - 任务参数 { id: string }
   * @returns 操作结果
   */
  startProcess2Task: (params: { id: string }): Promise<{ code: string }> =>
    get('/sales-backend-shop/profit/startProcess2Task', { params }),

  /**
   * 查询流程详情
   * GET /sales-backend-shop/profit/searchProcess
   * @param params - 查询参数 { processInstanceId: string, taskStatus: string }
   * @returns 流程详情（包含任务列表）
   */
  searchProcess: (params: {
    processInstanceId: string;
    taskStatus: string;
  }): Promise<{
    data: {
      tasksList: Array<{
        taskId: string;
        taskAssignee: string;
        taskStatus: string;
        lastUpdated: string;
      }>;
    };
  }> => get('/sales-backend-shop/profit/searchProcess', { params }),

  /**
   * 提交审批结果
   * GET /sales-backend-shop/profit/approvalSubmit
   * @param params - 审批参数 { taskId: string, approveResult: string }
   * @returns 操作结果
   */
  approvalSubmit: (params: { taskId: string; approveResult: string }): Promise<{ code: string }> =>
    get('/sales-backend-shop/profit/approvalSubmit', { params }),
};
