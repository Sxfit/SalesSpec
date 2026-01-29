import { getCurrentUserForApi } from '@/commons';

/**
 * 获取当前用户信息（供个人线索、转客户等 API 使用）
 * 从登录态 getLoginUser 读取，未登录时返回兜底值
 */
export function useCurrentUser() {
  return getCurrentUserForApi();
}
