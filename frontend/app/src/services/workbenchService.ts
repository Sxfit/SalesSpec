import type { Approval, ApprovalListQuery } from '../api';
import { approvalApi } from '../api';

/**
 * 工作台时间轴条目
 */
export interface WorkbenchFeedItem {
  id: string;
  name: string; // 申请人
  dept?: string;
  tag?: string; // 标签，例如“CRM审批”
  time?: string; // 时间字符串
  content?: string; // 描述
  raw: Approval;
}

/**
 * 将审批记录转换为工作台时间轴数据
 */
function mapApprovalToFeedItem(a: Approval): WorkbenchFeedItem {
  return {
    id: String(a.approvalId ?? a.id ?? ''),
    name: a.createdUser || '—',
    dept: a.bizId,
    tag: a.approvalType || a.approvalNo || '审批',
    time: a.createdTime,
    content: a.approvalNo,
    raw: a,
  };
}

export type LoadWorkbenchFeedParams = Partial<ApprovalListQuery>;

export async function loadWorkbenchFeed(
  params: LoadWorkbenchFeedParams = {},
): Promise<WorkbenchFeedItem[]> {
  const page = await approvalApi.queryApprovalList({
    pageNo: 1,
    pageSize: 20,
    ...params,
  } as ApprovalListQuery);

  const list = page?.list || [];
  return list.map(mapApprovalToFeedItem);
}
