/**
 * 合同管理表单页面（创建/编辑）
 * 提供合同的创建和编辑功能
 */
import { useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi, type OrgTreeNode } from '../../../../api/common';
import { contractApi, type ContractData, type ContractTemplate } from '../../../../api/contract';
import { employeeApi, type Employee } from '../../../../api/employee';
import { orderApi } from '../../../../api/order';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ConfirmDialog, UnifiedButton } from '../../../../components/unified';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';
import ChannelAgencyForm from './components/ChannelAgencyForm';
import FrameworkContractForm from './components/FrameworkContractForm';
import PaymentInstructionForm from './components/PaymentInstructionForm';
import ProductListTable, {
    type ProductListItem,
} from './components/ProductListTable';
import ProductSelector from './components/ProductSelector';
import SalesContractForm from './components/SalesContractForm';
import SupplementaryAgreementForm from './components/SupplementaryAgreementForm';

interface ContractFormRouteParams {
  contractId?: string;
  id?: string;
  onSuccess?: () => void;
}

/**
 * 合同表单数据接口
 */
interface ContractFormData {
  contractName: string;
  contractType?: string;
  contractTypeName?: string;
  customerId?: string;
  customerName?: string;
  contractNo?: string;
  signDate?: string;
  effectiveDate?: string;
  expiryDate?: string;
  amount?: string;
  status?: string;
  remark?: string;
  contractMedium?: string;        // 合同介质：0-纸质合同，1-电子合同，2-外部电子签合同
  eSignPlatform?: string;         // 电子签平台：0-e签宝，1-PandaDoc
  salesOrgId?: string;             // 归属销售组织ID
  salesOrgName?: string;           // 归属销售组织名称
  ownerId?: string;                // 负责人ID
  ownerName?: string;              // 负责人名称
  contractDocument?: string;       // 合同文件链接
  contractFileName?: string;       // 合同文件名称
}

/**
 * 表单验证规则
 */
const validateForm = (values: ContractFormData) => {
  const errors: Partial<Record<keyof ContractFormData, string>> = {};

  if (!values.contractName || !values.contractName.trim()) {
    errors.contractName = '合同名称不能为空';
  } else if (values.contractName.length > 100) {
    errors.contractName = '合同名称不能超过100个字符';
  }

  if (values.remark && values.remark.length > 500) {
    errors.remark = '备注不能超过500个字符';
  }

  return errors;
};

/**
 * 合同状态选项
 */
const contractStatusOptions = [
  { label: '草稿', value: 'DRAFT' },
  { label: '已提交', value: 'SUBMITTED' },
];

/**
 * 合同介质选项
 */
const contractMediumOptions = [
  { label: '纸质合同', value: '0' },
  { label: '电子合同', value: '1' },
  { label: '外部电子签合同', value: '2' },
];

/**
 * 电子签平台选项
 */
const eSignPlatformOptions = [
  { label: 'e签宝', value: '0' },
  { label: 'PandaDoc', value: '1' },
];

/**
 * 合同管理表单页面
 */
