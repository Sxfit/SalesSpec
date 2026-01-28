// 客户类型
export const customerTypeOptions = [
  { label: '国内客户', value: 'domestic_customer' },
  { label: '中餐出海客户', value: 'cn_food_global' },
  { label: '海外客户', value: 'overseas_customer' },
  { label: '渠道客户', value: 'channel_customer' },
];

// 客户注册地国家地区
export const customerCountryOptions = [
  { label: '美国', value: 'US' },
  { label: '加拿大', value: 'CA' },
  { label: '西班牙', value: 'ES' },
  { label: '中国', value: 'CN' },
  { label: '意大利', value: 'IT' },
];

// 客户状态
export const customerStatusOptions = [
  { label: '待审批', value: 0 },
  { label: '正常', value: 1 },
  { label: '未生效', value: 2 },
];

// 成交状态
export const dealStatusOptions = [
  { label: '未成交', value: 0 },
  { label: '已成交', value: 1 },
  { label: '多次成交', value: 2 },
];

// 企业识别码类型
export const enterpriseCodeTypeOptions = [
  { label: '中国-统一社会信用代码', value: 'cn_uscc' },
  { label: '香港-BRN', value: 'hk_brn' },
  { label: '欧盟国家-VAT', value: 'eu_vat' },
  { label: '英国-UTR', value: 'uk_utr' },
  { label: '英国-CRN', value: 'uk_crn' },
  { label: '美国-TIN', value: 'us_tin' },
  { label: '美国-EIN', value: 'us_ein' },
  { label: '新加坡-UEN', value: 'sg_uen' },
  { label: '澳大利亚-ABN', value: 'au_abn' },
  { label: '其他', value: 'other' },
];

// 搜索框下拉选择
export const searchCriteriaTypeOptions = [
  { label: '客户名称', value: 1 },
  { label: '企业识别码', value: 2 },
  { label: '外部平台ID', value: 3 },
];

// 客户组件标题
export const customerComponentTitleOptions = {
  create: '创建客户',
  edit: '客户编辑',
  detail: '客户详情',
};

// 数据来源
export const dataSourceOptions = [
  { label: '本地创建', value: 1 },
  { label: '纷享销客CRM', value: 2 },
  { label: 'hubspot', value: 3 },
  { label: '导入合同生成', value: 4 },
];

// 联系人手机国家码
export const contactPhoneAreaOptions = [
  { label: '+86', value: '+86' },
  { label: '+65', value: '+65' },
];
