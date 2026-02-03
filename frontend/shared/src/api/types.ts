// API 响应类型

export interface ApiResponse<T = unknown> {
  code: string | number;
  msg?: string;
  message?: string;
  data?: T;
}

export interface PaginationParams {
  page?: number;
  size?: number;
}

export interface PaginationResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
}
