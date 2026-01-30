/**
 * 个人线索相关 API
 * 基础路径由 client baseURL 决定
 */
import { get } from './client';

/**
 * 个人线索统计
 */
export interface PersonalLeadStatistics {
  total?: number;
  pending?: number;
  following?: number;
  converted?: number;
}

export const personalLeadApi = {
  /**
   * 获取个人线索统计
   * GET /personal-leads/statistics
   */
  getStatistics: (): Promise<PersonalLeadStatistics> => {
    return get<PersonalLeadStatistics>('/personal-leads/statistics');
  },
};
