// 通用类型定义

// 登录用户
export interface LoginUser {
  id: number | string;
  name: string;
  deptId?: number;
  isManager?: boolean;
}

// API 返回的当前用户
export interface CurrentUserForApi {
  userId: number;
  userName: string;
  deptId: number;
  isManager: boolean;
}

// 基础实体
export interface BaseEntity {
  id: number | string;
  createdAt?: string;
  updatedAt?: string;
}

// 线索
export interface Lead extends BaseEntity {
  name: string;
  phone?: string;
  email?: string;
  company?: string;
  status: string;
  source?: string;
  ownerId?: number;
}

// 客户
export interface Customer extends BaseEntity {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  industry?: string;
}

// 机会
export interface Opportunity extends BaseEntity {
  name: string;
  customerId: number | string;
  amount?: number;
  stage: string;
  probability?: number;
  expectedCloseDate?: string;
}

// 合同
export interface Contract extends BaseEntity {
  name: string;
  customerId: number | string;
  amount?: number;
  status: string;
  startDate?: string;
  endDate?: string;
}

// 审批
export interface Approval extends BaseEntity {
  type: string;
  title: string;
  applicantId: number | string;
  status: string;
  currentNode?: string;
}

// 任务
export interface Task extends BaseEntity {
  title: string;
  description?: string;
  dueDate?: string;
  status: string;
  priority?: string;
}

// 通知
export interface Notification extends BaseEntity {
  title: string;
  content: string;
  type: string;
  read: boolean;
  relatedId?: number | string;
}