export default function ContractManagementFormScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ContractFormRouteParams | undefined;
  const contractId = params?.contractId || params?.id;
  const onSuccess = params?.onSuccess;

  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [productList, setProductList] = useState<ProductListItem[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [salesOrgTree, setSalesOrgTree] = useState<OrgTreeNode[]>([]);
  const [employeeList, setEmployeeList] = useState<Array<{ id: string; name: string }>>([]);
  const [uploadedFile, setUploadedFile] = useState<{ url: string; name: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [salesOrgModalVisible, setSalesOrgModalVisible] = useState(false);
  const [productSelectorVisible, setProductSelectorVisible] = useState(false);
  const [initialValues, setInitialValues] = useState<ContractFormData>({
    contractName: '',
    contractType: '',
    customerId: '',
    customerName: '',
    contractNo: '',
    signDate: '',
    effectiveDate: '',
    expiryDate: '',
    amount: '',
    status: 'DRAFT',
    remark: '',
    contractMedium: '',
    eSignPlatform: '',
    salesOrgId: '',
    salesOrgName: '',
    ownerId: '',
    ownerName: '',
    contractDocument: '',
    contractFileName: '',
  });

  // 设置导航栏
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerLeft: () => (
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
          <Text className="text-xl font-semibold text-text ml-2">
            {contractId ? '编辑合同' : '创建合同'}
          </Text>
        </View>
      ),
    });
  }, [navigation, contractId]);

  // 如果是编辑模式，获取合同详情
  useEffect(() => {
    if (contractId) {
      fetchContractDetail();
    }
  }, [contractId]);

  /**
   * 获取销售组织树
   */
  useEffect(() => {
    const fetchSalesOrgTree = async () => {
      try {
        const tree = await commonApi.listSalesCompany();
        setSalesOrgTree(Array.isArray(tree) ? tree : []);
      } catch (error) {
        logger.error('获取销售组织树失败:', error);
      }
    };
    fetchSalesOrgTree();
  }, []);

  /**
   * 获取员工列表（负责人）
   */
  useEffect(() => {
    const fetchEmployeeList = async () => {
      try {
        const response = await employeeApi.allEmployee({ pageNum: 1, pageSize: 1000 });
        const employees = (response as any).list || [];
        setEmployeeList(employees.map((emp: Employee) => ({
          id: emp.id || '',
          name: emp.name || '',
        })));
      } catch (error) {
        logger.error('获取员工列表失败:', error);
      }
    };
    fetchEmployeeList();
  }, []);

  /**
   * 渲染销售组织树节点
   */
  const renderOrgNode = useMemoizedFn((
    org: OrgTreeNode,
    level: number,
    selectedOrgId: string | undefined,
    onSelect: (orgId: string, orgName: string) => void,
  ): React.ReactNode => {
    const isSelected = org.id === selectedOrgId;
    return (
      <View key={org.id}>
        <TouchableOpacity
          style={{
            paddingLeft: wp(4) + level * wp(3),
            paddingVertical: wp(2),
            backgroundColor: isSelected ? colors.primary + '10' : 'transparent',
          }}
          onPress={() => {
            onSelect(org.id, org.name);
            setSalesOrgModalVisible(false);
          }}
          activeOpacity={0.7}
        >
          <View className="flex-row items-center">
            <View
              className="w-4 h-4 rounded-full border-2 mr-2 items-center justify-center"
              style={{
                borderColor: isSelected ? colors.primary : colors.textLight,
              }}
            >
              {isSelected && (
                <View
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: colors.primary }}
                />
              )}
            </View>
            <Text
              className={`text-sm ${isSelected ? 'text-primary font-medium' : 'text-text'}`}
            >
              {org.name}
            </Text>
          </View>
        </TouchableOpacity>
        {org.children && org.children.map(child =>
          renderOrgNode(child, level + 1, selectedOrgId, onSelect),
        )}
      </View>
    );
  });

  /**
   * 获取合同详情
   */
  const fetchContractDetail = useMemoizedFn(async () => {
    if (!contractId) return;

    try {
      setLoading(true);
      const res = await contractApi.getContractDetail({ id: contractId });
      const detail = res as any;
      setInitialValues({
        contractName: detail.contractName || '',
        contractType: detail.contractType || detail.contractTypeValue || '',
        contractTypeName: detail.contractType || detail.contractTypeValue || '',
        customerId: detail.customerId || '',
        customerName: detail.customerName || '',
        contractNo: detail.contractNo || '',
        signDate: detail.signDate || '',
        effectiveDate: detail.effectiveDate || '',
        expiryDate: detail.expiryDate || '',
        amount: detail.amount ? String(detail.amount) : '',
        status: detail.status || 'DRAFT',
        remark: detail.remark || '',
        contractMedium: detail.contractMedium || '',
        eSignPlatform: detail.eSignPlatform || '',
        salesOrgId: detail.salesOrgId || '',
        salesOrgName: detail.salesOrgName || '',
        ownerId: detail.ownerId || '',
        ownerName: detail.ownerName || '',
        contractDocument: detail.contractDocument || '',
        contractFileName: detail.contractFileName || '',
      });
      
      // 如果有合同文件，设置已上传文件状态
      if (detail.contractDocument && detail.contractFileName) {
        setUploadedFile({
          url: detail.contractDocument,
          name: detail.contractFileName,
        });
      }
      
      // 加载商品清单数据
      if (detail.contractProducts || detail.products) {
        const products = detail.contractProducts || detail.products || [];
        setProductList(Array.isArray(products) ? products : []);
      }
    } catch (error) {
      logger.error('获取合同详情失败:', error);
      showToast('获取合同详情失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: ContractFormData) => {
    try {
      setLoading(true);

      const submitData: ContractData = {
        ...(contractId && { id: contractId }),
        contractName: values.contractName,
        contractType: values.contractType || values.contractTypeName,
        customerId: values.customerId,
        status: values.status || 'DRAFT',
        contractNo: values.contractNo,
        signDate: values.signDate,
        effectiveDate: values.effectiveDate,
        expiryDate: values.expiryDate,
        amount: totalAmount > 0 ? totalAmount : (values.amount ? Number(values.amount) : undefined),
        remark: values.remark,
        contractProducts: productList.length > 0 ? productList : undefined,
        contractMedium: values.contractMedium,
        eSignPlatform: values.eSignPlatform,
        salesOrgId: values.salesOrgId,
        ownerId: values.ownerId,
        contractDocument: values.contractDocument,
        contractFileName: values.contractFileName,
      };

      await contractApi.createContract(submitData);
      showToast(contractId ? '合同更新成功' : '合同创建成功');
      onSuccess?.();
      goBack();
    } catch (error) {
      logger.error('提交合同失败:', error);
      showToast('提交合同失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 选择器组件
   */
  const SelectorField = React.memo<{
    label: string;
    value: string | undefined;
    options: Array<{ label: string; value: string }>;
    onSelect: (value: string) => void;
    isRequired?: boolean;
  }>(({ label, value, options, onSelect, isRequired = false }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const selectedOption = options.find(opt => opt.value === value);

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
            className={`flex-1 text-sm ${selectedOption ? 'text-text' : 'text-textLight'}`}
          >
            {selectedOption ? selectedOption.label : `请选择${label}`}
          </Text>
          <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
        </TouchableOpacity>

        <BottomSheet
          isVisible={modalVisible}
          onBackdropPress={() => setModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择{label}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {options.map(option => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    onSelect(option.value);
                    setModalVisible(false);
                  }}
                  className="py-3 border-b border-gray-100"
                  activeOpacity={0.7}
                >
                  <Text className="text-base text-text">{option.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>
    );
  });

  if (loading && contractId) {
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
      <Formik<ContractFormData>
        initialValues={initialValues}
        validate={validateForm}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ handleChange, handleBlur, handleSubmit: submitForm, values, errors, touched, setFieldValue }) => {
          // 当合同类型变化时，自动设置电子签平台
          React.useEffect(() => {
            // 如果合同介质不是电子合同，不处理
            if (values.contractMedium !== '1') {
              return;
            }

            // 如果合同类型为空，不处理
            if (!values.contractType && !values.contractTypeName) {
              return;
            }

            // 根据合同类型名称判断使用哪个平台
            // 以下合同类型使用 PandaDoc：
            // - MERCHANT AGREEMENT 中英双语（新加坡）
            // - Agent Agreement
            // - MERCHANT AGREEMENT 中英双语（马来西亚三方协议）
            // - 北美商户协议
            const contractTypeName = values.contractTypeName || values.contractType || '';
            const pandaDocContractNames = [
              'MERCHANT AGREEMENT 中英双语（新加坡）',
              'Agent Agreement',
              'MERCHANT AGREEMENT 中英双语（马来西亚三方协议）',
              '北美商户协议',
            ];
            const shouldUsePandaDoc = pandaDocContractNames.some((name) =>
              contractTypeName.includes(name),
            );
            const targetPlatform = shouldUsePandaDoc ? '1' : '0'; // 1-PandaDoc, 0-e签宝

            // 只有当电子签平台未设置或需要改变时才设置
            if (!values.eSignPlatform || values.eSignPlatform !== targetPlatform) {
              setFieldValue('eSignPlatform', targetPlatform);
            }
          }, [values.contractType, values.contractTypeName, values.contractMedium, values.eSignPlatform, setFieldValue]);

          return (
          <View className="flex-1">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: wp(20) }}
            >
              {/* 合同名称 */}
              <View className="mx-4 mb-4 mt-4">
                <View className="flex-row items-center mb-2">
                  <View className="w-3">
                    <Text className="text-error ml-1">*</Text>
                  </View>
                  <Text className="text-sm text-text">合同名称</Text>
                </View>
                <View
                  className={`flex-row items-center border-b ${errors.contractName && touched.contractName ? 'border-error' : 'border-border'} py-2`}
                >
                  <TextInput
                    placeholder="请输入合同名称"
                    value={values.contractName}
                    placeholderTextColor={colors.textLight}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('contractName')}
                    onBlur={handleBlur('contractName')}
                  />
                </View>
                {errors.contractName && touched.contractName && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.contractName}</Text>
                  </View>
                )}
              </View>

              {/* 合同编号 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">合同编号</Text>
                </View>
                <View className="flex-row items-center border-b border-border py-2">
                  <TextInput
                    placeholder="请输入合同编号"
                    value={values.contractNo}
                    placeholderTextColor={colors.textLight}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('contractNo')}
                    onBlur={handleBlur('contractNo')}
                  />
                </View>
              </View>

              {/* 合同介质 */}
              <SelectorField
                label="合同介质"
                value={values.contractMedium}
                options={contractMediumOptions}
                onSelect={(value) => {
                  setFieldValue('contractMedium', value);
                  // 如果切换为纸质合同或外部电子签合同，清空电子签平台
                  if (value === '0' || value === '2') {
                    setFieldValue('eSignPlatform', '');
                  }
                  // 如果切换为电子合同，根据合同类型自动设置电子签平台
                  if (value === '1' && values.contractType) {
                    // 根据合同类型名称判断使用哪个平台
                    // 以下合同类型使用 PandaDoc：
                    // - MERCHANT AGREEMENT 中英双语（新加坡）
                    // - Agent Agreement
                    // - MERCHANT AGREEMENT 中英双语（马来西亚三方协议）
                    // - 北美商户协议
                    const contractTypeName = values.contractTypeName || values.contractType || '';
                    const pandaDocContractNames = [
                      'MERCHANT AGREEMENT 中英双语（新加坡）',
                      'Agent Agreement',
                      'MERCHANT AGREEMENT 中英双语（马来西亚三方协议）',
                      '北美商户协议',
                    ];
                    const shouldUsePandaDoc = pandaDocContractNames.some((name) =>
                      contractTypeName.includes(name),
                    );
                    const targetPlatform = shouldUsePandaDoc ? '1' : '0'; // 1-PandaDoc, 0-e签宝
                    setFieldValue('eSignPlatform', targetPlatform);
                  }
                }}
                isRequired={false}
              />

              {/* 电子签平台（仅当合同介质为电子合同时显示） */}
              {values.contractMedium === '1' && (
                <SelectorField
                  label="电子签平台"
                  value={values.eSignPlatform}
                  options={eSignPlatformOptions}
                  onSelect={(value) => {
                    setFieldValue('eSignPlatform', value);
                  }}
                  isRequired={false}
                />
              )}

              {/* 归属销售组织 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">归属销售组织</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setSalesOrgModalVisible(true);
                  }}
                  className="flex-row items-center border-b border-border py-2"
                  activeOpacity={0.7}
                >
                  <Text
                    className={`flex-1 text-sm ${values.salesOrgName ? 'text-text' : 'text-textLight'}`}
                  >
                    {values.salesOrgName || '请选择归属销售组织'}
                  </Text>
                  <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
                </TouchableOpacity>

                <BottomSheet
                  isVisible={salesOrgModalVisible}
                  onBackdropPress={() => setSalesOrgModalVisible(false)}
                >
                  <View className="bg-white rounded-t-3xl p-4 max-h-96">
                    <View className="flex-row items-center justify-between mb-4">
                      <Text className="text-lg font-semibold text-text">选择归属销售组织</Text>
                      <TouchableOpacity onPress={() => setSalesOrgModalVisible(false)}>
                        <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
                      </TouchableOpacity>
                    </View>
                    <ScrollView showsVerticalScrollIndicator={false}>
                      {salesOrgTree.length > 0 ? (
                        salesOrgTree.map(org =>
                          renderOrgNode(org, 0, values.salesOrgId, (orgId, orgName) => {
                            setFieldValue('salesOrgId', orgId);
                            setFieldValue('salesOrgName', orgName);
                          }),
                        )
                      ) : (
                        <View className="py-8 items-center">
                          <Text className="text-sm text-textLight">暂无销售组织数据</Text>
                        </View>
                      )}
                    </ScrollView>
                  </View>
                </BottomSheet>
              </View>

              {/* 负责人 */}
              <SelectorField
                label="负责人"
                value={values.ownerId}
                options={employeeList.map(emp => ({ label: emp.name, value: emp.id }))}
                onSelect={(value) => {
                  const selectedEmployee = employeeList.find(emp => emp.id === value);
                  setFieldValue('ownerId', value);
                  setFieldValue('ownerName', selectedEmployee?.name || '');
                }}
                isRequired={false}
              />

              {/* 客户名称 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">客户名称</Text>
                </View>
                <View className="flex-row items-center border-b border-border py-2">
                  <TextInput
                    placeholder="请输入客户名称"
                    value={values.customerName}
                    placeholderTextColor={colors.textLight}
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('customerName')}
                    onBlur={handleBlur('customerName')}
                  />
                </View>
              </View>

              {/* 合同状态 */}
              <SelectorField
                label="合同状态"
                value={values.status}
                options={contractStatusOptions}
                onSelect={(value) => {
                  setFieldValue('status', value);
                }}
                isRequired={false}
              />

              {/* 合同金额 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">合同金额</Text>
                </View>
                <View className="flex-row items-center border-b border-border py-2">
                  <TextInput
                    placeholder="请输入合同金额"
                    value={values.amount}
                    placeholderTextColor={colors.textLight}
                    keyboardType="numeric"
                    style={{
                      flex: 1,
                      fontSize: wp(3),
                      textAlignVertical: 'center',
                      paddingVertical: 0,
                      paddingHorizontal: 0,
                      includeFontPadding: false,
                      lineHeight: Platform.select({
                        ios: wp(3) * 1.2,
                        android: wp(3) * 1.4,
                      }) as number,
                    }}
                    underlineColorAndroid="transparent"
                    clearButtonMode="never"
                    onChangeText={handleChange('amount')}
                    onBlur={handleBlur('amount')}
                  />
                </View>
              </View>

              {/* 合同文件上传（仅当合同介质为纸质合同或外部电子签合同时显示） */}
              {(values.contractMedium === '0' || values.contractMedium === '2') && (
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Text className="text-sm text-text">合同文件</Text>
                  </View>
                  {uploadedFile ? (
                    <View className="flex-row items-center justify-between bg-gray-50 rounded-lg p-3 mb-2">
                      <View className="flex-1 mr-2">
                        <Text className="text-sm text-text" numberOfLines={1}>
                          {uploadedFile.name}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => {
                          setUploadedFile(null);
                          setFieldValue('contractDocument', '');
                          setFieldValue('contractFileName', '');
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
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={async () => {
                        try {
                          const result: ImagePickerResponse = await new Promise((resolve, reject) => {
                            launchImageLibrary(
                              {
                                mediaType: 'mixed',
                                includeBase64: false,
                                maxWidth: 2000,
                                maxHeight: 2000,
                                quality: 0.8,
                              },
                              (response) => {
                                if (response.didCancel) {
                                  reject(new Error('用户取消'));
                                } else if (response.errorMessage) {
                                  reject(new Error(response.errorMessage));
                                } else {
                                  resolve(response);
                                }
                              },
                            );
                          });

                          if (result.assets && result.assets[0]) {
                            const file = result.assets[0];
                            const fileSize = file.fileSize || 0;
                            const maxSize = 20 * 1024 * 1024; // 20MB

                            if (fileSize > maxSize) {
                              showToast('文件大小不能超过20MB');
                              return;
                            }

                            const allowedTypes = [
                              'image/jpeg',
                              'image/png',
                              'application/pdf',
                              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                              'application/msword',
                            ];

                            if (file.type && !allowedTypes.includes(file.type)) {
                              showToast('只能上传 JPG/PNG/PDF/Word 格式的文件');
                              return;
                            }

                            setUploading(true);
                            try {
                              // 使用合同API的文件上传接口（AI解析）
                              // 注意：这个接口主要用于AI解析合同，返回的是解析结果
                              // 如果需要保存文件，可能需要使用其他文件上传接口
                              const formData = new FormData();
                              formData.append('file', {
                                uri: file.uri,
                                type: file.type || 'application/octet-stream',
                                name: file.fileName || 'file',
                              } as any);

                              const uploadResult = await contractApi.uploadContractFile(formData as any);
                              
                              // 合同文件上传接口返回的是解析结果，可能包含文件信息
                              // 如果接口返回了文件链接，使用它；否则使用文件URI作为临时标识
                              const fileUrl = (uploadResult as any).fileLink || 
                                            (uploadResult as any).url || 
                                            (uploadResult as any).contractDocument ||
                                            file.uri;
                              
                              setUploadedFile({
                                url: fileUrl,
                                name: file.fileName || '合同文件',
                              });
                              setFieldValue('contractDocument', fileUrl);
                              setFieldValue('contractFileName', file.fileName || '合同文件');
                              showToast('文件上传成功');
                            } catch (error) {
                              logger.error('文件上传失败:', error);
                              showToast('文件上传失败');
                            } finally {
                              setUploading(false);
                            }
                          }
                        } catch (error: any) {
                          if (error.message !== '用户取消') {
                            logger.error('选择文件失败:', error);
                            showToast(error.message || '选择文件失败');
                          }
                        }
                      }}
                      className="flex-row items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-4"
                      activeOpacity={0.7}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <>
                          <ActivityIndicator size="small" color={colors.primary} />
                          <Text className="text-sm text-text ml-2">上传中...</Text>
                        </>
                      ) : (
                        <>
                          <Icon
                            name="upload"
                            type="antdesign"
                            size={wp(5)}
                            color={colors.primary}
                          />
                          <Text className="text-sm text-primary ml-2">选择文件</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}
                  <Text className="text-xs text-textLight mt-1">
                    支持 JPG/PNG/PDF/Word 格式，文件大小不超过20MB
                  </Text>
                </View>
              )}

              {/* 备注 */}
              <View className="mx-4 mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-text">备注</Text>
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
                    clearButtonMode="never"
                    onChangeText={handleChange('remark')}
                    onBlur={handleBlur('remark')}
                  />
                </View>
                {errors.remark && touched.remark && (
                  <View className="mt-1">
                    <Text className="text-error text-xs">{errors.remark}</Text>
                  </View>
                )}
              </View>

              {/* 商品清单 */}
              {values.contractType && (
                <View className="mx-4 mb-4">
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center">
                      <View className="w-1 h-5 bg-primary mr-2 rounded" />
                      <Text className="text-lg font-semibold text-text">商品清单</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setProductSelectorVisible(true)}
                      className="flex-row items-center px-3 py-1.5 bg-primary rounded-lg"
                      activeOpacity={0.7}
                    >
                      <Icon name="plus" type="material-community" size={wp(4)} color={colors.white} />
                      <Text className="text-sm text-white ml-1">添加商品</Text>
                    </TouchableOpacity>
                  </View>
                  <ProductListTable
                    dataSource={productList}
                    contractType={values.contractType}
                    disabled={false}
                    editableQuantity={true}
                    editableUnitPrice={true}
                    editableRenewalTime={true}
                    onDelete={(index) => {
                      setProductList((prev) => prev.filter((_, i) => i !== index));
                    }}
                    onQuantityChange={(index, quantity) => {
                      setProductList((prev) =>
                        prev.map((item, i) => (i === index ? { ...item, quantity } : item)),
                      );
                    }}
                    onUnitPriceChange={(index, price) => {
                      setProductList((prev) =>
                        prev.map((item, i) => (i === index ? { ...item, taxUnitPrice: price } : item)),
                      );
                    }}
                    onRenewalTimeChange={(index, time) => {
                      setProductList((prev) =>
                        prev.map((item, i) => (i === index ? { ...item, renewalTime: time } : item)),
                      );
                    }}
                    onTotalAmountChange={setTotalAmount}
                  />
                </View>
              )}

              {/* 合同个性字段表单 - 根据合同类型动态显示 */}
              {values.contractType && (
                <>
                  {/* 销售合同 (SC) */}
                  {(values.contractType === 'SC' || values.contractType?.startsWith('SC')) && (
                    <SalesContractForm
                      values={values as any}
                      setFieldValue={setFieldValue}
                      onlyRead={false}
                      customerDetail={undefined}
                      contractType={values.contractType}
                      customerId={values.customerId}
                      onRelatedOrderChange={(orderId, orderName) => {
                        setFieldValue('relatedOrder', orderId);
                        setFieldValue('relatedOrderName', orderName);
                      }}
                      onLoadProductsFromOrder={async (orderId: string) => {
                        try {
                          const orderDetail = await orderApi.getOrderDetail(orderId);
                          const orderProducts = (orderDetail as any).products || [];
                          
                          // 将订单商品转换为合同商品清单格式
                          const convertedProducts: ProductListItem[] = orderProducts.map((product: any) => ({
                            id: product.id || product.productId,
                            productName: product.productName || product.name,
                            specification: product.specification || '',
                            period: product.period || 1,
                            quantity: product.quantity || 1,
                            taxUnitPrice: product.taxUnitPrice || product.unitPrice || 0,
                            amount: (product.quantity || 1) * (product.taxUnitPrice || product.unitPrice || 0),
                            renewalTime: product.renewalTime || '',
                            type: product.type || '',
                          }));
                          
                          // 合并到现有商品清单（避免重复）
                          const existingProductIds = new Set(productList.map(p => p.id));
                          const newProducts = convertedProducts.filter(p => !existingProductIds.has(p.id));
                          setProductList([...productList, ...newProducts]);
                          
                          // 重新计算总金额
                          const newTotal = [...productList, ...newProducts].reduce((sum, p) => sum + (p.amount || 0), 0);
                          setTotalAmount(newTotal);
                        } catch (error) {
                          logger.error('从订单加载商品清单失败:', error);
                          throw error;
                        }
                      }}
                    />
                  )}

                  {/* 框架合同 (FA) */}
                  {(values.contractType === 'FA' || values.contractType?.startsWith('FA')) && (
                    <FrameworkContractForm
                      values={values as any}
                      setFieldValue={setFieldValue}
                      onlyRead={false}
                      customerDetail={undefined}
                      customerId={values.customerId}
                      onRelatedOrderChange={(orderIds, orderNames) => {
                        // 框架合同支持多选
                        setFieldValue('relatedOrder', orderIds);
                        setFieldValue('relatedOrderNames', orderNames);
                      }}
                      onLoadProductsFromOrder={async (orderId: string) => {
                        try {
                          const orderDetail = await orderApi.getOrderDetail(orderId);
                          const orderProducts = (orderDetail as any).products || [];
                          
                          // 将订单商品转换为合同商品清单格式
                          const convertedProducts: ProductListItem[] = orderProducts.map((product: any) => ({
                            id: product.id || product.productId,
                            productName: product.productName || product.name,
                            specification: product.specification || '',
                            period: product.period || 1,
                            quantity: product.quantity || 1,
                            taxUnitPrice: product.taxUnitPrice || product.unitPrice || 0,
                            amount: (product.quantity || 1) * (product.taxUnitPrice || product.unitPrice || 0),
                            renewalTime: product.renewalTime || '',
                            type: product.type || '',
                          }));
                          
                          // 合并到现有商品清单（避免重复）
                          const existingProductIds = new Set(productList.map(p => p.id));
                          const newProducts = convertedProducts.filter(p => !existingProductIds.has(p.id));
                          setProductList([...productList, ...newProducts]);
                          
                          // 重新计算总金额
                          const newTotal = [...productList, ...newProducts].reduce((sum, p) => sum + (p.amount || 0), 0);
                          setTotalAmount(newTotal);
                        } catch (error) {
                          logger.error('从订单加载商品清单失败:', error);
                          throw error;
                        }
                      }}
                    />
                  )}

                  {/* 渠道代理协议 (AA) */}
                  {(values.contractType === 'AA' || values.contractType?.startsWith('AA')) && (
                    <ChannelAgencyForm
                      values={values as any}
                      setFieldValue={setFieldValue}
                      onlyRead={false}
                    />
                  )}

                  {/* 付款说明 (PI) */}
                  {(values.contractType === 'PI' || values.contractType?.startsWith('PI')) && (
                    <PaymentInstructionForm
                      values={values as any}
                      setFieldValue={setFieldValue}
                      onlyRead={false}
                    />
                  )}

                  {/* 补充协议 (SA) */}
                  {(values.contractType === 'SA' || values.contractType?.startsWith('SA')) && (
                    <SupplementaryAgreementForm
                      values={values as any}
                      setFieldValue={setFieldValue}
                      onlyRead={false}
                    />
                  )}
                </>
              )}
            </ScrollView>

            {/* 底部操作按钮 */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex-row">
              <View style={{ flex: 1, marginRight: wp(2) }}>
                <UnifiedButton
                  title="保存草稿"
                  onPress={async () => {
                    await handleSubmit({ ...values, status: 'DRAFT' });
                  }}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  disabled={loading}
                />
              </View>
              <View style={{ flex: 1 }}>
                <UnifiedButton
                  title={contractId ? '更新合同' : '创建合同'}
                  onPress={() => {
                    // 先进行表单验证，如果通过则显示确认对话框
                    const errors = validateForm(values);
                    if (Object.keys(errors).length > 0) {
                      // 显示第一个错误
                      const firstError = Object.values(errors)[0];
                      if (firstError) {
                        showToast(firstError);
                      }
                      return;
                    }

                    // 验证通过，显示确认对话框
                    setShowConfirmDialog(true);
                  }}
                  variant="solid"
                  color="primary"
                  fullWidth
                  disabled={loading}
                />
              </View>
            </View>

            {/* 确认提交对话框 */}
            <ConfirmDialog
              visible={showConfirmDialog}
              title="确认提交"
              message={contractId ? '确定要保存修改吗？' : '确定要创建该合同吗？'}
              confirmText="确认"
              cancelText="取消"
              onConfirm={() => {
                setShowConfirmDialog(false);
                submitForm();
              }}
              onCancel={() => {
                setShowConfirmDialog(false);
              }}
            />

            {/* 商品选择器 */}
            <ProductSelector
              visible={productSelectorVisible}
              onConfirm={(selectedProducts) => {
                // 将选中的商品转换为合同商品清单格式
                const convertedProducts: ProductListItem[] = selectedProducts.map((product: any) => {
                  const price = product.salePrice || product.minSalePrice || product.stdPrice || 0;
                  return {
                    id: product.id,
                    productName: product.productName || product.productInstanceAlias || '',
                    specification: product.specification || '',
                    period: product.period || 1,
                    quantity: 1,
                    taxUnitPrice: price,
                    amount: price,
                    renewalTime: '',
                    type: product.type || '',
                  };
                });
                
                // 合并到现有商品清单（避免重复）
                const existingProductIds = new Set(productList.map(p => p.id));
                const newProducts = convertedProducts.filter(p => !existingProductIds.has(p.id));
                setProductList([...productList, ...newProducts]);
                
                // 重新计算总金额
                const newTotal = [...productList, ...newProducts].reduce((sum, p) => sum + (p.amount || 0), 0);
                setTotalAmount(newTotal);
                
                setProductSelectorVisible(false);
                showToast(`已添加 ${newProducts.length} 个商品`);
              }}
              onCancel={() => {
                setProductSelectorVisible(false);
              }}
              orderType="1"
              currency="CNY"
            />
          </View>
          );
        }}
      </Formik>
    </GradientScreenContainer>
  );
}
