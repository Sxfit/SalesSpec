import { Provider } from '@ant-design/react-native';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { lazy, Suspense } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LoadingProvider from '../components/loading';
import { logger } from '../utils/logger';

import {
    createNavigationContainerRef,
    NavigationAction,
    NavigationState,
    StackActions,
    useNavigation as useRNNavigation,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemeProvider } from '@rneui/themed';
import { fxxkTheme } from '../theme/rneuiTheme';

// 立即加载的关键屏幕
import LoadingFallback, { withSuspense } from '../components/LoadingFallback';
import SplashScreen from '../screens/common/SplashScreen';
import HomeTabs from '../screens/home';
// RightBrandFilter 是 navigator 配置对象，内部已处理 Provider 和懒加载
// import RightBrandFilter from '../screens/crm/brand/filter';

// 懒加载的屏幕组件 - 提升初始加载性能
const LoginScreen = lazy(() => import('../screens/user/Login'));
const TodoScreen = lazy(() => import('../screens/todo'));
const TodoDetailScreen = lazy(() => import('../screens/todo/detail'));
const NotifyListScreen = lazy(() => import('../screens/user/notify/list'));
const NotifyDetailScreen = lazy(() => import('../screens/user/notify/detail'));
const MyTodoListScreen = lazy(() => import('../screens/user/todo/list'));
const MyTaskListScreen = lazy(() => import('../screens/user/task/list'));
const MyOverdueTaskListScreen = lazy(() => import('../screens/user/task/overdue/list'));
const BrandDetailScreen = lazy(() => import('../screens/crm/brand/detail'));
const CustomerDetailScreen = lazy(() => import('../screens/crm/customer/detail'));
const CustomerFormScreen = lazy(() => import('../screens/crm/customer/form'));
const Setting = lazy(() => import('../screens/common/Setting'));
const ComponentDemo = lazy(() => import('../screens/common/ComponentDemo'));
const WebView = lazy(() => import('../screens/common/web'));
const CustomerScreen = lazy(() => import('../screens/crm/customer'));
const BrandListScreen = lazy(() => import('../screens/crm/brand/list'));
const BrandFormScreen = lazy(() => import('../screens/crm/brand/form'));
const ReceiptDetailScreen = lazy(() => import('../screens/crm/payment/list'));
const PaymentDetailScreen = lazy(() => import('../screens/crm/payment/detail'));
const ApprovalDetailScreen = lazy(() => import('../screens/crm/approval/detail'));
const ApprovalWorkbenchListScreen = lazy(() => import('../screens/crm/approval/workbench/list'));
const ProductClassifyListScreen = lazy(() => import('../screens/crm/product/classify/list'));
const ProductClassifyDetailScreen = lazy(() => import('../screens/crm/product/classify/detail'));
const ProductClassifyFormScreen = lazy(() => import('../screens/crm/product/classify/form'));
const ProductTypeListScreen = lazy(() => import('../screens/crm/product/type/list'));
const ProductTypeDetailScreen = lazy(() => import('../screens/crm/product/type/detail'));
const ProductTypeFormScreen = lazy(() => import('../screens/crm/product/type/form'));
const ProductInstanceListScreen = lazy(() => import('../screens/crm/product/instance/list'));
const ProductInstanceDetailScreen = lazy(() => import('../screens/crm/product/instance/detail'));
const ProductInstanceFormScreen = lazy(() => import('../screens/crm/product/instance/form'));
const OrderDetailListScreen = lazy(() => import('../screens/crm/order/details/list'));
const InvoiceListScreen = lazy(() => import('../screens/crm/order/invoice/list'));
const OrderWorkListScreen = lazy(() => import('../screens/crm/order/work/list'));
const OrderWorkDetailScreen = lazy(() => import('../screens/crm/order/work/detail'));
const OrderAuthorizationListScreen = lazy(() => import('../screens/crm/order/authorization/list'));
const OrderAuthorizationDetailScreen = lazy(() => import('../screens/crm/order/authorization/detail'));
const OrderAuthorizationFormScreen = lazy(() => import('../screens/crm/order/authorization/form'));
const OrderDetailDetailScreen = lazy(() => import('../screens/crm/order/details/detail'));
const InvoiceDetailScreen = lazy(() => import('../screens/crm/order/invoice/detail'));
const InvoiceFormScreen = lazy(() => import('../screens/crm/order/invoice/form'));
const TenantMainListScreen = lazy(() => import('../screens/crm/tenant/main/list'));
const TenantDetailScreen = lazy(() => import('../screens/crm/tenant/main/detail'));
const TenantPaymentConfigScreen = lazy(() => import('../screens/crm/tenant/main/payment-config'));
const AssociatedTenantListScreen = lazy(() => import('../screens/crm/tenant/main/associated-list'));
const StakeholderListScreen = lazy(() => import('../screens/crm/tenant/main/stakeholder-list'));
const RenewalDetailsScreen = lazy(() => import('../screens/crm/user/authorization/renewal-details'));
const BrandAssociationScreen = lazy(() => import('../screens/crm/customer/brand-association'));
const ContractTemplateSelectorScreen = lazy(() => import('../screens/crm/user/contract/template-selector'));
const ContractSigningDetailScreen = lazy(() => import('../screens/crm/user/contract/signing-detail'));
const TenantUsageDetailScreen = lazy(() => import('../screens/crm/tenant/main/usage-detail'));
const CustomerOrderListScreen = lazy(() => import('../screens/crm/customer/order-list'));
const CollectionListScreen = lazy(() => import('../screens/crm/user/collection/list'));
const CollectionDetailScreen = lazy(() => import('../screens/crm/user/collection/detail'));
const CustomerSelectorScreen = lazy(() => import('../screens/crm/tenant/main/customer-selector'));
const OrderProductSelectorScreen = lazy(() => import('../screens/crm/tenant/main/order-product-selector'));
const TrialProductSelectorScreen = lazy(() => import('../screens/crm/tenant/main/trial-product-selector'));
const CorporationFormScreen = lazy(() => import('../screens/crm/tenant/main/form'));
const ShopDetailScreen = lazy(() => import('../screens/crm/tenant/shop/detail'));
const OrderManagementListScreen = lazy(() => import('../screens/crm/user/order/list'));
const OrderManagementDetailScreen = lazy(() => import('../screens/crm/user/order/detail'));
const OrderPaymentScreen = lazy(() => import('../screens/crm/user/order/payment'));
const OrderPaymentCreateScreen = lazy(() => import('../screens/crm/user/order/payment/create'));
const OrderManagementFormScreen = lazy(() => import('../screens/crm/user/order/form'));
const ProductSelectorScreen = lazy(() => import('../screens/crm/user/order/product-selector'));
const HardwareShipmentListScreen = lazy(() => import('../screens/crm/user/hardware/list'));
const HardwareShipmentDetailScreen = lazy(() => import('../screens/crm/user/hardware/detail'));
// const HardwareShipmentFormScreen = lazy(() => import('../screens/crm/user/hardware/form'));
const PlanManagementListScreen = lazy(() => import('../screens/crm/user/plan/list'));
const PlanManagementDetailScreen = lazy(() => import('../screens/crm/user/plan/detail'));
const PlanManagementFormScreen = lazy(() => import('../screens/crm/user/plan/form'));
const AuthorizationManagementDetailScreen = lazy(() => import('../screens/crm/user/authorization/detail'));
const ContractManagementListScreen = lazy(() => import('../screens/crm/user/contract/list'));
const ContractManagementDetailScreen = lazy(() => import('../screens/crm/user/contract/detail'));
const ContractManagementFormScreen = lazy(() => import('../screens/crm/user/contract/form'));
const ClueOriginListScreen = lazy(() => import('../screens/crm/clue/origin/index'));
const ClueOriginFormScreen = lazy(() => import('../screens/crm/clue/origin/form'));
const ClueOceanScreen = lazy(() => import('../screens/crm/clue/ocean/index'));
const ClueOceanFormScreen = lazy(() => import('../screens/crm/clue/ocean/form'));
const ClueMainScreen = lazy(() => import('../screens/crm/clue/main/index'));
const ClueDetailScreen = lazy(() => import('../screens/crm/clue/main/detail'));
const CluePersonalFormScreen = lazy(() => import('../screens/crm/clue/main/form'));
const LiquidationRecordsListScreen = lazy(() => import('../screens/crm/share/liquidationRecords/list'));
const LiquidationRulesListScreen = lazy(() => import('../screens/crm/share/liquidationRules/list'));
const MerchantRebateRulesListScreen = lazy(() => import('../screens/crm/share/merchantRebateRules/list'));
const ResultQueryListScreen = lazy(() => import('../screens/crm/share/resultQuery/list'));
const LiquidationDetailsListScreen = lazy(() => import('../screens/crm/share/liquidationDetails/list'));
const TenantShopListScreen = lazy(() => import('../screens/crm/tenant/shop/list'));
const OpenCustomerSelectorScreen = lazy(() => import('../screens/crm/tenant/main/open-customer-selector'));
const OpenOrderProductSelectorScreen = lazy(() => import('../screens/crm/tenant/main/open-order-product-selector'));
const OpenProductSelectorScreen = lazy(() => import('../screens/crm/tenant/main/open-product-selector'));
// const TenantShopFormScreen = lazy(() => import('../screens/crm/tenant/shop/form'));
const ChannelStatisticsScreen = lazy(() => import('../screens/clue/channel-statistics/index'));
const FunnelAnalysisScreen = lazy(() => import('../screens/clue/funnel-analysis/index'));
const OpportunityListScreen = lazy(() => import('../screens/crm/opportunity/index'));
const OpportunityDetailScreen = lazy(() => import('../screens/crm/opportunity/detail'));

