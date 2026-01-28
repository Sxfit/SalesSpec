export interface LeadSourceEntity {
  id: number;
  sourceNameKey: string;
  businessLine: string;
  sourceType?: string;
  dataDomain?: string;
  enabled: number;
  externalVisible: number;
  description?: string;
  createTime?: string;
  updateTime?: string;
  createBy?: number;
  updateBy?: number;
}

