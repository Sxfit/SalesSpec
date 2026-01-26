export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface LeadSource {
  id: number;
  sourceName: string;
  sourceType: string;
  businessLine: string;
  enabled: boolean;
  externallyVisible: boolean;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
}

export interface LeadSourceQueryParams {
  sourceName?: string;
  sourceType?: string;
  businessLine?: string[];
  enabled?: boolean;
  startTime?: string;
  endTime?: string;
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}