export interface RootStackParamList extends Record<string, object | undefined> {
  SplashScreen: undefined;
  HomeTabs: undefined;
  Login: undefined;
  Todo: undefined;
  TodoDetail: { todoId?: string | number; id?: string | number } | undefined;
  NotifyList: undefined;
  NotifyDetail: { item?: import('../api/notify').NotifyItem } | undefined;
  MyTodoList: undefined;
  MyTaskList: undefined;
  MyOverdueTaskList: undefined;
  Brand: undefined;
  BrandList: undefined;
  BrandDetail: { brandId?: string; } | undefined;
  BrandForm: { brandId?: string; onSuccess?: () => void } | undefined;
  Customer: undefined;
  CustomerDetail: { customerId?: string; id?: string } | undefined;
  CustomerForm: { customerId?: string; onSuccess?: () => void } | undefined;
  ReceiptDetail: undefined;
  Setting: undefined;
  ComponentDemo: undefined;
  WebView: { url: string; title?: string };
  ProductClassifyDetail: { classifyId?: string; id?: string } | undefined;
  ProductClassifyForm: { classifyId?: string; onSuccess?: () => void } | undefined;
  ProductTypeList: undefined;
  ProductTypeDetail: { typeId?: string; id?: string } | undefined;
  ProductTypeForm: { typeId?: string; onSuccess?: () => void } | undefined;
  ProductInstanceList: undefined;
  ProductInstanceDetail: { instanceId?: string; id?: string } | undefined;
  ProductInstanceForm: { instanceId?: string; onSuccess?: () => void } | undefined;
  OrderDetailList: undefined;
  OrderDetailDetail: { orderId?: string; id?: string; orderDetail?: any } | undefined;
  InvoiceList: undefined;
  InvoiceDetail: { invoiceId?: string; id?: string; invoice?: any } | undefined;
  OrderWorkList: undefined;
  OrderWorkDetail: { workOrderId?: string; id?: string } | undefined;
  TenantMainList: undefined;
  TenantDetail: { corporationId?: string; id?: string } | undefined;
  TenantPaymentConfig: { corporationId?: string; id?: string } | undefined;
  AssociatedTenantList: { customerId?: string; customerName?: string; corporationId?: string } | undefined;
  StakeholderList: { corporationId?: string; id?: string } | undefined;
  RenewalDetails: {
    productCode?: string;
    instanceCode?: string;
    principalType?: string;
    tenantId?: number;
    quotaBindIds?: Array<{ quotaBindId?: string }>;
    authRecords?: Array<{ authPrincipalType?: string; authTenantId?: number }>;
  } | undefined;
  BrandAssociation: { customerId?: string; id?: string; customerName?: string } | undefined;
  ContractTemplateSelector: { onSelect?: (template: any) => void } | undefined;
  ContractSigningDetail: { contractId?: string; id?: string; signingStatus?: string } | undefined;
  TenantUsageDetail: { corporationId?: string; id?: string; customerId?: string } | undefined;
  CustomerSelector: { isTest?: boolean; isTrial?: boolean; onSelect?: (customer: any) => void } | undefined;
  OrderProductSelector: { onSelect?: (orderData: any) => void } | undefined;
  CorporationForm: {
    customerId?: string;
    customer?: unknown;
    orderId?: string;
    orderNo?: string;
    order?: unknown;
    products?: unknown[];
    isTest?: boolean;
    isTrial?: boolean;
    onSuccess?: () => void;
  } | undefined;
  OrderManagementList: undefined;
  OrderManagementDetail: { orderId?: string; id?: string } | undefined;
  OrderManagementCreate: { onSuccess?: () => void } | undefined;
  OrderManagementEdit: { orderId?: string; id?: string; onSuccess?: () => void } | undefined;
  ProductSelector: {
    orderType?: number;
    currency?: string;
    applyArea?: string;
    onSelect?: (products: any[]) => void;
  } | undefined;
  HardwareShipmentList: undefined;
  HardwareShipmentDetail: { shipmentId?: string; id?: string } | undefined;
  // HardwareShipmentCreate: { orderId?: string; onSuccess?: () => void } | undefined;
  ClueMain: undefined;
  ClueOcean: undefined;
  ClueDetail: {
    clueId?: string;
    id?: string;
    clue?: import('../api/clue').CluePersonal;
  };
  CluePersonalForm: { clueId?: string; clue?: any; onSuccess?: () => void } | undefined;
  ClueOriginForm: { originId?: string; origin?: any; onSuccess?: () => void } | undefined;
  LiquidationRecordsList: undefined;
  LiquidationRulesList: undefined;
  MerchantRebateRulesList: undefined;
  ResultQueryList: undefined;
  LiquidationDetails: { executeRecordId?: string; id?: string } | undefined;
  OrderAuthorizationDetail: { authorizationRequestId?: string; id?: string; authorizationRequest?: any } | undefined;
  OrderAuthorizationCreate: { onSuccess?: () => void } | undefined;
  CollectionList: { orderNo?: string } | undefined;
  CollectionDetail: { id: string | number } | undefined;
  TenantShopList: undefined;
  ShopDetail: { shopId?: string; id?: string; shop?: any } | undefined;
  FunnelAnalysis: undefined;
  OpportunityList: undefined;
  OpportunityDetail: { opportunityId?: string; id?: string } | undefined;
}

