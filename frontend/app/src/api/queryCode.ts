/**
 * 基础码表查询相关 API
 * 提供系统码表查询功能
 * 基础路径: /http
 */
import { post } from './client';

/**
 * 码表选项
 */
export interface CodeOption {
  value: string;
  label: string;
  [key: string]: unknown;
}

/**
 * 基础码表查询 API
 * 模块基础路径: /http
 */
export const queryCodeApi = {
  /**
   * 查询销售模块
   * POST /http/querySaleModules
   * 返回系统内可用的销售模块列表，用于下拉选择
   * @param query - 查询参数
   * @returns 销售模块列表
   */
  querySaleModules: (query?: Record<string, unknown>): Promise<CodeOption[]> =>
    post('/http/querySaleModules', query),

  /**
   * 查询版本工厂列表
   * POST /http/queryVersionFactoryList
   * @param query - 查询参数
   * @returns 版本工厂列表
   */
  queryVersionFactoryList: (query?: Record<string, unknown>): Promise<CodeOption[]> =>
    post('/http/queryVersionFactoryList', query),

  /**
   * 查询场景类型列表
   * POST /http/querySceneTypeList
   * @param query - 查询参数
   * @returns 场景类型列表
   */
  querySceneTypeList: (query?: Record<string, unknown>): Promise<CodeOption[]> =>
    post('/http/querySceneTypeList', query),
};
