/**
 * 线索转客户 API（对接 SalesSpec 后端 /customer/convert-from-leads）
 */
import { post } from './client';
import { STORAGE_KEYS, userMmkvStorage } from '../utils/mmkv';

export interface ConvertLeadToCustomerRequest {
  leadIds: number[];
  customerName: string;
  customerType?: string;
  enterpriseIdType?: string;
  enterpriseIdNumber?: string;
  ownerId?: number;
  ownerName?: string;
  departmentId?: number;
  remark?: string;
}

export interface CustomerConvertResult {
  id: number;
  customerName?: string;
  [key: string]: unknown;
}

/**
 * 线索转客户
 * POST /customer/convert-from-leads
 * @param body - 转化请求体
 * @returns 新客户信息
 */
export async function convertFromLeads(
  body: ConvertLeadToCustomerRequest,
): Promise<CustomerConvertResult> {
  const userId = userMmkvStorage.getNumber(STORAGE_KEYS.USER_ID) ?? 0;
  const userName = userMmkvStorage.getString(STORAGE_KEYS.USER_NAME) ?? '';
  const params = new URLSearchParams();
  params.set('userId', String(userId));
  if (userName) params.set('userName', userName);
  params.set('isManager', 'false');
  const url = `/customer/convert-from-leads?${params.toString()}`;
  return post<CustomerConvertResult>(url, body);
}
