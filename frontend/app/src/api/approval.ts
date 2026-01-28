/**
 * 审批工作台相关 API
 * 提供审批流程的管理功能
 * 基础路径: /sales-order
 */
import type { PaginationResponse } from '../types/api';
import { get, post } from './client';

/**
 * 审批列表查询参数
 */
export interface ApprovalListQuery {
  pageNo: number;                     // 页码（必填）
  pageSize: number;                   // 每页条数（必填）
  total?: number;                     // 总记录数（可选）
  sortFiled?: string;                 // 排序字段（可选）
  sortOrder?: string;                 // 排序方式：asc/desc（可选，默认 desc）
  searchCount?: boolean;              // 是否返回总数（可选，默认 true）
  taskStatus?: number;                // 任务状态：1-待我审批, 2-我提交的, 3-审批通过, 4-全部
  approvalType?: string;              // 审批类型（可选）
  approvalNo?: string;                // 审批单号（可选）
  taskAssignee?: string;              // 审批人（可选）
  status?: string;                    // 审核状态（可选）
  bizId?: string;                     // 业务ID（可选，如租户ID）
  bizNo?: string;                     // 业务NO（可选）
}

/**
 * 审批提交数据
 */
export interface ApprovalCommitCmd {
  approvalId: number;                 // 审批ID（必填）
  approvalDesc?: string;              // 审批意见（可选）
  approvalEmp?: string;               // 审批人（可选）
  approvalEmpOrgId?: number;         // 审批人组织ID（可选）
}

/**
 * 审批列表项
 */
export interface ApprovalListCO {
  approvalId: number;                 // 审批ID
  approvalType: string;               // 审批类型
  approvalNo: string;                 // 审批单号
  createdUser: string;                // 创建人
  approvalEmp: string;                // 当前执行人
  createdTime: string;                // 创建时间
  updatedTime: string;                // 最后更新时间
  status: string;                     // 状态
  id?: number;                        // 审批ID（兼容字段）
  bizId?: string;                     // 业务ID（如租户ID）
  bizNo?: string;                     // 业务NO
}

/**
 * 审批流程节点
 */
export interface ApprovalFlowCO {
  approvalStep: string;               // 审批节点
  approvalEmp: string;                // 审批人
  createdTime: string;                // 审批时间
  approvalResult: string;             // 审批结果: 1-审批中, 2-审批通过, 3-审批拒绝
  approvalDesc?: string;              // 审批意见
}

/**
 * 审批详情
 */
export interface ApprovalDetailCO {
  approvalId?: number;                // 审批ID
  approvalType: string;               // 审批类型
  approvalNo: string;                 // 审批单号
  createdUser: string;                // 创建人
  createdTime: string;                // 创建时间
  content: Record<string, unknown>;  // 审批内容（动态字段）
  flowList: ApprovalFlowCO[];         // 审批流程列表
  bizId: string;                      // 业务ID（如租户ID）
}

/**
 * 审批工作台 API
 * 模块基础路径: /sales-order
 */
export const approvalApi = {
  /**
   * 获取审批列表
   * POST /sales-order/api/approvals/list
   * @param query - 查询参数
   * @returns 分页审批列表
   */
  queryApprovalList: (query: ApprovalListQuery): Promise<PaginationResponse<ApprovalListCO>> =>
    post('/sales-order/api/approvals/list', query),

  /**
   * 获取审批详情
   * GET /sales-order/api/approvals/{approvalId}
   * @param approvalId - 审批ID
   * @param config - 请求配置（可通过 dynamicUrl 传递审批ID）
   * @returns 审批详情
   */
  getApprovalDetail: (approvalId: number | string): Promise<ApprovalDetailCO> =>
    get(`/sales-order/api/approvals/${approvalId}`),

  /**
   * 同意审批
   * POST /sales-order/api/approvals/agree
   * @param data - 审批数据
   * @returns 操作结果
   */
  agreeApproval: (data: ApprovalCommitCmd): Promise<void> =>
    post('/sales-order/api/approvals/agree', data),

  /**
   * 拒绝审批
   * POST /sales-order/api/approvals/reject
   * @param data - 审批数据
   * @returns 操作结果
   */
  rejectApproval: (data: ApprovalCommitCmd): Promise<void> =>
    post('/sales-order/api/approvals/reject', data),
};

// 类型别名保持向后兼容
export type Approval = ApprovalListCO;
export type ApprovalDetail = ApprovalDetailCO;
export type ApprovalAgreeData = ApprovalCommitCmd;
export type ApprovalRejectData = ApprovalCommitCmd;

