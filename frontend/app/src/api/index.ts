/**
 * 销售系统 API 统一导出
 * 提供所有 API 模块的统一访问入口
 */

// 导入各个模块
import { approvalApi } from './approval';
import { authorizationApi } from './authorization';
import { brandApi } from './brand';
import { clueApi } from './clue';
import { commonApi } from './common';
import { contractApi } from './contract';
import { customerApi, customerManagementApi } from './customer';
import { employeeApi } from './employee';
import { fileApi } from './file';
import { invoiceApi } from './invoice';
import { liquidationRecordsApi } from './liquidationRecords';
import { liquidationRulesApi } from './liquidationRules';
import { merchantRebateRulesApi } from './merchantRebateRules';
import { orderApi, partnerOrderApi } from './order';
import { orderWorkApi } from './orderWork';
import { partnerApi } from './partner';
import { personalLeadApi } from './personalLead';
import { paymentApi, paymentOperationApi } from './payment';
import { productClassifyApi } from './productClassify';
import { productInstanceApi } from './productInstance';
import { productTypeApi } from './productType';
import { queryCodeApi } from './queryCode';
import { resultQueryApi } from './resultQuery';
import { tenantApi } from './tenant';
import { todoApi } from './todo';

// ==================== 审批工作台 ====================
export { approvalApi } from './approval';
export type {
    Approval,
    ApprovalAgreeData,
    ApprovalCommitCmd,
    ApprovalDetail,
    ApprovalDetailCO,
    ApprovalFlowCO,
    ApprovalListCO,
    ApprovalListQuery,
    ApprovalRejectData,
} from './approval';

// ==================== 授权管理 ====================
export { authorizationApi } from './authorization';
export type {
    Authorization,
    AuthorizationApprovalData,
    AuthorizationPageQuery,
    AuthorizationRecordQuery,
    CreateAuthorizationData,
} from './authorization';

// ==================== 品牌管理 ====================
export { brandApi } from './brand';
export type { BrandData, BrandDetail, BrandListPageQuery } from './brand';

// ==================== 通用配置 ====================
export { commonApi } from './common';
export type {
    ContractSubject,
    CountryOption,
    CurrencyOption,
    EmployeeOption,
    FormatOption,
    LanguageOption,
    OrgTreeNode,
    PartnerOption,
    SaleChannel,
    TimeZoneOption,
    UserProfile,
} from './common';

// ==================== 合同管理 ====================
export { contractApi } from './contract';
export type {
    AIParseData,
    Contract,
    ContractData,
    ContractDetail,
    ContractDetailQuery,
    ContractListQuery,
    ContractParseResult,
    FXKContract,
    FXKContractListQuery,
    FXKParseData,
} from './contract';

// ==================== 客户管理 ====================
export { customerApi, customerManagementApi } from './customer';
export type {
    Brand,
    BrandEcology,
    BrandListQuery,
    CreateOrModifyCustomerData,
    Customer,
    CustomerDetail,
    CustomerInfoQuery,
    CustomerListQuery,
    CustomerManagementQuery,
    CustomerSimple,
    CustomerStatistics,
    CustomerSummary,
    CustomerSummaryQuery,
    Product,
    ProductListQuery,
    Project,
    ProjectListQuery,
} from './customer';

// ==================== 员工管理 ====================
export { employeeApi } from './employee';
export type {
    AllEmployeeQuery,
    AllOrgQuery,
    Employee,
    OrgTreeQuery as EmployeeOrgTreeQuery,
    Organization,
} from './employee';

// ==================== 文件管理 ====================
export { fileApi } from './file';
export type {
    Document,
    FileInfo,
    ListDocumentQuery,
    ListFileQuery,
    SaveFileData,
} from './file';

// ==================== 发票管理 ====================
export { invoiceApi } from './invoice';
export type {
    CreateInvoiceData,
    Invoice,
    InvoiceApprovalData,
    InvoiceDetailQuery,
    InvoicePageQuery,
    InvoiceRecordQuery,
} from './invoice';

// ==================== 分佣清算记录 ====================
export { liquidationRecordsApi } from './liquidationRecords';
export type {
    ExecTaskData,
    ExecuteTask,
    ExecuteTaskPageQuery,
    SettlementDate,
    SettlementDetail,
    SettlementDetailPageQuery,
} from './liquidationRecords';

// ==================== 清算规则 ====================
export { liquidationRulesApi } from './liquidationRules';
export type {
    Profit,
    ProfitData,
    ProfitDetail,
    ProfitPageQuery,
} from './liquidationRules';

// ==================== 商户返佣规则 ====================
export { merchantRebateRulesApi } from './merchantRebateRules';
export type {
    ApprovalSubmitData,
    ProcessDetail,
    Rebate,
    RebateData,
    RebateDetail,
    RebatePageQuery,
} from './merchantRebateRules';

