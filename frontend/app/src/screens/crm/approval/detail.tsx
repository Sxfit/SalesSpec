import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { approvalApi, type ApprovalCommitCmd, type ApprovalDetailCO, type ApprovalFlowCO } from '../../../api/approval';
import { commonApi } from '../../../api/common';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { ApprovalType, ApprovalTypeMap } from '../../../constants/ApprovalTypeOption';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { formatDate, formatDateTime as formatDateTimeUtil } from '../../../utils/date';
import { formatAmount, getCountryList, getCountryName, getSellingUnitLabel, isCommonDataCached } from '../../../utils/enumCache';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

/**
 * 国家选项接口（根据 API 文档）
 */
interface CountryItem {
  countryCode: string;
  text: string;
  [key: string]: unknown;
}

interface ApprovalDetailRouteParams {
  approvalId?: string | number;
  id?: string | number;
  currentTab?: 'pending' | 'submitted' | 'approved' | 'all'; // 当前tab类型，用于判断是否显示操作区域
}

/**
 * 审批详情头部组件
 */
const ApprovalDetailHeaderLeft = React.memo(() => (
  <View className="flex-row items-center">
    <TouchableOpacity
      onPress={goBack}
      style={{ marginLeft: wp(-1) }}
      accessibilityRole="button"
      accessibilityLabel="返回"
    >
      <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
    </TouchableOpacity>
    <Divider
      width={1}
      style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
      color="#999999"
      orientation="vertical"
    />
    <Text className="text-xl font-semibold text-text ml-2">审批</Text>
  </View>
));

/**
 * 格式化时间（已废弃，使用 formatDateTimeUtil）
 * @deprecated 使用 formatDateTimeUtil 替代
 */
const formatDateTime = (timeStr: string): string => {
  if (!timeStr) return '—';
  return formatDateTimeUtil(timeStr);
};

/**
 * 翻译审批类型
 */
const translateApprovalType = (type: string | number | null | undefined): string => {
  if (type === null || type === undefined || type === '') return '—';
  
  if (typeof type === 'number') {
    const mapped = ApprovalTypeMap[type as keyof typeof ApprovalTypeMap];
    return mapped || String(type);
  }
  
  const numType = Number(type);
  if (!isNaN(numType) && numType in ApprovalTypeMap) {
    const mapped = ApprovalTypeMap[numType as keyof typeof ApprovalTypeMap];
    return mapped || String(type);
  }
  
  const chineseValues = Object.values(ApprovalTypeMap);
  if (chineseValues.includes(type as string)) {
    return type as string;
  }
  
  return String(type);
};

/**
 * 翻译审批结果
 */
const translateApprovalResult = (result: string): string => {
  const resultMap: Record<string, string> = {
    '1': '审批中',
    '2': '审批通过',
    '3': '审批拒绝',
    'APPROVAL_PENDING': '审批中',
    'APPROVAL_APPROVED': '审批通过',
    'APPROVAL_REJECTED': '审批拒绝',
  };
  return resultMap[result] || result || '—';
};

/**
 * 发票类型映射
 */
const invoiceTypeMap: Record<string, string> = {
  domestic: '国内发票',
  overseas: '海外发票',
};

/**
 * 国内发票类型映射
 */
const domesticInvoiceTypeMap: Record<string, string> = {
  '1': '增值税普通发票(普票)',
  '2': '增值税专用发票(专票)',
};

/**
 * 发票方式映射
 */
const invoiceMethodMap: Record<string, string> = {
  system: '系统开具',
  external: '外部开具',
};

/**
 * 发票状态映射
 */
const invoiceStatusMap: Record<string, string> = {
  '1': '待审核',
  '2': '开票中',
  '3': '开票完成',
  '4': '已红冲',
  '5': '开票失败',
};

/**
 * 付款方式映射
 * 根据 API 文档：支付方式枚举
 */
const paymentMethodMap: Record<string, string> = {
  suixingpay: '随行支付',
  adyen: 'ADYEN支付',
  alipay: '支付宝',
  wechatpay: '微信支付',
  transfer: '银行转账',
  // 兼容旧值
  online: '在线支付',
  wechat: '微信支付',
  bank: '银行转账',
  cash: '现金',
  credit: '信用支付',
};

/**
 * 订单来源映射
 * 根据 API 文档：订单来源枚举
 */
const orderSourceMap: Record<string, string> = {
  '1': '纷享销客',
  '2': 'Hubspot',
  '3': '合同导入',
  '4': '本平台手动创建',
  '5': '报价单',
  // 兼容旧值
  manual: '本平台手动创建',
  import: '导入',
  api: 'API接口',
  system: '系统生成',
};

/**
 * 商品类型映射
 */
const productTypeMap: Record<string, string> = {
  '1': 'SaaS软件',
  '2': '实物硬件',
  '3': '服务',
  SaaS: 'SaaS软件',
  Hardware: '实物硬件',
  Service: '服务',
};

/**
 * 客户类型映射
 */
const customerTypeMap: Record<string, string> = {
  domestic_customer: '国内客户',
  cn_food_global: '中餐出海',
  overseas_customer: '海外客户',
  channel_customer: '渠道客户',
};

/**
 * 客户等级映射
 */
const customerLevelMap: Record<number, string> = {
  1: 'S',
  2: 'A',
  3: 'B',
  4: 'C',
};

/**
 * 申请类型映射（立项申请）
 */
const initiationTypeMap: Record<number, string> = {
  1: '有合同立项',
  2: '无合同立项',
};

/**
 * 是否已派工映射
 */
const hasAssignedMap: Record<number, string> = {
  0: '未派工',
  1: '已派工',
};

/**
 * 合同状态映射
 */
const contractStatusMap: Record<string, string> = {
  '0': '草稿',
  '1': '待审核',
  '2': '已审核',
  DRAFT: '草稿',
  PENDING_REVIEW: '待审核',
  APPROVED: '已审核',
  INEFFECTIVE: '未生效',
  SIGNING: '签署中',
  EFFECTIVE: '生效中',
  REJECTED: '已拒绝',
  EXPIRED: '已过期',
  CANCELLED: '已取消',
};

/**
 * 合同介质映射
 */
const contractMediumMap: Record<string, string> = {
  '0': '纸质合同',
  '1': '电子合同',
  '2': '外部电子签合同',
  PAPER: '纸质合同',
  ELECTRONIC: '电子合同',
  EXTERNAL_ELECTRONIC_SIGN: '外部电子签合同',
};

/**
 * 电子签状态映射
 */
const eSignStatusMap: Record<string, string> = {
  '0': '未签署',
  '1': '签署中',
  '2': '已签署',
};

/**
 * 合同来源映射
 */
const contractDataSourceMap: Record<number | string, string> = {
  1: '纷享销客',
  2: 'Hubspot',
  3: '合同导入',
  4: '本平台创建',
  THIS_PLATFORM: '本平台创建',
  FENXIANG_XIAOKE: '纷享销客',
  HUBSPOT: 'Hubspot',
};

/**
 * 租户服务类型映射
 */
const tenantServiceTypeMap: Record<number, string> = {
  1: '正式',
  2: '试用',
  3: '测试',
};

/**
 * 租户启用状态映射
 */
const tenantEnableStatusMap: Record<number, string> = {
  1: '正常',
  2: '停用',
};

/**
 * 租户同步状态映射
 */
const tenantSyncStatusMap: Record<number, string> = {
  0: '待同步',
  1: '已同步',
  2: '同步失败',
};

/**
 * 租户审批状态映射
 */
const tenantApprovalStatusMap: Record<number, string> = {
  0: '待审批',
  1: '已审批',
  2: '已拒绝',
};

/**
 * 销售主体映射
 */
const salesEntityMap: Record<string, string> = {
  SHRST: '上海睿食拓',
  RESTOSG: 'Resto SG',
  CODEONE: 'CODEONE ENERGY LLC',
};

/**
 * 登录账号类型映射
 */
const loginAccountTypeMap: Record<number, string> = {
  0: '手机号',
  1: '邮箱',
};

/**
 * PIN码格式映射
 */
const pinCodeFormatMap: Record<string, string> = {
  '4': '4位',
  '6': '4-6位',
};

/**
 * 格式化字段名（将驼峰转换为中文标签）
 */