const RootStack = createNativeStackNavigator({
  screenLayout: ({ children }) => (
    <Suspense fallback={<LoadingFallback />}>
      {children}
    </Suspense>
  ),
  screens: {
    SplashScreen: {
      options: {
        headerShown: false,
        // 启动屏不需要动画
        animation: 'none',
      },
      screen: SplashScreen,
    },
    HomeTabs: {
      options: {
        headerShown: false,
        // 主屏幕不需要返回动画
        animation: 'fade',
        // 冻结未激活的标签页以提升性能
        freezeOnBlur: true,
      },
      screen: HomeTabs,
    },
    Login: {
      screen: withSuspense(LoginScreen),
      options: {
        title: '登录',
        headerShown: true,
      },
    },
    Todo: {
      screen: withSuspense(TodoScreen),
      options: {
        title: '待办',
      },
    },
    NotifyList: {
      screen: withSuspense(NotifyListScreen),
      options: {
        title: '我的通知',
      },
    },
    NotifyDetail: {
      screen: withSuspense(NotifyDetailScreen),
      options: {
        title: '通知详情',
      },
    },
    MyTodoList: {
      screen: withSuspense(MyTodoListScreen),
      options: {
        title: '我的待办',
      },
    },
    MyTaskList: {
      screen: withSuspense(MyTaskListScreen),
      options: {
        title: '我负责的任务',
      },
    },
    MyOverdueTaskList: {
      screen: withSuspense(MyOverdueTaskListScreen),
      options: {
        title: '我逾期的任务',
      },
    },
    Customer: {
      screen: withSuspense(CustomerScreen),
      options: {
        title: '客户',
      },
    },
    CustomerDetail: {
      screen: withSuspense(CustomerDetailScreen),
      options: {
        title: '客户详情',
      },
    },
    CustomerForm: {
      screen: withSuspense(CustomerFormScreen),
      options: {
        title: '客户',
      },
    },
    BrandList: {
      screen: withSuspense(BrandListScreen),
      options: {
        title: '品牌',
      },
    },
    BrandDetail: {
      screen: withSuspense(BrandDetailScreen),
      options: {
        title: '品牌详情',
      },
    },
    ApprovalDetail: {
      screen: withSuspense(ApprovalDetailScreen),
      options: {
        title: '审批详情',
      },
    },
    ApprovalWorkbenchList: {
      screen: withSuspense(ApprovalWorkbenchListScreen),
      options: {
        title: '审批工作台',
      },
    },
    TodoDetail: {
      screen: withSuspense(TodoDetailScreen),
      options: {
        title: '待办详情',
      },
    },
    BrandForm: {
      screen: withSuspense(BrandFormScreen),
      options: {
        title: '品牌',
      },
    },
    Setting: {
      screen: withSuspense(Setting),
      options: {
        title: '设置',
      },
    },
    ComponentDemo: {
      screen: withSuspense(ComponentDemo),
      options: {
        title: '组件库演示',
      },
    },
    ProductClassifyList: {
      screen: withSuspense(ProductClassifyListScreen),
      options: {
        title: '产品分类',
      },
    },
    ProductClassifyDetail: {
      screen: withSuspense(ProductClassifyDetailScreen),
      options: {
        title: '产品分类详情',
      },
    },
    ProductClassifyForm: {
      screen: withSuspense(ProductClassifyFormScreen),
      options: {
        title: '产品分类',
      },
    },
    ProductTypeList: {
      screen: withSuspense(ProductTypeListScreen),
      options: {
        title: '产品类型',
      },
    },
    ProductTypeDetail: {
      screen: withSuspense(ProductTypeDetailScreen),
      options: {
        title: '产品类型详情',
      },
    },
    ProductTypeForm: {
      screen: withSuspense(ProductTypeFormScreen),
      options: {
        title: '产品类型',
      },
    },
    ProductInstanceList: {
      screen: withSuspense(ProductInstanceListScreen),
      options: {
        title: '产品管理',
      },
    },
    ProductInstanceDetail: {
      screen: withSuspense(ProductInstanceDetailScreen),
      options: {
        title: '产品详情',
      },
    },
    ProductInstanceForm: {
      screen: withSuspense(ProductInstanceFormScreen),
      options: {
        title: '产品管理',
      },
    },
    OrderDetailList: {
      screen: withSuspense(OrderDetailListScreen),
      options: {
        title: '订单详情',
      },
    },
    InvoiceList: {
      screen: withSuspense(InvoiceListScreen),
      options: {
        title: '发票管理',
      },
    },
    OrderWorkList: {
      screen: withSuspense(OrderWorkListScreen),
      options: {
        title: '订单工作',
      },
    },
    OrderWorkDetail: {
      screen: withSuspense(OrderWorkDetailScreen),
      options: {
        title: '工单详情',
      },
    },
    OrderAuthorizationList: {
      screen: withSuspense(OrderAuthorizationListScreen),
      options: {
        title: '授权管理',
      },
    },
    OrderAuthorizationDetail: {
      screen: withSuspense(OrderAuthorizationDetailScreen),
      options: {
        title: '授权申请详情',
      },
    },
    OrderAuthorizationCreate: {
      screen: withSuspense(OrderAuthorizationFormScreen),
      options: {
        title: '申请自建租户',
      },
    },
    OrderDetailDetail: {
      screen: withSuspense(OrderDetailDetailScreen),
      options: {
        title: '订单详情',
      },
    },
    InvoiceDetail: {
      screen: withSuspense(InvoiceDetailScreen),
      options: {
        title: '发票详情',
      },
    },
    InvoiceCreate: {
      screen: withSuspense(InvoiceFormScreen),
      options: {
        title: '创建发票申请',
      },
    },
    TenantMainList: {
      screen: withSuspense(TenantMainListScreen),
      options: {
        title: '租户列表',
      },
    },
    TenantDetail: {
      screen: withSuspense(TenantDetailScreen),
      options: {
        title: '租户详情',
      },
    },
    OpenProductSelector: {
      screen: withSuspense(OpenProductSelectorScreen),
      options: {
        title: '选择商品',
      },
    },
    TenantPaymentConfig: {
      screen: withSuspense(TenantPaymentConfigScreen),
      options: {
        title: '支付渠道配置',
      },
    },
    AssociatedTenantList: {
      screen: withSuspense(AssociatedTenantListScreen),
      options: {
        title: '关联租户',
      },
    },
    StakeholderList: {
      screen: withSuspense(StakeholderListScreen),
      options: {
        title: '干系人管理',
      },
    },
    RenewalDetails: {
      screen: withSuspense(RenewalDetailsScreen),
      options: {
        title: '续费详情',
      },
    },
    BrandAssociation: {
      screen: withSuspense(BrandAssociationScreen),
      options: {
        title: '品牌关联',
      },
    },
    ContractTemplateSelector: {
      screen: withSuspense(ContractTemplateSelectorScreen),
      options: {
        title: '选择合同模板',
      },
    },
    ContractSigningDetail: {
      screen: withSuspense(ContractSigningDetailScreen),
      options: {
        title: '签署详情',
      },
    },
    TenantUsageDetail: {
      screen: withSuspense(TenantUsageDetailScreen),
      options: {
        title: '使用详情',
      },
    },
    CustomerOrderList: {
      screen: withSuspense(CustomerOrderListScreen),
      options: {
        title: '订单列表',
      },
    },
    CustomerSelector: {
      screen: withSuspense(CustomerSelectorScreen),
      options: {
        title: '选择客户',
      },
    },
    OrderProductSelector: {
      screen: withSuspense(OrderProductSelectorScreen),
      options: {
        title: '选择订单',
      },
    },
    TrialProductSelector: {
      screen: withSuspense(TrialProductSelectorScreen),
      options: {
        title: '选择试用商品',
      },
    },
    CorporationForm: {
      screen: withSuspense(CorporationFormScreen),
      options: {
        title: '创建租户',
      },
    },
    OpenCustomerSelector: {
      screen: withSuspense(OpenCustomerSelectorScreen),
      options: {
        title: '选择客户',
      },
    },
    OpenOrderProductSelector: {
      screen: withSuspense(OpenOrderProductSelectorScreen),
      options: {
        title: '选择订单',
      },
    },
    TenantShopList: {
      screen: withSuspense(TenantShopListScreen),
      options: {
        title: '门店列表',
      },
    },
    ShopDetail: {
      screen: withSuspense(ShopDetailScreen),
      options: {
        title: '门店详情',
      },
    },
    OrderManagementList: {
      screen: withSuspense(OrderManagementListScreen),
      options: {
        title: '订单管理',
      },
    },
    OrderManagementDetail: {
      screen: withSuspense(OrderManagementDetailScreen),
      options: {
        title: '订单详情',
      },
    },
    OrderManagementCreate: {
      screen: withSuspense(OrderManagementFormScreen),
      options: {
        title: '创建订单',
      },
    },
    OrderManagementEdit: {
      screen: withSuspense(OrderManagementFormScreen),
      options: {
        title: '编辑订单',
      },
    },
    ProductSelector: {
      screen: withSuspense(ProductSelectorScreen),
      options: {
        title: '选择商品',
      },
    },
    OrderPayment: {
      screen: withSuspense(OrderPaymentScreen),
      options: {
        title: '订单收款',
      },
    },
    OrderPaymentCreate: {
      screen: withSuspense(OrderPaymentCreateScreen),
      options: {
        title: '发起收款',
      },
    },
    HardwareShipmentList: {
      screen: withSuspense(HardwareShipmentListScreen),
      options: {
        title: '硬件发货',
      },
    },
    HardwareShipmentDetail: {
      screen: withSuspense(HardwareShipmentDetailScreen),
      options: {
        title: '发货详情',
      },
    },
    // HardwareShipmentCreate: {
    //   screen: withSuspense(HardwareShipmentFormScreen),
    //   options: {
    //     title: '创建发货单',
    //   },
    // },
    PlanManagementList: {
      screen: withSuspense(PlanManagementListScreen),
      options: {
        title: '套餐管理',
      },
    },
    PlanManagementDetail: {
      screen: withSuspense(PlanManagementDetailScreen),
      options: {
        title: '套餐详情',
      },
    },
    PlanManagementCreate: {
      screen: withSuspense(PlanManagementFormScreen),
      options: {
        title: '创建套餐',
      },
    },
    PlanManagementEdit: {
      screen: withSuspense(PlanManagementFormScreen),
      options: {
        title: '编辑套餐',
      },
    },
    ContractManagementList: {
      screen: withSuspense(ContractManagementListScreen),
      options: {
        title: '合同管理',
      },
    },
    ContractManagementDetail: {
      screen: withSuspense(ContractManagementDetailScreen),
      options: {
        title: '合同详情',
      },
    },
    ContractManagementCreate: {
      screen: withSuspense(ContractManagementFormScreen),
      options: {
        title: '创建合同',
      },
    },
    ContractManagementForm: {
      screen: withSuspense(ContractManagementFormScreen),
      options: {
        title: '编辑合同',
      },
    },
    ClueOriginList: {
      screen: withSuspense(ClueOriginListScreen),
      options: {
        title: '线索来源',
      },
    },
    ClueOriginForm: {
      screen: withSuspense(ClueOriginFormScreen),
      options: {
        title: '线索来源表单',
      },
    },
    ClueMain: {
      screen: withSuspense(ClueMainScreen),
      options: {
        title: '线索管理',
      },
    },
    ClueDetail: {
      screen: withSuspense(ClueDetailScreen),
      options: {
        title: '线索详情',
      },
    },
    CluePersonalForm: {
      screen: withSuspense(CluePersonalFormScreen),
      options: {
        title: '线索表单',
      },
    },
    ClueOcean: {
      screen: withSuspense(ClueOceanScreen),
      options: {
        title: '线索公海',
      },
    },
    ClueOceanForm: {
      screen: withSuspense(ClueOceanFormScreen),
      options: {
        title: '线索公海',
      },
    },
    LiquidationRecordsList: {
      screen: withSuspense(LiquidationRecordsListScreen),
      options: {
        title: '清算记录',
      },
    },
    LiquidationRulesList: {
      screen: withSuspense(LiquidationRulesListScreen),
      options: {
        title: '清算规则',
      },
    },
    MerchantRebateRulesList: {
      screen: withSuspense(MerchantRebateRulesListScreen),
      options: {
        title: '商户返利规则',
      },
    },
    ResultQueryList: {
      screen: withSuspense(ResultQueryListScreen),
      options: {
        title: '结果查询',
      },
    },
    LiquidationDetails: {
      screen: withSuspense(LiquidationDetailsListScreen),
      options: {
        title: '清算详情',
      },
    },
    AuthorizationManagementDetail: {
      screen: withSuspense(AuthorizationManagementDetailScreen),
      options: {
        title: '授权详情',
      },
    },
    CollectionList: {
      screen: withSuspense(CollectionListScreen),
      options: {
        title: '收款详情',
      },
    },
    CollectionDetail: {
      screen: withSuspense(CollectionDetailScreen),
      options: {
        title: '收款详情',
      },
    },
    ReceiptDetail: {
      screen: withSuspense(ReceiptDetailScreen),
      options: {
        title: '收款明细',
      },
    },
    PaymentDetail: {
      screen: withSuspense(PaymentDetailScreen),
      options: {
        title: '收款明细详情',
      },
    },
    WebView: {
      screen: withSuspense(WebView),
    },
    FunnelAnalysis: {
      screen: withSuspense(FunnelAnalysisScreen),
      options: {
        title: '销售漏斗分析',
      },
    },
    OpportunityList: {
      screen: withSuspense(OpportunityListScreen),
      options: {
        title: '机会管理',
      },
    },
    OpportunityDetail: {
      screen: withSuspense(OpportunityDetailScreen),
      options: {
        title: '机会详情',
      },
    },
  },
  screenOptions: {
    headerTransparent: true,
    contentStyle: {
      backgroundColor: 'transparent',
    },
    // 全局启用原生屏幕优化
    freezeOnBlur: false, // 默认关闭，在需要的屏幕单独开启
    // 使用原生动画以获得更好的性能
    animation: 'default',
    // 启用手势返回
    gestureEnabled: true,
    // 全屏手势
    fullScreenGestureEnabled: true,
  },
  groups: {},
});

