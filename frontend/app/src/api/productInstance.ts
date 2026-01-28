/**
 * 产品实例相关 API
 * 提供产品实例管理功能
 * 基础路径: /sales-backend-shop/productInstance
 */
import type { PaginationResponsePage } from '../types/api';
import { get, post } from './client';

/**
 * 产品实例查询参数
 */
export interface ProductInstancePageQuery {
  pageNo?: number;
  pageSize?: number;
  pageNum?: number;                    // 兼容字段
  limit?: number;                      // 兼容字段
  productName?: string;                 // 产品名称
  productInstanceName?: string;         // 产品实例名称（套餐名称）
  classifyId?: string;                  // 分类ID
  status?: string;                      // 状态
  packageType?: string;                 // 套餐类型（PACKAGE）
  [key: string]: unknown;
}

/**
 * 产品实例数据
 */
export interface ProductInstanceData {
  id?: string;                        // 更新时必填
  productName: string;
  productCode: string;
  classifyId: string;
  status: string;
  [key: string]: unknown;             // 与计费、交付、授权等相关的业务字段
}

/**
 * 产品实例信息
 */
export interface ProductInstance {
  id: string;
  productName?: string;                 // 产品名称
  productInstanceName?: string;          // 产品实例名称（套餐名称）
  productCode?: string;                  // 产品编码
  productInstanceCode?: string;          // 产品实例编码（套餐编码）
  classifyId?: string;                   // 分类ID
  status?: string;                       // 状态
  onShelf?: string | boolean;           // 是否上架（YES/NO 或 boolean）
  controlAuth?: string | boolean;         // 是否权限控制（YES/NO 或 boolean）
  sellingUnit?: string;                  // 售卖单位
  trial?: string | boolean;               // 是否试用（YES/NO 或 boolean）
  [key: string]: unknown;
}

/**
 * 产品实例详情
 */
export interface ProductInstanceDetail extends ProductInstance {
  [key: string]: unknown;
}

/**
 * 产品实例 API
 * 模块基础路径: /sales-backend-shop/productInstance
 */
export const productInstanceApi = {
  /**
   * 分页查询产品实例
   * POST /sales-backend-shop/productInstance/searchProductInstancePage
   * @param query - 查询参数
   * @returns 产品实例分页列表
   */
  searchProductInstancePage: (query: ProductInstancePageQuery): Promise<PaginationResponsePage<ProductInstance>> => {
    // 兼容不同的参数格式
    const normalizedQuery: any = {
      pageNo: query.pageNo || query.pageNum || 1,
      limit: query.pageSize || query.limit || 10,
    };
    if (query.productName) normalizedQuery.productName = query.productName;
    if (query.productInstanceName) normalizedQuery.productInstanceName = query.productInstanceName;
    if (query.classifyId) normalizedQuery.classifyId = query.classifyId;
    if (query.status) normalizedQuery.status = query.status;
    if (query.packageType) normalizedQuery.packageType = query.packageType;
    // 保留其他未知字段
    Object.keys(query).forEach(key => {
      if (!['pageNo', 'pageSize', 'pageNum', 'limit', 'productName', 'productInstanceName', 'classifyId', 'status', 'packageType'].includes(key)) {
        normalizedQuery[key] = (query as any)[key];
      }
    });
    return post('/sales-backend-shop/productInstance/searchProductInstancePage', normalizedQuery);
  },

  /**
   * 按ID查询产品实例详情
   * GET /sales-backend-shop/productInstance/searchProductInstanceById
   * @param id - 实例ID
   * @returns 产品实例详情
   */
  searchProductInstanceById: (id: string): Promise<ProductInstanceDetail> =>
    get('/sales-backend-shop/productInstance/searchProductInstanceById', { params: { id } }),

  /**
   * 新增产品实例
   * POST /sales-backend-shop/productInstance/addProductInstance
   * @param data - 产品实例数据
   * @returns 实例ID
   */
  addProductInstance: (data: ProductInstanceData): Promise<{ id: string }> =>
    post('/sales-backend-shop/productInstance/addProductInstance', data),

  /**
   * 更新产品实例
   * POST /sales-backend-shop/productInstance/updateProductInstance
   * @param data - 产品实例数据
   * @returns 操作结果
   */
  updateProductInstance: (data: ProductInstanceData): Promise<void> =>
    post('/sales-backend-shop/productInstance/updateProductInstance', data),

  /**
   * 删除产品实例
   * GET /sales-backend-shop/productInstance/deleteProductInstanceById
   * @param id - 实例ID
   * @returns 操作结果
   */
  deleteProductInstanceById: (id: string): Promise<void> =>
    get('/sales-backend-shop/productInstance/deleteProductInstanceById', { params: { id } }),

  /**
   * 实例发布
   * POST /sales-backend-shop/productInstance/publishProductInstance
   * @param data - 发布数据
   * @returns 操作结果
   */
  publishProductInstance: (data: Record<string, unknown>): Promise<void> =>
    post('/sales-backend-shop/productInstance/publishProductInstance', data),
};