const formatFieldLabel = (key: string): string => {
  const labelMap: Record<string, string> = {
    // 订单相关字段
    purchaser: '采购方',
    salesPerson: '所属销售',
    customerContact: '客户联系人',
    customerContactPhone: '客户联系人手机',
    customerContactEmail: '客户联系人邮箱',
    partyA: '甲方(客户)',
    partyB: '乙方(产品提供方)',
    partyC: '丙方(服务商)',
    salesOrganization: '归属销售组织',
    sourcePartyNo: '来源方编号',
    orderCurrency: '订单币种',
    orderAmount: '订单金额',
    discountAmount: '优惠金额',
    payableAmount: '应付金额(含税)',
    paymentMethod: '付款方式',
    paymentTerms: '付款条款',
    orderSource: '订单来源',
    orderNo: '订单号',
    orderId: '订单ID',
    // 发票相关字段
    invoiceNo: '发票号',
    invoiceType: '开票类型',
    invoiceMethod: '开票方式',
    invoiceAmount: '发票金额',
    domesticInvoiceType: '发票类型',
    invoiceStatus: '发票状态',
    status: '状态',
    currency: '币种',
    createdUser: '申请人',
    // 发票接收方字段
    buyerUen: '接收方UEN',
    buyerTitle: '接收方名称',
    buyerTaxCode: '接收方税号',
    buyerEmail: '接收方邮箱',
    buyerAddress: '接收方地址',
    buyerBank: '开户行',
    buyerBankAccount: '银行账号',
    buyerBankAccountName: '账户名',
    // 发票销方字段
    salesUen: '销方UEN',
    salesName: '销方名称',
    salesTaxCode: '销方税号',
    salesEmail: '销方邮箱',
    salesPhone: '销方电话',
    salesAddress: '销方地址',
    salesInfo: '销方信息',
    // 订单审批相关字段
    customerName: '采购方', // 注意：在立项申请中，customerName 表示客户名称，但这里统一为采购方
    salerName: '所属销售',
    contact: '客户联系人',
    contactPhone: '客户联系人手机',
    contactPhoneArea: '客户联系人手机区号',
    contactEmail: '客户联系人邮箱',
    partyAName: '甲方(客户)',
    partyBName: '乙方(产品提供方)',
    partyCName: '丙方(服务商)',
    salerOrgName: '归属销售组织',
    externalOrderId: '来源方编号',
    paymentRemark: '付款条款',
    channel: '订单来源',
    reallyAmount: '应付金额(含税)',
    // 商品相关字段
    productType: '商品类型',
    productName: '商品名称',
    productCode: '商品编号',
    instanceCode: '商品编号',
    applyArea: '适用地区',
    stdPrice: '标准单价',
    unit: '单位',
    unitName: '单位',
    quantity: '购买数量',
    salePrice: '销售单价',
    taxPrice: '含税销售单价',
    // 套餐相关字段
    packageName: '套餐名称',
    packageCode: '套餐编号',
    packagePrice: '套餐单价',
    packageTaxPrice: '含税套餐单价',
    // 套餐子商品字段
    baseQuantity: '基础数量',
    incrementQuantity: '每增加数量',
    incrementAmount: '每增加金额',
    addQuantity: '加购数量',
    totalQuantity: '合计数量',
    // 立项申请相关字段（注意：customerName 和 salesOrgName 已在上面定义，这里只添加新的字段）
    customerId: '客户ID',
    customerType: '客户类型',
    customerLevel: '客户等级',
    salesUserId: '销售人员ID',
    salesUserName: '销售人员',
    salesUserCode: '销售人员编码',
    ownerId: '项目负责人ID',
    ownerName: '项目负责人',
    ownerEmail: '项目负责人邮箱',
    initiationType: '申请类型',
    brand: '品牌',
    expectedOnlineTime: '预计上线时间',
    salesOrgId: '归属销售组织ID',
    salerOrgId: '归属销售组织ID',
    belongOrgId: '归属销售组织ID',
    hasAssigned: '是否已派工',
    assignmentRemark: '派工说明',
    projectName: '项目名称',
    projectCode: '项目编号',
    projectStatus: '项目状态',
    createTime: '创建时间',
    updateTime: '更新时间',
    // 合同相关字段
    contractCode: '合同编号',
    contractNo: '合同编号',
    contractName: '合同名称',
    contractType: '合同类型',
    contractMedium: '合同介质',
    contractStatus: '合同状态',
    contractAmount: '合同金额',
    contractCurrency: '合同币种',
    signer: '签约人',
    signatory: '签约人',
    // ownerId 和 ownerEmail 已在立项申请相关字段中定义，这里不再重复
    eSignStatus: '电子签状态',
    eSignPlatform: '电子签平台',
    dataSource: '合同来源',
    firstParty: '甲方',
    firstPartyContactCompany: '甲方',
    secondParty: '乙方',
    secondPartyContactCompany: '乙方',
    thirdParty: '丙方',
    thirdPartyContactCompany: '丙方',
    salesBuyer: '采购方',
    purchaserName: '采购方',
    contractFileName: '合同文件名',
    contractDocument: '合同文件',
    previewDocument: '预览文件链接',
    // 合同其他字段
    relatedOrder: '关联订单',
    templateCategory: '模板分类',
    quotationValidityPeriod: '报价有效期',
    productDescription: '产品说明',
    authorizedBrand: '授权品牌',
    authorizedRegion: '授权使用地区',
    totalAmountInWords: '合同总金额（人民币大写）',
    totalAmount: '合同总金额',
    // 购买方字段（注意：buyerAddress 和 buyerEmail 已在发票接收方字段中定义，这里使用不同的标签）
    buyer: '购买方（甲方）',
    // buyerAddress: '通信地址（购买方）', // 已在发票接收方字段中定义为 '接收方地址'，合同审批中直接使用硬编码标签
    buyerCountry: '购买方国家',
    buyerContact: '联系人（购买方）',
    buyerPhone: '电话号码（购买方）',
    // buyerEmail: '电子邮件（购买方）', // 已在发票接收方字段中定义为 '接收方邮箱'，合同审批中直接使用硬编码标签
    // 销售方字段
    sellerContact: '联系人（销售方）',
    sellerPhone: '电话号码（销售方）',
    sellerEmail: '电子邮件（销售方）',
    // 租户相关字段
    corporationId: '租户ID',
    corporationCode: '租户编码',
    corporationName: '租户名称',
    corporationLabel: '租户标签',
    identifying: '唯一标识',
    businessScopeType: '业态',
    saleChannel: '销售渠道',
    shopType: '开店类型',
    contacts: '联系人',
    contactsPhone: '联系人电话',
    contactsPhoneAreaCode: '联系人电话区号',
    contactsPhoneRegion: '联系人电话区域',
    contactsEmail: '联系人邮箱',
    address: '地址',
    supportedCountry: '支持国家地区',
    supportedCountryList: '支持国家地区',
    expirationTime: '到期时间',
    expirationDate: '到期日期',
    accountOpeningTime: '开户时间',
    timeZone: '时区',
    supportedCurrency: '支持币种',
    languageCode: '租户语言',
    supportedLanguages: '支持语言',
    dateFormat: '日期格式',
    timeFormat: '时间格式',
    numberFormat: '数字格式',
    loginAccountType: '租户登录方式',
    pinCodeFormat: 'PIN码登录格式',
    adminLoginPhone: '管理员登录手机号',
    adminLoginEmail: '管理员登录邮箱',
    adminLoginPhoneAreaCode: '管理员登录手机区号',
    adminLoginPhoneRegion: '管理员登录手机地区',
    omId: 'OM主键',
    primaryCountry: '主属国家',
    postalCode: '邮编',
    salesOrg: '销售组织',
    // salesOrgId, customerId, salerId 已在上面定义，这里不再重复
    salerId: '销售人员ID',
    salesPersonList: '销售人员列表',
    saleCompany: '销售公司',
    authorizationMark: '是否已授权',
    balanceInvoicingMethod: '余额开票方式',
    cardAccountSplitting: '是否开启卡账分离',
    teantScheme: '租户方案',
    isArchived: '是否归档',
    enableAi: '是否启用AI能力',
    creationPathway: '创建路径',
    sourceMethod: '线索来源方式',
    equipmentSource: '设备来源',
    groupCustomerType: '集团客户类型',
    dailyGenerateImageMaxCount: '每日图片生成上限',
    dailyGenerateTextMaxCount: '每日文本生成上限',
    note: '备注',
    qualifications: '资质信息',
    syncMsg: '同步失败信息',
    // 注意：customerId, customerName, salesOrgId, salerOrgId 等字段已在上面定义，这里不再重复
  };
  return labelMap[key] || key;
};

/**
 * 获取字段值（支持枚举翻译和格式化）
 */
const getFieldValue = (
  content: Record<string, unknown>,
  key: string,
  approvalType?: string | number,
): string => {
  const value = content[key];
  if (value === null || value === undefined || value === '') return '—';

  // 特殊字段的枚举翻译（使用映射表优化）
  const enumFieldMap: Record<string, Record<string, string>> = {
    invoiceType: invoiceTypeMap,
    domesticInvoiceType: domesticInvoiceTypeMap,
    invoiceMethod: invoiceMethodMap,
    status: invoiceStatusMap,
    invoiceStatus: invoiceStatusMap,
    paymentMethod: paymentMethodMap,
    orderSource: orderSourceMap,
    channel: orderSourceMap,
    productType: productTypeMap,
    customerType: customerTypeMap,
    contractStatus: contractStatusMap,
    contractMedium: contractMediumMap,
    eSignStatus: eSignStatusMap,
    serviceType: tenantServiceTypeMap,
    enableStatus: tenantEnableStatusMap,
    syncStatus: tenantSyncStatusMap,
    approvalStatus: tenantApprovalStatusMap,
    salesEntity: salesEntityMap,
    payee: salesEntityMap,
    invoiceIssuer: salesEntityMap,
    loginAccountType: loginAccountTypeMap,
    pinCodeFormat: pinCodeFormatMap,
  };

  const enumMap = enumFieldMap[key];
  if (enumMap) {
    return enumMap[String(value)] || String(value);
  }

  // 客户等级特殊处理（转换为 "X类" 格式）
  if (key === 'customerLevel') {
    const numLevel = typeof value === 'number' ? value : Number(value);
    if (!Number.isNaN(numLevel) && numLevel >= 1 && numLevel <= 4) {
      return `${customerLevelMap[numLevel]}类`;
    }
  }

  // 申请类型特殊处理（立项申请）
  if (key === 'initiationType') {
    const numType = typeof value === 'number' ? value : Number(value);
    if (!Number.isNaN(numType) && numType in initiationTypeMap) {
      return initiationTypeMap[numType];
    }
  }

  // 是否已派工特殊处理
  if (key === 'hasAssigned') {
    const numAssigned = typeof value === 'number' ? value : Number(value);
    if (!Number.isNaN(numAssigned) && numAssigned in hasAssignedMap) {
      return hasAssignedMap[numAssigned];
    }
  }

  // 合同状态特殊处理（兼容 status 字段在合同场景下表示合同状态）
  if (key === 'status' && approvalType === ApprovalType.CONTRACT_APPROVAL) {
    return contractStatusMap[String(value)] || String(value);
  }

  // 合同来源特殊处理
  if (key === 'dataSource') {
    const dataSourceValue = typeof value === 'number' ? value : (typeof value === 'string' ? value : Number(value));
    if (dataSourceValue in contractDataSourceMap) {
      return contractDataSourceMap[dataSourceValue];
    }
  }

  // 金额字段格式化
  const amountFields = [
    'invoiceAmount', 'orderAmount', 'discountAmount', 'payableAmount', 'reallyAmount', 
    'stdPrice', 'salePrice', 'taxPrice', 'packagePrice', 'packageTaxPrice',
    'contractAmount', 'price', 'totalAmount',
  ];
  const currencyFields = [
    'invoiceAmount', 'orderAmount', 'discountAmount', 'payableAmount', 'reallyAmount',
    'contractAmount', 'totalAmount',
  ];
  
  if (amountFields.includes(key)) {
    const amount = formatAmount(value);
    const shouldShowCurrency = currencyFields.includes(key);
    
    if (shouldShowCurrency) {
      const currency = key === 'invoiceAmount' 
        ? content.currency 
        : (content.orderCurrency || content.currency || content.contractCurrency);
      if (currency && currency !== '—' && currency !== null && currency !== undefined) {
        return `${currency} ${amount}`;
      }
    }
    return amount;
  }

  // 租户支持国家地区、支持币种、支持语言（数组或逗号分隔字符串）
  const arrayFields = ['supportedCountry', 'supportedCountryList', 'supportedCurrency', 'supportedLanguages'];
  if (arrayFields.includes(key)) {
    let items: string[] = [];
    if (Array.isArray(value)) {
      items = value.map(String);
    } else if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        items = Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
      } catch {
        items = value.split(',').map(s => s.trim()).filter(Boolean);
      }
    }
    // 对于国家地区，尝试转换为名称（需要在调用时传入 getCountryName）
    // 对于币种和语言，直接显示
    return items.filter(Boolean).join('、') || '—';
  }

  // 地址字段特殊处理（JSON解析）
  if (key === 'address') {
    if (typeof value === 'string') {
      try {
        const addr = JSON.parse(value);
        const parts: string[] = [];
        if (addr.l1Label) parts.push(addr.l1Label);
        if (addr.l2Label) parts.push(addr.l2Label);
        if (addr.l3Label) parts.push(addr.l3Label);
        if (addr.street) parts.push(addr.street);
        return parts.length > 0 ? parts.join(' ') : value;
      } catch {
        return value;
      }
    }
  }

  // 联系人电话和管理员登录手机号（组合区号和号码）
  if (key === 'contactsPhone' || key === 'adminLoginPhone') {
    const areaCodeKey = key === 'contactsPhone' ? 'contactsPhoneAreaCode' : 'adminLoginPhoneAreaCode';
    const areaCode = content[areaCodeKey];
    if (areaCode && areaCode !== '—' && areaCode !== null && areaCode !== undefined) {
      return `+${areaCode} ${value}`;
    }
  }

  // 布尔值字段特殊处理
  if (key === 'authorizationMark' || key === 'cardAccountSplitting' || key === 'isArchived' || key === 'enableAi') {
    if (typeof value === 'boolean') {
      return value ? '是' : '否';
    }
    if (value === 1 || value === '1' || value === 'true') return '是';
    if (value === 0 || value === '0' || value === 'false') return '否';
  }

  // 日期字段格式化（仅日期，不包含时间）
  const dateOnlyFields = ['expectedOnlineTime', 'signDate', 'effectiveDate', 'expiryDate', 'expirationDate', 'accountOpeningTime'];
  if (dateOnlyFields.includes(key) && value) {
    return formatDate(String(value));
  }

  // 日期时间字段格式化（包含时间）
  const dateTimeFields = ['createdTime', 'updatedTime', 'applyTime', 'completeTime', 'expirationTime'];
  if (dateTimeFields.includes(key) && value) {
    return formatDateTimeUtil(String(value));
  }

  // 处理对象类型
  if (typeof value === 'object' && !Array.isArray(value)) {
    return JSON.stringify(value);
  }

  return String(value);
};