const Pages = createStaticNavigation(RootStack);

export const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

/**
 * 导航性能监控
 * 记录导航状态变化和性能指标
 */
const onStateChange = (): void => {
  const currentRoute = navigationRef.getCurrentRoute();
  if (currentRoute) {
    logger.debug('Navigation:', currentRoute.name, currentRoute.params);
    // TODO: 生产环境可以上报导航埋点
  }
};

/**
 * 导航准备完成回调
 */
const onReady = (): void => {
  logger.debug('Navigation ready');
};

function Navigation() {
  return (
    <SafeAreaProvider>
      <ThemeProvider theme={fxxkTheme}>
        <LoadingProvider>
          <Provider>
            <GestureHandlerRootView className="flex-1" style={{ flex: 1 }}>
              <Pages ref={navigationRef} onReady={onReady} onStateChange={onStateChange} />
            </GestureHandlerRootView>
          </Provider>
        </LoadingProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList { }
  }
}

// ==================== 导航辅助函数 ====================

/**
 * 检查导航是否就绪
 */
function checkNavigationReady(): boolean {
  if (!navigationRef.isReady()) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'navigation/index.tsx:checkNavigationReady',
        message: 'Navigation not ready, skip',
        data: {},
        timestamp: Date.now(),
        sessionId: 'debug-session',
        hypothesisId: 'H1',
      }),
    }).catch(() => {});
    // #endregion
    logger.warn('Navigation not ready');
    return false;
  }
  return true;
}

