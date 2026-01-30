/**
 * 线索待办相关 API
 * 提供待办事项的管理功能
 * 基础路径: /sales-bridge
 */
import type { PaginationResponse } from '../types/api';
import client from './client';

/**
 * Instant 时间类型（根据 API 文档）
 */
export interface Instant {
  seconds: number;  // 从 1970-01-01T00:00:00Z 开始的秒数
  nanos: number;    // 纳秒数（0-999,999,999）
}

/**
 * 员工信息
 */
export interface EmployeeInfoCO {
  id: string;                    // 员工id
  code: string;                  // 员工code
  name: string;                  // 员工名称
  organizationId: string;        // 组织id
  organizationName: string;      // 组织名称
  organizationPath: string;      // 组织路径
  email: string;                 // 邮件
  status: number;                // 状态
}

/**
 * 待办查询条件
 */
export interface ClueTodoCondition {
  todoStatus?: number;                          // 待办状态（0未完成，1已完成）
  todoProgress?: number;                        // 待办进度（1即将开始、2进行中、3已过期）
  myPermissionEmployeeCodes?: string[];         // 我的可见范围
  startTime?: Instant;                          // 开始时间范围-开始
  endTime?: Instant;                            // 开始时间范围-结束
  pageNum?: number;                             // 页码（默认1）
  pageSize?: number;                            // 每页大小（默认20）
}

/**
 * 线索待办返回对象
 */
export interface ClueTodoCO {
  id: number;                                   // 主键ID
  todoContent: string;                          // 待办内容
  startTime?: Instant;                          // 开始时间
  endTime?: Instant;                            // 结束时间
  todoStatus: number;                           // 待办状态(0未完成，1已完成)
  todoProgress: number;                         // 待办进度(1即将开始、2进行中、3已过期)
  visitMethod?: number;                         // 拜访形式(1电话沟通、2发邮件、3实地拜访、4微信沟通、99其他)
  participants?: string;                        // 参与人(多个人员编号，逗号分隔)
  participantsEmployeeList?: EmployeeInfoCO[]; // 参与人员工信息列表
  belongEmployeeCode?: string;                  // 归属人员工编号
  clueId?: number;                              // 线索ID
  clueBrandName?: string;                       // 线索品牌名称
  contactPhone?: string;                        // 联系电话
  companyName?: string;                         // 公司名称
  contactName?: string;                         // 联系人名称
  createdUser?: string;                         // 创建人
  createdTime?: Instant;                        // 创建时间
  updatedUser?: string;                         // 更新人
  updatedTime?: Instant;                        // 更新时间
  cooperationIntent?: number;                   // 合作意向
  salesStage?: number;                          // 销售阶段
  visitTime?: Instant;                          // 拜访时间
  visitDetails?: string;                        // 拜访详情
  followEmployeeCode?: string;                  // 跟进员工编号
  todoFollowRecordId?: number;                  // 待办跟进记录ID
}

/**
 * 完成待办参数（可选，与主后端 /todo/{id}/complete 对接）
 */
export interface CompleteTodoParams {
  cooperationIntent?: string;
  salesStage?: string;
  visitDetails?: string;
}

/**
 * 线索待办 API
 * 模块基础路径: /sales-bridge（列表）；主后端 /todo（完成等）
 */
export const todoApi = {
  /**
   * 待办分页查询
   * POST /web/clue/todo/listPage
   * @param condition - 查询条件
   * @returns 分页待办列表
   */
  queryTodoList: async (condition: ClueTodoCondition): Promise<PaginationResponse<ClueTodoCO>> => {
    // client.post 经过拦截器处理，返回的是 res.data.data，即实际数据
    const response = (await client.post('/web/clue/todo/listPage', condition)) as
      | PaginationResponse<ClueTodoCO>
      | {
          data: ClueTodoCO[];
          total: number | string;
          pageNum: number;
          pageSize: number;
          pageCount?: number;
        };

    // 如果后端返回的是 data 字段而不是 list，进行转换
    if (response && 'data' in response && !('list' in response)) {
      return {
        list: response.data,
        total: typeof response.total === 'string' ? parseInt(response.total, 10) : response.total,
        pageNum: response.pageNum,
        pageSize: response.pageSize,
        pages: response.pageCount,
      };
    }

    return response as PaginationResponse<ClueTodoCO>;
  },

  /**
   * 完成待办
   * POST /todo/{id}/complete（主后端）
   * @param id - 待办ID
   * @param params - 可选：合作意向、销售阶段、访问详情
   */
  completeTodo: async (id: number | string, params?: CompleteTodoParams): Promise<void> => {
    const searchParams = new URLSearchParams();
    if (params?.cooperationIntent != null) searchParams.set('cooperationIntent', params.cooperationIntent);
    if (params?.salesStage != null) searchParams.set('salesStage', params.salesStage);
    if (params?.visitDetails != null) searchParams.set('visitDetails', params.visitDetails);
    const query = searchParams.toString();
    await client.post(`/todo/${id}/complete${query ? `?${query}` : ''}`);
  },
};
