export interface AssignmentRuleEntity {
  id: number;
  ruleName: string;
  businessLine?: string;
  assignStrategy: string;
  leadSourceCodes?: string;
  targetOwnerIds?: string;
  targetOwnerNames?: string;
  targetWeights?: string;
  recycleMode?: string;
  recycleTimeoutHours?: number;
  enabled: number;
  recycleEnabled?: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  createBy?: number;
  updateBy?: number;
}