/**
 * 安全执行导航操作
 * @param operation - 导航操作函数
 * @param errorMessage - 错误消息（默认: 'Navigation error'）
 */
function safeNavigate(
  operation: () => void,
  errorMessage = 'Navigation error',
): void {
  if (!checkNavigationReady()) {
    return;
  }

  try {
    operation();
  } catch (error) {
    logger.error(errorMessage, error);
    // 生产环境可以上报导航错误
  }
}

// ==================== 导航函数 ====================

/**
 * 导航到指定路由（改进类型安全）
 */
export function navigate<RouteName extends keyof RootStackParamList>(
  ...args: RootStackParamList[RouteName] extends undefined
    ? [name: RouteName] | [name: RouteName, params?: RootStackParamList[RouteName]]
    : [name: RouteName, params: RootStackParamList[RouteName]]
): void {
  const [name, params] = args;

  safeNavigate(
    () => {
      // createNavigationContainerRef 的 navigate 签名与泛型推导在 RN v7 静态导航下不够友好
      // 使用类型断言解决类型推导问题
      if (params !== undefined) {
        navigationRef.navigate({ name, params } as never);
      } else {
        navigationRef.navigate({ name } as never);
      }
    },
    `Navigate to ${String(name)} error`,
  );
}

const RESET_RETRY_DELAY_MS = 100;
const RESET_MAX_RETRIES = 60;

