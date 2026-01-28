/**
 * 发票详情页面常量定义
 * 对齐PC端：pc/sales-shop-manager/src/pages/user/orderManagement/orderInvoicing/detail/index.tsx
 */

/**
 * 开票方式选项（对齐PC端）
 */
export const INVOICE_METHOD_OPTIONS: Record<string, string> = {
  system: '系统开具',
  external: '外部开具',
};

/**
 * 发票类型选项（对齐PC端）
 */
export const INVOICE_TYPE_OPTIONS: Record<string, string> = {
  domestic: '国内发票',
  overseas: '海外发票',
};

/**
 * 开票状态映射（对齐PC端）
 */
export const INVOICE_STATUS_MAP: Record<string, string> = {
  '1': '待审核',
  '2': '开票中',
  '3': '开票完成',
  '4': '已红冲',
  '5': '开票失败',
};

/**
 * 审批状态映射（对齐PC端：0/1待审核，2通过，3拒绝）
 */
export const APPROVAL_STATUS_MAP: Record<string, string> = {
  '0': '待审核',
  '1': '待审核',
  '2': '通过',
  '3': '拒绝',
};

/**
 * 商品类型映射（对齐PC端）
 */
export const PRODUCT_TYPE_MAP: Record<string | number, string> = {
  1: 'SaaS软件', // 后端值 1 -> SaaS 软件
  2: '实物硬件', // 后端值 2 -> 实物硬件
  3: '服务', // 后端值 3 -> 服务
  4: '权益商品', // 后端值 4 -> 权益商品
  5: '生态软件', // 后端值 5 -> 生态软件
  6: '私有化软件', // 后端值 6 -> 私有化软件
  999: '套餐',
};

/**
 * 国家代码映射类型
 */
export type CountryMap = Record<string, string>;