/**
 * 信息项组件
 */
interface InfoItemProps {
  label: string;
  value: string | number | null | undefined;
  flex?: boolean;
}

const InfoItem = React.memo<InfoItemProps>(({ label, value, flex = false }) => {
  const displayValue = value !== null && value !== undefined ? String(value) : '—';
  return (
    <View className={`mb-3 ${flex ? 'flex-1' : ''}`}>
      <Text className="text-sm text-textLight mb-1">{label}</Text>
      <Text className="text-sm text-text" numberOfLines={3}>
        {displayValue}
      </Text>
    </View>
  );
});

InfoItem.displayName = 'InfoItem';

/**
 * 商品明细项组件
 */
interface ProductDetailItemProps {
  product: Record<string, unknown>;
  approvalType: string | number;
  getFieldValue: (content: Record<string, unknown>, key: string, approvalType?: string | number) => string;
  getCountryName: (countryCode: string | null | undefined) => string;
  getSellingUnitLabel: (value: string | number | null | undefined) => string;
}

const ProductDetailItem = React.memo<ProductDetailItemProps>(
  ({ product, approvalType, getFieldValue, getCountryName, getSellingUnitLabel }) => {
    const fields = [
      { label: '商品类型', key: 'productType' },
      { label: '商品名称', key: 'productName', isText: true },
      { label: '商品编号', key: 'instanceCode', fallback: 'productCode' },
      { label: '适用地区', key: 'applyArea', useCountry: true },
      { label: '币种', key: 'currency', isText: true },
      { label: '标准单价', key: 'stdPrice' },
      { label: '单位', key: 'unit', useUnit: true },
      { label: '购买数量', key: 'quantity', isText: true },
      { label: '销售单价', key: 'salePrice' },
      { label: '含税销售单价', key: 'taxPrice' },
      { label: '应付小计', key: 'reallyAmount', isBold: true },
    ];

    return (
      <View className="border-b border-gray-200 last:border-b-0 p-3">
        {fields.map((field, idx) => {
          let value: string;
          if (field.useCountry) {
            value = getCountryName(product[field.key] as string);
          } else if (field.useUnit) {
            value = getSellingUnitLabel(product[field.key] as string);
          } else if (field.isText) {
            value = String(product[field.key] || product[field.fallback || ''] || '—');
          } else if (field.fallback) {
            value = String(product[field.key] || product[field.fallback] || '—');
          } else {
            value = getFieldValue(product, field.key, approvalType);
          }

          return (
            <View key={idx} className={`flex-row ${idx < fields.length - 1 ? 'mb-2' : ''}`}>
              <Text className="text-sm text-textLight w-28 flex-shrink-0">{field.label}：</Text>
              <Text
                className={`text-sm text-text flex-1 ${field.isBold ? 'font-semibold' : ''}`}
                numberOfLines={field.isText ? 2 : undefined}
              >
                {value}
              </Text>
            </View>
          );
        })}
      </View>
    );
  },
);

ProductDetailItem.displayName = 'ProductDetailItem';

/**
 * 套餐明细项组件
 */
interface PackageDetailItemProps {
  pkg: Record<string, unknown>;
  approvalType: string | number;
  getFieldValue: (content: Record<string, unknown>, key: string, approvalType?: string | number) => string;
  getCountryName: (countryCode: string | null | undefined) => string;
  getSellingUnitLabel: (value: string | number | null | undefined) => string;
  formatAmount: (value: any) => string;
}

const PackageDetailItem = React.memo<PackageDetailItemProps>(
  ({ pkg, approvalType, getFieldValue, getCountryName, getSellingUnitLabel, formatAmount }) => {
    const packageFields = [
      { label: '套餐名称', key: 'productName', isText: true, isBold: true },
      { label: '套餐编号', key: 'productCode', isText: true },
      { label: '适用国家地区', key: 'applyArea', useCountry: true },
      { label: '币种', key: 'currency', isText: true },
      { label: '标准单价', key: 'stdPrice' },
      { label: '单位', key: 'unit', useUnit: true },
      { label: '套餐单价', key: 'salePrice' },
      { label: '含税套餐单价', key: 'taxPrice' },
      { label: '购买数量', key: 'quantity', isText: true },
      { label: '应付小计', key: 'reallyAmount', isBold: true },
    ];

    return (
      <View className="mb-4 bg-gray-50 rounded-lg border border-gray-200 p-3">
        <View className="border-b border-gray-300 pb-3 mb-3">
          {packageFields.map((field, idx) => {
            let value: string;
            if (field.useCountry) {
              value = getCountryName(pkg[field.key] as string);
            } else if (field.useUnit) {
              value = getSellingUnitLabel(pkg[field.key] as string);
            } else if (field.isText) {
              value = String(pkg[field.key] || '—');
            } else {
              value = getFieldValue(pkg, field.key, approvalType);
            }

            return (
              <View key={idx} className="flex-row mb-2">
                <Text className="text-sm text-textLight w-24 flex-shrink-0">{field.label}：</Text>
                <Text
                  className={`text-sm text-text flex-1 ${field.isBold ? 'font-semibold' : ''}`}
                  numberOfLines={field.isText ? 2 : undefined}
                >
                  {value}
                </Text>
              </View>
            );
          })}
        </View>

        {/* 套餐子商品明细 */}
        {Array.isArray(pkg.details) && pkg.details.length > 0 && (
          <View className="mt-3 pt-3 border-t border-gray-300">
            <Text className="text-sm font-semibold text-text mb-2">套餐子商品：</Text>
            {pkg.details.map((detail: Record<string, unknown>, detailIndex: number) => {
              // 使用商品编号或索引作为 key
              const detailKey = (detail.productCode || `detail-${detailIndex}`) as string;
              return (
                <PackageSubItem
                  key={detailKey}
                  detail={detail}
                  approvalType={approvalType}
                  getFieldValue={getFieldValue}
                  getSellingUnitLabel={getSellingUnitLabel}
                  formatAmount={formatAmount}
                />
              );
            })}
          </View>
        )}
      </View>
    );
  },
);

PackageDetailItem.displayName = 'PackageDetailItem';

/**
 * 套餐子商品明细项组件
 */
interface PackageSubItemProps {
  detail: Record<string, unknown>;
  approvalType: string | number;
  getFieldValue: (content: Record<string, unknown>, key: string, approvalType?: string | number) => string;
  getSellingUnitLabel: (value: string | number | null | undefined) => string;
  formatAmount: (value: any) => string;
}

const PackageSubItem = React.memo<PackageSubItemProps>(
  ({ detail, approvalType, getFieldValue, getSellingUnitLabel, formatAmount }) => {
    const baseQty = Number(detail.quantity) || 0;
    const addQty = Number(detail.addQuantity) || 0;
    const totalQty = baseQty + addQty;

    const subFields = [
      { label: '商品类型', key: 'productType' },
      { label: '商品名称', key: 'productName', isText: true },
      { label: '商品编号', key: 'productCode', isText: true },
      { label: '单位', key: 'unitName', fallback: 'unit', useUnit: true },
      { label: '基础数量', key: 'quantity', isText: true },
      {
        label: '每增加数量/金额',
        key: 'incrementInfo',
        custom: `${detail.incrementQuantity || 1} / ${formatAmount(detail.incrementAmount || 0)}`,
      },
      { label: '加购数量', key: 'addQuantity', isText: true, defaultValue: '0' },
      { label: '合计数量', key: 'totalQuantity', custom: String(totalQty), isBold: true },
    ];

    return (
      <View className="mb-3 last:mb-0 bg-white rounded p-2 border border-gray-200">
        {subFields.map((field, idx) => {
          let value: string;
          if (field.custom) {
            value = field.custom;
          } else if (field.useUnit) {
            value = getSellingUnitLabel((detail[field.key] || detail[field.fallback || '']) as string);
          } else if (field.isText) {
            value = String(detail[field.key] || field.defaultValue || '—');
          } else {
            value = getFieldValue(detail, field.key, approvalType);
          }

          return (
            <View key={idx} className={`flex-row ${idx < subFields.length - 1 ? 'mb-1' : ''}`}>
              <Text className="text-xs text-textLight w-20 flex-shrink-0">{field.label}：</Text>
              <Text
                className={`text-xs text-text flex-1 ${field.isBold ? 'font-semibold' : ''}`}
                numberOfLines={field.isText ? 2 : undefined}
              >
                {value}
              </Text>
            </View>
          );
        })}
      </View>
    );
  },
);

PackageSubItem.displayName = 'PackageSubItem';


/**
 * 审批流程节点组件
 */
interface ApprovalFlowItemProps {
  flow: ApprovalFlowCO;
  isLast: boolean;
}