/**
 * 重置导航栈
 * 若导航未就绪则延迟重试，避免 Splash 等启动时调用 reset 被静默忽略导致无法进入登录页
 */
export function reset(
  options: {
    index: number;
    routes: Array<{
      name: keyof RootStackParamList;
      params?: RootStackParamList[keyof RootStackParamList];
    }>;
  },
  retryCount = 0,
): void {
  // #region agent log
  const routeNames = options.routes.map(r => r.name).join(',');
  fetch('http://127.0.0.1:7243/ingest/81a29663-5a84-46b1-bbf2-b7a0c2c599c1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'navigation/index.tsx:reset',
      message: 'reset called',
      data: { routeNames, isReady: navigationRef.isReady(), retryCount },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      hypothesisId: 'H1',
    }),
  }).catch(() => {});
  // #endregion
  if (!navigationRef.isReady()) {
    if (retryCount < RESET_MAX_RETRIES) {
      setTimeout(() => reset(options, retryCount + 1), RESET_RETRY_DELAY_MS);
    }
    return;
  }
  try {
    navigationRef.reset(options as never);
  } catch (error) {
    logger.error('Reset navigation error', error);
  }
}

/**
 * 分发导航动作
 */
export function dispatch(
  action: NavigationAction | ((state: NavigationState) => NavigationAction),
): void {
  safeNavigate(
    () => {
      navigationRef.dispatch(action);
    },
    'Dispatch navigation error',
  );
}

