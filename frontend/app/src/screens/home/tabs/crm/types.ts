/**
 * CRM 菜单项类型定义
 */
export type MenuRouteName =
  | 'BrandList'
  | 'ReceiptDetail'
  | 'Customer'
  | 'ClueMain'
  | 'ClueOriginList'
  | 'ClueOcean'
  | 'ApprovalWorkbenchList'
  | 'ProductClassifyList'
  | 'ProductTypeList'
  | 'ProductInstanceList'
  | 'InvoiceList'
  | 'OrderWorkList'
  | 'OrderDetailList'
  | 'OrderAuthorizationList'
  | 'TenantMainList'
  | 'TenantShopList'
  | 'OrderManagementList'
  | 'HardwareShipmentList'
  | 'PlanManagementList'
  | 'ContractManagementList'
  | 'OpportunityList'
  | 'LiquidationRecordsList'
  | 'LiquidationRulesList'
  | 'MerchantRebateRulesList'
  | 'ResultQueryList';

/**
 * 菜单项类型定义
 */
export interface MenuItem {
  id: string;
  title: string;
  iconName: string;
  iconType: string;
  iconColor: string;
  path?: MenuRouteName;
  onPress?: () => void;
}

