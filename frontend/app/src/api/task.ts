/**
 * 任务相关 API
 */

import type { PaginationResponse, PaginationResponseData } from '../types/api';
import { processDateFields } from '../utils/date';
import { post } from './client';

/**
 * 任务项接口
 */
export interface TaskItem {
  /** 项目编码 */
  projectCode?: string;
  /** 任务名称 */
  taskName?: string;
  /** 预计开始日期 */
  estimatedStartDate?: string;
  /** 优先级 */
  priority?: number;
  /** 工作流状态 */
  workflowStatus?: number;
  /** 预计结束日期 */
  estimatedEndDate?: string | null;
  /** 任务类型 */
  taskType?: number;
  /** 创建人 */
  createUser?: string;
  /** 任务编码 */
  taskCode?: string;
  [key: string]: unknown;
}

/**
 * 任务查询参数
 */
export interface TaskQuery {
  /** 页码 */
  pageNum?: number;
  /** 每页大小 */
  pageSize?: number;
  /** 任务类型标志（4-逾期任务） */
  flag?: number;
  [key: string]: unknown;
}

/**
 * 任务 API 响应格式
 */
interface TaskApiResponse {
  pageNum?: number | null;
  pageSize?: number | null;
  total?: number | string;
  pageCount?: number;
  data?: TaskItem[];
}

/**
 * 任务 API
 */
export const taskApi = {
  /**
   * 获取我负责的任务列表（分页）
   * @param query - 查询参数
   * @returns 分页任务列表
   */
  getMyTaskList: async (query: TaskQuery = {}): Promise<PaginationResponseData<TaskItem>> => {
    const response = (await post('/sales-bridge/web/task/selectIndexPageList', {
      pageNum: query.pageNum || 1,
      pageSize: query.pageSize || 20,
      ...(query.flag !== undefined && { flag: query.flag }),
    })) as TaskApiResponse;


    // 处理日期字段：标准化 estimatedStartDate 和 estimatedEndDate
    const processedData = (response.data || []).map(item =>
      processDateFields(item, ['estimatedStartDate', 'estimatedEndDate']),
    );

    return {
      data: processedData,
      total: response.total || 0,
      pageNum: response.pageNum || query.pageNum || 1,
      pageSize: response.pageSize || query.pageSize || 20,
      pageCount: response.pageCount,
    };
  },

  /**
   * 获取我逾期的任务列表（分页）
   * @param query - 查询参数
   * @returns 分页任务列表
   */
  getMyOverdueTaskList: async (query: TaskQuery = {}): Promise<PaginationResponse<TaskItem>> => {
    const response = await taskApi.getMyTaskList({
      ...query,
      flag: 4, // flag: 4 表示逾期任务
    });

    // 将 PaginationResponseData 转换为 PaginationResponse
    return {
      list: response.data,
      total: typeof response.total === 'string' ? parseInt(response.total, 10) : (response.total || 0),
      pageNum: response.pageNum,
      pageSize: response.pageSize,
      pages: response.pageCount,
    };
  },
};