// ==================== 订单管理 ====================
export { orderApi, partnerOrderApi } from './order';
export type {
    Order,
    OrderData,
    OrderListQuery, OrgTreeNode as OrderOrgTreeNode, OrderProduct, PartnerOrder,
    PartnerOrderCheckCreditCodeData,
    PartnerOrderCheckCreditCodeResult,
    PartnerOrderCheckNameData,
    PartnerOrderCheckNameResult,
    PartnerOrderCompanyCheckData,
    PartnerOrderCompanyCheckResult,
    PartnerOrderDetail,
    PartnerOrderDetailQuery,
    PartnerOrderImportData,
    PartnerOrderListQuery, OrgTreeQuery as PartnerOrderOrgTreeQuery, PartnerOrderReviewData,
    PartnerOrderStatistics,
    PartnerOrderSubmitData,
} from './order';

// ==================== 订单详情 ====================
export { orderDetailApi } from './orderDetail';
export type { EnumItem as OrderDetailEnumItem, OrderDetail as OrderDetailItem, OrderDetailListQuery } from './orderDetail';

// ==================== 订购工单 ====================
export { orderWorkApi } from './orderWork';
export type {
    ListWorkOrderQuery,
    OpenerCheckParams,
    PayeerCheckParams,
    WorkOrder,
    WorkOrderDetail,
    WorkOrderDetailQuery,
    WorkOrderRecord,
    WorkOrderRecordQuery,
    WorkOrderStatusEnum,
} from './orderWork';

// ==================== 硬件发货 ====================
export { hardwareShipmentApi } from './hardwareShipment';
export type {
    CreateHardwareShipmentData, HardwareShipment, HardwareShipmentDetailQuery,
    HardwareShipmentInfoQuery, HardwareShipmentListQuery, ShipmentListItem, ShipmentMethod, ShipmentStatus,
} from './hardwareShipment';

// ==================== 合作伙伴 ====================
export { partnerApi } from './partner';
export type {
    Partner,
    PartnerCount,
    PartnerDetail,
    PartnerDetailQuery,
    PartnerListQuery,
    PaymentMethod,
    PaymentMethodsQuery,
} from './partner';

// ==================== 支付配置 ====================
export { paymentApi, paymentOperationApi } from './payment';
export type {
    BankTransferAuditData,
    ChannelSortData,
    ContinuePaymentData,
    CorporationPaymentConfig,
    CorporationPaymentQuery,
    CreatePaymentData,
    PayChannel,
    PaymentChannel,
    PaymentConfigData,
    PaymentInfoType,
    PaymentListQuery,
    PaymentMethodItem,
    PaymentMethodQuery,
    PaymentReviewData,
    RemovePaymentChannelData,
    SaveCorporationPaymentData,
} from './payment';

// ==================== 商品分类 ====================
export { productClassifyApi } from './productClassify';
export type {
    EnumItem,
    ProductClassify,
    ProductClassifyData,
    ProductClassifyPageQuery,
} from './productClassify';

// ==================== 产品实例 ====================
export { productInstanceApi } from './productInstance';
export type {
    ProductInstance,
    ProductInstanceData,
    ProductInstanceDetail,
    ProductInstancePageQuery,
} from './productInstance';

// ==================== 产品类型 ====================
export { productTypeApi } from './productType';
export type {
    ProductType,
    ProductTypeData,
    ProductTypeDetail,
    ProductTypePageQuery,
} from './productType';

// ==================== 基础码表查询 ====================
export { queryCodeApi } from './queryCode';
export type { CodeOption } from './queryCode';

// ==================== 结果查询 ====================
export { resultQueryApi } from './resultQuery';
export type {
    DownloadFileQuery,
    FileDownloadInfo,
} from './resultQuery';

// ==================== 租户管理 ====================
export { tenantApi } from './tenant';
export type {
    Corporation,
    CorporationDetail,
    CorporationListQuery,
    CorporationSimple,
    CreateCorporationData, ProductAuthData,
    ShopPageQuery, Customer as TenantCustomer,
    Order as TenantOrder,
    Product as TenantProduct, UpdateCorporationData,
} from './tenant';

// ==================== 个人线索 ====================
export { personalLeadApi } from './personalLead';
export type { PersonalLeadStatistics } from './personalLead';

// 导出 API 辅助工具
export * from './helpers';

/**
 * 统一导出对象（保持向后兼容）
 * 兼容原有的 salesApi 使用方式
 */
const salesApi = {
  // 原有模块
  order: orderApi,
  partner: partnerApi,
  partnerOrder: partnerOrderApi,
  customer: customerApi,
  approval: approvalApi,
  brand: brandApi,
  employee: employeeApi,
  contract: contractApi,
  customerManagement: customerManagementApi,
  file: fileApi,
  
  // 新增模块
  authorization: authorizationApi,
  common: commonApi,
  invoice: invoiceApi,
  liquidationRecords: liquidationRecordsApi,
  liquidationRules: liquidationRulesApi,
  merchantRebateRules: merchantRebateRulesApi,
  orderWork: orderWorkApi,
  payment: paymentApi,
  paymentOperation: paymentOperationApi,
  productClassify: productClassifyApi,
  productInstance: productInstanceApi,
  productType: productTypeApi,
  queryCode: queryCodeApi,
  resultQuery: resultQueryApi,
  tenant: tenantApi,
  todo: todoApi,
  clue: clueApi,
};

export default salesApi;

