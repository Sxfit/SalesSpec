import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Switch } from 'react-native-switch';
import { commonApi } from '../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../utils/enumCache';
import { customerApi, customerManagementApi } from '../../../api/customer';
import { employeeApi, EmployeeInfoCO, type Organization } from '../../../api/employee';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { useLoading } from '../../../components/loading';
import { ConfirmDialog } from '../../../components/unified';
import {
  contactPhoneAreaOptions,
  // customerStatusOptions,
  customerTypeOptions,
  dataSourceOptions,
  // dealStatusOptions,
  enterpriseCodeTypeOptions,
} from '../../../constants/CustomerManagementOption';
import { goBack } from '../../../navigation';
import { borderRadius, colors, spacing } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import { FormValidator } from '../../../utils/validation';

/**
 * 客户表单数据接口
 */
interface CustomerFormData {
  // 基本信息（必填）
  customerName: string; // 客户名称*
  contact: string; // 关键联系人*
  customerType: string; // 客户类型*
  registerCountry: string; // 注册国家*
  entIdentityType: string; // 企业身份类型*
  entIdentityCode: string; // 企业身份代码*
  belongOrgId: string; // 所属组织ID*
  belongOrgName: string; // 所属组织名称*
  belongEmpCode: string; // 所属员工代码*
  belongEmpName: string; // 所属员工名称*
  // customerStatus: number; // 客户状态*
  // dealStatus: number; // 成交状态*
  dataSource: number; // 数据来源*
  // 可选字段
  externalCustomerId?: string; // 外部客户ID
  contactPhoneArea?: string; // 联系电话区号
  contactPhone?: string; // 联系电话
  contactEmail?: string; // 联系人邮箱
  brandIdList?: string[]; // 品牌ID列表
}

/**
 * 客户表单页面
 */
