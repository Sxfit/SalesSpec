/**
 * 审批类型枚举
 */
export enum ApprovalType {
  /** 客户审批 - CUSTOMER_APPROVAL */
  CUSTOMER_APPROVAL = 0,
  /** 正式租户授权审批 - AUTHORIZATION_APPROVAL */
  AUTHORIZATION_APPROVAL = 1,
  /** 订单审批 - ORDER_APPROVAL */
  ORDER_APPROVAL = 2,
  /** 试用租户授权审批 - TRIAL_AUTHORIZATION_APPROVAL */
  TRIAL_AUTHORIZATION_APPROVAL = 3,
  /** 试用转正授权审批 - CONVERSION_AUTHORIZATION_APPROVAL */
  CONVERSION_AUTHORIZATION_APPROVAL = 4,
  /** 租户变更审批 - CHANGE_AUTHORIZATION_APPROVAL */
  CHANGE_AUTHORIZATION_APPROVAL = 5,
  /** 客户变更审批 - CUSTOMER_CHANGE_APPROVAL */
  CUSTOMER_CHANGE_APPROVAL = 6,
  /** 开票审批 - INVOICE_APPROVAL */
  INVOICE_APPROVAL = 7,
  /** 合同审批 - CONTRACT_APPROVAL */
  CONTRACT_APPROVAL = 8,
  /** 续费订单审批 - ORDERAGAIN_APPROVAL */
  ORDERAGAIN_APPROVAL = 9,
  /** 立项申请审批 - APPLATION_APPROVAL */
  APPLATION_APPROVAL = 10,
}

/**
 * 审批类型映射表
 */
export const ApprovalTypeMap: Record<ApprovalType, string> = {
  [ApprovalType.CUSTOMER_APPROVAL]: '客户审批',
  [ApprovalType.AUTHORIZATION_APPROVAL]: '正式租户授权审批',
  [ApprovalType.ORDER_APPROVAL]: '订单审批',
  [ApprovalType.TRIAL_AUTHORIZATION_APPROVAL]: '试用租户授权审批',
  [ApprovalType.CONVERSION_AUTHORIZATION_APPROVAL]: '试用转正授权审批',
  [ApprovalType.CHANGE_AUTHORIZATION_APPROVAL]: '租户变更审批',
  [ApprovalType.CUSTOMER_CHANGE_APPROVAL]: '客户变更审批',
  [ApprovalType.INVOICE_APPROVAL]: '开票审批',
  [ApprovalType.CONTRACT_APPROVAL]: '合同审批',
  [ApprovalType.ORDERAGAIN_APPROVAL]: '续费订单审批',
  [ApprovalType.APPLATION_APPROVAL]: '立项申请审批',
};

/**
 * 审批类型选项列表（用于表单下拉框）
 */
export const ApprovalTypeOptions = [
  { label: '客户审批', value: ApprovalType.CUSTOMER_APPROVAL },
  { label: '正式租户授权审批', value: ApprovalType.AUTHORIZATION_APPROVAL },
  { label: '订单审批', value: ApprovalType.ORDER_APPROVAL },
  { label: '试用租户授权审批', value: ApprovalType.TRIAL_AUTHORIZATION_APPROVAL },
  { label: '试用转正授权审批', value: ApprovalType.CONVERSION_AUTHORIZATION_APPROVAL },
  { label: '租户变更审批', value: ApprovalType.CHANGE_AUTHORIZATION_APPROVAL },
  { label: '客户变更审批', value: ApprovalType.CUSTOMER_CHANGE_APPROVAL },
  { label: '开票审批', value: ApprovalType.INVOICE_APPROVAL },
  { label: '合同审批', value: ApprovalType.CONTRACT_APPROVAL },
  { label: '续费订单审批', value: ApprovalType.ORDERAGAIN_APPROVAL },
  { label: '立项申请审批', value: ApprovalType.APPLATION_APPROVAL },
];
