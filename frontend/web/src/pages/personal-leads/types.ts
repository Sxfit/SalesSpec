export interface PersonalLeadEntity {
  id: number;
  leadNo: string;
  customerName: string;
  brandCountry?: string;
  contactName?: string;
  contactPhone: string;
  contactEmail?: string;
  contactWechat?: string;
  companyAddress?: string;
  industry?: string;
  companySize?: string;
  leadSource?: string;
  leadStatus?: string;
  ownerId?: number;
  ownerName?: string;
  departmentId?: number;
  referrer?: string;
  activityName?: string;
  tags?: string;
  requirementDesc?: string;
  remark?: string;
  customerId?: number;
  createTime?: string;
  updateTime?: string;
}

export interface PersonalLeadStatistics {
  total: number;
  pending: number;
  following: number;
  converted: number;
}
