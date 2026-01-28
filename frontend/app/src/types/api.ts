/**
 * API 响应类型定义
 */

export interface ApiResponse<T = unknown> {
  code: number;
  msg: string;
  data: T;
}

export interface ApiError {
  code: number;
  msg: string;
  data?: unknown;
}

/**
 * 登录相关类型
 */
export interface LoginParams {
  code?: string;
  username: string;
  password?: string;
  uuid?: string;
}

export interface LoginResponse {
  token: string;
  userInfo?: UserInfo;
}

/**
 * 用户信息类型
 */
export interface UserInfo {
  id?: string;
  name: string;
  code?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  iconUrl?: string;
  organizationId?: string;
  organizationName?: string;
  corporationId?: string;
  company?: {
    companyName: string;
    comTelephone?: string;
  };
}

/**
 * 请求配置扩展
 */
export interface RequestConfig {
  hideLoading?: boolean;
  retry?: number;
  timeout?: number;
}

/**
 * 分页请求参数
 */
export interface PaginationParams {
  pageNum?: number;
  pageSize?: number;
  [key: string]: unknown;
}

/**
 * 分页响应数据
 */
export interface PaginationResponseData<T> {
  data: T[];
  total: number | string;
  pageNum: number;
  pageSize: number;
  pageCount?: number;
}

/**
 * 分页响应数据
 */
export interface PaginationResponse<T> {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  pages?: number;
  hasMore?: boolean;
}

/**
 * 分页响应数据
 */
export interface PaginationResponsePage<T> {
  list: T[];
  page: {
    total: number;
    pageNo: number;
    pageSize: number;
    pageCount: number;
  }
}

/**
 * 列表响应数据（无分页）
 */
export interface ListResponse<T> {
  list: T[];
  total?: number;
}

