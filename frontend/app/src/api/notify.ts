/**
 * 通知相关 API
 */

import { post } from './client';
import type { ApiResponse } from './client';
import { processDateTimeFields } from '../utils/date';

/**
 * 通知项接口
 */
export interface NotifyItem {
  /** 项目编码 */
  projectCode?: string;
  /** 业务类型 */
  bizType?: number;
  /** 业务ID */
  bizId?: string;
  /** 通知内容 */
  notifyContent?: string;
  /** 创建时间 */
  createTime?: string;
  /** 操作类型 */
  actionType?: number;
  /** 通知类型 */
  noteType?: string;
  [key: string]: unknown;
}

/**
 * 通知 API
 */
export const notifyApi = {
  /**
   * 获取通知列表
   * @returns 通知列表
   */
  getNotifyList: async (): Promise<NotifyItem[]> => {
    const response = (await post('/sales-bridge/web/notify/list', {})) as ApiResponse<NotifyItem[]>;
    let list: NotifyItem[] = [];
    
    // 处理响应格式：{ code, msg, data: [] }
    if (response && 'data' in response && Array.isArray(response.data)) {
      list = response.data;
    } else if (Array.isArray(response)) {
      list = response;
    }
    
    // 处理日期时间字段：标准化 createTime
    return list.map(item => processDateTimeFields(item, ['createTime']));
  },

  /**
   * 获取我的待办列表
   * @returns 待办列表
   */
  getTodoList: async (): Promise<NotifyItem[]> => {
    const response = (await post('/sales-bridge/web/notify/todos/list', {})) as ApiResponse<NotifyItem[]>;
    let list: NotifyItem[] = [];
    
    // 处理响应格式：{ code, msg, data: [] }
    if (response && 'data' in response && Array.isArray(response.data)) {
      list = response.data;
    } else if (Array.isArray(response)) {
      list = response;
    }
    
    // 处理日期时间字段：标准化 createTime
    return list.map(item => processDateTimeFields(item, ['createTime']));
  },
};

