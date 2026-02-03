// 通用常量定义

// 分页大小
export const PAGE_SIZE = 10;
export const PAGE_SIZE_LARGE = 20;

// API 端点
export const API_ENDPOINTS = {
  LOGIN: '/api/v1/auth/login',
  LEADS: '/api/v1/leads',
  CUSTOMERS: '/api/v1/customers',
  OPPORTUNITIES: '/api/v1/opportunities',
  CONTRACTS: '/api/v1/contracts',
  APPROVALS: '/api/v1/approvals',
  TASKS: '/api/v1/tasks',
  NOTIFICATIONS: '/api/v1/notifications',
} as const;

// 日期格式
export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';
export const TIME_FORMAT = 'HH:mm:ss';

// 存储 Key
export const STORAGE_KEYS = {
  TOKEN: 'auth-token',
  USER_ID: 'user-id',
  USERNAME: 'username',
  NICKNAME: 'nickname',
  USER_NAME: 'user-name',
} as const;
