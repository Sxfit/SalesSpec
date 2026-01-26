import apiClient from '../api';
import { ApiResponse, LeadSource, LeadSourceQueryParams } from '../types';

export interface PageResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  pages: number;
}

export interface LeadSourceListResponse extends PageResponse<LeadSource> {}

/**
 * 线索来源服务
 */
class LeadSourceService {
  /**
   * 创建线索来源
   */
  async create(data: {
    sourceName: string;
    businessLine: string;
    enabled?: boolean;
    externallyVisible?: boolean;
    description?: string;
  }): Promise<ApiResponse<LeadSource>> {
    return apiClient.post('/v1/lead-sources', data);
  }

  /**
   * 更新线索来源
   */
  async update(
    id: number,
    data: {
      sourceName: string;
      businessLine: string;
      enabled?: boolean;
      externallyVisible?: boolean;
      description?: string;
    }
  ): Promise<ApiResponse<LeadSource>> {
    return apiClient.put(`/v1/lead-sources/${id}`, data);
  }

  /**
   * 删除线索来源
   */
  async delete(id: number): Promise<ApiResponse<void>> {
    return apiClient.delete(`/v1/lead-sources/${id}`);
  }

  /**
   * 根据ID查询
   */
  async getById(id: number): Promise<ApiResponse<LeadSource>> {
    return apiClient.get(`/v1/lead-sources/${id}`);
  }

  /**
   * 分页查询
   */
  async query(
    params: LeadSourceQueryParams
  ): Promise<ApiResponse<LeadSourceListResponse>> {
    return apiClient.get('/v1/lead-sources', params);
  }

  /**
   * 切换启用状态
   */
  async toggleEnabled(id: number): Promise<ApiResponse<void>> {
    return apiClient.patch(`/v1/lead-sources/${id}/toggle-enabled`);
  }
}

export default new LeadSourceService();
