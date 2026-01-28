/**
 * 租户创建表单页面
 * 用于创建正式租户、试用租户和测试租户
 * 支持多步骤表单：顶部表单、基础信息、合同参数、全局参数、登录方式、支付配置、商品授权
 */
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Yup from 'yup';
import { commonApi } from '../../../../api/common';
import { employeeApi, type Organization } from '../../../../api/employee';
import { tenantApi, type CreateCorporationData, type Product } from '../../../../api/tenant';
import { AddressSelector, type AddressData } from '../../../../components/form/AddressSelector';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import StepIndicator from '../../../../components/ui/StepIndicator';
import { UnifiedDatePicker } from '../../../../components/unified/UnifiedDatePicker';
import { UnifiedMultiPicker } from '../../../../components/unified/UnifiedMultiPicker';
import { UnifiedPicker, type PickerOption } from '../../../../components/unified/UnifiedPicker';
import { goBack, navigate, useAppNavigation } from '../../../../navigation';
import { colors, spacing } from '../../../../theme';
import {
  getCountryList,
  getDateFormatList,
  getLanguageList,
  getNumberFormatList,
  getTenantCurrencyList,
  getTimeFormatList,
  getTimeZoneList,
  isCommonDataCached,
} from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface CorporationFormData {
  corporationName: string;
  corporationCode: string;
  openAccountRegion?: string;
  customerType?: string;
  serviceType?: string;
  contacts?: string;
  contactsEmail?: string;
  contactsPhone?: string;
  contactsPhoneAreaCode?: string; // 联系人电话区号（默认为"86"）
  contactsPhoneRegion?: string; // 联系人电话区域（默认为"CN"）
  address?: string | AddressData; // JSON字符串格式或AddressData对象
  pinCodeFormat?: string; // PIN码格式："4"-4位, "6"-4-6位
  salesEntity?: string;
  payee?: string;
  invoiceIssuer?: string;
  customerDepartment?: string; // 客成团队ID
  customerDepartmentName?: string; // 客成团队名称
  customerPersonnelList?: string; // 客成人员ID
  saleChannel?: string[]; // 销售渠道（多选）
  businessScopeType?: string; // 业态
  shopType?: string; // 开店类型
  openAccountTime?: string;
  expirationTime?: string;
  timeZone?: string;
  supportedCountry?: string[]; // 支持国家列表
  supportedLanguages?: string[];
  tenantLanguage?: string;
  supportedCurrencies?: string[];
  baseCurrency?: string;
  dateFormat?: string;
  timeFormat?: string;
  numberFormat?: string;
  loginAccountType?: string;
  accountPhone?: string;
  accountEmail?: string;
  selectedProducts?: Array<{
    productId: string;
    productName: string;
    unitName?: string;
    authorizedQuantity: number;
  }>;
  [key: string]: unknown;
}

interface CorporationFormProps {
  route: {
    params?: {
      customerId?: string;
      customer?: unknown;
      orderId?: string;
      orderNo?: string;
      order?: unknown;
      products?: unknown[];
      isTest?: boolean;
      isTrial?: boolean;
      onSuccess?: () => void;
      corporationId?: string; // 编辑模式下的租户ID
    };
  };
}

const validationSchema = Yup.object().shape({
  corporationName: Yup.string().required('租户名称不能为空'),
  corporationCode: Yup.string()
    .required('租户编码不能为空')
    .min(6, '租户编码至少6位')
    .max(30, '租户编码最多30位')
    .matches(/^[A-Za-z0-9]+$/, '租户编码只能包含字母和数字'),
});

