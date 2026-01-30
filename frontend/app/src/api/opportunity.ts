/**
 * 机会相关 API
 * 当前后端无机会模块，为占位实现；待后端提供接口后替换为真实请求
 */
import { get } from './client';

export interface Opportunity {
  id: string;
  opportunityName?: string;
  customerId?: string;
  customerName?: string;
  amount?: number;
  stage?: string;
  stageName?: string;
  status?: string;
  createdTime?: string;
  [key: string]: unknown;
}

export interface OpportunityListQuery {
  pageNum?: number;
  pageSize?: number;
  stage?: string;
  [key: string]: unknown;
}

export interface OpportunityListResponse {
  list: Opportunity[];
  total: number;
  pageNum?: number;
  pageSize?: number;
}

/**
 * 机会列表（占位：当前无后端接口，返回空列表）
 */
export async function listOpportunities(
  query: OpportunityListQuery = {},
): Promise<OpportunityListResponse> {
  const { pageNum = 1, pageSize = 20, stage } = query;
  try {
    const params = new URLSearchParams();
    params.set('pageNum', String(pageNum));
    params.set('pageSize', String(pageSize));
    if (stage) params.set('stage', stage);
    const data = await get<OpportunityListResponse>(
      `/opportunity/page?${params.toString()}`,
    ).catch(() => ({ list: [], total: 0 }));
    return {
      list: data?.list ?? [],
      total: data?.total ?? 0,
      pageNum,
      pageSize,
    };
  } catch {
    return { list: [], total: 0, pageNum, pageSize };
  }
}

/**
 * 机会详情（占位：当前无后端接口，返回 null）
 */
export async function getOpportunityDetail(id: string): Promise<Opportunity | null> {
  try {
    const data = await get<Opportunity>(`/opportunity/${id}`).catch(() => null);
    return data ?? null;
  } catch {
    return null;
  }
}
