/**
 * 员工相关 API
 * 提供员工和组织信息查询功能
 */
import type { ListResponse, PaginationResponse, UserInfo } from '../types/api';
import client from './client';

/**
 * 组织树查询参数
 */
export interface OrgTreeQuery {
  [key: string]: unknown;
}

/**
 * 员工列表查询参数
 */
export interface AllEmployeeQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 组织列表查询参数
 */
export interface AllOrgQuery {
  [key: string]: unknown;
}

/**
 * 员工信息
 */
export interface Employee {
  employeeId: string;
  employeeName: string;
  phone?: string;
  email?: string;
  departmentId?: string;
  departmentName?: string;
  [key: string]: unknown;
}

/**
 * 归属销售人员
 */
export interface EmployeeInfoCO {
    id: string;
    code: string;
    name: string;
    organizationId: string;
    organizationName: string;
    organizationPath: string;
    email: string;
    phone?: string;
    phoneAreaCode?: string;
    status?: number;
}

/**
 * 组织信息
 */
export interface Organization {
  orgType: number;
  parentId: string;
  organizationName: string;
  organizationCode: string;
  orgChannel: string | null;
  path: string;
  contact: string | null;
  contactPhone: string | null;
  contactPhoneArea: string | null;
  contactPhoneRegion: string | null;
  contactEmail: string | null;
  nationCode: string | null;
  nationName: string | null;
  organizationId: string;
  children?: Organization[];
  [key: string]: unknown;
}

/**
 * 员工相关 API
 */
export const employeeApi = {
  /**
   * 可见人员列表-数据权限
   * @returns 员工列表
   */
  listPermissionEmployee: (): Promise<EmployeeInfoCO[]> =>
    client.get('/sales-bridge/web/employee/listPermissionEmployee'),

  /**
   * 可见组织树-(包含销售组织信息)
   * @param query - 查询参数
   * @returns 组织树
   */
  orgTree: (query: OrgTreeQuery): Promise<Organization[]> =>
    client.post('/sales-bridge/web/employee/orgTree', query),

  /**
   * 所有人员列表-无权限
   * @param query - 查询参数
   * @returns 分页员工列表
   */
  allEmployee: (query: AllEmployeeQuery): Promise<PaginationResponse<Employee>> =>
    client.post('/sales-bridge/web/employee/allEmployee', query),

  /**
   * 所有组织列表-无权限
   * @param query - 查询参数
   * @returns 组织列表
   */
  allOrg: (query: AllOrgQuery): Promise<ListResponse<Organization>> =>
    client.post('/sales-bridge/web/employee/allOrg', query),

  /**
   * 清除缓存
   * @param type - 缓存类型 (0:机构列表缓存;1:员工列表缓存;2:国家码缓存)
   * @returns 操作结果
   */
  clearCache: (type: number): Promise<{ success: boolean }> =>
    client.post(`/sales-bridge/web/employee/clearCache?type=${type}`),

  /**
   * 获取用户信息
   * @returns 用户信息
   */
  info: (): Promise<UserInfo> => client.get('/sales-bridge/web/employee/info'),
};