const ApprovalFlowItem  = React.memo<ApprovalFlowItemProps>(({ flow, isLast }) => {
  // 优化审批结果判断
  const approvalResult = flow.approvalResult;
  const isApproved = approvalResult === '2' || approvalResult === 'APPROVAL_APPROVED';
  const isPending = approvalResult === '1' || approvalResult === 'APPROVAL_PENDING';
  const isRejected = approvalResult === '3' || approvalResult === 'APPROVAL_REJECTED';

  // 优化状态颜色类名和标签
  const statusInfo = useMemo(() => {
    if (isApproved) return { colorClass: 'bg-green-500', label: '已审批', labelClass: 'bg-green-100', textClass: 'text-green-700' };
    if (isPending) return { colorClass: 'bg-blue-500', label: '审批中', labelClass: 'bg-blue-100', textClass: 'text-blue-700' };
    if (isRejected) return { colorClass: 'bg-red-500', label: '已拒绝', labelClass: 'bg-red-100', textClass: 'text-red-700' };
    return { colorClass: 'bg-gray-300', label: '', labelClass: '', textClass: '' };
  }, [isApproved, isPending, isRejected]);

  return (
    <View className="flex-row">
      {/* 时间线 */}
      <View className="items-center mr-4">
        <View className={`w-3 h-3 rounded-full ${statusInfo.colorClass}`} />
        {!isLast && <View className="w-0.5 flex-1 bg-gray-200 mt-1" />}
      </View>

      {/* 内容 */}
      <View className="flex-1 pb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-base font-semibold text-text">{flow.approvalStep || '—'}</Text>
          {statusInfo.label && (
            <View className={`${statusInfo.labelClass} px-2 py-1 rounded`}>
              <Text className={`text-xs ${statusInfo.textClass} font-medium`}>{statusInfo.label}</Text>
            </View>
          )}
        </View>

        <Text className="text-sm text-textLight mb-1">
          {flow.approvalEmp || '—'} · {formatDateTime(flow.createdTime)}
        </Text>

        {flow.approvalDesc && (
          <View className="mt-2 bg-gray-50 rounded p-2">
            <Text className="text-xs text-textLight mb-1">审批意见</Text>
            <Text className="text-sm text-text">{flow.approvalDesc}</Text>
          </View>
        )}
      </View>
    </View>
  );
});

ApprovalFlowItem.displayName = 'ApprovalFlowItem';

/**
 * 审批详情页面
 */