export default function CustomerForm() {
  const route = useRoute();
  const params = route.params as { customerId?: string; onSuccess?: () => void };
  const customerId = params?.customerId;
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();
  const [onlyRequired, setOnlyRequired] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // 选择器状态
  const [customerTypeModalVisible, setCustomerTypeModalVisible] = useState(false);
  const [registerCountryModalVisible, setRegisterCountryModalVisible] = useState(false);
  const [entIdentityTypeModalVisible, setEntIdentityTypeModalVisible] = useState(false);
  const [belongOrgModalVisible, setBelongOrgModalVisible] = useState(false);
  const [belongEmpModalVisible, setBelongEmpModalVisible] = useState(false);
  // const [customerStatusModalVisible, setCustomerStatusModalVisible] = useState(false);
  // const [dealStatusModalVisible, setDealStatusModalVisible] = useState(false);
  const [dataSourceModalVisible, setDataSourceModalVisible] = useState(false);
  const [contactPhoneAreaModalVisible, setContactPhoneAreaModalVisible] = useState(false);
  const [brandModalVisible, setBrandModalVisible] = useState(false);

  // 搜索文本
  const [searchText, setSearchText] = useState('');

  // 选项数据
  const [countryOptions, setCountryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [orgTreeOptions, setOrgTreeOptions] = useState<Organization[]>([]);
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeInfoCO[]>([]);
  const [brandOptions, setBrandOptions] = useState<Array<{ id: string; brandName: string }>>([]);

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
            {customerId ? '编辑客户' : '新建客户'}
          </Text>
        </View>
      ),
    });
  }, [navigation, customerId]);

  /**
   * 获取客户详情并填充表单
   */
  const fetchCustomerDetail = useCallback(async (setValues: (values: CustomerFormData) => void) => {
    if (customerId) {
      try {
        showLoading();
        const res = await customerManagementApi.queryCustomerDetail(String(customerId));
        logger.debug('获取客户详情成功:', res);

        // 将客户详情数据映射到表单字段
        // 安全地转换字段值，确保类型正确
        const safeString = (value: unknown): string => {
          if (value === null || value === undefined) return '';
          if (typeof value === 'string') return value;
          if (typeof value === 'number' || typeof value === 'boolean') return String(value);
          return '';
        };

        const safeStringArray = (value: unknown): string[] => {
          if (!Array.isArray(value)) return [];
          return value.map(item => safeString(item));
        };

        const formValues: CustomerFormData = {
          customerName: safeString(res.customerName),
          contact: safeString(res.contact),
          customerType: safeString(res.customerType),
          registerCountry: safeString(res.registerCountry),
          entIdentityType: safeString(res.entIdentityType),
          entIdentityCode: safeString(res.entIdentityCode),
          belongOrgId: safeString(res.belongOrgId),
          belongOrgName: safeString(res.belongOrgName),
          belongEmpCode: safeString(res.belongEmpCode),
          belongEmpName: safeString(res.belongEmpName),
          // customerStatus: typeof res.customerStatus === 'number' ? res.customerStatus : 0,
          // dealStatus: typeof res.dealStatus === 'number' ? res.dealStatus : 0,
          dataSource: typeof res.dataSource === 'number' ? res.dataSource : 1,
          externalCustomerId: res.externalCustomerId ? safeString(res.externalCustomerId) : undefined,
          contactPhoneArea: res.contactPhoneArea ? safeString(res.contactPhoneArea) : undefined,
          contactPhone: res.contactPhone ? safeString(res.contactPhone) : undefined,
          contactEmail: res.contactEmail ? safeString(res.contactEmail) : undefined,
          brandIdList: safeStringArray(res.customerBrandList),
        };

        // 填充表单数据
        setValues(formValues);
      } catch (error) {
        logger.error('获取客户详情失败:', error);
        showToast('获取客户详情失败');
      } finally {
        hideLoading();
      }
    }
  }, [customerId, showLoading, hideLoading]);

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
        response = await commonApi.getListCountry();
      }
      const options = (response as any[]).map((item: any) => ({
        value: item.countryCode || item.code,
        label: item.text || item.name,
      }));
      setCountryOptions(options);
    } catch (error) {
      logger.error('获取国家列表失败:', error);
    }
  }, []);

  /**
   * 获取组织树
   */
  const fetchOrgTree = useCallback(async () => {
    try {
      const response = await employeeApi.orgTree({});
      setOrgTreeOptions(response);
    } catch (error) {
      logger.error('获取组织树失败:', error);
    }
  }, []);

  /**
   * 获取员工列表
   */
  const fetchEmployeeList = useCallback(async () => {
    try {
      const response = await employeeApi.listPermissionEmployee();
      setEmployeeOptions(response);
    } catch (error) {
      logger.error('获取员工列表失败:', error);
    }
  }, []);

  /**
   * 获取品牌列表
   */
  const fetchBrandList = useCallback(async () => {
    try {
      const response = await customerApi.brandListAll();
      // 将 Brand[] 转换为 { id: string; brandName: string }[] 格式    
      const formattedBrands = response.map(brand => ({
        id: brand.id,
        brandName: brand.brandName,
      }));
      setBrandOptions(formattedBrands);
    } catch (error) {
      logger.error('获取品牌列表失败:', error);
    }
  }, []);

  /**
   * 处理提交
   */
  const handleSubmitForm = useMemoizedFn(async (values: CustomerFormData) => {
    try {
      // 验证必填字段
      const validator = new FormValidator();

      validator.validateField('customerName', values.customerName, [
        value => (value ? null : '客户名称不能为空'),
      ]);
      validator.validateField('customerType', values.customerType, [
        value => (value ? null : '客户类型不能为空'),
      ]);
      validator.validateField('registerCountry', values.registerCountry, [
        value => (value ? null : '注册国家不能为空'),
      ]);
      validator.validateField('entIdentityType', values.entIdentityType, [
        value => (value ? null : '企业身份类型不能为空'),
      ]);
      validator.validateField('entIdentityCode', values.entIdentityCode, [
        value => (value ? null : '企业身份代码不能为空'),
      ]);
      validator.validateField('belongOrgId', values.belongOrgId, [
        value => (value ? null : '所属组织不能为空'),
      ]);
      validator.validateField('belongEmpCode', values.belongEmpCode, [
        value => (value ? null : '所属员工不能为空'),
      ]);

      if (validator.hasErrors()) {
        const errors = validator.getErrors();
        const firstError = Array.isArray(errors) ? errors[0] : Object.values(errors)[0][0];
        showToast(firstError);
        return;
      }

      showLoading();

// {
//     "customerName": "测试 App",
//     "customerType": "domestic_customer",
//     "belongOrgId": "1910636243561173001",
//     "belongEmpCode": "300083",
//     "countryCode": "CN",
//     "contact": "测试",
//     "contactPhoneArea": "86",
//     "contactEmail": "quany@live.com",
//     "entIdentityType": "cn_uscc",
//     "entIdentityCode": "435245",
//     "dataSource": 1,
//     "externalCustomerId": "-",
//     "brandIdList": [
//         "96"
//     ],
//     "belongOrgName": "RESTO-test-0411",
//     "belongEmpName": "彭强"
// }

      const data: any = {
        // 编辑时使用 id 字段（数字类型），创建时不传
        ...(customerId ? { id: Number(customerId) } : {}),
        customerName: values.customerName,
        contact: values.contact,
        customerType: values.customerType,
        countryCode: values.registerCountry,
        entIdentityType: values.entIdentityType,
        entIdentityCode: values.entIdentityCode,
        belongOrgId: values.belongOrgId,
        belongOrgName: values.belongOrgName,
        belongEmpCode: values.belongEmpCode,
        belongEmpName: values.belongEmpName,
        // customerStatus: values.customerStatus,
        // dealStatus: values.dealStatus,
        dataSource: values.dataSource,
        externalCustomerId: '-',
        contactPhoneArea: values.contactPhoneArea || undefined,
        contactPhone: values.contactPhone || undefined,
        contactEmail: values.contactEmail || undefined,
        brandIdList:
          values.brandIdList && values.brandIdList.length > 0 ? values.brandIdList : undefined,
      };

      await customerManagementApi.createOrModifyCustomer(data);

      hideLoading();
      showToast('提交成功');
      params?.onSuccess?.();
      goBack();
    } catch (error) {
      hideLoading();
      showToast('提交失败');
      logger.error('提交失败:', error);
    }
  });

  // 过滤选项的辅助函数
  const filterOptions = (options: Array<{ label: string; value: any }>, search: string) => {
    if (!search.trim()) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter(opt => opt.label.toLowerCase().includes(lowerSearch));
  };

  // 初始值
  const initialValues: CustomerFormData = {
    customerName: '',
    contact: '',
    customerType: '',
    registerCountry: '',
    entIdentityType: '',
    entIdentityCode: '',
    belongOrgId: '',
    belongOrgName: '',
    belongEmpCode: '',
    belongEmpName: '',
    // customerStatus: 0,
    // dealStatus: 0,
    dataSource: 1,
    externalCustomerId: '',
    contactPhoneArea: '',
    contactPhone: '',
    contactEmail: '',
    brandIdList: [],
  };

  // 判断字段是否显示
  const shouldShowField = (isRequired: boolean) => {
    return !onlyRequired || isRequired;
  };

  // 初始化选项数据
  useEffect(() => {
    fetchCountryList();
    fetchOrgTree();
    fetchEmployeeList();
    fetchBrandList();
  }, [fetchCountryList, fetchOrgTree, fetchEmployeeList, fetchBrandList]);

  /**
   * 渲染选择器模态框
   */
  const renderPickerModal = (
    visible: boolean,
    onClose: () => void,
    title: string,
    options: Array<{ label: string; value: any }>,
    selectedValue: any,
    onSelect: (value: any) => void,
    showSearch: boolean = true,
  ) => {
    const filteredOptions = showSearch ? filterOptions(options, searchText) : options;

    return (
      <BottomSheet
        isVisible={visible}
        containerStyle={{
          backgroundColor: 'rgb(0 0 0 / 0.5)',
        }}
        onBackdropPress={() => {
          onClose();
          setSearchText('');
        }}
      >
        <View className="w-full bg-white pt-2 rounded-t-2xl">
          <View className="flex-row items-center px-1">
            {showSearch && (
              <SearchBar
                placeholderTextColor={colors.textLight}
                containerStyle={{
                  flex: 1,
                  backgroundColor: colors.white,
                  paddingHorizontal: wp(4),
                  paddingVertical: 0,
                }}
                inputContainerStyle={{
                  borderRadius: wp(15),
                }}
                round
                value={searchText}
                placeholder="搜索"
                onChangeText={setSearchText}
                onClear={() => {
                  setSearchText('');
                }}
                enterKeyHint="search"
              />
            )}
            <TouchableOpacity
              className="p-3 bg-backgroundLight rounded-full"
              onPress={() => {
                setSearchText('');
                onClose();
              }}
            >
              <Icon
                name="close"
                type="material-community"
                size={wp(5)}
                color={colors.textLight}
              />
            </TouchableOpacity>
          </View>

          <Divider width={1} color={colors.border} />

          <View className="px-4 py-2">
            <Text className="text-lg font-semibold text-text">{title}</Text>
          </View>

          <Divider width={1} color={colors.border} />

          <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
            {filteredOptions.length === 0 ? (
              <View style={pickerStyles.emptyContainer}>
                <Text style={pickerStyles.emptyText}>暂无选项</Text>
              </View>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === selectedValue;
                return (
                  <TouchableOpacity
                    key={`${option.value}-${index}`}
                    style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                    onPress={() => {
                      onSelect(option.value);
                      onClose();
                      setSearchText('');
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={pickerStyles.optionContent}>
                      <View
                        style={[
                          pickerStyles.radioButton,
                          isSelected && pickerStyles.radioButtonSelected,
                        ]}
                      >
                        {isSelected && <View style={pickerStyles.radioButtonInner} />}
                      </View>
                      <Text
                        style={[
                          pickerStyles.optionText,
                          isSelected && pickerStyles.optionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </BottomSheet>
    );
  };

  /**
   * 渲染组织树选择器
   */
  const renderOrgTreePicker = (
    visible: boolean,
    onClose: () => void,
    selectedOrgId: string,
    onSelect: (orgId: string, orgName: string) => void,
  ) => {
    const renderOrgNode = (org: Organization, level: number = 0): React.ReactNode => {
      const isSelected = org.orgId === selectedOrgId;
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
                style={[
                  pickerStyles.radioButton,
                  isSelected && pickerStyles.radioButtonSelected,
                ]}
              >
                {isSelected && <View style={pickerStyles.radioButtonInner} />}
              </View>
              <Text
                style={[
                  pickerStyles.optionText,
                  isSelected && pickerStyles.optionTextSelected,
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
        <View className="w-full bg-white pt-2 rounded-t-2xl">
          <View className="flex-row items-center justify-between px-4 py-2">
            <Text className="text-lg font-semibold text-text">选择归属销售组织</Text>
            <TouchableOpacity
              className="p-2"
              onPress={onClose}
            >
              <Icon
                name="close"
                type="material-community"
                size={wp(5)}
                color={colors.textLight}
              />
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

  /**
   * 渲染品牌多选选择器
   */
  const renderBrandMultiPicker = (
    visible: boolean,
    onClose: () => void,
    selectedBrandIds: string[],
    onSelect: (brandIds: string[]) => void,
  ) => {
    const filteredBrands = searchText.trim()
      ? brandOptions.filter(brand =>
          brand.brandName.toLowerCase().includes(searchText.toLowerCase()),
        )
      : brandOptions;

    return (
      <BottomSheet
        isVisible={visible}
        containerStyle={{
          backgroundColor: 'rgb(0 0 0 / 0.5)',
        }}
        onBackdropPress={() => {
          onClose();
          setSearchText('');
        }}
      >
        <View className="w-full bg-white pt-2 rounded-t-2xl">
          <View className="flex-row items-center px-1">
            <SearchBar
              placeholderTextColor={colors.textLight}
              containerStyle={{
                flex: 1,
                backgroundColor: colors.white,
                paddingHorizontal: wp(4),
                paddingVertical: 0,
              }}
              inputContainerStyle={{
                borderRadius: wp(15),
              }}
              round
              value={searchText}
              placeholder="搜索品牌"
              onChangeText={setSearchText}
              onClear={() => {
                setSearchText('');
              }}
              enterKeyHint="search"
            />
            <TouchableOpacity
              className="p-3 bg-backgroundLight rounded-full"
              onPress={() => {
                setSearchText('');
                onClose();
              }}
            >
              <Icon
                name="close"
                type="material-community"
                size={wp(5)}
                color={colors.textLight}
              />
            </TouchableOpacity>
          </View>

          <Divider width={1} color={colors.border} />

          <View className="px-4 py-2">
            <Text className="text-lg font-semibold text-text">选择品牌（可多选）</Text>
          </View>

          <Divider width={1} color={colors.border} />

          <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
            {filteredBrands.length === 0 ? (
              <View style={pickerStyles.emptyContainer}>
                <Text style={pickerStyles.emptyText}>暂无选项</Text>
              </View>
            ) : (
              filteredBrands.map((brand, index) => {
                const isSelected = selectedBrandIds.includes(brand.id);
                return (
                  <TouchableOpacity
                    key={`${brand.id}-${index}`}
                    style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                    onPress={() => {
                      const newSelected = isSelected
                        ? selectedBrandIds.filter(id => id !== brand.id)
                        : [...selectedBrandIds, brand.id];
                      onSelect(newSelected);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={pickerStyles.optionContent}>
                      <View
                        style={[
                          pickerStyles.radioButton,
                          isSelected && pickerStyles.radioButtonSelected,
                        ]}
                      >
                        {isSelected && <View style={pickerStyles.radioButtonInner} />}
                      </View>
                      <Text
                        style={[
                          pickerStyles.optionText,
                          isSelected && pickerStyles.optionTextSelected,
                        ]}
                      >
                        {brand.brandName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          <View className="flex-row items-center justify-between px-4 py-3 border-t border-border">
            <Text className="text-sm text-text">
              已选择 {selectedBrandIds.length} 个品牌
            </Text>
            <TouchableOpacity
              className="bg-primary px-6 py-2 rounded-lg"
              onPress={() => {
                onClose();
                setSearchText('');
              }}
            >
              <Text className="text-white font-semibold">确定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BottomSheet>
    );
  };

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmitForm}
        enableReinitialize={true}
      >
        {({ handleChange, handleBlur, handleSubmit, setFieldValue, setValues, values, errors, touched }) => {
          // 在组件挂载时获取客户详情并填充表单
          useEffect(() => {
            fetchCustomerDetail(setValues);
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, []);

          // 获取选项标签
          const getOptionLabel = (options: Array<{ label: string; value: any }>, value: any): string => {
            const option = options.find(opt => opt.value === value);
            return option?.label || '请选择';
          };

          // 获取员工名称
          const getEmployeeName = (empCode: string): string => {
            const employee = employeeOptions.find(emp => emp.id === empCode || (emp as any).employeeCode === empCode);
            return employee?.name || '请选择';
          };

          // 获取品牌名称列表
          const getBrandNames = (brandIds: string[]): string => {
            if (!brandIds || brandIds.length === 0) return '请选择';
            const names = brandIds
              .map(id => {
                const brand = brandOptions.find(b => b.id === id);
                return brand?.brandName;
              })
              .filter(Boolean);
            return names.length > 0 ? names.join('、') : '请选择';
          };

          return (
            <Fragment>
              <View className="flex-1">
                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                  <View className="flex-row items-center justify-end mb-4 mx-4">
                    <Text className="text-sm text-text mr-2">仅显示必填字段</Text>
                    <View>
                      <Switch
                        value={onlyRequired}
                        onValueChange={setOnlyRequired}
                        backgroundActive={colors.primary}
                        backgroundInactive={colors.border}
                        renderActiveText={false}
                        renderInActiveText={false}
                        circleSize={wp(4)}
                        switchWidthMultiplier={2}
                        innerCircleStyle={{
                          backgroundColor: colors.white,
                          borderWidth: 0,
                          borderColor: colors.border,
                        }}
                      />
                    </View>
                  </View>

                  {/* 基本信息 */}
                  <View className="bg-white rounded-2xl pt-4 mx-4">
                    <Text className="text-base font-semibold text-text mb-4 mx-4">基本信息</Text>

                    {/* 客户名称 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.customerName && errors.customerName
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">客户名称</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.customerName}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              textAlignVertical: 'center',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('customerName')}
                            onBlur={handleBlur('customerName')}
                          />
                        </View>
                      </View>
                    )}

                    {/* 关键联系人 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.contact && errors.contact ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">关键联系人</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.contact}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              textAlignVertical: 'center',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('contact')}
                            onBlur={handleBlur('contact')}
                          />
                        </View>
                      </View>
                    )}

                    {/* 客户类型 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.customerType && errors.customerType
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setCustomerTypeModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">客户类型</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.customerType ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.customerType
                                ? getOptionLabel(customerTypeOptions, values.customerType)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 注册国家 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.registerCountry && errors.registerCountry
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setRegisterCountryModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">注册国家</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.registerCountry ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.registerCountry
                                ? getOptionLabel(countryOptions, values.registerCountry)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 企业身份类型 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.entIdentityType && errors.entIdentityType
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setEntIdentityTypeModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">企业身份类型</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.entIdentityType ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.entIdentityType
                                ? getOptionLabel(enterpriseCodeTypeOptions, values.entIdentityType)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 企业身份代码 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.entIdentityCode && errors.entIdentityCode
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">企业身份代码</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.entIdentityCode}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              textAlignVertical: 'center',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            onChangeText={handleChange('entIdentityCode')}
                            onBlur={handleBlur('entIdentityCode')}
                          />
                        </View>
                      </View>
                    )}

                    {/* 归属销售组织 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.belongOrgId && errors.belongOrgId
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setBelongOrgModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">归属销售组织</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.belongOrgName ? 'text-text' : 'text-textLight'
                              }`}
                              numberOfLines={1}
                            >
                              {values.belongOrgName || '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 归属销售人员 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.belongEmpCode && errors.belongEmpCode
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setBelongEmpModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">归属销售人员</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.belongEmpName ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.belongEmpName || '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 客户状态 */}
                    {/* {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.customerStatus && errors.customerStatus
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setCustomerStatusModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">客户状态</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.customerStatus !== undefined ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.customerStatus !== undefined
                                ? getOptionLabel(customerStatusOptions, values.customerStatus)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )} */}

                    {/* 成交状态 */}
                    {/* {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.dealStatus && errors.dealStatus
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setDealStatusModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">成交状态</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.dealStatus !== undefined ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.dealStatus !== undefined
                                ? getOptionLabel(dealStatusOptions, values.dealStatus)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )} */}

                    {/* 数据来源 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.dataSource && errors.dataSource
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            // setDataSourceModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">数据来源</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text className={'text-sm text-textLight'}>
                              {values.dataSource !== undefined
                                ? getOptionLabel(dataSourceOptions, values.dataSource)
                                : '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 联系邮箱 */}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View className="flex-row items-center border-b border-border py-2 flex-1">
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">联系人邮箱</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.contactEmail}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              textAlignVertical: 'center',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onChangeText={handleChange('contactEmail')}
                            onBlur={handleBlur('contactEmail')}
                          />
                        </View>
                      </View>
                    )}

                    {/* 外部客户ID */}
                    {shouldShowField(false) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-textLight ml-1"> </Text>
                        </View>
                        <View className="flex-row items-center border-b border-border py-2 flex-1">
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">外部客户ID</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text className={'text-sm text-textLight'}>-</Text>
                          </View>
                        </View>
                      </View>
                    )}

                    {/* 联系电话区号 */}
                    {shouldShowField(false) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-textLight ml-1"> </Text>
                        </View>
                        <TouchableOpacity
                          className="flex-row items-center border-b border-border py-2 flex-1"
                          onPress={() => {
                            setContactPhoneAreaModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">联系电话区号</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.contactPhoneArea ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.contactPhoneArea || '请选择'}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* 联系电话 */}
                    {shouldShowField(false) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-textLight ml-1"> </Text>
                        </View>
                        <View className="flex-row items-center border-b border-border py-2 flex-1">
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">联系电话</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.contactPhone}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              textAlignVertical: 'center',
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              includeFontPadding: false,
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            underlineColorAndroid="transparent"
                            clearButtonMode="never"
                            keyboardType="phone-pad"
                            onChangeText={handleChange('contactPhone')}
                            onBlur={handleBlur('contactPhone')}
                          />
                        </View>
                      </View>
                    )}

                    {/* 关联品牌 */}
                    {shouldShowField(false) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-textLight ml-1"> </Text>
                        </View>
                        <TouchableOpacity
                          className="flex-row items-center border-b border-border py-2 flex-1"
                          onPress={() => {
                            setBrandModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-[2]">
                            <Text className="text-sm text-text">关联品牌</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.brandIdList && values.brandIdList.length > 0
                                  ? 'text-text'
                                  : 'text-textLight'
                              }`}
                              numberOfLines={1}
                            >
                              {getBrandNames(values.brandIdList || [])}
                            </Text>
                            <Icon
                              name="chevron-right"
                              type="material-community"
                              size={wp(5)}
                              color={colors.textLight}
                            />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </ScrollView>

                {/* 底部操作栏 */}
                <View className="flex-row items-center justify-between bg-white border-t border-border px-4 py-3">
                  <TouchableOpacity
                    className="flex-1 bg-white border border-border rounded-lg py-3 mr-2"
                    onPress={goBack}
                    activeOpacity={0.7}
                  >
                    <Text className="text-center text-base text-text">取消</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 bg-primary rounded-lg py-3 ml-2"
                    onPress={() => {
                      // 先进行表单验证，如果通过则显示确认对话框
                      // 验证逻辑与 handleSubmitForm 中的验证保持一致
                      const validator = new FormValidator();
                      validator.validateField('customerName', values.customerName, [
                        value => (value ? null : '客户名称不能为空'),
                      ]);
                      validator.validateField('contact', values.contact, [
                        value => (value ? null : '关键联系人不能为空'),
                      ]);
                      validator.validateField('customerType', values.customerType, [
                        value => (value ? null : '客户类型不能为空'),
                      ]);
                      validator.validateField('registerCountry', values.registerCountry, [
                        value => (value ? null : '注册国家不能为空'),
                      ]);
                      validator.validateField('entIdentityType', values.entIdentityType, [
                        value => (value ? null : '企业身份类型不能为空'),
                      ]);
                      validator.validateField('entIdentityCode', values.entIdentityCode, [
                        value => (value ? null : '企业身份代码不能为空'),
                      ]);
                      validator.validateField('belongOrgId', values.belongOrgId, [
                        value => (value ? null : '所属组织不能为空'),
                      ]);
                      validator.validateField('belongEmpCode', values.belongEmpCode, [
                        value => (value ? null : '所属员工不能为空'),
                      ]);
                      validator.validateField('contactEmail', values.contactEmail, [
                        value => (value ? null : '联系人邮箱不能为空'),
                      ]);

                      if (validator.hasErrors()) {
                        const errors = validator.getErrors();
                        const firstError = Array.isArray(errors)
                          ? errors[0]
                          : Object.values(errors)[0][0];
                        showToast(firstError);
                        return;
                      }

                      // 验证通过，显示确认对话框
                      setShowConfirmDialog(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text className="text-center text-base text-white font-semibold">提交</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 确认提交对话框 */}
              <ConfirmDialog
                visible={showConfirmDialog}
                title="确认提交"
                message={customerId ? '确定要保存修改吗？' : '确定要创建该客户吗？'}
                confirmText="确认"
                cancelText="取消"
                onConfirm={() => {
                  setShowConfirmDialog(false);
                  handleSubmit();
                }}
                onCancel={() => {
                  setShowConfirmDialog(false);
                }}
              />

              {/* 选择器模态框 */}
              {renderPickerModal(
                customerTypeModalVisible,
                () => {
                  setCustomerTypeModalVisible(false);
                  setSearchText('');
                },
                '选择客户类型',
                customerTypeOptions,
                values.customerType,
                value => {
                  setFieldValue('customerType', value);
                },
              )}

              {renderPickerModal(
                registerCountryModalVisible,
                () => {
                  setRegisterCountryModalVisible(false);
                  setSearchText('');
                },
                '选择注册国家',
                countryOptions,
                values.registerCountry,
                value => {
                  setFieldValue('registerCountry', value);
                },
              )}

              {renderPickerModal(
                entIdentityTypeModalVisible,
                () => {
                  setEntIdentityTypeModalVisible(false);
                  setSearchText('');
                },
                '选择企业身份类型',
                enterpriseCodeTypeOptions,
                values.entIdentityType,
                value => {
                  setFieldValue('entIdentityType', value);
                },
              )}

              {renderOrgTreePicker(
                belongOrgModalVisible,
                () => {
                  setBelongOrgModalVisible(false);
                },
                values.belongOrgId,
                (orgId, orgName) => {
                  setFieldValue('belongOrgId', orgId);
                  setFieldValue('belongOrgName', orgName);
                },
              )}

              {renderPickerModal(
                belongEmpModalVisible,
                () => {
                  setBelongEmpModalVisible(false);
                  setSearchText('');
                },
                '选择归属销售人员',
                employeeOptions.map(emp => ({
                  label: emp.name || '',
                  value: emp.id || '',
                })),
                values.belongEmpCode,
                value => {
                  const employee = employeeOptions.find(
                    emp => emp.id === value || (emp as any).employeeCode === value,
                  );
                  setFieldValue('belongEmpCode', value);
                  setFieldValue('belongEmpName', employee?.name || '');
                },
              )}

              {/* {renderPickerModal(
                customerStatusModalVisible,
                () => {
                  setCustomerStatusModalVisible(false);
                  setSearchText('');
                },
                '选择客户状态',
                customerStatusOptions,
                values.customerStatus,
                value => {
                  setFieldValue('customerStatus', value);
                },
                false,
              )} */}

              {/* {renderPickerModal(
                dealStatusModalVisible,
                () => {
                  setDealStatusModalVisible(false);
                  setSearchText('');
                },
                '选择成交状态',
                dealStatusOptions,
                values.dealStatus,
                value => {
                  setFieldValue('dealStatus', value);
                },
                false,
              )} */}

              {renderPickerModal(
                dataSourceModalVisible,
                () => {
                  setDataSourceModalVisible(false);
                  setSearchText('');
                },
                '选择数据来源',
                dataSourceOptions,
                values.dataSource,
                value => {
                  setFieldValue('dataSource', value);
                },
                false,
              )}

              {renderPickerModal(
                contactPhoneAreaModalVisible,
                () => {
                  setContactPhoneAreaModalVisible(false);
                  setSearchText('');
                },
                '选择联系电话区号',
                contactPhoneAreaOptions,
                values.contactPhoneArea,
                value => {
                  setFieldValue('contactPhoneArea', value);
                },
                false,
              )}

              {renderBrandMultiPicker(
                brandModalVisible,
                () => {
                  setBrandModalVisible(false);
                  setSearchText('');
                },
                values.brandIdList || [],
                brandIds => {
                  setFieldValue('brandIdList', brandIds);
                },
              )}
            </Fragment>
          );
        }}
      </Formik>
    </GradientScreenContainer>
  );
}

// 选择器样式
const pickerStyles = StyleSheet.create({
  modalHeader: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    borderRadius: borderRadius.md,
  },
  clearButton: {
    marginLeft: spacing.xs,
    padding: spacing.xs,
  },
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
