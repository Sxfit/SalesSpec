/**
 * 产品类型（产品管理）相关 API
 * 提供产品类型管理功能
 * 基础路径: /sales-backend-shop/productType
 */
import type { PaginationResponsePage } from '../types/api';
import { get, post } from './client';

/**
 * 产品类型查询参数
 */
export interface ProductTypePageQuery {
  pageNo: number;
  limit: number;
  [key: string]: unknown;
}

/**
 * 产品类型数据
 */
export interface ProductTypeData {
  id?: string;                        // 更新时必填
  [key: string]: unknown;
}

/**
 * 产品类型信息
 */
export interface ProductType {
  id: string;
  [key: string]: unknown;
}

/**
 * 产品类型详情
 */
export interface ProductTypeDetail extends ProductType {
  [key: string]: unknown;
}

/**
 * 产品类型 API
 * 模块基础路径: /sales-backend-shop/productType
 */
export const productTypeApi = {
  /**
   * 分页查询产品
   * POST /sales-backend-shop/productType/searchProductTypePage
   * @param query - 查询参数
   * @returns 产品类型分页列表
   */
  searchProductTypePage: (query: ProductTypePageQuery): Promise<PaginationResponsePage<ProductType>> =>
    post('/sales-backend-shop/productType/searchProductTypePage', query),

  /**
   * 按ID查询产品详情
   * GET /sales-backend-shop/productType/searchProductTypeById
   * @param id - 产品类型ID
   * @returns 产品类型详情
   */
  searchProductTypeById: (id: string): Promise<ProductTypeDetail> =>
    get('/sales-backend-shop/productType/searchProductTypeById', { params: { id } }),

  /**
   * 新增产品类型
   * POST /sales-backend-shop/productType/addProductType
   * @param data - 产品类型数据
   * @returns 产品类型ID
   */
  addProductType: (data: ProductTypeData): Promise<{ id: string }> =>
    post('/sales-backend-shop/productType/addProductType', data),

  /**
   * 更新产品类型
   * POST /sales-backend-shop/productType/updateProductTypeById
   * @param data - 产品类型数据
   * @returns 操作结果
   */
  updateProductTypeById: (data: ProductTypeData): Promise<void> =>
    post('/sales-backend-shop/productType/updateProductTypeById', data),

  /**
   * 删除产品类型
   * GET /sales-backend-shop/productType/deleteProductTypeById
   * @param id - 产品类型ID
   * @returns 操作结果
   */
  deleteProductTypeById: (id: string): Promise<void> =>
    get('/sales-backend-shop/productType/deleteProductTypeById', { params: { id } }),
};
