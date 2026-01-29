import type { ConfigOptions } from '@/config-hoc/types';
import { queryParse, Storage } from '@ts-max/utils';
import type { PaginationProps } from 'antd';
import type { AxiosResponse } from 'axios';
import { match } from 'path-to-regexp';
import pagesConfig, { type PageConfig as BasePageConfig } from '~pages-config';

/**
 * 本地存储二次封装，自动转json
 */
export const storage = {
  session: new Storage({ storage: sessionStorage }),
  local: new Storage({ storage: localStorage }),
};

/**
 * config 高阶组件类型
 * */
export type PageConfig = ConfigOptions & BasePageConfig;

/**
 * 根据路径名获取页面配置
 * @param pathname - 页面路径名，默认为当前窗口路径
 * @returns 页面配置对象
 */
export function getPageConfig(
  pathname: string = window.location.pathname,
): PageConfig {
  if (!pathname) return {} as PageConfig;

  const cfg = pagesConfig?.find((item) => {
    if (!item.routePath) return false;

    return match(item.routePath)(pathname);
  });

  return (cfg || {}) as PageConfig;
}

/**
 * 检查用户是否已登录
 * @returns 如果用户已登录返回 true，否则返回 false
 */
export function isLogin() {
  return !!getLoginUser();
}

/**
 * 跳转到登录页面
 * @param options - 跳转选项
 * @param options.response - Axios 响应对象
 * @param options.redirect - 登录后重定向的 URL
 */
export function toLogin(options?: {
  response?: AxiosResponse;
  redirect?: string;
}) {
  if (isLoginPath()) return;

  const loginPath = '/login';

  // 记录当前 URL,用于登录后跳转回来
  const redirect = options?.redirect || window.location.href;
  const loginUrl = `${loginPath}?redirect=${encodeURIComponent(redirect || '/')}`;
  return (window.location.href = loginUrl);
}

/**
 * 跳转到首页
 * 优先使用 URL 中的 redirect 参数，否则跳转到根路径
 */
export function toHome() {
  const { redirect } = queryParse();
  return (window.location.href = redirect || '/');
}

/**
 * 检查路径是否为登录路径
 * @param path - 要检查的路径，默认为当前窗口路径
 * @returns 如果是登录路径返回 true，否则返回 false
 */
function isLoginPath(path: string = window.location.pathname) {
  return path && path.includes('/login');
}

/**
 * 公共分页配置，避免每个页面都单独编写
 */
export const commonPagination: Partial<PaginationProps> = {
  size: 'small',
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
};

/**
 * 登录用户类型
 */
export interface LoginUser {
  id: number | string;
  name: string;
  /** 部门 ID，用于个人线索/转客户等接口 */
  deptId?: number;
  /** 是否为主管/管理员，用于数据行级权限 */
  isManager?: boolean;
  [key: string]: any;
}

/**
 * 接口请求所需的当前用户信息（个人线索、转客户等）
 */
export interface CurrentUserForApi {
  userId: number;
  userName: string;
  deptId: number;
  isManager: boolean;
}

/**
 * 获取当前用户信息（供 API 使用）
 * 未登录时返回兜底值，便于开发与未启用鉴权场景
 */
export function getCurrentUserForApi(): CurrentUserForApi {
  const user = getLoginUser();
  if (!user) {
    return {
      userId: 1,
      userName: '当前用户',
      deptId: 1,
      isManager: false,
    };
  }
  const id = typeof user.id === 'string' ? parseInt(user.id, 10) : Number(user.id);
  return {
    userId: Number.isNaN(id) ? 1 : id,
    userName: user.name || '当前用户',
    deptId: user.deptId ?? 1,
    isManager: user.isManager ?? false,
  };
}

/**
 * 获取当前登录用户信息
 * @returns 登录用户对象，如果未登录返回 null
 */
export function getLoginUser(): null | LoginUser {
  return storage.session.getItem('loginUser');
}

/**
 * 设置登录用户信息
 * @param user - 登录用户对象
 */
export function setLoginUser(user: LoginUser): void {
  storage.session.setItem('loginUser', user);
}

/**
 * 设置访问令牌
 * @param token - 访问令牌字符串
 */
export function setToken(token: string): void {
  storage.session.setItem('accessToken', token);
}

/**
 * 获取访问令牌
 * @returns 访问令牌字符串
 */
export function getToken(): string {
  return storage.session.getItem('accessToken');
}

/**
 * 获取用户权限列表
 * @returns 权限代码数组，如果没有权限列表返回 null
 */
export function getPermission(): null | string[] {
  return storage.session.getItem('permission');
}

/**
 * 设置用户权限列表
 * @param permission - 权限代码数组
 */
export function setPermission(permission: string[]): void {
  storage.session.setItem('permission', permission);
}

/**
 * 检查用户是否具有指定权限
 * @param code - 权限代码，可以是字符串、字符串数组或布尔值
 *   - 字符串：检查单个权限
 *   - 字符串数组：检查是否有任一权限（OR 逻辑）
 *   - 布尔值：直接返回该值（true 表示有权限，false 表示无权限）
 * @returns 如果有权限返回 true，否则返回 false
 */
export function hasPermission(code: string | string[] | boolean): boolean {
  if (!code) return false;

  if (typeof code === 'boolean') return code;

  const userPermission = getPermission();

  if (!userPermission?.length) return false;

  // 处理字符串类型：检查是否在权限列表中
  if (typeof code === 'string') {
    return userPermission.includes(code);
  }

  // 处理数组类型：只要有一个权限匹配就返回 true
  if (Array.isArray(code)) {
    if (code.length === 0) return false;
    return code.some((item) => userPermission.includes(item));
  }

  return false;
}
export const isInIframe = window.self !== window.top;