export default function ApprovalDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ApprovalDetailRouteParams | undefined;
  const approvalId = params?.approvalId || params?.id;
  const currentTab = params?.currentTab;

  const [approvalDetail, setApprovalDetail] = useState<ApprovalDetailCO | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [approvalDesc, setApprovalDesc] = useState('');
  const [countryOptions, setCountryOptions] = useState<CountryItem[]>([]);

  /**
   * 获取审批详情
   */
  const fetchApprovalDetail = useCallback(async () => {
    if (!approvalId) {
      showToast('审批ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      setDetailError(false);
      const res = await approvalApi.getApprovalDetail(approvalId);
      setApprovalDetail(res);
    } catch (error) {
      logger.error('获取审批详情失败:', error);
      showToast('获取审批详情失败');
      setDetailError(true);
      setApprovalDetail(null);
    } finally {
      setLoading(false);
    }
  }, [approvalId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ApprovalDetailHeaderLeft />,
      headerTitle: '',
    });
  }, [navigation]);

  /**
   * 获取国家列表
   */
  const fetchCountryList = useCallback(async () => {
    try {
      // 优先从缓存获取
      let response: any[] = [];
      if (isCommonDataCached('country')) {
        response = getCountryList();
      } else {
        // 缓存未命中，降级到 API 调用
        // API 客户端会自动提取 data 字段，所以这里直接得到数组
        response = await commonApi.getListCountry();
      }
      // 根据 API 文档，返回的数据结构是：{ countryCode: "CN", text: "中国", ... }
      if (Array.isArray(response)) {
        setCountryOptions(response as unknown as CountryItem[]);
      }
    } catch (error) {
      logger.error('获取国家列表失败:', error);
      // 静默失败，不影响主流程
    }
  }, []);


  useMount(() => {
    fetchApprovalDetail();
    fetchCountryList();
  });

  /**
   * 审批类型判断（统一优化）
   */
  const approvalTypeInfo = useMemo(() => {
    if (!approvalDetail) {
      return {
        type: null,
        isCustomer: false,
        isOrder: false,
        isInvoice: false,
        isTenant: false,
        isContract: false,
      };
    }

    const type = String(approvalDetail.approvalType);
    const typeNum = Number(approvalDetail.approvalType);

    return {
      type: typeNum,
      isCustomer:
        typeNum === ApprovalType.CUSTOMER_APPROVAL ||
        typeNum === ApprovalType.CUSTOMER_CHANGE_APPROVAL,
      isOrder:
        typeNum === ApprovalType.ORDER_APPROVAL ||
        typeNum === ApprovalType.ORDERAGAIN_APPROVAL,
      isInvoice: typeNum === ApprovalType.INVOICE_APPROVAL,
      isTenant:
        typeNum === ApprovalType.AUTHORIZATION_APPROVAL ||
        typeNum === ApprovalType.TRIAL_AUTHORIZATION_APPROVAL ||
        typeNum === ApprovalType.CONVERSION_AUTHORIZATION_APPROVAL ||
        typeNum === ApprovalType.CHANGE_AUTHORIZATION_APPROVAL,
      isContract: typeNum === ApprovalType.CONTRACT_APPROVAL,
      isProjectInitiation: typeNum === ApprovalType.APPLATION_APPROVAL,
    };
  }, [approvalDetail]);

  // 解构审批类型信息，方便使用
  const { 
    isCustomer: isCustomerApproval, 
    isOrder: isOrderApproval, 
    isInvoice: isInvoiceApproval,
    isTenant: isTenantApproval,
    isContract: isContractApproval,
    isProjectInitiation: isProjectInitiationApproval,
  } = approvalTypeInfo;

  /**
   * 判断是否显示审批操作区域（仅在"待我审批"tab下显示）
   */
  const showApprovalActions = useMemo(() => {
    return currentTab === 'pending';
  }, [currentTab]);

  /**
   * 同意审批
   */
  const handleAgree = useCallback(async () => {
    if (!approvalDesc || approvalDesc.trim() === '') {
      showToast('同意审批时请填写审批意见');
      return;
    }

    if (!approvalId) {
      showToast('审批ID不存在');
      return;
    }

    setSubmitting(true);
    try {
      const params: ApprovalCommitCmd = {
        approvalId: Number(approvalId),
        approvalDesc: approvalDesc.trim() || undefined,
      };

      await approvalApi.agreeApproval(params);
      showToast('审批成功');
      goBack();
      // 可以在这里触发列表刷新回调
    } catch (error) {
      logger.error('同意审批失败:', error);
      showToast('同意审批失败');
    } finally {
      setSubmitting(false);
    }
  }, [approvalId, approvalDesc]);

  /**
   * 拒绝审批
   */
  const handleReject = useCallback(() => {
    if (!approvalDesc || approvalDesc.trim() === '') {
      showToast('拒绝审批时请填写审批意见');
      return;
    }

    Alert.alert(
      '确认拒绝此审批？',
      '拒绝后将无法恢复，请确认',
      [
        {
          text: '取消',
          style: 'cancel',
        },
        {
          text: '确认',
          style: 'destructive',
          onPress: async () => {
            if (!approvalId) {
              showToast('审批ID不存在');
              return;
            }

            setSubmitting(true);
            try {
              const params: ApprovalCommitCmd = {
                approvalId: Number(approvalId),
                approvalDesc: approvalDesc.trim(),
              };

              await approvalApi.rejectApproval(params);
              showToast('已拒绝审批');
              goBack();
              // 可以在这里触发列表刷新回调
            } catch (error) {
              logger.error('拒绝审批失败:', error);
              showToast('拒绝审批失败');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  }, [approvalId, approvalDesc]);

  // 定义订单信息字段的显示顺序和分组（常量，不需要 useMemo）
  const ORDER_BASIC_FIELDS = [
    'purchaser',
    'salesPerson',
    'customerContact',
    'customerContactPhone',
    'customerContactEmail',
    'partyA',
    'partyB',
    'partyC',
    'salesOrganization',
    'sourcePartyNo',
  ] as const;

  const ORDER_FINANCIAL_FIELDS = [
    'orderCurrency',
    'orderAmount',
    'discountAmount',
    'payableAmount',
    'paymentMethod',
    'paymentTerms',
    'orderSource',
  ] as const;

  // 解析 content 字段（动态字段）- 必须在所有 Hooks 之后，条件返回之前
  const content = approvalDetail?.content || {};

  /**
   * 渲染审批内容（根据审批类型）
   * 必须在所有条件返回之前调用，遵守 Hooks 规则
   */
  const renderApprovalContent = useMemo(() => {
    if (!approvalDetail) return null;
    const approvalType = approvalDetail.approvalType;
    
    if (isInvoiceApproval) {
      // 发票审批：两列布局
      return (
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <InfoItem label={formatFieldLabel('invoiceNo')} value={getFieldValue(content, 'invoiceNo', approvalType)} />
            <InfoItem label={formatFieldLabel('invoiceType')} value={getFieldValue(content, 'invoiceType', approvalType)} />
            <InfoItem label={formatFieldLabel('invoiceMethod')} value={getFieldValue(content, 'invoiceMethod', approvalType)} />
            <InfoItem label={formatFieldLabel('invoiceAmount')} value={getFieldValue(content, 'invoiceAmount', approvalType)} />
            <InfoItem label={formatFieldLabel('orderNo')} value={getFieldValue(content, 'orderNo', approvalType)} />
            <InfoItem label={formatFieldLabel('createdUser')} value={getFieldValue(content, 'createdUser', approvalType)} />
            <InfoItem label={formatFieldLabel('status')} value={getFieldValue(content, 'status', approvalType)} />
            <InfoItem label={formatFieldLabel('domesticInvoiceType')} value={getFieldValue(content, 'domesticInvoiceType', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerBank')} value={getFieldValue(content, 'buyerBank', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerBankAccount')} value={getFieldValue(content, 'buyerBankAccount', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerBankAccountName')} value={getFieldValue(content, 'buyerBankAccountName', approvalType)} />
          </View>
          <View className="flex-1 ml-2">
            <InfoItem label={formatFieldLabel('buyerUen')} value={getFieldValue(content, 'buyerUen', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerTitle')} value={getFieldValue(content, 'buyerTitle', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerTaxCode')} value={getFieldValue(content, 'buyerTaxCode', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerEmail')} value={getFieldValue(content, 'buyerEmail', approvalType)} />
            <InfoItem label={formatFieldLabel('buyerAddress')} value={getFieldValue(content, 'buyerAddress', approvalType)} />
            <InfoItem label={formatFieldLabel('salesUen')} value={getFieldValue(content, 'salesUen', approvalType)} />
            <InfoItem label={formatFieldLabel('salesName')} value={getFieldValue(content, 'salesName', approvalType)} />
            <InfoItem label={formatFieldLabel('salesTaxCode')} value={getFieldValue(content, 'salesTaxCode', approvalType)} />
            <InfoItem label={formatFieldLabel('salesEmail')} value={getFieldValue(content, 'salesEmail', approvalType)} />
            <InfoItem label={formatFieldLabel('salesPhone')} value={getFieldValue(content, 'salesPhone', approvalType)} />
            <InfoItem label={formatFieldLabel('salesAddress')} value={getFieldValue(content, 'salesAddress', approvalType)} />
            <InfoItem label={formatFieldLabel('salesInfo')} value={getFieldValue(content, 'salesInfo', approvalType)} />
          </View>
        </View>
      );
    }

    if (isCustomerApproval) {
      // 客户审批：两列布局
      return (
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <InfoItem label="客户名称" value={getFieldValue(content, 'customerName', approvalType)} />
            <InfoItem label="识别号码类型" value={getFieldValue(content, 'entIdentityType', approvalType)} />
            <InfoItem label="客户数据来源" value={getFieldValue(content, 'dataSource', approvalType)} />
            <InfoItem label="归属销售组织" value={getFieldValue(content, 'belongOrgName', approvalType)} />
            <InfoItem label="关键联系人" value={getFieldValue(content, 'contact', approvalType)} />
            <InfoItem label="联系人邮箱" value={getFieldValue(content, 'contactEmail', approvalType)} />
          </View>
          <View className="flex-1 ml-2">
            <InfoItem label="客户注册地国家地区" value={getCountryName(getFieldValue(content, 'countryCode', approvalType) as string)} />
            <InfoItem label="企业识别号码" value={getFieldValue(content, 'entIdentityCode', approvalType)} />
            <InfoItem label="外部平台客户ID" value={getFieldValue(content, 'externalCustomerId', approvalType)} />
            <InfoItem label="归属销售人员" value={getFieldValue(content, 'belongEmpName', approvalType)} />
            <InfoItem
              label="联系人手机号"
              value={
                getFieldValue(content, 'contactPhoneArea', approvalType) !== '—' &&
                getFieldValue(content, 'contactPhone', approvalType) !== '—'
                  ? `+${getFieldValue(content, 'contactPhoneArea', approvalType)} ${getFieldValue(content, 'contactPhone', approvalType)}`
                  : '—'
              }
            />
          </View>
        </View>
      );
    }

    if (isOrderApproval) {
      // 订单审批：完整布局
      return (
        <>
          {/* 订单基本信息 - 两列布局 */}
          <View className="mb-4">
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="采购方" value={getFieldValue(content, 'customerName', approvalType)} />
                <InfoItem label="所属销售" value={getFieldValue(content, 'salerName', approvalType)} />
                <InfoItem label="客户联系人" value={getFieldValue(content, 'contact', approvalType)} />
                <InfoItem
                  label="客户联系人手机"
                  value={
                    getFieldValue(content, 'contactPhoneArea', approvalType) !== '—' &&
                    getFieldValue(content, 'contactPhone', approvalType) !== '—'
                      ? `+${getFieldValue(content, 'contactPhoneArea', approvalType)} ${getFieldValue(content, 'contactPhone', approvalType)}`
                      : '—'
                  }
                />
                <InfoItem label="甲方(客户)" value={getFieldValue(content, 'partyAName', approvalType)} />
                <InfoItem label="丙方(服务商)" value={getFieldValue(content, 'partyCName', approvalType)} />
                <InfoItem label="订单币种" value={getFieldValue(content, 'currency', approvalType)} />
                <InfoItem label="订单金额" value={getFieldValue(content, 'orderAmount', approvalType)} />
                <InfoItem label="优惠金额" value={getFieldValue(content, 'discountAmount', approvalType)} />
                <InfoItem label="付款方式" value={getFieldValue(content, 'paymentMethod', approvalType)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="归属销售组织" value={getFieldValue(content, 'salerOrgName', approvalType)} />
                <InfoItem label="客户联系人邮箱" value={getFieldValue(content, 'contactEmail', approvalType)} />
                <InfoItem label="乙方(产品提供方)" value={getFieldValue(content, 'partyBName', approvalType)} />
                <InfoItem label="应付金额(含税)" value={getFieldValue(content, 'reallyAmount', approvalType)} />
                <InfoItem label="来源方编号" value={getFieldValue(content, 'externalOrderId', approvalType)} />
              </View>
            </View>
          </View>

          {/* 付款条款和订单来源 */}
          <View className="mb-4">
            <InfoItem label="付款条款" value={getFieldValue(content, 'paymentRemark', approvalType)} />
            <InfoItem label="订单来源" value={getFieldValue(content, 'channel', approvalType)} />
          </View>

          {/* 商品明细表格 */}
          {Array.isArray(content.products) && content.products.length > 0 && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">商品明细</Text>
              <View className="bg-gray-50 rounded-lg border border-gray-200">
                {content.products.map((product: Record<string, unknown>, index: number) => {
                  // 使用商品编号或索引作为 key
                  const productKey = (product.instanceCode || product.productCode || `product-${index}`) as string;
                  return (
                    <ProductDetailItem
                      key={productKey}
                      product={product}
                      approvalType={approvalDetail.approvalType}
                      getFieldValue={getFieldValue}
                      getCountryName={getCountryName}
                      getSellingUnitLabel={getSellingUnitLabel}
                    />
                  );
                })}
              </View>
            </View>
          )}

          {/* 套餐明细表格 */}
          {Array.isArray(content.packageProducts) && content.packageProducts.length > 0 && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">套餐明细</Text>
              {content.packageProducts.map((pkg: Record<string, unknown>, pkgIndex: number) => {
                // 使用套餐编号或索引作为 key
                const pkgKey = (pkg.productCode || `package-${pkgIndex}`) as string;
                return (
                  <PackageDetailItem
                    key={pkgKey}
                    pkg={pkg}
                    approvalType={approvalType}
                    getFieldValue={getFieldValue}
                    getCountryName={getCountryName}
                    getSellingUnitLabel={getSellingUnitLabel}
                    formatAmount={formatAmount}
                  />
                );
              })}
            </View>
          )}
        </>
      );
    }

    if (isTenantApproval) {
      // 正式租户授权审批：显示租户相关信息
      const corporationDetail = (content.corporationDetail || {}) as Record<string, unknown>;
      const orderPerspective = (content.orderPerspective || []) as Array<Record<string, unknown>>;
      const productAuth = (content.productAuth || []) as Array<Record<string, unknown>>;

      return (
        <>
          {/* 审批内容 - 两列布局 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">审批内容</Text>
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="租户ID" value={getFieldValue(corporationDetail, 'corporationId', approvalType)} />
                <InfoItem label="租户名称" value={getFieldValue(corporationDetail, 'corporationName', approvalType)} />
                <InfoItem label="租户编码" value={getFieldValue(corporationDetail, 'corporationCode', approvalType)} />
                <InfoItem label="租户标签" value={getFieldValue(corporationDetail, 'corporationLabel', approvalType)} />
                <InfoItem label="唯一标识" value={getFieldValue(corporationDetail, 'identifying', approvalType)} />
                <InfoItem label="租户类型" value={getFieldValue(corporationDetail, 'serviceType', approvalType)} />
                <InfoItem label="归属销售组织" value={getFieldValue(corporationDetail, 'salerOrgName', approvalType)} />
                <InfoItem label="所属客户" value={getFieldValue(corporationDetail, 'customerName', approvalType)} />
                <InfoItem label="销售人员" value={getFieldValue(corporationDetail, 'salerName', approvalType)} />
                <InfoItem label="启用状态" value={getFieldValue(corporationDetail, 'enableStatus', approvalType)} />
                <InfoItem label="同步状态" value={getFieldValue(corporationDetail, 'syncStatus', approvalType)} />
                <InfoItem label="审批状态" value={getFieldValue(corporationDetail, 'approvalStatus', approvalType)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="开户大区" value={getCountryName(corporationDetail.region as string)} />
                <InfoItem label="主属国家" value={getCountryName(corporationDetail.primaryCountry as string)} />
                <InfoItem label="本币" value={getFieldValue(corporationDetail, 'currency', approvalType)} />
                <InfoItem label="本币种符号" value={getFieldValue(corporationDetail, 'currencySymbol', approvalType)} />
                <InfoItem label="OM主键" value={getFieldValue(corporationDetail, 'omId', approvalType)} />
                <InfoItem label="开户时间" value={getFieldValue(corporationDetail, 'accountOpeningTime', approvalType)} />
                <InfoItem label="到期时间" value={getFieldValue(corporationDetail, 'expirationTime', approvalType)} />
                <InfoItem label="创建时间" value={getFieldValue(corporationDetail, 'createdTime', approvalType)} />
                <InfoItem label="更新时间" value={getFieldValue(corporationDetail, 'updatedTime', approvalType)} />
              </View>
            </View>
          </View>

          {/* 基本信息 */}
          {(corporationDetail.businessScopeType || corporationDetail.saleChannel || corporationDetail.shopType ||
            corporationDetail.contacts || corporationDetail.contactsPhone || corporationDetail.contactsEmail ||
            corporationDetail.supportedCountry || corporationDetail.postalCode || corporationDetail.address) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">基本信息</Text>
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  <InfoItem label="业态" value={getFieldValue(corporationDetail, 'businessScopeType', approvalType)} />
                  <InfoItem label="联系人" value={getFieldValue(corporationDetail, 'contacts', approvalType)} />
                  <InfoItem 
                    label="联系人电话" 
                    value={
                      getFieldValue(corporationDetail, 'contactsPhoneAreaCode', approvalType) !== '—' &&
                      getFieldValue(corporationDetail, 'contactsPhone', approvalType) !== '—'
                        ? `+${getFieldValue(corporationDetail, 'contactsPhoneAreaCode', approvalType)} ${getFieldValue(corporationDetail, 'contactsPhone', approvalType)}`
                        : getFieldValue(corporationDetail, 'contactsPhone', approvalType)
                    } 
                  />
                  <InfoItem label="联系人电话区域" value={getFieldValue(corporationDetail, 'contactsPhoneRegion', approvalType)} />
                  <InfoItem label="联系人邮箱" value={getFieldValue(corporationDetail, 'contactsEmail', approvalType)} />
                </View>
                <View className="flex-1 ml-2">
                  <InfoItem label="开店类型" value={getFieldValue(corporationDetail, 'shopType', approvalType)} />
                  <InfoItem label="销售渠道" value={getFieldValue(corporationDetail, 'saleChannel', approvalType)} />
                  <InfoItem 
                    label="支持国家地区" 
                    value={
                      (() => {
                        const supportedCountry = corporationDetail.supportedCountry || corporationDetail.supportedCountryList;
                        if (!supportedCountry) return '—';
                        if (Array.isArray(supportedCountry)) {
                          const countryNames = supportedCountry.map(code => getCountryName(String(code))).filter(name => name !== '—');
                          return countryNames.length > 0 ? countryNames.join('、') : '—';
                        }
                        if (typeof supportedCountry === 'string') {
                          try {
                            const parsed = JSON.parse(supportedCountry);
                            if (Array.isArray(parsed)) {
                              const countryNames = parsed.map(code => getCountryName(String(code))).filter(name => name !== '—');
                              return countryNames.length > 0 ? countryNames.join('、') : '—';
                            }
                          } catch {
                            // 不是JSON，可能是逗号分隔的字符串
                            const codes = supportedCountry.split(',').filter(Boolean);
                            const countryNames = codes.map(code => getCountryName(code.trim())).filter(name => name !== '—');
                            return countryNames.length > 0 ? countryNames.join('、') : '—';
                          }
                        }
                        return String(supportedCountry);
                      })()
                    } 
                  />
                  <InfoItem label="邮编" value={getFieldValue(corporationDetail, 'postalCode', approvalType)} />
                </View>
              </View>
              {/* 地址 - 全宽 */}
              {corporationDetail.address && String(corporationDetail.address) !== '' ? (
                <View className="mt-3">
                  <Text className="text-sm text-textLight mb-2">地址</Text>
                  <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                    <Text className="text-sm text-text">
                      {getFieldValue(corporationDetail, 'address', approvalType)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          )}

          {/* 签约参数 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">签约参数</Text>
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="销售主体" value={getFieldValue(corporationDetail, 'salesEntity', approvalType)} />
                <InfoItem label="收款主体" value={getFieldValue(corporationDetail, 'payee', approvalType)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="开票主体" value={getFieldValue(corporationDetail, 'invoiceIssuer', approvalType)} />
                <InfoItem label="客成团队" value={getFieldValue(corporationDetail, 'customerDepartmentName', approvalType)} />
              </View>
            </View>
            <InfoItem label="客成人员" value={getFieldValue(corporationDetail, 'customerPersonnelListName', approvalType)} />
          </View>

          {/* 国际化参数 */}
          {(corporationDetail.timeZone || corporationDetail.supportedCurrency || 
            corporationDetail.languageCode || corporationDetail.supportedLanguages ||
            corporationDetail.dateFormat || corporationDetail.timeFormat || 
            corporationDetail.numberFormat) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">国际化参数</Text>
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  <InfoItem label="时区" value={getFieldValue(corporationDetail, 'timeZone', approvalType)} />
                  <InfoItem label="本币" value={getFieldValue(corporationDetail, 'currency', approvalType)} />
                  <InfoItem label="支持币种" value={getFieldValue(corporationDetail, 'supportedCurrency', approvalType)} />
                  <InfoItem label="租户语言" value={getFieldValue(corporationDetail, 'languageCode', approvalType)} />
                  <InfoItem label="支持语言" value={getFieldValue(corporationDetail, 'supportedLanguages', approvalType)} />
                </View>
                <View className="flex-1 ml-2">
                  <InfoItem label="日期格式" value={getFieldValue(corporationDetail, 'dateFormat', approvalType)} />
                  <InfoItem label="时间格式" value={getFieldValue(corporationDetail, 'timeFormat', approvalType)} />
                  <InfoItem label="数字格式" value={getFieldValue(corporationDetail, 'numberFormat', approvalType)} />
                </View>
              </View>
            </View>
          )}

          {/* 登录方式 */}
          {(corporationDetail.loginAccountType || corporationDetail.pinCodeFormat ||
            corporationDetail.adminLoginPhone || corporationDetail.adminLoginEmail) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">登录方式</Text>
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  <InfoItem label="租户登录方式" value={getFieldValue(corporationDetail, 'loginAccountType', approvalType)} />
                  <InfoItem label="PIN码登录格式" value={getFieldValue(corporationDetail, 'pinCodeFormat', approvalType)} />
                </View>
                <View className="flex-1 ml-2">
                  <InfoItem 
                    label="管理员登录手机号" 
                    value={
                      getFieldValue(corporationDetail, 'adminLoginPhoneAreaCode', approvalType) !== '—' &&
                      getFieldValue(corporationDetail, 'adminLoginPhone', approvalType) !== '—'
                        ? `+${getFieldValue(corporationDetail, 'adminLoginPhoneAreaCode', approvalType)} ${getFieldValue(corporationDetail, 'adminLoginPhone', approvalType)}`
                        : getFieldValue(corporationDetail, 'adminLoginPhone', approvalType)
                    } 
                  />
                  <InfoItem label="管理员登录手机区域" value={getFieldValue(corporationDetail, 'adminLoginPhoneRegion', approvalType)} />
                  <InfoItem label="管理员登录邮箱" value={getFieldValue(corporationDetail, 'adminLoginEmail', approvalType)} />
                </View>
              </View>
            </View>
          )}

          {/* 业务配置 */}
          {(corporationDetail.authorizationMark !== undefined || corporationDetail.balanceInvoicingMethod ||
            corporationDetail.cardAccountSplitting !== undefined || corporationDetail.teantScheme ||
            corporationDetail.isArchived !== undefined || corporationDetail.enableAi !== undefined ||
            corporationDetail.creationPathway || corporationDetail.sourceMethod || 
            corporationDetail.equipmentSource || corporationDetail.groupCustomerType) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">业务配置</Text>
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  <InfoItem label="是否已授权" value={getFieldValue(corporationDetail, 'authorizationMark', approvalType)} />
                  <InfoItem label="余额开票方式" value={getFieldValue(corporationDetail, 'balanceInvoicingMethod', approvalType)} />
                  <InfoItem label="是否开启卡账分离" value={getFieldValue(corporationDetail, 'cardAccountSplitting', approvalType)} />
                  <InfoItem label="租户方案" value={getFieldValue(corporationDetail, 'teantScheme', approvalType)} />
                  <InfoItem label="是否归档" value={getFieldValue(corporationDetail, 'isArchived', approvalType)} />
                  <InfoItem label="是否启用AI能力" value={getFieldValue(corporationDetail, 'enableAi', approvalType)} />
                </View>
                <View className="flex-1 ml-2">
                  <InfoItem label="创建路径" value={getFieldValue(corporationDetail, 'creationPathway', approvalType)} />
                  <InfoItem label="线索来源方式" value={getFieldValue(corporationDetail, 'sourceMethod', approvalType)} />
                  <InfoItem label="设备来源" value={getFieldValue(corporationDetail, 'equipmentSource', approvalType)} />
                  <InfoItem label="集团客户类型" value={getFieldValue(corporationDetail, 'groupCustomerType', approvalType)} />
                  <InfoItem label="销售人员列表" value={getFieldValue(corporationDetail, 'salesPersonList', approvalType)} />
                  <InfoItem label="销售公司" value={getFieldValue(corporationDetail, 'saleCompany', approvalType)} />
                </View>
              </View>
            </View>
          )}

          {/* 其他信息 */}
          {(() => {
            const hasOtherInfo = !!(corporationDetail.note || corporationDetail.qualifications || 
              corporationDetail.dailyGenerateImageMaxCount !== undefined || 
              corporationDetail.dailyGenerateTextMaxCount !== undefined ||
              corporationDetail.syncMsg);
            if (!hasOtherInfo) return null;
            return (
              <View className="mb-4">
                <Text className="text-base font-semibold text-text mb-3">其他信息</Text>
                <View className="flex-row">
                  <View className="flex-1 mr-2">
                    <InfoItem label="每日图片生成上限" value={getFieldValue(corporationDetail, 'dailyGenerateImageMaxCount', approvalType)} />
                    <InfoItem label="每日文本生成上限" value={getFieldValue(corporationDetail, 'dailyGenerateTextMaxCount', approvalType)} />
                  </View>
                  <View className="flex-1 ml-2">
                    <InfoItem label="同步失败信息" value={getFieldValue(corporationDetail, 'syncMsg', approvalType)} />
                  </View>
                </View>
                {/* 备注 - 全宽 */}
                {corporationDetail.note && String(corporationDetail.note) !== '' ? (
                  <View className="mt-3">
                    <Text className="text-sm text-textLight mb-2">备注</Text>
                    <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                      <Text className="text-sm text-text">
                        {String(corporationDetail.note)}
                      </Text>
                    </View>
                  </View>
                ) : null}
                {/* 资质信息 - 全宽 */}
                {corporationDetail.qualifications && String(corporationDetail.qualifications) !== '' ? (
                  <View className="mt-3">
                    <Text className="text-sm text-textLight mb-2">资质信息</Text>
                    <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                      <Text className="text-sm text-text">
                        {String(corporationDetail.qualifications)}
                      </Text>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })()}

          {/* 产品授权 */}
          {(productAuth.length > 0 || (orderPerspective.length > 0 && orderPerspective[0]?.products)) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">产品授权</Text>
              {productAuth.length > 0 ? (
                <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                  {productAuth.map((product: Record<string, unknown>, index: number) => (
                    <View key={index} className="mb-2 pb-2 border-b border-gray-200 last:border-b-0">
                      <View className="flex-row">
                        <Text className="text-sm text-textLight w-24 flex-shrink-0">产品名称：</Text>
                        <Text className="text-sm text-text flex-1">{String(product.productName || '—')}</Text>
                      </View>
                      <View className="flex-row mt-1">
                        <Text className="text-sm text-textLight w-24 flex-shrink-0">单位：</Text>
                        <Text className="text-sm text-text flex-1">{getSellingUnitLabel((product.unitName || product.unit) as string | number | null | undefined)}</Text>
                      </View>
                      <View className="flex-row mt-1">
                        <Text className="text-sm text-textLight w-24 flex-shrink-0">授权数量：</Text>
                        <Text className="text-sm text-text flex-1">{String(product.authorizedQuantity || '—')}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                orderPerspective.map((order: Record<string, unknown>, orderIndex: number) => {
                  const products = (order.products || []) as Array<Record<string, unknown>>;
                  if (products.length === 0) return null;
                  return (
                    <View key={orderIndex} className="mb-4 bg-gray-50 rounded-lg border border-gray-200 p-3">
                      <Text className="text-sm font-semibold text-text mb-2">订单：{String(order.orderNo || '—')}</Text>
                      {products.map((product: Record<string, unknown>, productIndex: number) => (
                        <View key={productIndex} className="mb-2 pb-2 border-b border-gray-200 last:border-b-0">
                          <View className="flex-row">
                            <Text className="text-sm text-textLight w-24 flex-shrink-0">产品名称：</Text>
                            <Text className="text-sm text-text flex-1">{String(product.productName || '—')}</Text>
                          </View>
                          <View className="flex-row mt-1">
                            <Text className="text-sm text-textLight w-24 flex-shrink-0">单位：</Text>
                            <Text className="text-sm text-text flex-1">{getSellingUnitLabel((product.unitName || product.unit) as string | number | null | undefined)}</Text>
                          </View>
                          <View className="flex-row mt-1">
                            <Text className="text-sm text-textLight w-24 flex-shrink-0">购买数量：</Text>
                            <Text className="text-sm text-text flex-1">{String(product.quantity || '—')}</Text>
                          </View>
                          <View className="flex-row mt-1">
                            <Text className="text-sm text-textLight w-24 flex-shrink-0">授权数量：</Text>
                            <Text className="text-sm text-text flex-1">{String(product.authorizedQuantity || '—')}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  );
                })
              )}
            </View>
          )}

          {/* 其他字段 */}
          {Object.entries(corporationDetail).map(([key, value]) => {
            // 跳过已显示的字段和复杂对象
            const displayedFields = [
              'corporationName', 'corporationCode', 'corporationId', 'corporationLabel', 'identifying',
              'serviceType', 'salerOrgName', 'salerOrgId', 'salesOrgId', 'customerName', 'customerId',
              'region', 'primaryCountry', 'salerName', 'salerId',
              'salesEntity', 'payee', 'invoiceIssuer',
              'customerDepartmentName', 'customerPersonnelListName',
              'enableStatus', 'syncStatus', 'approvalStatus', 'omId',
              'currency', 'currencySymbol', 'accountOpeningTime', 'expirationTime', 'expirationDate', 
              'createdTime', 'updatedTime',
              'businessScopeType', 'saleChannel', 'shopType',
              'contacts', 'contactsPhone', 'contactsPhoneAreaCode', 'contactsPhoneRegion', 'contactsEmail',
              'address', 'postalCode', 'supportedCountry', 'supportedCountryList',
              'timeZone', 'supportedCurrency', 'languageCode', 'supportedLanguages',
              'dateFormat', 'timeFormat', 'numberFormat',
              'loginAccountType', 'pinCodeFormat', 'adminLoginPhone', 'adminLoginPhoneAreaCode', 
              'adminLoginPhoneRegion', 'adminLoginEmail',
              'authorizationMark', 'balanceInvoicingMethod', 'cardAccountSplitting', 'teantScheme',
              'isArchived', 'enableAi', 'creationPathway', 'sourceMethod', 'equipmentSource',
              'groupCustomerType', 'salesPersonList', 'saleCompany',
              'note', 'qualifications', 'dailyGenerateImageMaxCount', 'dailyGenerateTextMaxCount', 'syncMsg',
              'orderPerspective', 'productAuth', 'detail', 'content', // 避免重复渲染整个 content 或 detail
            ];
            if (displayedFields.includes(key) || (value && typeof value === 'object' && !Array.isArray(value))) {
              return null;
            }
            return (
              <View key={key} className="mb-3">
                <InfoItem label={formatFieldLabel(key)} value={getFieldValue(corporationDetail, key, approvalType)} />
              </View>
            );
          })}
        </>
      );
    }

    if (isContractApproval) {
      // 合同审批：显示合同相关信息
      const contractDetail = (content.detail || content || {}) as Record<string, unknown>;
      
      return (
        <>
          {/* 联系人及合同信息 - 参照图片布局 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">联系人及合同信息</Text>
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="联系人(销售方)" value={getFieldValue(contractDetail, 'sellerContact', approvalType)} />
                <InfoItem label="电话号码(销售方)" value={getFieldValue(contractDetail, 'sellerPhone', approvalType)} />
                <InfoItem label="电子邮件(销售方)" value={getFieldValue(contractDetail, 'sellerEmail', approvalType)} />
                <InfoItem label="报价有效期(月)" value={getFieldValue(contractDetail, 'quotationValidityPeriod', approvalType)} />
                <InfoItem label="授权品牌" value={getFieldValue(contractDetail, 'authorizedBrand', approvalType)} />
                <InfoItem label="合同总金额(人民币大写)" value={getFieldValue(contractDetail, 'totalAmountInWords', approvalType)} />
                <InfoItem label="合同总金额(数字)" value={getFieldValue(contractDetail, 'totalAmount', approvalType)} />
                <InfoItem label="约定支付方式(支付条款)" value={getFieldValue(contractDetail, 'paymentTerms', approvalType)} />
              </View>
            </View>
          </View>


          {/* 商品清单 */}
          {(() => {
            // 支持 contractProducts 和 productList 两种字段名
            const productList = (contractDetail.contractProducts || contractDetail.productList) as Record<string, unknown>[] | undefined;
            if (!Array.isArray(productList) || productList.length === 0) {
              return null;
            }

            // 计算金额合计
            const totalAmount = productList.reduce((sum, product) => {
              const amount = Number(product.subtotal || product.totalAmount || product.reallyAmount || product.amount || 0);
              return sum + amount;
            }, 0);

            // 获取商品类型标签颜色
            const getProductTypeTagColor = (productType: unknown): string => {
              const typeStr = String(productType || '').toLowerCase();
              if (typeStr.includes('硬件') || typeStr === '2' || typeStr === 'hardware') {
                return 'bg-orange-100'; // 实物硬件 - 橙色
              }
              return 'bg-blue-100'; // SaaS软件 - 蓝色（默认）
            };

            return (
              <View className="mb-4">
                <Text className="text-base font-semibold text-text mb-3">商品清单</Text>
                {/* 商品卡片列表 */}
                {productList.map((product: Record<string, unknown>, index: number) => {
                  const productKey = (product.productCode || product.instanceCode || product.id || `product-${index}`) as string;
                  const productType = product.productType ? getFieldValue(product, 'productType', approvalType) : '—';
                  const productName = String(product.productName || '—');
                  // 规格可能来自 specification 或 unitName
                  let specification = '—';
                  if (product.specification) {
                    specification = String(product.specification);
                  } else if (product.unitName) {
                    const unitNameValue = product.unitName;
                    if (typeof unitNameValue === 'string' || typeof unitNameValue === 'number' || unitNameValue === null || unitNameValue === undefined) {
                      specification = getSellingUnitLabel(unitNameValue);
                    } else {
                      specification = String(unitNameValue);
                    }
                  }
                  const period = product.period !== undefined && product.period !== null ? String(product.period) : '—';
                  const quantity = String(product.quantity || '—');
                  const unitPrice = product.taxUnitPrice || product.salePrice || product.price || product.unitPrice;
                  const amount = product.subtotal || product.totalAmount || product.reallyAmount || product.amount;
                  const tagColorClass = getProductTypeTagColor(product.productType);
                  
                  return (
                    <View key={productKey} className="bg-white rounded-lg border border-gray-200 p-3 mb-3 last:mb-0">
                      {/* 产品名称和类型标签 */}
                      <View className="flex-row items-center justify-between mb-3">
                        <Text className="text-sm font-semibold text-text flex-1" numberOfLines={2}>
                          {productName}
                        </Text>
                        <View className={`${tagColorClass} px-2 py-1 rounded-full ml-2`}>
                          <Text className="text-xs text-text">
                            {productType}
                          </Text>
                        </View>
                      </View>
                      
                      {/* 详细信息 - 两列布局 */}
                      <View className="flex-row mb-2">
                        {/* 左列：规格、单价 */}
                        <View className="flex-1 mr-2">
                          <View className="flex-row mb-1">
                            <Text className="text-xs text-textLight w-12">规格：</Text>
                            <Text className="text-xs text-text flex-1">{specification}</Text>
                          </View>
                          <View className="flex-row">
                            <Text className="text-xs text-textLight w-12">单价：</Text>
                            <Text className="text-xs text-text flex-1">{unitPrice ? formatAmount(unitPrice) : '—'}</Text>
                          </View>
                        </View>
                        {/* 右列：期限、数量 */}
                        <View className="flex-1 ml-2">
                          <View className="flex-row mb-1">
                            <Text className="text-xs text-textLight w-12">期限：</Text>
                            <Text className="text-xs text-text flex-1">{period}</Text>
                          </View>
                          <View className="flex-row">
                            <Text className="text-xs text-textLight w-12">数量：</Text>
                            <Text className="text-xs text-text flex-1">{quantity}</Text>
                          </View>
                        </View>
                      </View>
                      
                      {/* 金额 - 右对齐 */}
                      <View className="flex-row justify-end mt-1">
                        <Text className="text-sm font-semibold text-text">
                          金额：{amount ? formatAmount(amount) : '—'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
                
                {/* 金额合计 */}
                <View className="mt-3 flex-row justify-end">
                  <Text className="text-base font-semibold text-text">
                    金额合计：{formatAmount(totalAmount)}
                  </Text>
                </View>
              </View>
            );
          })()}

          {/* 合同文件 */}
          {(contractDetail.contractFileName || contractDetail.contractDocument || contractDetail.previewDocument) && (
            <View className="mb-4">
              <Text className="text-base font-semibold text-text mb-3">合同文件</Text>
              <View className="flex-row">
                <View className="flex-1 mr-2">
                  {contractDetail.contractFileName && String(contractDetail.contractFileName) !== '' ? (
                    <InfoItem label="合同文件名" value={getFieldValue(contractDetail, 'contractFileName', approvalType)} />
                  ) : null}
                </View>
                <View className="flex-1 ml-2">
                  {contractDetail.previewDocument && String(contractDetail.previewDocument) !== '' ? (
                    <InfoItem label="预览文件链接" value={getFieldValue(contractDetail, 'previewDocument', approvalType)} />
                  ) : null}
                </View>
              </View>
              {contractDetail.contractDocument && String(contractDetail.contractDocument) !== '' ? (
                <View className="mt-3">
                  <Text className="text-sm text-textLight mb-2">合同文件</Text>
                  <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                    <Text className="text-sm text-text" numberOfLines={3}>
                      {String(contractDetail.contractDocument)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          )}

          {/* 其他字段 */}
          {Object.entries(contractDetail).map(([key, value]) => {
            // 跳过已显示的字段和复杂对象
            const displayedFields = [
              'contractName', 'contractType', 'contractNo', 'contractCode', 'customerName', 'customerId',
              'salesOrgName', 'belongOrgName', 'salesOrgId', 'contractAmount', 'currency', 'contractCurrency',
              'contractMedium', 'status', 'contractStatus', 'eSignStatus', 'eSignPlatform',
              'dataSource', 'signer', 'signatory', 'ownerName', 'ownerId', 'ownerEmail',
              'firstParty', 'firstPartyContactCompany', 'secondParty', 'secondPartyContactCompany',
              'thirdParty', 'thirdPartyContactCompany', 'salesBuyer', 'purchaserName',
              'buyer', 'buyerAddress', 'buyerCountry', 'buyerContact', 'buyerPhone', 'buyerEmail',
              'sellerContact', 'sellerPhone', 'sellerEmail',
              'relatedOrder', 'templateCategory', 'quotationValidityPeriod', 'productDescription', 'authorizedBrand', 'authorizedRegion',
              'totalAmount', 'totalAmountInWords', 'paymentTerms',
              'signDate', 'effectiveDate', 'expiryDate', 'createdUser', 'createdTime', 
              'productList', 'contractProducts', 'detail', 'contractFileName', 'contractDocument', 'previewDocument',
            ];
            if (displayedFields.includes(key) || (value && typeof value === 'object' && !Array.isArray(value))) {
              return null;
            }
            return (
              <View key={key} className="mb-3">
                <InfoItem label={formatFieldLabel(key)} value={getFieldValue(contractDetail, key, approvalType)} />
              </View>
            );
          })}
        </>
      );
    }

    if (isProjectInitiationApproval) {
      // 立项申请审批：显示立项申请相关信息
      const projectDetail = content as Record<string, unknown>;
      
      return (
        <>
          {/* 立项申请基本信息 - 两列布局 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">立项申请基本信息</Text>
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="客户名称" value={getFieldValue(projectDetail, 'customerName', approvalType)} />
                <InfoItem label="客户ID" value={getFieldValue(projectDetail, 'customerId', approvalType)} />
                <InfoItem label="客户类型" value={getFieldValue(projectDetail, 'customerType', approvalType)} />
                <InfoItem label="客户等级" value={getFieldValue(projectDetail, 'customerLevel', approvalType)} />
                <InfoItem label="销售人员" value={getFieldValue(projectDetail, 'salesUserName', approvalType)} />
                <InfoItem label="销售人员编码" value={getFieldValue(projectDetail, 'salesUserCode', approvalType)} />
                <InfoItem label="项目负责人" value={getFieldValue(projectDetail, 'ownerName', approvalType)} />
                <InfoItem label="项目负责人邮箱" value={getFieldValue(projectDetail, 'ownerEmail', approvalType)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="申请类型" value={getFieldValue(projectDetail, 'initiationType', approvalType)} />
                <InfoItem label="品牌" value={getFieldValue(projectDetail, 'brand', approvalType)} />
                <InfoItem 
                  label="预计上线时间" 
                  value={getFieldValue(projectDetail, 'expectedOnlineTime', approvalType)} 
                />
                <InfoItem 
                  label="归属销售组织" 
                  value={
                    getFieldValue(projectDetail, 'salesOrgName', approvalType) !== '—'
                      ? getFieldValue(projectDetail, 'salesOrgName', approvalType)
                      : getFieldValue(projectDetail, 'salerOrgName', approvalType) !== '—'
                      ? getFieldValue(projectDetail, 'salerOrgName', approvalType)
                      : getFieldValue(projectDetail, 'belongOrgName', approvalType)
                  } 
                />
                <InfoItem label="是否已派工" value={getFieldValue(projectDetail, 'hasAssigned', approvalType)} />
                <InfoItem label="项目名称" value={getFieldValue(projectDetail, 'projectName', approvalType)} />
                <InfoItem label="项目编号" value={getFieldValue(projectDetail, 'projectCode', approvalType)} />
                <InfoItem label="项目状态" value={getFieldValue(projectDetail, 'projectStatus', approvalType)} />
              </View>
            </View>
          </View>

          {/* 派工说明 - 全宽 */}
          {projectDetail.assignmentRemark && (
            <View className="mb-4">
              <Text className="text-sm font-medium text-text mb-2">派工说明</Text>
              <View className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                <Text className="text-sm text-text leading-5">
                  {String(projectDetail.assignmentRemark)}
                </Text>
              </View>
            </View>
          )}

          {/* 其他字段 */}
          {Object.entries(projectDetail).map(([key, value]) => {
            // 跳过已显示的字段和复杂对象
            const displayedFields = [
              'customerName', 'customerId', 'customerType', 'customerLevel', 
              'salesUserId', 'salesUserName', 'salesUserCode',
              'ownerId', 'ownerName', 'ownerEmail',
              'initiationType', 'brand', 'expectedOnlineTime',
              'salesOrgId', 'salerOrgId', 'belongOrgId', 'salesOrgName', 'salerOrgName', 'belongOrgName',
              'hasAssigned', 'assignmentRemark',
              'projectName', 'projectCode', 'projectStatus',
              'createTime', 'updateTime', 'createdTime', 'updatedTime',
            ];
            if (displayedFields.includes(key) || (value && typeof value === 'object' && !Array.isArray(value))) {
              return null;
            }
            return (
              <View key={key} className="mb-3">
                <InfoItem label={formatFieldLabel(key)} value={getFieldValue(projectDetail, key, approvalType)} />
              </View>
            );
          })}
        </>
      );
    }

    // 其他类型：通用布局
    return (
      <>
        {/* 基本信息 */}
        <View className="mb-4">
          <View className="flex-row flex-wrap">
            {ORDER_BASIC_FIELDS.map(key => {
              if (!(key in content)) return null;
              return (
                <View key={key} className="w-[48%] mb-3 mr-[2%]">
                  <InfoItem label={formatFieldLabel(key)} value={getFieldValue(content, key, approvalType)} />
                </View>
              );
            })}
          </View>
        </View>

        {/* 财务信息 */}
        <View className="mb-4">
          {ORDER_FINANCIAL_FIELDS.map(key => {
            if (!(key in content)) return null;
            return (
              <View key={key} className="mb-3">
                <InfoItem label={formatFieldLabel(key)} value={getFieldValue(content, key, approvalType)} />
              </View>
            );
          })}
        </View>

        {/* 其他字段（不在预定义列表中的） */}
        {Object.entries(content).map(([key, value]) => {
          // 跳过已显示的字段和复杂对象
          if (
            ORDER_BASIC_FIELDS.includes(key as typeof ORDER_BASIC_FIELDS[number]) ||
            ORDER_FINANCIAL_FIELDS.includes(key as typeof ORDER_FINANCIAL_FIELDS[number]) ||
            (value && typeof value === 'object' && !Array.isArray(value))
          ) {
            return null;
          }
          return (
            <View key={key} className="mb-3">
              <InfoItem label={formatFieldLabel(key)} value={getFieldValue(content, key, approvalType)} />
            </View>
          );
        })}
      </>
    );
  }, [
    isInvoiceApproval,
    isCustomerApproval,
    isOrderApproval,
    isTenantApproval,
    isContractApproval,
    isProjectInitiationApproval,
    content,
    approvalDetail?.approvalType,
    approvalDetail,
    getFieldValue,
    getSellingUnitLabel,
    formatAmount,
  ]);

  // 加载状态（必须在所有 Hooks 之后）
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据或加载失败状态
  if (!approvalDetail && !loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          {detailError ? (
            <>
              <Text className="text-textLight text-center mb-4">加载失败，请重试</Text>
              <TouchableOpacity
                onPress={fetchApprovalDetail}
                className="px-6 py-3 rounded-lg"
                style={{ backgroundColor: colors.primary }}
                activeOpacity={0.8}
              >
                <Text className="text-white font-medium">重试</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Icon
                name="alert-circle-outline"
                type="material-community"
                size={wp(15)}
                color={colors.textLight}
              />
              <Text className="mt-4 text-base text-textLight">审批信息不存在</Text>
              <TouchableOpacity
                className="mt-4 bg-primary px-6 py-2 rounded"
                onPress={() => goBack()}
              >
                <Text className="text-white text-base">返回</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
            <View className="flex-row mb-3">
              <View className="flex-1 mr-2">
                <InfoItem label="审批类型" value={translateApprovalType(approvalDetail.approvalType)} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="审批单号" value={approvalDetail.approvalNo} />
              </View>
            </View>
            <View className="flex-row">
              <View className="flex-1 mr-2">
                <InfoItem label="创建人" value={approvalDetail.createdUser} />
              </View>
              <View className="flex-1 ml-2">
                <InfoItem label="创建时间" value={formatDateTime(approvalDetail.createdTime)} />
              </View>
            </View>
          </View>

          {/* 审核内容部分 */}
          {Object.keys(content).length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              {/* 标题 */}
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">审核内容</Text>
              </View>

              {/* 根据审批类型动态渲染内容 */}
              {renderApprovalContent}
            </View>
          )}

          {/* 审批流程部分 */}
          {approvalDetail.flowList && approvalDetail.flowList.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              {/* 标题 */}
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">审批流程</Text>
              </View>

              {/* 流程列表 */}
              {approvalDetail.flowList.map((flow, index) => {
                // 使用更唯一的 key：组合 approvalStep、approvalEmp、createdTime 和 index
                // 确保即使 approvalStep 相同，key 也是唯一的
                const flowKey = flow.approvalStep 
                  ? `${flow.approvalStep}-${flow.approvalEmp || ''}-${flow.createdTime || ''}-${index}`
                  : `flow-${index}`;
                return (
                  <ApprovalFlowItem
                    key={flowKey}
                    flow={flow}
                    isLast={index === approvalDetail.flowList!.length - 1}
                  />
                );
              })}
            </View>
          )}

          {/* 审批操作区域（仅在"待我审批"tab下显示） */}
          {showApprovalActions && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-base font-semibold text-text mb-3">审批操作</Text>
              
              {/* 审批意见输入 */}
              <View className="mb-4">
                <Text className="text-sm text-textLight mb-2">审批意见</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg p-3 text-sm text-text min-h-[100px]"
                  multiline
                  numberOfLines={4}
                  placeholder="请输入审批意见（最多500字）"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={500}
                  value={approvalDesc}
                  onChangeText={setApprovalDesc}
                  textAlignVertical="top"
                  style={{
                    borderColor: colors.border,
                    minHeight: 100,
                  }}
                />
                <Text className="text-xs text-textSecondary mt-1 text-right">
                  {approvalDesc.length}/500
                </Text>
              </View>

              {/* 操作按钮 */}
              <View className="flex-row justify-end gap-3">
                <Button
                  title="取消"
                  onPress={goBack}
                  buttonStyle={{
                    backgroundColor: colors.white,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    paddingHorizontal: wp(6),
                    paddingVertical: wp(2),
                  }}
                  titleStyle={{
                    color: colors.text,
                    fontSize: wp(3.5),
                  }}
                />
                <Button
                  title="驳回"
                  onPress={handleReject}
                  disabled={submitting}
                  loading={submitting}
                  buttonStyle={{
                    backgroundColor: colors.white,
                    borderWidth: 1,
                    borderColor: colors.error,
                    borderRadius: 8,
                    paddingHorizontal: wp(6),
                    paddingVertical: wp(2),
                  }}
                  titleStyle={{
                    color: colors.error,
                    fontSize: wp(3.5),
                  }}
                />
                <Button
                  title="同意"
                  onPress={handleAgree}
                  disabled={submitting}
                  loading={submitting}
                  buttonStyle={{
                    backgroundColor: colors.primary,
                    borderRadius: 8,
                    paddingHorizontal: wp(6),
                    paddingVertical: wp(2),
                  }}
                  titleStyle={{
                    color: colors.white,
                    fontSize: wp(3.5),
                  }}
                />
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
