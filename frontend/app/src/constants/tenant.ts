/**
 * 租户管理相关枚举定义
 * 从 PC 端迁移过来，保持业务逻辑一致
 */

/**
 * 服务类型枚举
 */
export enum ServiceType {
  /** 正式 */
  FORMAL = 1,
  /** 试用 */
  TRIAL = 2,
  /** 测试 */
  TEST = 3,
}

/**
 * 服务类型枚举映射表
 */
export const ServiceTypeMap: Record<ServiceType, string> = {
  [ServiceType.FORMAL]: '正式版',
  [ServiceType.TRIAL]: '试用版',
  [ServiceType.TEST]: '测试版',
};

/**
 * 服务类型选项列表（用于表单下拉框）
 */
export const ServiceTypeOptions = [
  { label: '正式版', value: ServiceType.FORMAL },
  { label: '试用版', value: ServiceType.TRIAL },
  { label: '测试版', value: ServiceType.TEST },
];

/**
 * 启用状态枚举
 */
export enum EnableStatus {
  /** 正常 */
  NORMAL = 1,
  /** 停用 */
  DISABLED = 2,
}

/**
 * 启用状态枚举映射表
 */
export const EnableStatusMap: Record<string, string> = {
  [EnableStatus.NORMAL]: '正常',
  [EnableStatus.DISABLED]: '停用',
};

/**
 * 启用状态选项列表（用于表单下拉框）
 */
export const EnableStatusOptions = [
  { label: '正常', value: EnableStatus.NORMAL },
  { label: '停用', value: EnableStatus.DISABLED },
];

/**
 * 区域环境枚举
 */
export enum Region {
  /** 中国 */
  CN = 'CN',
  /** 东南亚 */
  SEA = 'SEA',
  /** 欧洲 */
  EU = 'EU',
  /** 美国 */
  US = 'US',
}

/**
 * 区域环境选项列表（用于表单下拉框）
 */
export const RegionOptions = [
  { label: '中国', value: Region.CN },
  { label: '东南亚', value: Region.SEA },
  { label: '欧洲', value: Region.EU },
  { label: '美国', value: Region.US },
];

/**
 * 国家地区枚举
 */
export enum Country {
  /** 西班牙 */
  ES = 'ES',
  /** 美国 */
  US = 'US',
  /** 加拿大 */
  CA = 'CA',
  /** 中国 */
  CN = 'CN',
  /** 意大利 */
  IT = 'IT',
}

/**
 * 国家地区映射表
 */
export const CountryMap: Record<string, string> = {
  [Country.ES]: '西班牙',
  [Country.US]: '美国',
  [Country.CA]: '加拿大',
  [Country.CN]: '中国',
  [Country.IT]: '意大利',
};

/**
 * 国家地区选项列表（用于表单下拉框）
 */
export const CountryOptions = [
  { label: '西班牙', value: Country.ES },
  { label: '美国', value: Country.US },
  { label: '加拿大', value: Country.CA },
  { label: '中国', value: Country.CN },
  { label: '意大利', value: Country.IT },
];

/**
 * 租户同步类型枚举
 * 0-待同步 1-已同步 2-同步失败
 */
export enum TenantSyncType {
  // 待同步
  PENDING = 0,
  // 已同步
  SYNCED = 1,
  // 同步失败
  FAILED = 2,
}

/**
 * 租户同步类型映射表
 */
export const TenantSyncTypeMap: Record<TenantSyncType, string> = {
  [TenantSyncType.PENDING]: '待同步',
  [TenantSyncType.SYNCED]: '已同步',
  [TenantSyncType.FAILED]: '同步失败',
};

/**
 * 审批状态
 * 0-待审批 1-已审批 2-已拒绝
 */
export enum ApprovalStatus {
  PENDING = 0,
  APPROVED = 1,
  REJECTED = 2,
}

/**
 * 租户审批类型映射表
 */
export const ApprovalStatusMap: Record<ApprovalStatus, string> = {
  [ApprovalStatus.PENDING]: '待审批',
  [ApprovalStatus.APPROVED]: '已审批',
  [ApprovalStatus.REJECTED]: '已拒绝',
};