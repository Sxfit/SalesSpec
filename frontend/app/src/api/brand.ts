/**
 * 品牌相关 API
 * 提供品牌信息的管理功能
 */
import type { PaginationResponse } from '../types/api';
import client from './client';

/**
 * 品牌数据接口
 */
export interface BrandData {
  id: string; // 品牌ID
  brandName: string;
  brandEcology: string;
  remark: string;
  brandLogoUrl: {
    url: string;
    alt: string;
    uid: string;
  }[];
}

/**
 * 品牌列表查询参数
 */
export interface BrandListPageQuery {
  pageNum?: number;
  pageSize?: number;
  brandEcology?: string[]; // 品牌业态（数组，支持多选）
  brandName?: string; // 品牌名称
  [key: string]: unknown;
}

/**
 * 品牌详情
 */
export interface BrandDetail {
  // 继承自 BrandData 的字段
  id: string;
  brandName: string;
  brandEcology: string;
  remark: string;
  brandLogoUrl: {
    url: string;
    alt: string;
    uid: string;
  }[];
  
  // 基本信息字段
  brandId?: string;
  ownerName?: string;
  ownerId?: string;
  ownerDepartment?: string;
  businessType?: string;
  lifeCycle?: string;
  departmentName?: string;
  brandFormat?: string;
  customerName?: string;
  customerId?: string;
  creator?: string;
  creatorId?: string;
  createTime?: string;
  updater?: string;
  updaterId?: string;
  updateTime?: string;
  description?: string;
  
  // 扩展详情特有字段
  relatedCustomer?: {
    customerId: string;
    customerName: string;
  };
  relatedProjects?: Array<{
    projectId: string;
    projectName: string;
  }>;
  relatedProducts?: Array<{
    productId: string;
    productName: string;
  }>;
}

/**
 * 创建品牌数据（不包含 id）
 */
export interface CreateBrandData {
  brandName: string;
  brandEcology: string;
  remark: string;
  brandLogoUrl: {
    url: string;
    alt: string;
    uid: string;
  }[];
}


/**
 * 更新品牌数据
 */
export interface UpdateBrandData {
  id: string;
  brandName: string;
  brandEcology: string;
  remark?: string;
  brandLogoUrl?: {
    url: string;
    alt: string;
    uid: string;
  }[];
}

/**
 * 品牌相关 API
 */
export const brandApi = {
  /**
   * 添加品牌
   * @param data - 品牌数据（创建时不需要 id）
   * @returns 品牌ID
   */
  addBrand: (data: CreateBrandData): Promise<{ brandId: string }> =>
    client.post('/sales-bridge/web/brand/addBrand', data),

  /**
   * 更新品牌
   * @param data - 品牌数据
   * @returns 操作结果
   */
  updateBrand: (data: UpdateBrandData): Promise<{ success: boolean }> =>
    client.post('/sales-bridge/web/brand/updateBrand', data),

  /**
   * 品牌详情
   * @param brandId - 品牌ID
   * @returns 品牌详情
   */
  detail: (brandId: string): Promise<BrandDetail> =>
    client.get(`/sales-bridge/web/brand/detail?brandId=${brandId}`),

  /**
   * 品牌查询分页
   * @param query - 查询参数
   * @returns 分页品牌列表
   */
  brandListPage: async (query: BrandListPageQuery): Promise<PaginationResponse<BrandData>> => {
    // client.post 经过拦截器处理，返回的是 res.data.data，即实际数据
    const response = (await client.post('/sales-bridge/web/brand/brandlistPage', query)) as
      | PaginationResponse<BrandData>
      | {
          data: BrandData[];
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
    
    return response as PaginationResponse<BrandData>;
  },

  /**
   * 查询所有品牌列表(不分页)
   * @param query - 查询参数（可选）
   * @returns 品牌列表
   */
  list: (query?: { pageNum?: number; pageSize?: number }): Promise<PaginationResponse<BrandData> | BrandData[]> => {
    if (query) {
      return brandApi.brandListPage(query);
    }
    return client.get('/sales-bridge/web/brand/list') as Promise<BrandData[]>;
  },
};