/**
 * 推入新屏幕到导航栈（改进类型安全）
 */
export function push<RouteName extends keyof RootStackParamList>(
  ...args: RootStackParamList[RouteName] extends undefined
    ? [name: RouteName] | [name: RouteName, params?: RootStackParamList[RouteName]]
    : [name: RouteName, params: RootStackParamList[RouteName]]
): void {
  const [name, params] = args;

  safeNavigate(
    () => {
      navigationRef.dispatch(StackActions.push(name as never, params as never));
    },
    `Push to ${String(name)} error`,
  );
}

/**
 * 返回上一屏
 */
export function goBack(): void {
  if (!checkNavigationReady()) {
    return;
  }

  if (!navigationRef.canGoBack()) {
    logger.warn('Cannot go back');
    return;
  }

  safeNavigate(
    () => {
      navigationRef.goBack();
    },
    'Go back error',
  );
}

/**
 * 获取当前路由信息
 */
export function getCurrentRoute() {
  if (!navigationRef.isReady()) {
    return null;
  }
  return navigationRef.getCurrentRoute();
}

/**
 * 获取导航状态
 */
export function getNavigationState() {
  if (!navigationRef.isReady()) {
    return null;
  }
  return navigationRef.getState();
}

/**
 * 替换当前屏幕（改进类型安全）
 */
