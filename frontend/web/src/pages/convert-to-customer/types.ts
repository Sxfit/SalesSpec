export interface ConvertLeadToCustomerRequest {
  leadIds: number[];
  customerName: string;
  customerType?: string;
  enterpriseIdType?: string;
  enterpriseIdNumber?: string;
  ownerId?: number;
  ownerName?: string;
  departmentId?: number;
  remark?: string;
}

export interface CustomerEntity {
  id: number;
  customerName?: string;
  customerType?: string;
  enterpriseIdType?: string;
  enterpriseIdNumber?: string;
  ownerId?: number;
  ownerName?: string;
  departmentId?: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}
