export interface TodoEntity {
  id: number;
  todoNo: string;
  todoContent: string;
  brandName?: string;
  brandCountry?: string;
  contactName?: string;
  companyName?: string;
  contactPhone?: string;
  startTime: string;
  endTime: string;
  todoStatus: number;
  visitMethod?: string;
  leadId?: number;
  customerId?: number;
  participants?: string;
  participantNames?: string;
  cooperationIntent?: string;
  salesStage?: string;
  visitTime?: string;
  visitDetails?: string;
  todoFollowRecordId?: number;
  belongEmployeeId: number;
  belongEmployeeName?: string;
  createTime?: string;
  updateTime?: string;
  createBy?: number;
  updateBy?: number;
}

export interface TodoStatistics {
  total: number;
  upcoming: number;
  inProgress: number;
  expired: number;
  completed: number;
}
