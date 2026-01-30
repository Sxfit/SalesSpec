/**
 * 订单管理表单页面（创建/编辑）
 * 提供订单的创建和编辑功能
 * 支持多步骤创建流程：基本信息 -> 商品选择 -> 订单确认 -> 提交
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import { Formik } from 'formik';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi } from '../../../../api/common';
import { employeeApi, type Organization } from '../../../../api/employee';
import { orderApi, partnerOrderApi, type OrderProduct } from '../../../../api/order';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import StepIndicator from '../../../../components/ui/StepIndicator';
import { ConfirmDialog, UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors, spacing } from '../../../../theme';
import { UserInfo } from '../../../../types/api';
import { formatAmount, getCountryList, getCountryName } from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface OrderFormRouteParams {
  orderId?: string;
  id?: string;
  onSuccess?: () => void;
}

/**
 * 订单表单数据接口
 */
interface OrderFormData {
  // 基础信息
  orderNo?: string; // 订单号（系统自动生成）
  
  // 销售信息（只读）
  salerName?: string; // 所属销售
  salerOrgName?: string; // 归属销售组织
  salerOrgId?: string; // 销售组织ID
  salerId?: string; // 销售ID
  
  // 订单类型和采购方
  orderType?: string; // 订单类型：1-客户采购，2-销售组织采购，3-权益充值
  customerName?: string; // 采购方名称
  customerId?: string; // 采购方ID
  
  // 联系人信息
  contact?: string; // 采购方联系人
  contactEmail?: string; // 采购方联系人邮箱
  contactPhoneArea?: string; // 采购方联系人手机区号
  contactPhone?: string; // 采购方联系人手机
  
  // 甲乙丙方
  partyAName?: string; // 甲方（客户）
  partyBName?: string; // 乙方（产品提供方）
  partyBCode?: string; // 乙方编码
  partyCName?: string; // 丙方（服务商）
  partyCCode?: string; // 丙方编码
  
  // 适用国家地区
  applyArea?: string; // 适用国家地区
  
  // 币种和金额
  currency?: string; // 订单币种
  orderAmount?: number; // 订单金额
  reallyAmount?: number; // 应付金额（含税）
  discountAmount?: number; // 优惠金额
  
  // 付款信息
  paymentMethod?: string; // 付款方式
  paymentRemark?: string; // 付款条款
  
  // 硬件收货信息
  deliveryCountry?: string; // 收货国家
  deliveryAddress?: string; // 收货地址
  receive?: {
    address?: string; // 收货地址详情
  }; // 收货人信息
  receivePhoneArea?: string; // 收货人电话区号
  receivePhone?: string; // 收货人电话
  
  // 商品信息
  products?: OrderProduct[]; // 商品列表
  packageProducts?: PackageProduct[]; // 套餐列表
  
  // 其他
  contractId?: string; // 关联合同ID
  fileUrl?: string[]; // 文件附件
  channel?: number; // 订单来源：1-纷享销客，2-Hubspot，3-合同导入，4-本平台手动创建，5-报价单
  status?: number; // 订单状态：0-待提交，1-待审核，2-执行中，3-已交付，4-已取消
  remark?: string;
}

/**
 * 套餐产品接口
 */
interface PackageProduct {
  productId: string; // 套餐产品ID
  productName: string; // 套餐名称
  productCode: string; // 套餐编码
  applyArea: string; // 适用区域
  currency: string; // 币种
  stdPrice: number; // 标准价格
  minSalePrice: number; // 最低销售价格
  salePrice: number; // 销售价格
  productPrice: number; // 产品价格
  unit: string; // 单位
  quantity: number; // 数量
  payableAmount: number; // 应付金额
  totalAmount: number; // 总金额
  priceInfo?: PriceInfo; // 价格信息
  productType: number; // 产品类型
  reallyAmount: number; // 实际金额（含税）
  taxPrice: string; // 含税价格
  details?: PackageDetail[]; // 套餐明细
}

/**
 * 套餐明细接口
 */
interface PackageDetail {
  productId: string; // 产品ID
  productType: number; // 产品类型
  productCode: string; // 产品编码
  instanceCode: string; // 实例编码
  productName: string; // 产品名称
  unitName: string; // 单位名称
  canOptional: boolean; // 是否可选
  quantity: number; // 数量
  maxQty: number; // 最大数量
  addQuantity: number; // 附加数量
  incrementQuantity: number; // 增量数量
  incrementAmount: number; // 增量金额
  totalQuantity: number; // 总数量
}

/**
 * 价格信息接口
 */
interface PriceInfo {
  directCustomerLowestPrice: number; // 直客最低价
  stampDutyRate: number | null; // 印花税率
  sellingRegion: string; // 销售区域
  directCustomerSuggestedPrice: number; // 直客建议价
  taxRate: number; // 税率
  taxItem: string; // 税目
  taxClassificationCode: string; // 税分类编码
  channelCostPrice: number; // 渠道成本价
  currency: string; // 币种
  stampDutyItem: string | null; // 印花税目
  channelSalePrice: number; // 渠道销售价
  addOnRules?: AddOnRule[]; // 附加规则
}

/**
 * 附加规则接口
 */
interface AddOnRule {
  incrementQuantity: number; // 增量数量
  productInstanceId: string; // 产品实例ID
  productInstanceCode: string; // 产品实例编码
  productInstanceName?: string; // 产品实例名称
  currency: string; // 币种
  incrementAmount: number; // 增量金额
}

/**
 * 订单类型选项
 */
const orderTypeOptions = [
  { label: '客户采购', value: '1' },
  { label: '销售组织采购', value: '2' },
  { label: '权益充值', value: '3' },
];

/**
 * 币种选项（示例，实际应从API获取）
 */
const defaultCurrencyOptions = [
  { label: '人民币 - 人民币 (CNY)', value: 'CNY' },
  { label: '美元 - 美元 (USD)', value: 'USD' },
  { label: '新加坡元 - 新加坡元 (SGD)', value: 'SGD' },
  { label: '港币 - 港币 (HKD)', value: 'HKD' },
];

/**
 * 付款方式选项（示例）
 */
const defaultPaymentMethodOptions = [
  { label: '在线支付', value: 'online', children: [
    { label: '支付宝', value: 'alipay' },
    { label: '微信支付', value: 'wechatpay' },
    { label: '随行支付', value: 'suixingpay' },
    { label: 'ADYEN支付', value: 'adyen' },
  ] },
  { label: '银行转账', value: 'offline', children: [
    { label: '对公转账', value: 'transfer' },
  ] },
];

/**
 * 表单验证规则
 */
const validateForm = (values: OrderFormData) => {
  const errors: Partial<Record<keyof OrderFormData, string>> = {};



  // 订单类型验证
  if (!values.orderType) {
    errors.orderType = '请选择订单类型';
  }

  // 采购方验证
  if (!values.customerId) {
    errors.customerName = '请选择采购方';
  }

  // 联系人验证（邮箱和手机至少填一个）
  if (!values.contactEmail && !values.contactPhone) {
    errors.contactEmail = '联系人邮箱和手机号至少填写一个';
  }

  // 邮箱格式验证
  if (values.contactEmail) {
    const emailRegex = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/;
    if (!emailRegex.test(values.contactEmail)) {
      errors.contactEmail = '请输入有效的邮箱地址';
    }
  }

  // 甲方验证
  if (!values.partyAName?.trim()) {
    errors.partyAName = '请输入甲方（客户）';
  }

  // 乙方验证
  if (!values.partyBName) {
    errors.partyBName = '请选择乙方（产品提供方）';
  }

  // 适用国家地区验证（选择商品前必须选择）
  // 只在选择商品时验证

  // 币种验证
  if (!values.currency) {
    errors.currency = '请选择订单币种';
  }

  // 付款方式验证
  if (!values.paymentMethod) {
    errors.paymentMethod = '请选择付款方式';
  }

  // 付款条款验证
  if (!values.paymentRemark?.trim()) {
    errors.paymentRemark = '请输入付款条款';
  } else if (values.paymentRemark && values.paymentRemark.length > 2000) {
    errors.paymentRemark = '付款条款不能超过2000个字符';
  }

  // 备注验证
  if (values.remark && values.remark.length > 500) {
    errors.remark = '备注不能超过500个字符';
  }

  return errors;
};

/**
 * 获取级联选择器的显示标签
 */