export default function CorporationFormScreen({ route }: CorporationFormProps) {
  const navigation = useAppNavigation();
  const params = route.params || {};
  const {
    customerId,
    customer,
    orderId,
    orderNo,
    order,
    products,
    isTest = false,
    isTrial = false,
    onSuccess,
    corporationId, // 编辑模式
  } = params;
  const { show: showLoading, hide: hideLoading } = useLoading();

  // 当前步骤（0-6）
  const [currentStep, setCurrentStep] = useState(0);

  // 已选商品列表（用于试用/测试场景的商品授权）
  const [selectedProducts, setSelectedProducts] = useState<CorporationFormData['selectedProducts']>(
    [],
  );

  // 选项数据
  const [timeZoneOptions, setTimeZoneOptions] = useState<PickerOption[]>([]);
  const [currencyOptions, setCurrencyOptions] = useState<PickerOption[]>([]);
  const [languageOptions, setLanguageOptions] = useState<PickerOption[]>([]);
  const [dateFormatOptions, setDateFormatOptions] = useState<PickerOption[]>([]);
  const [timeFormatOptions, setTimeFormatOptions] = useState<PickerOption[]>([]);
  const [numberFormatOptions, setNumberFormatOptions] = useState<PickerOption[]>([]);
  const [countryOptions, setCountryOptions] = useState<PickerOption[]>([]);
  const [orgTreeOptions, setOrgTreeOptions] = useState<Organization[]>([]); // 组织树选项(树形结构)
  const [customerDeptModalVisible, setCustomerDeptModalVisible] = useState(false); // 客成团队选择器可见性
  const [customerPersonnelOptions, setCustomerPersonnelOptions] = useState<PickerOption[]>([]); // 客成人员选项
  // P2 新增字段选项
  const [saleChannelOptions] = useState<PickerOption[]>([
    // 销售渠道选项（对齐 PC 端 SaleChannelOptions）
    { label: 'POS', value: '0' },
    { label: '点菜宝', value: '1' },
    { label: '自助终端', value: '2' },
    { label: '电子菜单', value: '3' },
    { label: '线上点餐', value: '4' },
    { label: '三方外卖', value: '5' },
  ]);
  const [businessScopeTypeOptions] = useState<PickerOption[]>([
    // 业态选项（对齐 PC 端 BusinessTypeOptions）
    { label: '快餐', value: '0' },
    { label: '茶饮', value: '1' },
    { label: '正餐', value: '2' },
    { label: '酒吧', value: '3' },
    { label: '综合', value: '4' },
    { label: '咖啡厅', value: '5' },
    { label: '烘焙', value: '6' },
    { label: '麻辣烫', value: '7' },
    { label: '火锅', value: '8' },
    { label: '烧烤', value: '9' },
    { label: '中式自助餐', value: '10' },
    { label: '西式自助餐', value: '11' },
    { label: '团餐/食堂', value: '12' },
    { label: '大正餐', value: '13' },
    { label: '零售', value: '14' },
  ]);
  const [pinCodeFormatOptions] = useState<PickerOption[]>([
    { label: '4位', value: '4' },
    { label: '4-6位', value: '6' },
  ]);
  const [shopTypeOptions] = useState<PickerOption[]>([
    // 开店类型选项（对齐 PC 端 StoreTypeOptions）
    { label: '连锁', value: '1' },
    { label: '单店', value: '2' },
  ]);
  const [salesEntityOptions] = useState<PickerOption[]>([
    { label: '上海睿食拓', value: 'SHRST' },
    { label: 'Resto SG', value: 'RESTOSG' },
    { label: 'CODEONE ENERGY LLC', value: 'CODEONE' },
  ]);
  const [payeeOptions] = useState<PickerOption[]>([
    { label: '上海睿食拓', value: 'SHRST' },
    { label: 'Resto SG', value: 'RESTOSG' },
    { label: 'CODEONE ENERGY LLC', value: 'CODEONE' },
  ]);
  const [invoiceIssuerOptions] = useState<PickerOption[]>([
    { label: '上海睿食拓', value: 'SHRST' },
    { label: 'Resto SG', value: 'RESTOSG' },
    { label: 'CODEONE ENERGY LLC', value: 'CODEONE' },
  ]);
  const [loginMethodOptions] = useState<PickerOption[]>([
    { label: '手机号', value: '0' },
    { label: '邮箱', value: '1' },
  ]);
  const [openAccountRegionOptions] = useState<PickerOption[]>([
    { label: 'CN', value: 'CN' },
    { label: 'SEA', value: 'SEA' },
    { label: 'EU', value: 'EU' },
    { label: 'US', value: 'US' },
  ]);
  const [serviceTypeOptions] = useState<PickerOption[]>([
    { label: '正式版', value: '1' },
    { label: '试用版', value: '2' },
    { label: '测试版', value: '3' },
  ]);

  // 加载选项数据
  useEffect(() => {
    const loadOptions = async () => {
      try {
        // 加载时区选项（优先从缓存获取）
        let timeZones: any[] = [];
        if (isCommonDataCached('timezone')) {
          timeZones = getTimeZoneList();
        } else {
          timeZones = await commonApi.listTenantTimeZone();
        }
        setTimeZoneOptions(
          (timeZones || []).map((tz: any) => ({
            label: tz.text || tz.name || '',
            value: tz.code || tz.timeZoneCode || '',
          })),
        );

        // 加载币种选项（优先从缓存获取）
        let currencies: any[] = [];
        if (isCommonDataCached('tenantCurrency')) {
          currencies = getTenantCurrencyList();
        } else {
          currencies = await commonApi.listTenantCurrency();
        }
        setCurrencyOptions(
          (currencies || []).map((curr: any) => ({
            currencyData: curr, // 保存完整的货币数据对象（用于提交时拼接格式）
            label: `${curr.currencySymbol || ''} - ${curr.text || curr.name || ''}(${
              curr.currencyCode || ''
            })`,
            value: curr.currencyCode || '',
          })),
        );

        // 加载语言选项（优先从缓存获取）
        let languages: any[] = [];
        if (isCommonDataCached('language')) {
          languages = getLanguageList();
        } else {
          languages = await commonApi.listTenantSupportLanguages();
        }
        setLanguageOptions(
          (languages || []).map((lang: any) => ({
            label: lang.name || '',
            value: lang.code || '',
          })),
        );

        // 加载日期格式选项（优先从缓存获取）
        let dateFormats: any[] = [];
        if (isCommonDataCached('dateFormat')) {
          dateFormats = getDateFormatList();
        } else {
          dateFormats = await commonApi.listDateFormat();
        }
        setDateFormatOptions(
          (dateFormats || []).map((df: any) => ({
            label: df.yearMonthDayFormat || '',
            value: df.yearMonthDayFormat || '',
          })),
        );

        // 加载时间格式选项（优先从缓存获取）
        let timeFormats: any[] = [];
        if (isCommonDataCached('timeFormat')) {
          timeFormats = getTimeFormatList();
        } else {
          timeFormats = await commonApi.listTimeFormat();
        }
        setTimeFormatOptions(
          (timeFormats || []).map((tf: any) => ({
            label: tf.hourMinuteSecondFormat || '',
            value: tf.hourMinuteSecondFormat || '',
          })),
        );

        // 加载数字格式选项（优先从缓存获取）
        let numberFormats: any = { list: [] };
        if (isCommonDataCached('numberFormat')) {
          numberFormats = { list: getNumberFormatList() };
        } else {
          numberFormats = { list: await commonApi.listNumberFormatOpt() };
        }
        console.log('numberFormats', (numberFormats as any)?.list?.list);
        setNumberFormatOptions(
          ((numberFormats as any)?.list?.list || []).map((nf: any) => ({
            label: nf.number || '',
            value: nf.numberCode || '',
          })),
        );

        // 加载国家选项（优先从缓存获取）
        let countries: any[] = [];
        if (isCommonDataCached('country')) {
          countries = getCountryList();
        } else {
          countries = await commonApi.getListCountry();
        }
        setCountryOptions(
          (countries || []).map((country: any) => ({
            label: country.text || country.name || '',
            value: country.countryCode || country.code || '',
          })),
        );

        // 加载客成团队（组织树）
        try {
          const orgTree = await employeeApi.orgTree({});
          setOrgTreeOptions(orgTree || []); // 直接存储树形结构
        } catch (error) {
          logger.error('加载客成团队失败:', error);
        }
      } catch (error) {
        logger.error('加载选项数据失败:', error);
      }
    };

    loadOptions();
  }, []);

  // 步骤配置
  const steps = useMemo(
    () => [
      { key: 'top', label: '基本信息' },
      { key: 'basic', label: '基础信息' },
      { key: 'contract', label: '合同参数' },
      { key: 'global', label: '全局参数' },
      { key: 'login', label: '登录方式' },
      { key: 'payment', label: '支付配置' },
      { key: 'product', label: '商品授权' },
    ],
    [],
  );

  const headerTitle = React.useMemo(() => {
    if (corporationId) return '编辑租户';
    if (isTest) return '创建测试租户';
    if (isTrial) return '创建试用租户';
    return '开通租户';
  }, [corporationId, isTest, isTrial]);

  const headerLeft = React.useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
          accessibilityLabel="返回"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
    [],
  );

  /**
   * 加载客成人员列表
   */
  const loadCustomerPersonnel = useMemoizedFn(async (orgId: string) => {
    if (!orgId) {
      setCustomerPersonnelOptions([]);
      return;
    }

    try {
      const personnel = await commonApi.listCustomerDepartment({ orgId });
      setCustomerPersonnelOptions(
        (personnel || []).map((p: any) => ({
          label: p.name || '',
          value: p.id || p.userId || '',
        })),
      );
    } catch (error) {
      logger.error('加载客成人员失败:', error);
      setCustomerPersonnelOptions([]);
    }
  });

  /**
   * 渲染客成团队树形选择器
   */
  const renderCustomerDeptTreePicker = (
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
              pickerStyles.option,
              isSelected && pickerStyles.optionSelected,
              { paddingLeft: spacing.lg + level * spacing.md },
            ]}
            onPress={() => {
              onSelect(org.organizationId, org.organizationName);
              onClose();
            }}
            activeOpacity={0.7}
          >
            <View style={pickerStyles.optionContent}>
              <View
                style={[pickerStyles.radioButton, isSelected && pickerStyles.radioButtonSelected]}
              >
                {isSelected && <View style={pickerStyles.radioButtonInner} />}
              </View>
              <Text
                style={[pickerStyles.optionText, isSelected && pickerStyles.optionTextSelected]}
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
        <View className="w-full bg-white pt-2 rounded-t-2xl">
          <View className="flex-row items-center justify-between px-4 py-2">
            <Text className="text-lg font-semibold text-text">选择客成团队</Text>
            <TouchableOpacity className="p-2" onPress={onClose}>
              <Icon name="close" type="material-community" size={wp(5)} color={colors.textLight} />
            </TouchableOpacity>
          </View>
          <Divider width={1} color={colors.border} />
          <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
            {orgTreeOptions.length === 0 ? (
              <View style={pickerStyles.emptyContainer}>
                <Text style={pickerStyles.emptyText}>暂无选项</Text>
              </View>
            ) : (
              orgTreeOptions.map(org => renderOrgNode(org))
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    );
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle,
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft, headerTitle]);

  /**
   * 加载商品详情并更新已选列表
   */
  const loadProductDetails = useMemoizedFn(
    async (selected: Array<{ productId: string; authorizedQuantity: number }>) => {
      if (!selected || selected.length === 0) return;

      try {
        // 获取试用商品列表以获取商品详情
        const allProducts = await tenantApi.getTrialProducts();

        // 查找选中商品的详情
        const productDetails = selected.map(sel => {
          const product = (allProducts as Product[]).find(
            p => p.id === sel.productId || (p as any).productId === sel.productId,
          );
          return {
            productId: sel.productId,
            productName: product?.name || (product as any)?.productName || '未知商品',
            unitName: (product as any)?.unitName || product?.unit || '',
            authorizedQuantity: sel.authorizedQuantity,
          };
        });

        // 合并到已选列表（去重）
        setSelectedProducts((prev = []) => {
          const existingIds = new Set(prev.map(p => p.productId));
          const newProducts = productDetails.filter(p => !existingIds.has(p.productId));
          return [...prev, ...newProducts];
        });
      } catch (error) {
        logger.error('加载商品详情失败:', error);
        showToast('加载商品详情失败');
      }
    },
  );

  /**
   * 初始化订单商品到 selectedProducts
   * 正式租户场景：从订单商品初始化 selectedProducts，允许修改授权数量
   */
  useEffect(() => {
    if (orderId && products && products.length > 0) {
      // 将订单商品转换为 selectedProducts 格式
      const orderProducts = (products as any[]).map((product: any) => ({
        productId: product.productId || product.id,
        productName: product.productName || product.name || '未知商品',
        unitName: product.unitName || product.unit || '',
        authorizedQuantity: product.quantity || product.authorizedQuantity || 1,
      }));
      setSelectedProducts(orderProducts);
    }
  }, [orderId, products]);

  const handleSubmit = useMemoizedFn(async (values: CorporationFormData) => {
    try {
      showLoading();

      // 处理地址数据（如果是 AddressData 对象，转换为 JSON 字符串）
      let addressValue: string | undefined;
      let primaryCountry = ''; // 主属国家（从地址中提取）

      if (values.address) {
        if (typeof values.address === 'string') {
          addressValue = values.address;
          // 尝试解析字符串地址，提取主属国家
          try {
            const addressData: AddressData = JSON.parse(values.address);
            primaryCountry = addressData.countryOrRegion || '';
          } catch (error) {
            logger.error('解析地址失败:', error);
          }
        } else {
          // AddressData 对象，转换为 JSON 字符串
          addressValue = JSON.stringify(values.address);
          primaryCountry = values.address.countryOrRegion || '';
        }
      }

      // 构建授权信息列表
      // 优先使用表单中选择的商品（试用/测试场景），其次使用订单中的商品
      let authInfoList: Array<{ productId: string; authorizedQuantity: number }> = [];
      if (selectedProducts && selectedProducts.length > 0) {
        // 使用表单中选择的试用/测试商品
        authInfoList = selectedProducts.map(p => ({
          productId: p.productId,
          authorizedQuantity: p.authorizedQuantity,
        }));
      } else if (products && products.length > 0) {
        // 使用订单中的商品
        authInfoList = (products as any[]).map((product: any) => ({
          productId: product.productId || product.id,
          authorizedQuantity: product.quantity || product.authorizedQuantity || 1,
        }));
      }

      // 构建租户创建数据
      const customerInfo = customer as any; // 获取客户信息

      const data: CreateCorporationData = {
        tenantInfo: {
          // 基础信息
          corporationName: values.corporationName,
          corporationCode: values.corporationCode,
          customerId,
          region: values.openAccountRegion,
          serviceType: values.serviceType ? Number(values.serviceType) : undefined,
          // 联系信息
          contacts: values.contacts,
          contactsEmail: values.contactsEmail,
          contactsPhone: values.contactsPhone,
          contactsPhoneAreaCode: values.contactsPhoneAreaCode || '86', // 联系人电话区号（默认中国）
          contactsPhoneRegion: values.contactsPhoneRegion || 'CN', // 联系人电话区域（默认中国）
          address: addressValue,
          // 合同参数
          salesEntity: values.salesEntity,
          payee: values.payee,
          invoiceIssuer: values.invoiceIssuer,
          customerDepartment: values.customerDepartment,
          customerPersonnelList: values.customerPersonnelList ? [values.customerPersonnelList] : [],
          // P2 新增字段
          saleChannel: values.saleChannel || [],
          businessScopeType: values.businessScopeType,
          shopType: values.shopType ? Number(values.shopType) : undefined,
          // 销售人员信息
          salerId: customerInfo?.salerId || customerInfo?.salespersonId || '',
          salerOrgId: customerInfo?.salerOrgId || customerInfo?.salesOrgId || 0,
          groupCustomerType: customerInfo?.orgChannel ? Number(customerInfo.orgChannel) : null, // 租户类型（使用数字类型的 orgChannel）
          // 时间相关
          accountOpeningTime: values.openAccountTime,
          expirationTime: values.expirationTime,
          // 国际化配置
          timeZone: values.timeZone,
          supportedCountry: values.supportedCountry || ['CN'],
          supportedLanguages: values.supportedLanguages || [],
          languageCode: values.tenantLanguage,
          // 币种信息（PC 端拼接格式：code,symbol,displayUnit,internationalSystemOfUnits）
          supportedCurrency: (values.supportedCurrencies || []).map((code: string) => {
            const curr = currencyOptions.find(opt => opt.value === code) as any;
            const data = curr?.currencyData;
            return data
              ? `${data.currencyCode},${data.currencySymbol},${data.displayUnit},${data.internationalSystemOfUnits}`
              : code;
          }),
          // 本币（PC 端拼接格式）
          currency: (() => {
            const selectedCurrency = currencyOptions.find(
              opt => opt.value === values.baseCurrency,
            ) as any;
            const currencyData = selectedCurrency?.currencyData;
            return currencyData
              ? `${currencyData.currencyCode},${currencyData.currencySymbol},${currencyData.displayUnit},${currencyData.internationalSystemOfUnits}`
              : values.baseCurrency;
          })(),
          dateFormat: values.dateFormat,
          timeFormat: values.timeFormat,
          numberFormat: values.numberFormat,
          primaryCountry, // 主属国家（从总部地址中提取）
          enableStatus: 1, // 启用状态（固定为1）
          // 登录方式
          loginAccountType: values.loginAccountType,
          pinCodeFormat: values.pinCodeFormat || '4', // PIN码格式
          adminLoginPhone: values.loginAccountType === '0' ? values.accountPhone : undefined,
          adminLoginEmail: values.loginAccountType === '1' ? values.accountEmail : undefined,
        },
        productAuth: {
          corporationId: null,
          orderId,
          orderNo,
          authInfoList,
        },
        // 支付配置：创建时暂不配置，在租户创建完成后单独配置
        paymentConfigData: null,
      };

      if (isTest) {
        await tenantApi.createTestCorporation(data);
      } else if (isTrial) {
        await tenantApi.createTrialCorporation(data);
      } else {
        await tenantApi.createCorporation(data);
      }

      hideLoading();
      showToast('创建成功');

      if (onSuccess) {
        onSuccess();
      }

      goBack();
    } catch (error) {
      hideLoading();
      logger.error('创建租户失败:', error);
      // showToast('创建租户失败，请稍后重试');
    }
  });

  const initialValues: CorporationFormData = useMemo(() => {
    // 根据不同场景预填充数据
    const getInitialValues = (): CorporationFormData => {
      // 从订单信息预填充
      const orderInfo = order as any;
      const customerInfo = customer as any;

      return {
        corporationName: orderInfo?.customerName || customerInfo?.customerName || '',
        corporationCode: '',
        openAccountRegion: '',
        customerType:
          customerInfo?.customerType || customerInfo?.orgChannel
            ? String(customerInfo.orgChannel)
            : '',
        serviceType: isTrial ? '2' : isTest ? '3' : '1',
        contacts: customerInfo?.contact || '',
        contactsEmail: customerInfo?.contactEmail || '',
        contactsPhone: customerInfo?.contactPhone || '',
        contactsPhoneAreaCode: '86', // 联系人电话区号（默认中国区号）
        contactsPhoneRegion: 'CN', // 联系人电话区域（默认中国）
        address: '',
        pinCodeFormat: '4', // PIN码格式（默认4位）
        salesEntity: '',
        payee: '',
        invoiceIssuer: '',
        customerDepartment: '',
        customerDepartmentName: '',
        customerPersonnelList: '',
        saleChannel: [], // 销售渠道
        businessScopeType: '', // 业态
        shopType: '', // 开店类型
        openAccountTime: '',
        expirationTime: '',
        timeZone: '',
        supportedCountry: ['CN'], // 默认支持中国
        supportedLanguages: [],
        tenantLanguage: '',
        supportedCurrencies: [],
        baseCurrency: '',
        dateFormat: '',
        timeFormat: '',
        numberFormat: '',
        loginAccountType: '0',
        accountPhone: customerInfo?.contactPhone || '',
        accountEmail: customerInfo?.contactEmail || '',
      };
    };

    return getInitialValues();
  }, [customer, order, isTrial, isTest]);

  // 验证当前步骤
  const validateCurrentStep = useMemoizedFn((values: CorporationFormData): boolean => {
    switch (currentStep) {
      case 0: // 基本信息
        if (!values.corporationName?.trim()) {
          showToast('请输入租户名称');
          return false;
        }
        if (!values.openAccountRegion) {
          showToast('请选择开户大区');
          return false;
        }
        if (!values.serviceType) {
          showToast('请选择服务类型');
          return false;
        }
        return true;
      case 1: // 基础信息
        if (!values.corporationCode?.trim()) {
          showToast('请输入租户编码');
          return false;
        }
        if (values.corporationCode.length < 6 || values.corporationCode.length > 30) {
          showToast('租户编码必须为6-30位');
          return false;
        }
        if (!/^[A-Za-z0-9]+$/.test(values.corporationCode)) {
          showToast('租户编码只能包含字母和数字');
          return false;
        }
        if (!values.contacts?.trim()) {
          showToast('请输入联系人');
          return false;
        }
        if (!values.contactsPhone?.trim()) {
          showToast('请输入联系电话');
          return false;
        }
        if (values.contactsEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactsEmail)) {
          showToast('请输入有效的邮箱地址');
          return false;
        }
        if (!values.businessScopeType) {
          showToast('请选择业态');
          return false;
        }
        if (!values.shopType) {
          showToast('请选择开店类型');
          return false;
        }
        if (!values.address) {
          showToast('请选择总部地址');
          return false;
        }
        return true;
      case 2: // 合同参数
        if (!values.salesEntity) {
          showToast('请选择销售主体');
          return false;
        }
        if (!values.payee) {
          showToast('请选择收款主体');
          return false;
        }
        if (!values.invoiceIssuer) {
          showToast('请选择开票主体');
          return false;
        }
        if (!values.customerDepartment) {
          showToast('请选择客成团队');
          return false;
        }
        if (!values.customerPersonnelList) {
          showToast('请选择客成人员');
          return false;
        }
        return true;
      case 3: // 全局参数
        if (!values.timeZone) {
          showToast('请选择时区');
          return false;
        }
        if (!values.supportedCountry || (values.supportedCountry as string[]).length === 0) {
          showToast('请至少选择一个支持国家');
          return false;
        }
        if (!values.supportedLanguages || (values.supportedLanguages as string[]).length === 0) {
          showToast('请至少选择一个支持语言');
          return false;
        }
        if (!values.tenantLanguage) {
          showToast('请选择租户语言');
          return false;
        }
        if (!values.supportedCurrencies || (values.supportedCurrencies as string[]).length === 0) {
          showToast('请至少选择一个支持币种');
          return false;
        }
        if (!values.baseCurrency) {
          showToast('请选择本币');
          return false;
        }
        return true;
      case 4: // 登录方式
        if (!values.loginAccountType) {
          showToast('请选择登录方式');
          return false;
        }
        if (values.loginAccountType === '0' && !values.accountPhone?.trim()) {
          showToast('请输入登录手机号');
          return false;
        }
        if (values.loginAccountType === '1') {
          if (!values.accountEmail?.trim()) {
            showToast('请输入登录邮箱');
            return false;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.accountEmail)) {
            showToast('请输入有效的邮箱地址');
            return false;
          }
        }
        return true;
      default:
        return true;
    }
  });

  // 下一步
  const handleNext = useMemoizedFn((values: CorporationFormData) => {
    if (!validateCurrentStep(values)) {
      return;
    }
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  });

  // 上一步
  const handlePrev = useMemoizedFn(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  });

  // 渲染当前步骤内容
  const renderStepContent = useMemoizedFn(
    (
      values: CorporationFormData,
      handleChange: (field: string) => (text: string) => void,
      handleBlur: (field: string) => () => void,
      setFieldValue: (field: string, value: any) => void,
      errors: any,
      touched: any,
    ) => {
      // 渲染引导提示
      const renderGuideTip = () => {
        const getGuideText = () => {
          if (corporationId) return '编辑租户信息';
          if (isTest) return '创建测试租户，仅供内部测试使用';
          if (isTrial) return '创建试用租户，试用期内免费使用';
          if (orderId) return '基于订单信息开通正式租户';
          return '创建正式租户，付费使用完整功能';
        };

        return (
          <View className="bg-primary/10 rounded-2xl p-4 mb-4">
            <Text className="text-sm text-primary font-medium">{getGuideText()}</Text>
          </View>
        );
      };

      switch (currentStep) {
        case 0: // 顶部表单
          return (
            <View>
              {renderGuideTip()}
              <Text className="text-base font-semibold text-text mb-4">基本信息</Text>

              {/* 租户名称 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  租户名称 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <TextInput
                  className="bg-white rounded-xl px-4 py-3 text-base"
                  placeholder="请输入租户名称"
                  value={values.corporationName}
                  onChangeText={handleChange('corporationName')}
                  onBlur={handleBlur('corporationName')}
                  placeholderTextColor={colors.textLight}
                />
                {touched.corporationName && errors.corporationName && (
                  <Text className="text-xs text-error mt-1">{errors.corporationName}</Text>
                )}
              </View>

              {/* 开户大区 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  开户大区 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.openAccountRegion as string}
                  onValueChange={value => handleChange('openAccountRegion')(value)}
                  options={openAccountRegionOptions}
                  placeholder="请选择开户大区"
                  required
                />
              </View>

              {/* 租户类型 */}
              {values.customerType && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">租户类型</Text>
                  <View className="bg-backgroundLight rounded-xl px-4 py-3">
                    <Text className="text-base text-text">
                      {values.customerType === '1'
                        ? '代理商'
                        : values.customerType === '2'
                        ? '直销'
                        : '-'}
                    </Text>
                  </View>
                </View>
              )}

              {/* 服务类型 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  服务类型 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.serviceType as string}
                  onValueChange={value => {
                    handleChange('serviceType')(value);
                    // 如果是试用版，显示到期时间字段
                    if (value === '2' && !values.expirationTime) {
                      // 可以在这里设置默认到期时间
                    }
                  }}
                  options={serviceTypeOptions}
                  placeholder="请选择服务类型"
                  required
                  disabled={!!isTrial || !!isTest} // 如果是试用或测试模式，禁用选择
                />
              </View>

              {/* 归属销售组织 */}
              {(customer as any)?.salerOrgName && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">归属销售组织</Text>
                  <View className="bg-backgroundLight rounded-xl px-4 py-3">
                    <Text className="text-base text-text">{(customer as any).salerOrgName}</Text>
                  </View>
                </View>
              )}

              {/* 销售人员 */}
              {(customer as any)?.salerName && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">销售人员</Text>
                  <View className="bg-backgroundLight rounded-xl px-4 py-3">
                    <Text className="text-base text-text">{(customer as any).salerName}</Text>
                  </View>
                </View>
              )}

              {/* 所属客户 */}
              {(customer as any)?.customerName && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">所属客户</Text>
                  <View className="bg-backgroundLight rounded-xl px-4 py-3">
                    <Text className="text-base text-text">{(customer as any).customerName}</Text>
                  </View>
                </View>
              )}
            </View>
          );
        case 1: // 基础信息
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">基础信息</Text>

              {/* 租户编码 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  租户编码 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <TextInput
                  className="bg-white rounded-xl px-4 py-3 text-base"
                  placeholder="请输入租户编码"
                  value={values.corporationCode}
                  onChangeText={handleChange('corporationCode')}
                  onBlur={handleBlur('corporationCode')}
                  placeholderTextColor={colors.textLight}
                  autoCapitalize="none"
                />
                <Text className="text-xs text-textLight mt-1">6-30位字母或数字</Text>
              </View>

              {/* 联系人 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  联系人 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <TextInput
                  className="bg-white rounded-xl px-4 py-3 text-base"
                  placeholder="请输入联系人姓名"
                  value={values.contacts as string}
                  onChangeText={handleChange('contacts')}
                  onBlur={handleBlur('contacts')}
                  placeholderTextColor={colors.textLight}
                />
              </View>

              {/* 联系邮箱 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  联系邮箱 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <TextInput
                  className="bg-white rounded-xl px-4 py-3 text-base"
                  placeholder="请输入联系邮箱"
                  value={values.contactsEmail as string}
                  onChangeText={handleChange('contactsEmail')}
                  onBlur={handleBlur('contactsEmail')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor={colors.textLight}
                />
              </View>

              {/* 联系电话 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  联系电话 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <TextInput
                  className="bg-white rounded-xl px-4 py-3 text-base"
                  placeholder="请输入联系电话"
                  value={values.contactsPhone as string}
                  onChangeText={handleChange('contactsPhone')}
                  onBlur={handleBlur('contactsPhone')}
                  keyboardType="phone-pad"
                  placeholderTextColor={colors.textLight}
                />
              </View>

              {/* 业态 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  业态 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.businessScopeType as string}
                  onValueChange={value => handleChange('businessScopeType')(value)}
                  options={businessScopeTypeOptions}
                  placeholder="请选择业态"
                  required
                />
                <Text className="text-xs text-textLight mt-1">请先配置业态选项</Text>
              </View>

              {/* 开店类型 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  开店类型 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.shopType as string}
                  onValueChange={value => handleChange('shopType')(value)}
                  options={shopTypeOptions}
                  placeholder="请选择开店类型"
                  required
                />
                <Text className="text-xs text-textLight mt-1">请先配置开店类型选项</Text>
              </View>

              {/* 销售渠道（多选）- 仅在选择业态后显示 */}
              {values.businessScopeType && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">
                    销售渠道 <Text className="text-xs text-textLight">(可多选)</Text>
                  </Text>
                  <View className="flex flex-col gap-2">
                    {saleChannelOptions.map(option => {
                      const isSelected = (values.saleChannel as string[])?.includes(option.value);
                      return (
                        <TouchableOpacity
                          key={option.value}
                          onPress={() => {
                            const currentChannels = (values.saleChannel as string[]) || [];
                            const newChannels = isSelected
                              ? currentChannels.filter(v => v !== option.value)
                              : [...currentChannels, option.value];
                            setFieldValue('saleChannel', newChannels);
                          }}
                          className={`flex-row items-center p-3 rounded-lg border ${
                            isSelected ? 'border-primary bg-primary/5' : 'border-gray-300'
                          }`}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: isSelected }}
                          accessibilityLabel={option.label}
                        >
                          <View
                            className={`w-5 h-5 rounded border-2 mr-3 flex items-center justify-center ${
                              isSelected ? 'border-primary bg-primary' : 'border-gray-400'
                            }`}
                          >
                            {isSelected && (
                              <Text className="text-white text-xs leading-none">✓</Text>
                            )}
                          </View>
                          <Text
                            className={`text-sm ${
                              isSelected ? 'text-primary font-medium' : 'text-text'
                            }`}
                          >
                            {option.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <Text className="text-xs text-textLight mt-1">
                    根据业态自动显示可选的销售渠道
                  </Text>
                </View>
              )}

              {/* 地址选择器 - 根据支持国家过滤 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  总部地址 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <Text className="text-xs text-textLight mb-2">
                  请先在"全局参数"步骤中选择支持国家
                </Text>
                <AddressSelector
                  value={values.address as string | AddressData | undefined}
                  onChange={address => {
                    handleChange('address')(JSON.stringify(address));
                  }}
                  placeholder="请选择总部地址"
                  required
                  allowedCountries={(values.supportedCountry as string[]) || undefined}
                />
              </View>
            </View>
          );
        case 2: // 合同参数
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">合同参数</Text>

              {/* 销售主体 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  销售主体 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.salesEntity as string}
                  onValueChange={value => handleChange('salesEntity')(value)}
                  options={salesEntityOptions}
                  placeholder="请选择销售主体"
                  required
                />
              </View>

              {/* 收款主体 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  收款主体 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.payee as string}
                  onValueChange={value => handleChange('payee')(value)}
                  options={payeeOptions}
                  placeholder="请选择收款主体"
                  required
                />
              </View>

              {/* 开票主体 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  开票主体 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.invoiceIssuer as string}
                  onValueChange={value => handleChange('invoiceIssuer')(value)}
                  options={invoiceIssuerOptions}
                  placeholder="请选择开票主体"
                  required
                />
              </View>

              {/* 客成团队 */}
              <View className="mb-4">
                <TouchableOpacity
                  className={`flex-row items-center border-b ${
                    touched.customerDepartment && errors.customerDepartment
                      ? 'border-error'
                      : 'border-border'
                  } py-2`}
                  onPress={() => {
                    setCustomerDeptModalVisible(true);
                  }}
                  activeOpacity={0.7}
                >
                  <View className="flex-[2]">
                    <Text className="text-sm text-text">
                      客成团队 <Text style={{ color: colors.error }}>*</Text>
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between flex-[4]">
                    <Text
                      className={`text-sm ${
                        values.customerDepartmentName ? 'text-text' : 'text-textLight'
                      }`}
                      numberOfLines={1}
                    >
                      {values.customerDepartmentName || '请选择客成团队'}
                    </Text>
                    <Icon
                      name="chevron-right"
                      type="material-community"
                      size={wp(5)}
                      color={colors.textLight}
                    />
                  </View>
                </TouchableOpacity>
                <Text className="text-xs text-textLight mt-1">选择负责该租户的客户成功团队</Text>
              </View>

              {/* 客成人员 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  客成人员 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.customerPersonnelList as string}
                  onValueChange={value => handleChange('customerPersonnelList')(value)}
                  options={customerPersonnelOptions}
                  placeholder={values.customerDepartment ? '请选择客成人员' : '请先选择客成团队'}
                  required
                  showSearch
                  modalTitle="选择客成人员"
                  disabled={!values.customerDepartment}
                />
                <Text className="text-xs text-textLight mt-1">
                  选择负责该租户的专属客户成功人员
                </Text>
              </View>

              {/* 开户时间 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">开户时间</Text>
                <UnifiedDatePicker
                  value={
                    values.openAccountTime ? new Date(values.openAccountTime as string) : undefined
                  }
                  onChange={date => {
                    handleChange('openAccountTime')(date.toISOString());
                  }}
                  placeholder="请选择开户时间"
                  mode="date"
                />
              </View>

              {/* 到期时间 */}
              {isTrial && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">到期时间</Text>
                  <UnifiedDatePicker
                    value={
                      values.expirationTime ? new Date(values.expirationTime as string) : undefined
                    }
                    onChange={date => {
                      handleChange('expirationTime')(date.toISOString());
                    }}
                    placeholder="请选择到期时间"
                    mode="date"
                  />
                </View>
              )}
            </View>
          );
        case 3: // 全局参数
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">全局参数</Text>

              {/* 时区 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  时区 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.timeZone as string}
                  onValueChange={value => handleChange('timeZone')(value)}
                  options={timeZoneOptions}
                  placeholder="请选择时区"
                  required
                  showSearch
                  modalTitle="选择时区"
                />
              </View>

              {/* 支持国家 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  支持国家 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedMultiPicker
                  value={(values.supportedCountry as string[]) || ['CN']}
                  onValueChange={selectedCountries => {
                    setFieldValue('supportedCountry', selectedCountries);
                  }}
                  options={countryOptions}
                  placeholder="请选择支持国家"
                  required
                  showSearch
                  modalTitle="选择支持国家"
                />
              </View>

              {/* 支持语言 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  支持语言 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedMultiPicker
                  value={(values.supportedLanguages as string[]) || []}
                  onValueChange={selectedValues => {
                    setFieldValue('supportedLanguages', selectedValues);
                    // 如果当前选择的租户语言不在支持语言列表中，清空租户语言
                    const currentTenantLanguage = values.tenantLanguage as string;
                    if (currentTenantLanguage && !selectedValues.includes(currentTenantLanguage)) {
                      setFieldValue('tenantLanguage', '');
                    }
                  }}
                  options={languageOptions}
                  placeholder="请选择支持语言"
                  required
                  showSearch
                  modalTitle="选择支持语言"
                />
              </View>

              {/* 租户语言 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  租户语言 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.tenantLanguage as string}
                  onValueChange={value => handleChange('tenantLanguage')(value)}
                  options={languageOptions.filter(opt =>
                    (values.supportedLanguages as string[])?.includes(opt.value),
                  )}
                  placeholder={
                    (values.supportedLanguages as string[])?.length > 0
                      ? '请选择租户语言'
                      : '请先选择支持语言'
                  }
                  required
                  disabled={(values.supportedLanguages as string[])?.length === 0}
                  showSearch
                  modalTitle="选择租户语言"
                />
              </View>

              {/* 支持币种 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  支持币种 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedMultiPicker
                  value={(values.supportedCurrencies as string[]) || []}
                  onValueChange={selectedCurrencies => {
                    setFieldValue('supportedCurrencies', selectedCurrencies);
                    // 如果当前选择的本币不在支持币种列表中，清空本币
                    const currentBaseCurrency = values.baseCurrency as string;
                    if (currentBaseCurrency && !selectedCurrencies.includes(currentBaseCurrency)) {
                      setFieldValue('baseCurrency', '');
                    }
                  }}
                  options={currencyOptions}
                  placeholder="请选择支持币种"
                  required
                  showSearch
                  modalTitle="选择支持币种"
                />
              </View>

              {/* 本币 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  本币 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.baseCurrency as string}
                  onValueChange={value => handleChange('baseCurrency')(value)}
                  options={currencyOptions}
                  placeholder="请选择本币"
                  required
                  showSearch
                  modalTitle="选择本币"
                />
              </View>

              {/* 日期格式 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">日期格式</Text>
                <UnifiedPicker
                  value={values.dateFormat as string}
                  onValueChange={value => handleChange('dateFormat')(value)}
                  options={dateFormatOptions}
                  placeholder="请选择日期格式"
                  showSearch
                  modalTitle="选择日期格式"
                />
              </View>

              {/* 时间格式 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">时间格式</Text>
                <UnifiedPicker
                  value={values.timeFormat as string}
                  onValueChange={value => handleChange('timeFormat')(value)}
                  options={timeFormatOptions}
                  placeholder="请选择时间格式"
                  showSearch
                  modalTitle="选择时间格式"
                />
              </View>

              {/* 数字格式 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">数字格式</Text>
                <UnifiedPicker
                  value={values.numberFormat as string}
                  onValueChange={value => handleChange('numberFormat')(value)}
                  options={numberFormatOptions}
                  placeholder="请选择数字格式"
                  showSearch
                  modalTitle="选择数字格式"
                />
              </View>
            </View>
          );
        case 4: // 登录方式
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">登录方式</Text>

              {/* 登录方式 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  登录方式 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.loginAccountType as string}
                  onValueChange={value => {
                    handleChange('loginAccountType')(value);
                    // 根据登录方式自动填充账号
                    if (value === '0') {
                      // 手机号登录，使用联系人手机号
                      if (values.contactsPhone) {
                        handleChange('accountPhone')(values.contactsPhone as string);
                      }
                    } else if (value === '1') {
                      // 邮箱登录，使用联系人邮箱
                      if (values.contactsEmail) {
                        handleChange('accountEmail')(values.contactsEmail as string);
                      }
                    }
                  }}
                  options={loginMethodOptions}
                  placeholder="请选择登录方式"
                  required
                />
              </View>

              {/* PIN码格式 */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text mb-2">
                  PIN码格式 <Text style={{ color: colors.error }}>*</Text>
                </Text>
                <UnifiedPicker
                  value={values.pinCodeFormat as string}
                  onValueChange={handleChange('pinCodeFormat')}
                  options={pinCodeFormatOptions}
                  placeholder="请选择PIN码格式"
                  required
                />
              </View>

              {/* 登录手机号 */}
              {values.loginAccountType === '0' && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">
                    登录手机号 <Text style={{ color: colors.error }}>*</Text>
                  </Text>
                  <TextInput
                    className="bg-white rounded-xl px-4 py-3 text-base"
                    placeholder="请输入登录手机号"
                    value={values.accountPhone as string}
                    onChangeText={handleChange('accountPhone')}
                    onBlur={handleBlur('accountPhone')}
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
              )}

              {/* 登录邮箱 */}
              {values.loginAccountType === '1' && (
                <View className="mb-4">
                  <Text className="text-sm font-medium text-text mb-2">
                    登录邮箱 <Text style={{ color: colors.error }}>*</Text>
                  </Text>
                  <TextInput
                    className="bg-white rounded-xl px-4 py-3 text-base"
                    placeholder="请输入登录邮箱"
                    value={values.accountEmail as string}
                    onChangeText={handleChange('accountEmail')}
                    onBlur={handleBlur('accountEmail')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
              )}
            </View>
          );
        case 5: // 支付配置
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">支付配置</Text>
              <View className="rounded-xl p-4 mt-4 bg-info/10 border border-info/20">
                <View className="flex-row items-start mb-3">
                  <Icon
                    name="information-outline"
                    type="material-community"
                    size={wp(5)}
                    color={colors.info}
                  />
                  <View className="flex-1 ml-3">
                    <Text className="text-sm text-text font-medium">支付配置说明</Text>
                    <Text className="text-xs text-textLight mt-1">
                      支付配置将在租户创建完成后单独进行设置
                    </Text>
                  </View>
                </View>
                <View className="bg-white rounded-lg p-3">
                  <Text className="text-sm text-text mb-2">可配置的支付方式包括：</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {['微信支付', '支付宝', '银联支付', 'Visa', 'MasterCard'].map(method => (
                      <View key={method} className="bg-backgroundLight px-3 py-1.5 rounded-full">
                        <Text className="text-xs text-textLight">{method}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <Text className="text-xs text-textLight mt-3">
                  创建成功后，您可以在租户详情页面的"支付配置"中管理支付渠道
                </Text>
              </View>

              {/* 支付配置功能预览 */}
              <View className="mt-4">
                <Text className="text-sm font-medium text-text mb-3">支付配置功能</Text>
                <View className="flex-row flex-wrap gap-3">
                  <View className="bg-white rounded-xl p-4 flex-1 min-w-[wp(42)] border border-gray-100">
                    <Icon
                      name="credit-card-outline"
                      type="material-community"
                      size={wp(6)}
                      color={colors.primary}
                    />
                    <Text className="text-sm text-text font-medium mt-2">支付渠道</Text>
                    <Text className="text-xs text-textLight mt-1">配置支持的支付方式</Text>
                  </View>
                  <View className="bg-white rounded-xl p-4 flex-1 min-w-[wp(42)] border border-gray-100">
                    <Icon
                      name="chart-arc"
                      type="material-community"
                      size={wp(6)}
                      color={colors.success}
                    />
                    <Text className="text-sm text-text font-medium mt-2">MDR配置</Text>
                    <Text className="text-xs text-textLight mt-1">设置手续费率</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        case 6: // 商品授权
          return (
            <View>
              <Text className="text-base font-semibold text-text mb-4">商品授权</Text>

              {/* 试用/测试场景：添加商品按钮 */}
              {(isTrial || isTest) && (
                <TouchableOpacity
                  className="bg-primary rounded-xl py-4 mb-4 flex-row items-center justify-center"
                  onPress={() => {
                    // 跳转到试用商品选择页面
                    navigate('TrialProductSelector', {
                      onSelect: (
                        selected: Array<{ productId: string; authorizedQuantity: number }>,
                      ) => {
                        // 加载商品详情并更新已选列表
                        loadProductDetails(selected);
                      },
                    });
                  }}
                  activeOpacity={0.8}
                >
                  <Icon name="plus" type="material-community" size={wp(5)} color={colors.white} />
                  <Text className="text-base text-white font-medium ml-2">
                    {isTrial ? '增加试用授权' : '增加测试授权'}
                  </Text>
                </TouchableOpacity>
              )}

              {/* 已选商品列表（统一显示，支持数量编辑） */}
              {selectedProducts && selectedProducts.length > 0 && (
                <View className="mb-4">
                  <Text className="text-sm text-textLight mb-2">
                    {orderId ? '订单商品（可调整授权数量）：' : '已授权商品：'}
                  </Text>
                  <View className="bg-white rounded-xl border border-gray-100">
                    {selectedProducts.map((product, index) => (
                      <View
                        key={product.productId || index}
                        className="flex-row items-center justify-between p-4 border-b border-gray-100 last:border-0"
                      >
                        <View className="flex-1">
                          <Text className="text-sm text-text" numberOfLines={1}>
                            {product.productName}
                          </Text>
                          {product.unitName && (
                            <Text className="text-xs text-textLight mt-1">
                              单位: {product.unitName}
                            </Text>
                          )}
                        </View>

                        {/* 数量控制区 */}
                        <View className="flex-row items-center">
                          {/* 减少按钮 */}
                          <TouchableOpacity
                            onPress={() => {
                              const updated = selectedProducts.map(p =>
                                p.productId === product.productId
                                  ? {
                                      ...p,
                                      authorizedQuantity: Math.max(1, p.authorizedQuantity - 1),
                                    }
                                  : p,
                              );
                              setSelectedProducts(updated);
                            }}
                            className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center mr-2"
                            activeOpacity={0.7}
                          >
                            <Icon
                              name="minus"
                              type="material-community"
                              size={wp(4)}
                              color={colors.text}
                            />
                          </TouchableOpacity>

                          {/* 数量显示 */}
                          <Text
                            className="text-sm text-text font-medium mx-2"
                            style={{ minWidth: wp(8), textAlign: 'center' }}
                          >
                            {product.authorizedQuantity}
                          </Text>

                          {/* 增加按钮 */}
                          <TouchableOpacity
                            onPress={() => {
                              const updated = selectedProducts.map(p =>
                                p.productId === product.productId
                                  ? { ...p, authorizedQuantity: p.authorizedQuantity + 1 }
                                  : p,
                              );
                              setSelectedProducts(updated);
                            }}
                            className="w-8 h-8 rounded-full bg-primary items-center justify-center mr-2"
                            activeOpacity={0.7}
                          >
                            <Icon
                              name="plus"
                              type="material-community"
                              size={wp(4)}
                              color={colors.white}
                            />
                          </TouchableOpacity>

                          {/* 删除按钮（仅试用/测试场景显示） */}
                          {(isTrial || isTest) && (
                            <TouchableOpacity
                              onPress={() => {
                                const updated = selectedProducts.filter(
                                  p => p.productId !== product.productId,
                                );
                                setSelectedProducts(updated);
                              }}
                              className="p-1"
                            >
                              <Icon
                                name="close-circle"
                                type="material-community"
                                size={wp(5)}
                                color={colors.error}
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* 空状态提示 */}
              {!orderId && (!selectedProducts || selectedProducts.length === 0) && (
                <View className="rounded-xl p-4 mt-4 bg-backgroundLight">
                  <Text className="text-sm text-text mb-2">
                    {isTrial || isTest
                      ? '请添加试用/测试商品进行授权'
                      : '商品授权将在租户创建完成后进行设置'}
                  </Text>
                  <Text className="text-xs text-textLight">
                    您可以在租户详情页面的"订单视角"或"商品视角"Tab中进行商品授权
                  </Text>
                </View>
              )}

              {/* 订单信息 */}
              {orderId && (
                <View className="mt-3 p-3 bg-white rounded-lg border border-gray-100">
                  <Text className="text-xs text-textLight mb-1">关联订单：</Text>
                  <Text className="text-sm text-text">{orderNo || orderId}</Text>
                </View>
              )}
            </View>
          );
        default:
          return null;
      }
    },
  );

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        {/* 步骤指示器 */}
        <StepIndicator steps={steps} currentStep={currentStep} />

        {/* 表单内容 */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: wp(4) }}
          showsVerticalScrollIndicator={false}
        >
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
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
              <View>
                {/* 基本信息提示 */}
                {((customer as any) || (order as any)) && (
                  <View
                    className="rounded-xl p-4 mb-4"
                    style={{ backgroundColor: colors.info + '20' }}
                  >
                    <Text className="text-sm text-text">
                      {(customer as any)
                        ? `客户: ${(customer as any).customerName || customerId}`
                        : ''}
                      {(order as any) ? `订单: ${orderNo || orderId}` : ''}
                    </Text>
                  </View>
                )}

                {/* 当前步骤内容 */}
                {renderStepContent(
                  values,
                  handleChange as (field: string) => (text: string) => void,
                  handleBlur as unknown as (field: string) => () => void,
                  setFieldValue,
                  errors,
                  touched,
                )}

                {/* 导航按钮 */}
                <View className="flex-row gap-3 mt-6">
                  {currentStep > 0 && (
                    <TouchableOpacity
                      className="flex-1 bg-white` rounded-xl py-4"
                      onPress={handlePrev}
                      activeOpacity={0.8}
                    >
                      <Text className="text-center text-text font-semibold text-base">上一步</Text>
                    </TouchableOpacity>
                  )}
                  {currentStep < steps.length - 1 ? (
                    <TouchableOpacity
                      className="flex-1 bg-primary rounded-xl py-4"
                      onPress={() => handleNext(values)}
                      activeOpacity={0.8}
                    >
                      <Text className="text-center text-white font-semibold text-base">下一步</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      className="flex-1 bg-primary rounded-xl py-4"
                      onPress={() => {
                        Alert.alert('确认提交', `确定要${headerTitle}吗？`, [
                          { text: '取消', style: 'cancel' },
                          {
                            text: '确定',
                            onPress: () => submitForm(),
                          },
                        ]);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text className="text-center text-white font-semibold text-base">提交</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {/* 客成团队树形选择器弹层 */}
                {renderCustomerDeptTreePicker(
                  customerDeptModalVisible,
                  () => {
                    setCustomerDeptModalVisible(false);
                  },
                  values.customerDepartment as string,
                  (orgId, orgName) => {
                    setFieldValue('customerDepartment', orgId);
                    setFieldValue('customerDepartmentName', orgName);
                    // 清空客成人员
                    setFieldValue('customerPersonnelList', '');
                    // 加载该团队下的客成人员
                    loadCustomerPersonnel(orgId);
                  },
                )}
              </View>
            )}
          </Formik>
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}

// 选择器样式
const pickerStyles = StyleSheet.create({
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
    color: colors.textSecondary,
  },
});