export function replace<RouteName extends keyof RootStackParamList>(
  ...args: RootStackParamList[RouteName] extends undefined
    ? [name: RouteName] | [name: RouteName, params?: RootStackParamList[RouteName]]
    : [name: RouteName, params: RootStackParamList[RouteName]]
): void {
  const [name, params] = args;

  safeNavigate(
    () => {
      navigationRef.dispatch(
        StackActions.replace(name as never, params as never),
      );
    },
    `Replace with ${String(name)} error`,
  );
}

/**
 * 弹出到导航栈顶层
 */
export function popToTop(): void {
  safeNavigate(
    () => {
      navigationRef.dispatch(StackActions.popToTop());
    },
    'Pop to top error',
  );
}

/**
 * 弹出指定数量的屏幕
 */
export function pop(count = 1): void {
  safeNavigate(
    () => {
      navigationRef.dispatch(StackActions.pop(count));
    },
    `Pop ${count} screen(s) error`,
  );
}

/**
 * 检查是否在特定路由上
 */
export function isOnRoute(routeName: keyof RootStackParamList): boolean {
  const currentRoute = getCurrentRoute();
  return currentRoute?.name === routeName;
}

/**
 * 获取导航栈深度
 */
export function getStackDepth(): number {
  const state = getNavigationState();
  return state?.routes?.length || 0;
}

/**
 * 批量导航操作（减少重复渲染）
 */
export function batchNavigate(operations: Array<() => void>): void {
  if (!checkNavigationReady()) {
    return;
  }

  try {
    operations.forEach((operation) => operation());
  } catch (error) {
    logger.error('Batch navigation error:', error);
  }
}

/**
 * 类型安全的导航 Hook
 * 提供类型推断的导航对象
 */
export function useAppNavigation(): NativeStackNavigationProp<RootStackParamList> {
  return useRNNavigation<NativeStackNavigationProp<RootStackParamList>>();
}

export default Navigation;