const getCascaderLabel = (
  value: string | string[] | undefined,
  options: typeof defaultPaymentMethodOptions,
): string => {
  if (!value || !Array.isArray(value) || value.length === 0) return '';
  
  const findLabel = (opts: typeof options, path: string[]): string => {
    if (path.length === 0) return '';
    const [first, ...rest] = path;
    const option = opts.find(o => o.value === first);
    if (!option) return '';
    if (rest.length === 0) return option.label;
    if (!option.children) return '';
    return `${option.label} / ${findLabel(option.children as typeof options, rest)}`;
  };
  
  return findLabel(options, value as string[]);
};

/**
 * 订单管理表单页面
 */
export default function OrderManagementFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as OrderFormRouteParams | undefined;
  const orderId = params?.orderId || params?.id;
  const onSuccess = params?.onSuccess;

  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingValues, setPendingValues] = useState<OrderFormData | null>(null);
  const [currentStep, setCurrentStep] = useState(0); // 当前步骤：0-基本信息，1-商品选择，2-订单确认
  
  // 数据状态
  const [currencyOptions, setCurrencyOptions] = useState<typeof defaultCurrencyOptions>(defaultCurrencyOptions);
  const [paymentMethodOptions, setPaymentMethodOptions] = useState<typeof defaultPaymentMethodOptions>(defaultPaymentMethodOptions);
  const [countryAreaOptions, setCountryAreaOptions] = useState<Array<{ label: string; value: string }>>([]); // 乙方（签约主体）选项
  const [countryOptions, setCountryOptions] = useState<Array<{ label: string; value: string }>>([]); // 国家地区选项

  // 只读信息（从当前用户信息获取）
  const [employeeInfo, setEmployeeInfo] = useState<UserInfo | null>(null);

  // 手机区号选项
  const [phoneAreaOptions, setPhoneAreaOptions] = useState<Array<{ label: string; value: string; reg?: string }>>([]);
  const [receivePhoneAreaOptions, setReceivePhoneAreaOptions] = useState<Array<{ label: string; value: string; reg?: string }>>([]);

  // 丙方（服务商）组织树选项
  const [partyCOrgTreeOptions, setPartyCOrgTreeOptions] = useState<Organization[]>([]);
  const [partyCOrgTreePickerVisible, setPartyCOrgTreePickerVisible] = useState(false);

  // 表单初始值
  const [initialValues, setInitialValues] = useState<OrderFormData>({
    orderNo: '', // 订单号，系统自动生成
    salerName: '',
    salerOrgName: '',
    salerOrgId: '',
    salerId: '',
    orderType: '1',
    customerName: '',
    customerId: '',
    contact: '',
    contactEmail: '',
    contactPhoneArea: '',
    contactPhone: '',
    partyAName: '',
    partyBName: '',
    partyBCode: '',
    partyCName: '',
    partyCCode: '',
    applyArea: 'CN', // 默认中国
    currency: 'CNY',
    orderAmount: 0,
    reallyAmount: 0,
    discountAmount: 0,
    paymentMethod: '',
    paymentRemark: '',
    remark: '',
    products: [],
    packageProducts: [],
    // 硬件收货信息
    deliveryCountry: 'CN',
    deliveryAddress: '',
    receive: { address: '' },
    receivePhoneArea: '',
    receivePhone: '',
    // 其他字段
    contractId: '',
    fileUrl: [],
    channel: 4, // 默认本平台手动创建
    status: 1, // 默认待审核
  });

  // 步骤配置
  const steps = useMemo(
    () => [
      { key: 'basic', label: '基本信息' },
      { key: 'products', label: '商品选择' },
      { key: 'confirm', label: '订单确认' },
    ],
    [],
  );

  /**
   * 获取国家地区列表
   */
  const fetchCountryOptions = useMemoizedFn(async () => {
    try {
      const countryList = await getCountryList();
      const options = countryList.map(country => ({
        label: country.text || country.name || '',
        value: country.countryCode || country.code || '',
      }));
      setCountryOptions(options);
    } catch (error) {
      logger.error('获取国家列表失败:', error);
    }
  });

  /**
   * 获取手机区号列表
   */
  const fetchPhoneAreaOptions = useMemoizedFn(async () => {
    try {
      const data = await commonApi.getAllPhoneFormat();
      if (Array.isArray(data)) {
        const options: Array<{ label: string; value: string; reg?: string }> = data.map(item => ({
          label: `+${String(item.internationalPhoneAreaCode)}`,
          value: String(item.internationalPhoneAreaCode),
          reg: String(item.phoneFormatRegular || ''),
        }));
        setPhoneAreaOptions(options);
        setReceivePhoneAreaOptions(options);
      }
    } catch (error) {
      logger.error('获取手机区号列表失败:', error);
    }
  });

  /**
   * 获取当前员工信息
   */
  const fetchEmployeeInfo = useMemoizedFn(async () => {
    try {
      const data = await employeeApi.info();
      if (data) {
        setEmployeeInfo(data);
        // 更新表单初始值
        setInitialValues(prev => ({
          ...prev,
          salerName: data.name || prev.salerName,
          salerOrgName: data.organizationName || prev.salerOrgName,
        }));
      }
    } catch (error) {
      logger.error('获取员工信息失败:', error);
    }
  });

  /**
   * 获取币种列表
   */
  const fetchCurrencyOptions = useMemoizedFn(async () => {
    try {
      const data = await commonApi.listTenantCurrency();
      if (Array.isArray(data)) {
        const options: Array<{ label: string; value: string }> = data.map(item => ({
          label: `${item.text || item.name}`,
          value: item.currencyCode || '',
        }));
        if (options.length > 0) {
          setCurrencyOptions(options);
        }
      }
    } catch (error) {
      logger.error('获取币种列表失败:', error);
    }
  });

  /**
   * 获取签约主体列表（乙方）
   */
  const fetchCountryAreaOptions = useMemoizedFn(async () => {
    // 从用户信息获取销售组织ID
    const orgId = employeeInfo?.organizationId;
    if (!orgId) return;

    try {
      const data = await commonApi.listContractSubject({ orgId });
      if (Array.isArray(data)) {
        const options: Array<{ label: string; value: string }> = data.map(item => ({
          label: item.name || '',
          value: item.id || '',
        }));
        setCountryAreaOptions(options);
      }
    } catch (error) {
      logger.error('获取签约主体列表失败:', error);
    }
  });

  /**
   * 获取丙方（服务商）组织树
   */
  const fetchPartyCOrgTree = useMemoizedFn(async () => {
    try {
      const data = await employeeApi.orgTree({});
      setPartyCOrgTreeOptions(data);
    } catch (error) {
      logger.error('获取丙方组织树失败:', error);
    }
  });

  // 初始化数据
  useMount(() => {
    fetchEmployeeInfo();
    fetchCurrencyOptions();
    fetchCountryOptions();
    fetchPhoneAreaOptions();
    fetchPartyCOrgTree();
  });

  // 当员工信息更新后，获取签约主体列表
  useEffect(() => {
    if (employeeInfo?.organizationId) {
      fetchCountryAreaOptions();
    }
  }, [employeeInfo?.organizationId, fetchCountryAreaOptions]);

  // 设置导航栏
  useLayoutEffect(() => {
    // const headerTitle = orderId ? '编辑订单' : '创建订单';
    navigation.setOptions({
      headerTitle: '',
      headerLeft: () => (
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => {
              if (currentStep > 0) {
                setCurrentStep(currentStep - 1);
              } else {
                goBack();
              }
            }}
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
          <Text className="text-xl font-semibold text-text ml-2">
            {orderId ? '编辑订单' : '创建订单'}
          </Text>
        </View>
      ),
    });
  }, [navigation, orderId, currentStep]);

  /**
   * 获取订单详情
   */
  const fetchOrderDetail = useMemoizedFn(async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      const res = await partnerOrderApi.getDetail({ orderId });
      const detail = res as Record<string, unknown>;
      
      setInitialValues(prev => ({
        ...prev,
        orderNo: detail.orderNo as string || prev.orderNo,
        customerName: detail.customerName as string || '',
        customerId: detail.customerId as string || '',
        orderType: detail.orderType ? String(detail.orderType) : '1',
        contact: detail.contact as string || '',
        contactEmail: detail.contactEmail as string || '',
        contactPhoneArea: detail.contactPhoneArea as string || '',
        contactPhone: detail.contactPhone as string || '',
        partyAName: detail.partyAName as string || '',
        partyBName: detail.partyBName as string || '',
        partyBCode: detail.partyBCode as string || '',
        partyCName: detail.partyCName as string || '',
        partyCCode: detail.partyCCode as string || '',
        applyArea: (detail.applyArea as string) || prev.applyArea,
        currency: detail.currency as string || 'CNY',
        orderAmount: Number(detail.orderAmount) || 0,
        reallyAmount: Number(detail.reallyAmount) || 0,
        discountAmount: Number(detail.discountAmount) || 0,
        paymentMethod: detail.paymentMethod as string || '',
        paymentRemark: detail.paymentRemark as string || '',
        remark: (detail.remark as string) || '',
      }));
    } catch (error) {
      logger.error('获取订单详情失败:', error);
      showToast('获取订单详情失败');
    } finally {
      setLoading(false);
    }
  });

  // 如果是编辑模式，获取订单详情
  useEffect(() => {
    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId, fetchOrderDetail]);

  /**
   * 计算订单金额（包含商品品和套餐）
   */
  const calculateAmounts = useCallback((
    products: OrderProduct[] | undefined,
    packageProducts: PackageProduct[] | undefined,
  ) => {
    if ((!products || products.length === 0) && (!packageProducts || packageProducts.length === 0)) {
      return { orderAmount: 0, reallyAmount: 0, discountAmount: 0 };
    }
    
    let orderAmount = 0;
    let reallyAmount = 0;
    
    // 计算商品金额
    products?.forEach(product => {
      const price = Number(product.salePrice || product.minSalePrice || 0);
      const quantity = Number(product.quantity || 1);
      const amount = price * quantity;
      orderAmount += amount;
      reallyAmount += amount;
    });
    
    // 计算套餐金额
    packageProducts?.forEach(pkg => {
      const price = Number(pkg.salePrice || pkg.productPrice || 0);
      const quantity = Number(pkg.quantity || 1);
      const amount = price * quantity;
      orderAmount += amount;
      reallyAmount += amount;
    });
    
    const discountAmount = orderAmount - reallyAmount;
    
    return { orderAmount, reallyAmount, discountAmount };
  }, []);

  /**
   * 实际提交表单
   */
  const doSubmit = useMemoizedFn(async (values: OrderFormData) => {
    try {
      setLoading(true);

      // 计算金额（包含商品和套餐）
      const { orderAmount, reallyAmount, discountAmount } = calculateAmounts(values.products, values.packageProducts);

      // 解析付款方式
      let paymentMethodValue = values.paymentMethod;
      if (values.paymentMethod && Array.isArray(values.paymentMethod)) {
        paymentMethodValue = values.paymentMethod[values.paymentMethod.length - 1];
      }

      // 解析适用国家地区
      let applyAreaValue = values.applyArea;
      if (values.applyArea && Array.isArray(values.applyArea)) {
        applyAreaValue = values.applyArea[0];
      }

      // 构建商品列表（商品）
      const productList = (values.products || []).map(p => ({
        ...p,
        productId: p.id,
        productCode: p.productCode,
        productName: p.productName,
        productType: p.productType,
        currency: p.currency || values.currency,
        stdPrice: p.stdPrice || 0,
        minSalePrice: p.minSalePrice || 0,
        salePrice: p.salePrice || 0,
        productPrice: p.salePrice || 0,
        unit: p.unit || p.unitName,
        quantity: p.quantity || 1,
        payableAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        totalAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        reallyAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        priceInfo: p.priceInfo,
        applyArea: Array.isArray(p.applyArea) ? p.applyArea[0] : p.applyArea || applyAreaValue,
        taxPrice: String(p.taxPrice || p.salePrice || 0),
      }));

      // 构建套餐列表
      const packageProductList = (values.packageProducts || []).map(pkg => ({
        productId: pkg.productId,
        productName: pkg.productName,
        productCode: pkg.productCode,
        applyArea: Array.isArray(pkg.applyArea) ? pkg.applyArea[0] : pkg.applyArea || applyAreaValue,
        currency: pkg.currency || values.currency,
        stdPrice: pkg.stdPrice || 0,
        minSalePrice: pkg.minSalePrice || 0,
        salePrice: pkg.salePrice || 0,
        productPrice: pkg.productPrice || 0,
        unit: pkg.unit,
        quantity: pkg.quantity || 1,
        payableAmount: pkg.payableAmount || 0,
        totalAmount: pkg.totalAmount || 0,
        reallyAmount: pkg.reallyAmount || 0,
        taxPrice: pkg.taxPrice || '0',
        productType: pkg.productType,
        priceInfo: pkg.priceInfo,
        details: pkg.details?.map(d => ({
          productId: d.productId,
          productType: d.productType,
          productCode: d.productCode,
          instanceCode: d.instanceCode,
          productName: d.productName,
          unitName: d.unitName,
          canOptional: d.canOptional,
          quantity: d.quantity,
          maxQty: d.maxQty,
          addQuantity: d.addQuantity,
          incrementQuantity: d.incrementQuantity,
          incrementAmount: d.incrementAmount,
          totalQuantity: d.totalQuantity,
        })),
      }));

      const submitData = {
        // 基础信息
        orderType: values.orderType ? Number(values.orderType) : 1,
        customerName: values.customerName,
        customerId: values.customerId,
        
        // 联系人信息
        contact: values.contact,
        contactEmail: values.contactEmail,
        contactPhoneArea: values.contactPhoneArea,
        contactPhone: values.contactPhone,
        
        // 甲乙丙方
        partyAName: values.partyAName,
        partyBName: values.partyBName,
        partyBCode: values.partyBCode,
        partyCName: values.partyCName,
        partyCCode: values.partyCCode,
        
        // 适用国家地区和币种
        applyArea: applyAreaValue,
        currency: values.currency,
        
        // 金额信息
        orderAmount,
        reallyAmount,
        discountAmount,
        
        // 付款信息
        paymentMethod: paymentMethodValue,
        paymentRemark: values.paymentRemark,
        
        // 硬件收货信息
        deliveryCountry: values.deliveryCountry,
        deliveryAddress: values.deliveryAddress,
        receive: (values.receive?.address && values.receive.address.trim()) ? values.receive : undefined,
        receivePhoneArea: values.receivePhoneArea,
        receivePhone: values.receivePhone,
        
        // 商品信息
        products: productList,
        packageProducts: packageProductList,
        
        // 销售信息
        salerOrgId: employeeInfo?.organizationId || values.salerOrgId,
        salerId: employeeInfo?.id || values.salerId,
        salerName: employeeInfo?.name || values.salerName,
        salerOrgName: employeeInfo?.organizationName || values.salerOrgName,
        
        // 其他信息
        contractId: values.contractId || '',
        fileUrl: values.fileUrl || [],
        channel: values.channel || 4, // 4=本平台手动创建
        status: values.status || 1, // 1=待审核
        
        // 备注
        remark: values.remark,
        
        // 草稿标记
        isDraft: false,
      };

      if (orderId) {
        (submitData as any).orderId = orderId;
        // await partnerOrderApi.submit(submitData);
        await orderApi.manualCreateOrder(submitData);
        showToast('订单更新成功');
      } else {
        await orderApi.manualCreateOrder(submitData);
        showToast('订单创建成功');
      }

      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('提交订单失败:', error);
      showToast('提交订单失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 下一步
   */
  const handleNext = useMemoizedFn((values: OrderFormData) => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  });

  /**
   * 上一步
   */
  const handlePrev = useMemoizedFn(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  });

  /**
   * 验证当前步骤
   */
  const validateCurrentStep = useMemoizedFn((values: OrderFormData): boolean => {
    switch (currentStep) {
      case 0: // 基本信息
        if (!values.orderType) {
          showToast('请选择订单类型');
          return false;
        }
        if (!values.customerId?.trim()) {
          showToast('请选择采购方');
          return false;
        }
        if (!values.contactEmail && !values.contactPhone) {
          showToast('联系人邮箱和手机号至少填写一个');
          return false;
        }
        if (!values.partyAName?.trim()) {
          showToast('请输入甲方（客户）');
          return false;
        }
        if (!values.partyBName) {
          showToast('请选择乙方（产品提供方）');
          return false;
        }
        if (!values.currency) {
          showToast('请选择订单币种');
          return false;
        }
        if (!values.paymentMethod) {
          showToast('请选择付款方式');
          return false;
        }
        if (!values.paymentRemark?.trim()) {
          showToast('请输入付款条款');
          return false;
        }
        return true;
      case 1: // 商品选择
        if (!values.products || values.products.length === 0) {
          showToast('请至少选择一个商品');
          return false;
        }
        return true;
      case 2: // 订单确认
        return true;
      default:
        return true;
    }
  });

  /**
   * 提交表单（验证后显示确认对话框）
   */
  const handleSubmit = useMemoizedFn(async (values: OrderFormData) => {
    if (!validateCurrentStep(values)) {
      return;
    }
    // 保存待提交的值并显示确认对话框
    setPendingValues(values);
    setShowConfirmDialog(true);
  });

  /**
   * 确认提交
   */
  const handleConfirmSubmit = React.useCallback(() => {
    setShowConfirmDialog(false);
    if (pendingValues) {
      doSubmit(pendingValues);
      setPendingValues(null);
    }
  }, [pendingValues, doSubmit]);

  /**
   * 取消提交
   */
  const handleCancelSubmit = React.useCallback(() => {
    setShowConfirmDialog(false);
    setPendingValues(null);
  }, []);

  /**
   * 保存草稿
   */
  const handleSaveDraft = useMemoizedFn(async (values: OrderFormData) => {
    try {
      setLoading(true);

      const { orderAmount, reallyAmount, discountAmount } = calculateAmounts(values.products, values.packageProducts);

      let paymentMethodValue = values.paymentMethod;
      if (values.paymentMethod && Array.isArray(values.paymentMethod)) {
        paymentMethodValue = values.paymentMethod[values.paymentMethod.length - 1];
      }

      let applyAreaValue = values.applyArea;
      if (values.applyArea && Array.isArray(values.applyArea)) {
        applyAreaValue = values.applyArea[0];
      }

      // 构建商品列表（商品）
      const productList = (values.products || []).map(p => ({
        ...p,
        productId: p.id,
        productCode: p.productCode,
        productName: p.productName,
        productType: p.productType,
        currency: p.currency || values.currency,
        stdPrice: p.stdPrice || 0,
        minSalePrice: p.minSalePrice || 0,
        salePrice: p.salePrice || 0,
        productPrice: p.salePrice || 0,
        unit: p.unit || p.unitName,
        quantity: p.quantity || 1,
        payableAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        totalAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        reallyAmount: (Number(p.salePrice) || 0) * (Number(p.quantity) || 1),
        priceInfo: p.priceInfo,
        applyArea: Array.isArray(p.applyArea) ? p.applyArea[0] : p.applyArea || applyAreaValue,
        taxPrice: String(p.taxPrice || p.salePrice || 0),
      }));

      // 构建套餐列表
      const packageProductList = (values.packageProducts || []).map(pkg => ({
        productId: pkg.productId,
        productName: pkg.productName,
        productCode: pkg.productCode,
        applyArea: Array.isArray(pkg.applyArea) ? pkg.applyArea[0] : pkg.applyArea || applyAreaValue,
        currency: pkg.currency || values.currency,
        stdPrice: pkg.stdPrice || 0,
        minSalePrice: pkg.minSalePrice || 0,
        salePrice: pkg.salePrice || 0,
        productPrice: pkg.productPrice || 0,
        unit: pkg.unit,
        quantity: pkg.quantity || 1,
        payableAmount: pkg.payableAmount || 0,
        totalAmount: pkg.totalAmount || 0,
        reallyAmount: pkg.reallyAmount || 0,
        taxPrice: pkg.taxPrice || '0',
        productType: pkg.productType,
        priceInfo: pkg.priceInfo,
        details: pkg.details?.map(d => ({
          productId: d.productId,
          productType: d.productType,
          productCode: d.productCode,
          instanceCode: d.instanceCode,
          productName: d.productName,
          unitName: d.unitName,
          canOptional: d.canOptional,
          quantity: d.quantity,
          maxQty: d.maxQty,
          addQuantity: d.addQuantity,
          incrementQuantity: d.incrementQuantity,
          incrementAmount: d.incrementAmount,
          totalQuantity: d.totalQuantity,
        })),
      }));

      const submitData = {
        customerName: values.customerName,
        customerId: values.customerId,
        orderType: values.orderType ? Number(values.orderType) : 1,
        contact: values.contact,
        contactEmail: values.contactEmail,
        contactPhoneArea: values.contactPhoneArea,
        contactPhone: values.contactPhone,
        partyAName: values.partyAName,
        partyBName: values.partyBName,
        partyBCode: values.partyBCode,
        partyCName: values.partyCName,
        partyCCode: values.partyCCode,
        applyArea: applyAreaValue,
        currency: values.currency,
        orderAmount,
        reallyAmount,
        discountAmount,
        paymentMethod: paymentMethodValue,
        paymentRemark: values.paymentRemark,
        remark: values.remark,
        isDraft: true,
        // 硬件收货信息
        deliveryCountry: values.deliveryCountry,
        deliveryAddress: values.deliveryAddress,
        receive: (values.receive?.address && values.receive.address.trim()) ? values.receive : undefined,
        receivePhoneArea: values.receivePhoneArea,
        receivePhone: values.receivePhone,
        // 商品信息
        products: productList,
        packageProducts: packageProductList,
        // 销售信息
        salerOrgId: employeeInfo?.organizationId || values.salerOrgId,
        salerId: employeeInfo?.code || values.salerId,
        salerName: employeeInfo?.name || values.salerName,
        salerOrgName: employeeInfo?.organizationName || values.salerOrgName,
        // 其他信息
        contractId: values.contractId || '',
        fileUrl: values.fileUrl || [],
        channel: values.channel || 4,
        status: values.status || 1,
      };

      if (orderId) {
        (submitData as any).orderId = orderId;
      }

      await partnerOrderApi.submit(submitData);
      showToast('草稿保存成功');
      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('保存草稿失败:', error);
      showToast('保存草稿失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 渲染组织树选择器
   */
  const renderOrgTreePicker = useMemoizedFn((
    visible: boolean,
    onClose: () => void,
    selectedOrgId: string,
    onSelect: (orgId: string, orgName: string) => void,
  ) => {
    const renderOrgNode = (org: Organization, level: number = 0): React.ReactNode => {
      const isSelected = org.organizationId === selectedOrgId;
      return (
        <View key={org.organizationId}>
          <TouchableOpacity
            style={[
              orgPickerStyles.option,
              isSelected && orgPickerStyles.optionSelected,
              { paddingLeft: spacing.lg + level * spacing.md },
            ]}
            onPress={() => {
              onSelect(org.organizationId, org.organizationName);
              onClose();
            }}
            activeOpacity={0.7}
          >
            <View style={orgPickerStyles.optionContent}>
              <View
                style={[
                  orgPickerStyles.radioButton,
                  isSelected && orgPickerStyles.radioButtonSelected,
                ]}
              >
                {isSelected && <View style={orgPickerStyles.radioButtonInner} />}
              </View>
              <Text
                style={[
                  orgPickerStyles.optionText,
                  isSelected && orgPickerStyles.optionTextSelected,
                ]}
              >
                {org.organizationName}
              </Text>
            </View>
          </TouchableOpacity>
          {org.children && org.children.map(child => renderOrgNode(child, level + 1))}
        </View>
      );
    };

    return (
      <BottomSheet
        isVisible={visible}
        containerStyle={{
          backgroundColor: 'rgb(0 0 0 / 0.5)',
        }}
        onBackdropPress={onClose}
      >
        <View className="w-full bg-white pt-2 rounded-t-2xl px-2">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-text">选择丙方（服务商）</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
            </TouchableOpacity>
          </View>
          <Divider width={1} color={colors.border} />
          <ScrollView style={orgPickerStyles.optionList} showsVerticalScrollIndicator={false}>
            {partyCOrgTreeOptions.length === 0 ? (
              <View style={orgPickerStyles.emptyContainer}>
                <Text style={orgPickerStyles.emptyText}>暂无选项</Text>
              </View>
            ) : (
              partyCOrgTreeOptions.map(org => renderOrgNode(org))
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    );
  });

  /**
   * 通用选择器组件
   */
  const SelectorField = React.memo<{
    label: string;
    value: string | string[] | undefined;
    options: Array<{ label: string; value: string }> | typeof defaultPaymentMethodOptions;
    onSelect: (value: string | string[]) => void;
    isRequired?: boolean;
    isCascader?: boolean;
    placeholder?: string;
  }>(({ label, value, options, onSelect, isRequired = false, isCascader = false, placeholder }) => {
    const [modalVisible, setModalVisible] = useState(false);
    
    // 获取显示文本
    const getDisplayText = () => {
      if (!value) return placeholder || `请选择${label}`;
      if (isCascader && Array.isArray(value)) {
        return getCascaderLabel(value, options as typeof defaultPaymentMethodOptions);
      }
      const option = (options as Array<{ label: string; value: string }>).find(opt => opt.value === value);
      return option?.label || placeholder || `请选择${label}`;
    };

    return (
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          {isRequired && (
            <View className="w-3">
              <Text className="text-error ml-1">*</Text>
            </View>
          )}
          <Text className="text-sm text-text">{label}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
        >
          <Text
            className={`flex-1 text-sm ${value ? 'text-text' : 'text-textLight'}`}
            numberOfLines={1}
          >
            {getDisplayText()}
          </Text>
          <Icon
            name="chevron-down"
            type="material-community"
            size={wp(4)}
            color={colors.textLight}
          />
        </TouchableOpacity>

        <BottomSheet
          isVisible={modalVisible}
          containerStyle={{
            backgroundColor: 'rgb(0 0 0 / 0.5)',
          }}
          onBackdropPress={() => setModalVisible(false)}
        >
          <View className="w-full bg-white pt-2 rounded-t-2xl px-2">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择{label}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {isCascader
                ? // 级联选择器渲染
                  (options as typeof defaultPaymentMethodOptions).map(option => (
                    <View key={option.value}>
                      <Text className="text-base font-medium text-text py-2">{option.label}</Text>
                      {option.children &&
                        option.children.map(child => (
                          <TouchableOpacity
                            key={child.value}
                            onPress={() => {
                              onSelect([option.value, child.value]);
                              setModalVisible(false);
                            }}
                            className="py-3 border-b border-gray-100 pl-4"
                            activeOpacity={0.7}
                          >
                            <Text className="text-base text-text">{child.label}</Text>
                          </TouchableOpacity>
                        ))}
                    </View>
                  ))
                : // 普通选择器渲染
                  (options as Array<{ label: string; value: string }>).map(option => (
                    <TouchableOpacity
                      key={option.value}
                      onPress={() => {
                        onSelect(option.value);
                        setModalVisible(false);
                      }}
                      className={`py-3 border-b border-gray-100 ${
                        value === option.value ? 'bg-primary/10' : ''
                      }`}
                      activeOpacity={0.7}
                    >
                      <Text
                        className={`text-base ${
                          value === option.value ? 'text-primary' : 'text-text'
                        }`}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>
    );
  });

  /**
   * 输入框组件
   */
  const InputField = React.memo<{
    label: string;
    value: string | undefined;
    onChangeText: (value: string) => void;
    isRequired?: boolean;
    placeholder?: string;
    multiline?: boolean;
    maxLength?: number;
    keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
    editable?: boolean;
  }>(({ label, value, onChangeText, isRequired = false, placeholder, multiline, maxLength, keyboardType, editable = true }) => (
    <View className="mx-4 mb-4">
      <View className="flex-row items-center mb-2">
        {isRequired && (
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
        )}
        <Text className="text-sm text-text">{label}</Text>
        {maxLength && (
          <Text className="text-sm text-textLight ml-auto">
            {(value?.length || 0)}/{maxLength}
          </Text>
        )}
      </View>
      <View className={`flex-row items-start border-b ${editable ? 'border-border' : 'border-transparent'} py-2`}>
        <TextInput
          placeholder={placeholder}
          value={value}
          placeholderTextColor={colors.textLight}
          style={{
            flex: 1,
            fontSize: wp(3),
            textAlignVertical: 'top',
            paddingVertical: 0,
            paddingHorizontal: 0,
            includeFontPadding: false,
            minHeight: multiline ? wp(12) : wp(5),
            color: editable ? colors.text : colors.textLight,
          }}
          underlineColorAndroid="transparent"
          clearButtonMode="never"
          onChangeText={onChangeText}
          maxLength={maxLength}
          multiline={multiline}
          keyboardType={keyboardType}
          editable={editable}
        />
      </View>
    </View>
  ));

  /**
   * 只读展示组件
   */
  const ReadOnlyField = React.memo<{
    label: string;
    value?: string;
    isRequired?: boolean;
  }>(({ label, value, isRequired = false }) => (
    <View className="mx-4 mb-4">
      <View className="flex-row items-center mb-2">
        {isRequired && (
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
        )}
        <Text className="text-sm text-text">{label}</Text>
      </View>
      <View className="flex-row items-center border-b border-gray-100 py-2">
        <Text
          className={`flex-1 text-sm ${value ? 'text-text' : 'text-textLight'}`}
          numberOfLines={1}
        >
          {value || '系统自动生成'}
        </Text>
      </View>
    </View>
  ));

  /**
   * 金额展示组件
   */
  const AmountField = React.memo<{
    label: string;
    value?: number;
    prefix?: string;
  }>(({ label, value, prefix = '¥' }) => (
    <View className="flex-1 mx-4 mb-4">
      <Text className="text-sm text-textLight mb-2">{label}</Text>
      <View className="flex-row items-center border-b border-gray-100 py-2">
        <Text className="text-lg font-semibold text-text">
          {prefix}{formatAmount(value)}
        </Text>
      </View>
    </View>
  ));

  if (loading && orderId) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        validate={validateForm}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit: submitForm,
          values,
          errors,
          touched,
          setFieldValue,
        }) => (
          <View className="flex-1">
            {/* 步骤指示器 */}
            <StepIndicator steps={steps} currentStep={currentStep} />

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: wp(20) }}
            >
              {/* 步骤0: 基本信息 */}
              {currentStep === 0 && (
                <View className="bg-white rounded-2xl pt-4 mx-4 mb-4 mt-4">
                  {/* 订单号（只读） */}
                  <ReadOnlyField label="订单号" value={values.orderNo} />

                  {/* 所属销售（只读） */}
                  <ReadOnlyField label="所属销售" value={values.salerName} isRequired />

                  {/* 归属销售组织（只读） */}
                  <ReadOnlyField label="归属销售组织" value={values.salerOrgName} isRequired />

                  {/* 订单类型 */}
                  <SelectorField
                    label="订单类型"
                    value={values.orderType}
                    options={orderTypeOptions}
                    onSelect={value => setFieldValue('orderType', value)}
                    isRequired
                    placeholder="请选择订单类型"
                  />

                  {/* 采购方 */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-3">
                        <Text className="text-error ml-1">*</Text>
                      </View>
                      <Text className="text-sm text-text">采购方</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        navigation.navigate('CustomerSelector', {
                          onSelect: (customer: { customerName?: string; customerId?: string }) => {
                            setFieldValue('customerName', customer.customerName);
                            setFieldValue('customerId', customer.customerId);
                            // 当选择客户时，自动填充甲方为客户名称
                            setFieldValue('partyAName', customer.customerName);
                          },
                        });
                      }}
                      className="flex-row items-center border-b border-border py-2"
                      activeOpacity={0.7}
                    >
                      <Text
                        className={`flex-1 text-sm ${
                          values.customerName ? 'text-text' : 'text-textLight'
                        }`}
                      >
                        {values.customerName || '请选择采购方'}
                      </Text>
                      <Icon
                        name="chevron-down"
                        type="material-community"
                        size={wp(4)}
                        color={colors.textLight}
                      />
                    </TouchableOpacity>
                    {errors.customerName && touched.customerName && (
                      <Text className="text-error text-xs mt-1">{errors.customerName}</Text>
                    )}
                  </View>

                  {/* 采购方联系人 */}
                  <InputField
                    label="采购方联系人"
                    value={values.contact}
                    isRequired
                    onChangeText={handleChange('contact')}
                    placeholder="请输入采购方联系人"
                    maxLength={200}
                  />

                  {/* 采购方联系人邮箱 */}
                  <InputField
                    label="采购方联系人邮箱"
                    value={values.contactEmail}
                    onChangeText={handleChange('contactEmail')}
                    placeholder="请输入采购方联系人邮箱"
                    keyboardType="email-address"
                  />
                  {errors.contactEmail && touched.contactEmail && (
                    <Text className="text-error text-xs mx-4">{errors.contactEmail}</Text>
                  )}

                  {/* 采购方联系人手机 */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-sm text-text">采购方联系人手机</Text>
                    </View>
                    <View className="flex-row items-center border-b border-border py-2">
                      <TextInput
                        placeholder="请输入手机号"
                        value={values.contactPhone}
                        placeholderTextColor={colors.textLight}
                        keyboardType="phone-pad"
                        style={{
                          flex: 1,
                          fontSize: wp(3),
                          paddingVertical: 0,
                          paddingHorizontal: 0,
                        }}
                        onChangeText={handleChange('contactPhone')}
                      />
                    </View>
                  </View>

                  {/* 甲方（客户） */}
                  <InputField
                    label="甲方（客户）"
                    value={values.partyAName}
                    onChangeText={handleChange('partyAName')}
                    isRequired
                    placeholder="请输入甲方（客户）"
                    maxLength={200}
                  />

                  {/* 乙方（产品提供方） */}
                  <SelectorField
                    label="乙方（产品提供方）"
                    value={values.partyBCode}
                    options={countryAreaOptions}
                    onSelect={value => {
                      const selected = countryAreaOptions.find(opt => opt.value === value);
                      setFieldValue('partyBCode', value);
                      setFieldValue('partyBName', selected?.label || '');
                    }}
                    isRequired
                    placeholder="请选择乙方（产品提供方）"
                  />

                  {/* 丙方（服务商） */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-sm text-text">丙方（服务商）</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setPartyCOrgTreePickerVisible(true)}
                      className="flex-row items-center border-b border-border py-2"
                      activeOpacity={0.7}
                    >
                      <Text
                        className={`flex-1 text-sm ${
                          values.partyCName ? 'text-text' : 'text-textLight'
                        }`}
                      >
                        {values.partyCName || '请选择丙方（服务商）'}
                      </Text>
                      <Icon
                        name="chevron-down"
                        type="material-community"
                        size={wp(4)}
                        color={colors.textLight}
                      />
                    </TouchableOpacity>
                    {renderOrgTreePicker(
                      partyCOrgTreePickerVisible,
                      () => setPartyCOrgTreePickerVisible(false),
                      values.partyCCode || '',
                      (orgId, orgName) => {
                        setFieldValue('partyCCode', orgId);
                        setFieldValue('partyCName', orgName);
                      },
                    )}
                  </View>

                  {/* 适用国家地区 */}
                  <SelectorField
                    label="适用国家地区"
                    value={values.applyArea}
                    options={countryOptions}
                    onSelect={value => setFieldValue('applyArea', value)}
                    isRequired
                    placeholder="请选择适用国家地区"
                  />

                  {/* 订单币种 */}
                  <SelectorField
                    label="订单币种"
                    value={values.currency}
                    options={currencyOptions}
                    onSelect={value => setFieldValue('currency', value)}
                    isRequired
                    placeholder="请选择订单币种"
                  />

                  {/* 订单金额、应付金额、优惠金额 */}
                  <View className="flex-row flex-wrap mx-4 mb-4">
                    <AmountField label="订单金额" value={values.orderAmount} />
                    <AmountField label="应付金额（含税）" value={values.reallyAmount} />
                    <AmountField label="优惠金额" value={values.discountAmount} />
                  </View>

                  {/* 付款方式 */}
                  <SelectorField
                    label="付款方式"
                    value={values.paymentMethod}
                    options={paymentMethodOptions}
                    onSelect={value => setFieldValue('paymentMethod', value)}
                    isCascader
                    isRequired
                    placeholder="请选择付款方式"
                  />

                  {/* 付款条款 */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row items-center mb-2">
                      <View className="w-3">
                        <Text className="text-error ml-1">*</Text>
                      </View>
                      <Text className="text-sm text-text">付款条款</Text>
                      <Text className="text-sm text-textLight ml-auto">
                        {values.paymentRemark?.length || 0}/2000
                      </Text>
                    </View>
                    <View className="flex-row items-start border-b border-border py-2">
                      <TextInput
                        placeholder="请输入付款条款"
                        value={values.paymentRemark}
                        placeholderTextColor={colors.textLight}
                        multiline
                        numberOfLines={4}
                        style={{
                          flex: 1,
                          fontSize: wp(3),
                          textAlignVertical: 'top',
                          paddingVertical: 0,
                          paddingHorizontal: 0,
                          includeFontPadding: false,
                          minHeight: wp(15),
                        }}
                        underlineColorAndroid="transparent"
                        onChangeText={handleChange('paymentRemark')}
                        maxLength={2000}
                      />
                    </View>
                    {errors.paymentRemark && touched.paymentRemark && (
                      <Text className="text-error text-xs mt-1">{errors.paymentRemark}</Text>
                    )}
                  </View>

                  {/* 硬件收货信息 */}
                  <View className="mx-4 mb-4 mt-2">
                    <View className="flex-row items-center mb-4">
                      <Icon
                        name="truck-delivery"
                        type="material-community"
                        size={wp(5)}
                        color={colors.primary}
                      />
                      <Text className="text-base font-semibold text-text ml-2">硬件收货信息</Text>
                    </View>

                    <View className="bg-white rounded-xl p-4 border border-gray-100">
                      {/* 收货国家 */}
                      <SelectorField
                        label="收货国家"
                        value={values.deliveryCountry}
                        options={countryOptions}
                        onSelect={value => setFieldValue('deliveryCountry', value)}
                        placeholder="请选择收货国家"
                      />

                      {/* 收货地址 */}
                      <InputField
                        label="收货地址"
                        value={values.deliveryAddress}
                        onChangeText={handleChange('deliveryAddress')}
                        placeholder="请输入详细收货地址"
                        maxLength={500}
                      />

                      {/* 收货人 */}
                      <InputField
                        label="收货人"
                        value={values.receive?.address}
                        onChangeText={text => setFieldValue('receive', { address: text })}
                        placeholder="请输入收货人姓名"
                        maxLength={200}
                      />

                      {/* 收货人联系方式 */}
                      <View className="mb-4">
                        <View className="flex-row items-center mb-2">
                          <Text className="text-sm text-text">收货人联系方式</Text>
                        </View>
                        <View className="flex-row items-center border-b border-border py-2">
                          {/* 区号选择 */}
                          <TouchableOpacity
                            onPress={() => {
                              // 显示区号选择器
                              const AreaSelector = () => {
                                const [modalVisible, setModalVisible] = useState(false);
                                // 这里可以实现区号选择器
                              };
                            }}
                            className="flex-row items-center border-r border-border pr-3 mr-2"
                          >
                            <Text className="text-sm text-text">
                              +{values.receivePhoneArea || '86'}
                            </Text>
                            <Icon
                              name="chevron-down"
                              type="material-community"
                              size={wp(4)}
                              color={colors.textLight}
                            />
                          </TouchableOpacity>
                          <TextInput
                            placeholder="请输入手机号"
                            value={values.receivePhone}
                            placeholderTextColor={colors.textLight}
                            keyboardType="phone-pad"
                            style={{
                              flex: 1,
                              fontSize: wp(3),
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                            }}
                            onChangeText={handleChange('receivePhone')}
                          />
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* 备注 */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-sm text-text">备注</Text>
                      <Text className="text-sm text-textLight ml-auto">
                        {values.remark?.length || 0}/500
                      </Text>
                    </View>
                    <View className="flex-row items-start border-b border-border py-2">
                      <TextInput
                        placeholder="请输入备注"
                        value={values.remark}
                        placeholderTextColor={colors.textLight}
                        multiline
                        numberOfLines={4}
                        style={{
                          flex: 1,
                          fontSize: wp(3),
                          textAlignVertical: 'top',
                          paddingVertical: 0,
                          paddingHorizontal: 0,
                          includeFontPadding: false,
                          minHeight: wp(15),
                        }}
                        underlineColorAndroid="transparent"
                        onChangeText={handleChange('remark')}
                        maxLength={500}
                      />
                    </View>
                  </View>
                </View>
              )}

              {/* 步骤1: 商品选择 */}
              {currentStep === 1 && (
                <View className="flex-1">
                  {/* 商品选择说明 */}
                  <View className="mx-4 mb-4 mt-4">
                    <Text className="text-base font-semibold text-text mb-2">选择商品</Text>
                    <Text className="text-sm text-textLight">
                      请从下方列表中选择需要购买的商品，已选择{' '}
                      {(values.products?.length || 0) + (values.packageProducts?.length || 0)}{' '}
                      个商品
                    </Text>
                  </View>

                  {/* 商品选择按钮 */}
                  <View className="mx-4 mb-4">
                    <View className="flex-row">
                      <UnifiedButton
                        title="选择商品"
                        onPress={() => {
                          // 检查是否已选择适用国家地区
                          if (!values.applyArea) {
                            showToast('请先选择适用国家地区');
                            // 跳转到基本信息步骤
                            setCurrentStep(0);
                            return;
                          }
                          navigation.navigate('ProductSelector', {
                            orderType: Number(values.orderType),
                            currency: values.currency,
                            applyArea: values.applyArea,
                            onSelect: (
                              products: OrderProduct[],
                              packageProducts?: PackageProduct[],
                            ) => {
                              setFieldValue('products', products);
                              if (packageProducts) {
                                setFieldValue('packageProducts', packageProducts);
                              }
                              // 计算金额（包含商品和套餐）
                              const { orderAmount, reallyAmount, discountAmount } =
                                calculateAmounts(products, packageProducts);
                              setFieldValue('orderAmount', orderAmount);
                              setFieldValue('reallyAmount', reallyAmount);
                              setFieldValue('discountAmount', discountAmount);
                            },
                          });
                        }}
                        variant="solid"
                        color="primary"
                        containerStyle={{ flex: 1, marginRight: spacing.sm }}
                      />
                      {(values.products?.length || 0) > 0 && (
                        <UnifiedButton
                          title="清除商品"
                          onPress={() => {
                            setFieldValue('products', []);
                            const { orderAmount, reallyAmount, discountAmount } = calculateAmounts(
                              [],
                              values.packageProducts,
                            );
                            setFieldValue('orderAmount', orderAmount);
                            setFieldValue('reallyAmount', reallyAmount);
                            setFieldValue('discountAmount', discountAmount);
                          }}
                          variant="outlined"
                          color="secondary"
                          containerStyle={{ flex: 1, marginRight: spacing.sm }}
                        />
                      )}
                      {(values.packageProducts?.length || 0) > 0 && (
                        <UnifiedButton
                          title="清除套餐"
                          onPress={() => {
                            setFieldValue('packageProducts', []);
                            const { orderAmount, reallyAmount, discountAmount } = calculateAmounts(
                              values.products,
                              [],
                            );
                            setFieldValue('orderAmount', orderAmount);
                            setFieldValue('reallyAmount', reallyAmount);
                            setFieldValue('discountAmount', discountAmount);
                          }}
                          variant="outlined"
                          color="secondary"
                          containerStyle={{ flex: 1 }}
                        />
                      )}
                    </View>
                  </View>

                  {/* 提示：选择国家地区 */}
                  {!values.applyArea && (
                    <View className="mx-4 mb-4">
                      <View className="bg-warning/10 rounded-2xl p-4">
                        <Text className="text-sm text-warning font-medium">
                          请先在基本信息中填写"适用国家地区"，然后再选择商品
                        </Text>
                        <TouchableOpacity onPress={() => setCurrentStep(0)} className="mt-2">
                          <Text className="text-sm text-primary">去填写 {'>'}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* 已选择的商品列表 */}
                  {values.products && values.products.length > 0 && (
                    <View className="mx-4">
                      <Text className="text-base font-semibold text-text mb-3">已选择的商品</Text>
                      {values.products.map((product, index) => (
                        <View
                          key={`product-${product.productId || ''}-${index}`}
                          className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
                        >
                          <View className="flex-row justify-between items-start mb-2">
                            <View className="flex-1">
                              <Text className="text-base font-semibold text-text">
                                {String(product.productName || product.productInstanceAlias)}
                              </Text>
                              <Text className="text-xs text-textLight mt-1">
                                编码: {String(product.productCode || product.productId)}
                              </Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                const newProducts = values.products?.filter((_, i) => i !== index);
                                setFieldValue('products', newProducts);
                                // 重新计算金额
                                const { orderAmount, reallyAmount, discountAmount } =
                                  calculateAmounts(newProducts, values.packageProducts);
                                setFieldValue('orderAmount', orderAmount);
                                setFieldValue('reallyAmount', reallyAmount);
                                setFieldValue('discountAmount', discountAmount);
                              }}
                              className="ml-2"
                            >
                              <Icon
                                name="close"
                                type="material-community"
                                size={wp(5)}
                                color={colors.error}
                              />
                            </TouchableOpacity>
                          </View>
                          <View className="flex-row justify-between items-center">
                            <Text className="text-sm text-textLight">
                              单价: ¥{formatAmount(product.salePrice || product.minSalePrice)}
                            </Text>
                            <Text className="text-sm text-primary font-medium">
                              数量: {Number(product.quantity || 1)}
                            </Text>
                          </View>
                          <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-gray-100">
                            <Text className="text-sm text-textLight">小计</Text>
                            <Text className="text-base font-semibold text-primary">
                              ¥
                              {formatAmount(
                                (Number(product.salePrice || product.minSalePrice) || 0) *
                                  (Number(product.quantity) || 1),
                              )}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 已选择的套餐列表 */}
                  {values.packageProducts && values.packageProducts.length > 0 && (
                    <View className="mx-4">
                      <Text className="text-base font-semibold text-text mb-3">已选择的套餐</Text>
                      {values.packageProducts.map((pkg, index) => (
                        <View
                          key={`package-${pkg.productId || ''}-${index}`}
                          className="bg-white rounded-xl p-4 mb-3 border border-purple-100"
                        >
                          <View className="flex-row justify-between items-start mb-2">
                            <View className="flex-1">
                              <View className="flex-row items-center">
                                <Icon
                                  name="package-variant"
                                  type="material-community"
                                  size={wp(4)}
                                  color={colors.primary}
                                />
                                <Text className="text-base font-semibold text-text ml-2">
                                  {String(pkg.productName)}
                                </Text>
                              </View>
                              <Text className="text-xs text-textLight mt-1">
                                编码: {String(pkg.productCode)}
                              </Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                const newPackages = values.packageProducts?.filter(
                                  (_, i) => i !== index,
                                );
                                setFieldValue('packageProducts', newPackages);
                                // 重新计算金额
                                const { orderAmount, reallyAmount, discountAmount } =
                                  calculateAmounts(values.products, newPackages);
                                setFieldValue('orderAmount', orderAmount);
                                setFieldValue('reallyAmount', reallyAmount);
                                setFieldValue('discountAmount', discountAmount);
                              }}
                              className="ml-2"
                            >
                              <Icon
                                name="close"
                                type="material-community"
                                size={wp(5)}
                                color={colors.error}
                              />
                            </TouchableOpacity>
                          </View>

                          {/* 套餐明细 */}
                          {pkg.details && pkg.details.length > 0 && (
                            <View className="mt-2 pt-2 border-t border-gray-100">
                              <Text className="text-xs text-textLight mb-2">套餐包含：</Text>
                              {pkg.details.map((detail, dIndex) => (
                                <View
                                  key={`detail-${detail.productId}-${dIndex}`}
                                  className="flex-row items-center justify-between py-1"
                                >
                                  <View className="flex-row items-center">
                                    {detail.canOptional && (
                                      <Icon
                                        name="checkbox-marked"
                                        type="material-community"
                                        size={wp(3)}
                                        color={colors.success}
                                      />
                                    )}
                                    <Text className="text-xs text-text ml-1">
                                      {String(detail.productName)}
                                    </Text>
                                  </View>
                                  <Text className="text-xs text-textLight">
                                    ×{Number(detail.totalQuantity || 1)}
                                    {detail.incrementAmount > 0 && (
                                      <Text className="text-primary">
                                        {' '}
                                        (+¥{detail.incrementAmount})
                                      </Text>
                                    )}
                                  </Text>
                                </View>
                              ))}
                            </View>
                          )}

                          <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-gray-100">
                            <Text className="text-sm text-textLight">套餐价格</Text>
                            <Text className="text-base font-semibold text-primary">
                              ¥{formatAmount(pkg.salePrice || 0)} × {Number(pkg.quantity || 1)} = ¥
                              {formatAmount(
                                (Number(pkg.salePrice) || 0) * (Number(pkg.quantity) || 1),
                              )}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 商品合计 */}
                  {(values.products?.length || 0) > 0 ||
                  (values.packageProducts?.length || 0) > 0 ? (
                    <View className="mx-4 mb-20">
                      <View className="bg-white rounded-xl p-4 border border-primary/20">
                        <View className="flex-row justify-between items-center mb-2">
                          <Text className="text-sm text-textLight">商品数量</Text>
                          <Text className="text-sm text-text font-medium">
                            {values.products?.reduce(
                              (sum, p) => sum + (Number(p.quantity) || 1),
                              0,
                            ) || 0}
                          </Text>
                        </View>
                        <View className="flex-row justify-between items-center mb-2">
                          <Text className="text-sm text-textLight">套餐数量</Text>
                          <Text className="text-sm text-text font-medium">
                            {values.packageProducts?.reduce(
                              (sum, p) => sum + (Number(p.quantity) || 1),
                              0,
                            ) || 0}
                          </Text>
                        </View>
                        <View className="flex-row justify-between items-center pt-2 border-t border-gray-100">
                          <Text className="text-lg font-semibold text-text">商品总金额</Text>
                          <Text className="text-xl font-bold text-primary">
                            ¥
                            {formatAmount(
                              (values.orderAmount || 0) +
                                (values.packageProducts?.reduce(
                                  (sum, p) => sum + (Number(p.reallyAmount) || 0),
                                  0,
                                ) || 0),
                            )}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : null}
                </View>
              )}

              {/* 步骤2: 订单确认 */}
              {currentStep === 2 && (
                <View className="flex-1">
                  {/* 订单基本信息确认 */}
                  <View className="mx-4 mb-4 mt-4">
                    <Text className="text-base font-semibold text-text mb-3">订单信息</Text>
                    <View className="bg-white rounded-xl p-4 border border-gray-100 space-y-3">
                      <View className="flex-row justify-between items-center">
                        <Text className="text-sm text-textLight">订单类型</Text>
                        <Text className="text-sm text-text font-medium">
                          {orderTypeOptions.find(opt => opt.value === values.orderType)?.label}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center">
                        <Text className="text-sm text-textLight">采购方</Text>
                        <Text className="text-sm text-text font-medium flex-1 text-right ml-2">
                          {values.customerName}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center">
                        <Text className="text-sm text-textLight">适用国家地区</Text>
                        <Text className="text-sm text-text font-medium">
                          {getCountryName(values.applyArea, values.applyArea)}
                        </Text>
                      </View>
                      <View className="flex-row justify-between items-center">
                        <Text className="text-sm text-textLight">币种</Text>
                        <Text className="text-sm text-text font-medium">
                          {currencyOptions.find(opt => opt.value === values.currency)?.label}
                        </Text>
                      </View>
                      {values.remark && (
                        <View className="flex-row justify-between items-start">
                          <Text className="text-sm text-textLight">备注</Text>
                          <Text className="text-sm text-text font-medium flex-1 text-right ml-2">
                            {values.remark}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* 商品信息确认 */}
                  <View className="mx-4 mb-4">
                    <Text className="text-base font-semibold text-text mb-3">商品信息</Text>
                    {values.products?.map((product, index) => (
                      <View
                        key={`product-${product.productId || ''}-${index}`}
                        className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
                      >
                        <View className="flex-row justify-between items-start mb-2">
                          <Text className="text-base font-semibold text-text flex-1">
                            {String(product.productName || product.productInstanceAlias)}
                          </Text>
                        </View>
                        <View className="flex-row justify-between items-center">
                          <Text className="text-sm text-textLight">
                            ¥{formatAmount(product.salePrice || product.minSalePrice)} ×{' '}
                            {Number(product.quantity || 1)}
                          </Text>
                          <Text className="text-base font-semibold text-primary">
                            ¥
                            {formatAmount(
                              (Number(product.salePrice || product.minSalePrice) || 0) *
                              (Number(product.quantity) || 1),
                            )}
                          </Text>
                        </View>
                      </View>
                    ))}

                    {/* 套餐信息确认 */}
                    {values.packageProducts?.map((pkg, index) => (
                      <View
                        key={`package-${pkg.productId || ''}-${index}`}
                        className="bg-white rounded-xl p-4 mb-3 border border-purple-100"
                      >
                        <View className="flex-row justify-between items-start mb-2">
                          <View className="flex-1">
                            <View className="flex-row items-center">
                              <Icon
                                name="package-variant"
                                type="material-community"
                                size={wp(4)}
                                color={colors.primary}
                              />
                              <Text className="text-base font-semibold text-text ml-2">
                                {String(pkg.productName)}
                              </Text>
                            </View>
                            {pkg.details && pkg.details.length > 0 && (
                              <View className="mt-2">
                                {pkg.details.slice(0, 3).map((detail, dIndex) => (
                                  <Text key={`detail-${dIndex}`} className="text-xs text-textLight">
                                    · {String(detail.productName)} ×
                                    {Number(detail.totalQuantity || 1)}
                                  </Text>
                                ))}
                                {pkg.details.length > 3 && (
                                  <Text className="text-xs text-primary">
                                    ...等{pkg.details.length}项
                                  </Text>
                                )}
                              </View>
                            )}
                          </View>
                        </View>
                        <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-gray-100">
                          <Text className="text-sm text-textLight">
                            ¥{formatAmount(pkg.salePrice || 0)} × {Number(pkg.quantity || 1)}
                          </Text>
                          <Text className="text-base font-semibold text-primary">
                            ¥
                            {formatAmount(
                              (Number(pkg.salePrice) || 0) * (Number(pkg.quantity) || 1),
                            )}
                          </Text>
                        </View>
                      </View>
                    ))}

                    {/* 订单总金额 */}
                    <View className="bg-white rounded-xl p-4 border border-primary/20">
                      <View className="flex-row justify-between items-center">
                        <Text className="text-lg font-semibold text-text">订单总金额</Text>
                        <Text className="text-xl font-bold text-primary">
                          ¥{formatAmount(values.reallyAmount)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* 底部操作按钮 */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
              <View className="flex-row">
                {/* 上一步按钮 */}
                {currentStep > 0 && (
                  <UnifiedButton
                    title="上一步"
                    onPress={handlePrev}
                    variant="outlined"
                    color="secondary"
                    containerStyle={{ flex: 1, marginRight: spacing.sm }}
                    disabled={loading}
                  />
                )}

                {/* 保存草稿按钮 */}
                {!orderId && currentStep === 0 && (
                  <UnifiedButton
                    title={loading ? '保存中...' : '保存草稿'}
                    onPress={async () => {
                      await handleSaveDraft(values);
                    }}
                    variant="outlined"
                    color="secondary"
                    containerStyle={{ flex: 1, marginRight: spacing.sm }}
                    disabled={loading}
                  />
                )}

                {/* 下一步/提交按钮 */}
                {currentStep < steps.length - 1 ? (
                  <UnifiedButton
                    title={loading ? '验证中...' : '下一步'}
                    onPress={() => {
                      if (validateCurrentStep(values)) {
                        handleNext(values);
                      }
                    }}
                    variant="solid"
                    color="primary"
                    containerStyle={{
                      flex: currentStep > 0 || !orderId ? 1 : 0,
                      marginLeft: currentStep > 0 || !orderId ? spacing.sm : 0,
                    }}
                    disabled={loading}
                  />
                ) : (
                  <UnifiedButton
                    title={
                      loading
                        ? orderId
                          ? '更新中...'
                          : '创建中...'
                        : orderId
                        ? '更新订单'
                        : '创建订单'
                    }
                    onPress={submitForm}
                    variant="solid"
                    color="primary"
                    containerStyle={{
                      flex: currentStep > 0 || !orderId ? 1 : 0,
                      marginLeft: currentStep > 0 || !orderId ? spacing.sm : 0,
                    }}
                    disabled={loading}
                  />
                )}
              </View>
            </View>
          </View>
        )}
      </Formik>
      <ConfirmDialog
        visible={showConfirmDialog}
        title="确认提交"
        message={orderId ? '确定要保存修改吗？' : '确定要创建该订单吗？'}
        confirmText="确认"
        cancelText="取消"
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </GradientScreenContainer>
  );
}

// 组织树选择器样式
const orgPickerStyles = StyleSheet.create({
  optionList: {
    maxHeight: wp(100),
  },
  option: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionSelected: {
    backgroundColor: colors.backgroundLight,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  optionText: {
    fontSize: 16,
    color: colors.text,
    flex: 1,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    paddingVertical: spacing.xl * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textLight,
  },
});
