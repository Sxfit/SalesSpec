export interface LeadEntity {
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
  tags?: string;
  requirementDesc?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  createBy?: number;
  updateBy?: number;
}

