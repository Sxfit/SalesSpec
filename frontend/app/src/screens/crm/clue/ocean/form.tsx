/**
 * 线索公海表单页面
 * 支持新增和编辑线索公海信息
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Yup from 'yup';
import { clueApi, type BelongEmployee, type ClueOceanFormData, type Contact, type CountryOptionDetail } from '../../../../api/clue';
import { commonApi } from '../../../../api/common';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { UnifiedButton, UnifiedDatePicker } from '../../../../components/unified';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { getCountryList, isCommonDataCached } from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 线索公海表单数据接口
 */
interface ClueOceanFormValues {
  // 基本信息
  companyName: string;                    // 公司名称
  brandName: string;                       // 品牌名称
  brandNationCode: string;                 // 品牌国家编码
  contact: string;                         // 联系人
  contactId: string;                       // 联系人ID
  phone: string;                          // 电话
  telphone: string;                       // 座机
  email: string;                          // 邮箱
  wechat: string;                         // 微信
  address: string;                         // 地址
  website: string;                         // 网站
  deptName: string;                        // 部门名称
  positionName: string;                    // 职位名称
  referrer: string;                        // 介绍人
  activityName: string;                    // 活动名称
  pioneeringTime: string;                  // 开拓时间
  belongEmployeeCode: string;              // 归属人员工编号
  sourceId: string;                        // 线索来源ID
  remark: string;                          // 备注
}

/**
 * 表单验证规则
 */
const validationSchema = Yup.object().shape({
  companyName: Yup.string().trim().required('公司名称不能为空'),
  brandName: Yup.string().trim().required('品牌名称不能为空'),
  contact: Yup.string().trim().required('联系人不能为空'),
  phone: Yup.string(),
  telphone: Yup.string(),
  email: Yup.string().test('email-format', '邮箱格式不正确', (value) => {
    if (!value || !value.trim()) return true; // 空值不验证
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }),
  wechat: Yup.string(),
  website: Yup.string().test('website-format', '网站地址格式不正确', (value) => {
    if (!value || !value.trim()) return true; // 空值不验证
    try {
      new URL(value.startsWith('http') ? value : `https://${value}`);
      return true;
    } catch {
      return false;
    }
  }),
  remark: Yup.string().max(500, '备注不能超过500个字符'),
}).test('contact-method', '请至少填写一种联系方式（手机、座机、微信或邮箱）', (value) => {
  const { phone, telphone, wechat, email } = value;
  return !!(phone?.trim() || telphone?.trim() || wechat?.trim() || email?.trim());
});

/**
 * 线索公海表单页面
 */
export default function ClueOceanForm() {
  const route = useRoute();
  const params = route.params as { 
    clueId?: string; 
    clue?: any; // 从详情页传递过来的线索数据
    onSuccess?: () => void;
  };
  const clueId = params?.clueId;
  const clueData = params?.clue; // 从详情页传递过来的线索数据
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();

  // 选项数据状态
  const [countryOptions, setCountryOptions] = useState<CountryOptionDetail[]>([]);
  const [contactOptions, setContactOptions] = useState<Contact[]>([]);
  const [belongEmployeeOptions, setBelongEmployeeOptions] = useState<BelongEmployee[]>([]);
  const [clueSourceOptions, setClueSourceOptions] = useState<any[]>([]);

  // 加载状态
  const [loadingCountry, setLoadingCountry] = useState(false);
  const [loadingContact, setLoadingContact] = useState(false);
  const [loadingBelongEmployee, setLoadingBelongEmployee] = useState(false);
  const [loadingClueSource, setLoadingClueSource] = useState(false);

  // BottomSheet 显示状态
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [belongEmployeeModalVisible, setBelongEmployeeModalVisible] = useState(false);
  const [clueSourceModalVisible, setClueSourceModalVisible] = useState(false);

  // 搜索文本
  const [countrySearchText, setCountrySearchText] = useState('');
  const [contactSearchText, setContactSearchText] = useState('');
  const [belongEmployeeSearchText, setBelongEmployeeSearchText] = useState('');
  const [clueSourceSearchText, setClueSourceSearchText] = useState('');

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
            {clueId ? '编辑线索' : '新建线索'}
          </Text>
        </View>
      ),
    });
  }, [navigation, clueId]);

  // 初始值
  const initialValues: ClueOceanFormValues = {
    companyName: '',
    brandName: '',
    brandNationCode: '',
    contact: '',
    contactId: '',
    phone: '',
    telphone: '',
    email: '',
    wechat: '',
    address: '',
    website: '',
    deptName: '',
    positionName: '',
    referrer: '',
    activityName: '',
    pioneeringTime: '',
    belongEmployeeCode: '',
    sourceId: '',
    remark: '',
  };

  /**
   * 加载国家列表
   */
  const loadCountryOptions = useCallback(async () => {
    try {
      setLoadingCountry(true);
      
      // 优先从缓存获取
      let res: any[] = [];
      if (isCommonDataCached('country')) {
        res = getCountryList();
      } else {
        // 缓存未命中，降级到 API 调用
        // 注意：根据 curl.md，接口返回的是 { code: "000", msg: "ok", data: [...] }
        // 但 commonApi.getListCountry 的返回类型是 Promise<CountryOption[]>
        // client.ts 的响应拦截器会自动提取 data 字段，所以这里直接使用数组
        res = await commonApi.getListCountry();
      }
      
      if (res && Array.isArray(res)) {
        // 处理返回的数据结构，映射到 CountryOptionDetail
        const countries = res.map((item: any) => ({
          id: item.id || item.countryCode || item.code || '',
          countryCode: item.countryCode || item.code || '',
          text: item.text || item.name || item.fullName || '',
          fullName: item.fullName || item.text || item.name || '',
          alpha3Code: item.alpha3Code,
          numericCode: item.numericCode,
          telephoneAreaCode: item.telephoneAreaCode,
          currency: item.currency,
          ...item,
        })) as CountryOptionDetail[];
        setCountryOptions(countries);
      } else if (res && typeof res === 'object' && 'data' in res) {
        // 如果返回的是 { data: [...] } 格式（虽然不应该发生，但做兼容处理）
        const dataArray = (res as any).data;
        if (Array.isArray(dataArray)) {
          const countries = dataArray.map((item: any) => ({
            id: item.id || item.countryCode || item.code || '',
            countryCode: item.countryCode || item.code || '',
            text: item.text || item.name || item.fullName || '',
            fullName: item.fullName || item.text || item.name || '',
            alpha3Code: item.alpha3Code,
            numericCode: item.numericCode,
            telephoneAreaCode: item.telephoneAreaCode,
            currency: item.currency,
            ...item,
          })) as CountryOptionDetail[];
          setCountryOptions(countries);
        }
      }
    } catch (error) {
      logger.error('加载国家列表失败:', error);
      showToast('加载国家列表失败');
    } finally {
      setLoadingCountry(false);
    }
  }, []);

  /**
   * 加载联系人列表
   */
  const loadContactOptions = useCallback(async () => {
    try {
      setLoadingContact(true);
      const res = await clueApi.listContact();
      if (res.code === '000' && res.data) {
        setContactOptions(res.data);
      }
    } catch (error) {
      logger.error('加载联系人列表失败:', error);
      showToast('加载联系人列表失败');
    } finally {
      setLoadingContact(false);
    }
  }, []);

  /**
   * 加载归属人列表
   */
  const loadBelongEmployeeOptions = useCallback(async () => {
    try {
      setLoadingBelongEmployee(true);
      const res = await clueApi.listBelongEmployee();
      if (Array.isArray(res)) {
        setBelongEmployeeOptions(res);
      }
    } catch (error) {
      logger.error('加载归属人列表失败:', error);
      showToast('加载归属人列表失败');
    } finally {
      setLoadingBelongEmployee(false);
    }
  }, []);

  /**
   * 加载线索来源列表
   */
  const loadClueSourceOptions = useCallback(async () => {
    try {
      setLoadingClueSource(true);
      const res = await clueApi.listClueSource({ status: 1 });
      if (Array.isArray(res)) {
        setClueSourceOptions(res);
      }
    } catch (error) {
      logger.error('加载线索来源列表失败:', error);
      showToast('加载线索来源列表失败');
    } finally {
      setLoadingClueSource(false);
    }
  }, []);

  // 加载选项数据
  useEffect(() => {
    loadCountryOptions();
    loadContactOptions();
    loadBelongEmployeeOptions();
    loadClueSourceOptions();
  }, [loadCountryOptions, loadContactOptions, loadBelongEmployeeOptions, loadClueSourceOptions]);

  /**
   * 获取线索详情并填充表单
   */
  const fetchClueDetail = useCallback(async (): Promise<ClueOceanFormValues | null> => {
    // 如果从详情页传递了线索数据，直接使用
    if (clueData) {
      return {
        companyName: clueData.companyName || '',
        brandName: clueData.brandName || '',
        brandNationCode: clueData.brandNationCode || '',
        contact: clueData.contact || '',
        contactId: clueData.contactId || '',
        phone: clueData.phone || '',
        telphone: clueData.telphone || '',
        email: clueData.email || '',
        wechat: clueData.wechat || '',
        address: clueData.address || '',
        website: clueData.website || '',
        deptName: clueData.deptName || '',
        positionName: clueData.positionName || '',
        referrer: clueData.referrer || '',
        activityName: clueData.activityName || '',
        pioneeringTime: clueData.pioneeringTime || '',
        belongEmployeeCode: clueData.belongEmployeeCode || '',
        sourceId: clueData.sourceId || '',
        remark: clueData.remark || '',
      } as ClueOceanFormValues;
    }

    // 如果没有传递数据，则通过 API 获取
    if (!clueId) return null;
    
    try {
      showLoading();
      const res = await clueApi.getClueOceanDetail(clueId);
      logger.debug('获取线索详情成功:', res);

      if (res.code === '000' && res.data) {
        const data = res.data;
        return {
          companyName: data.companyName || '',
          brandName: data.brandName || '',
          brandNationCode: data.brandNationCode || '',
          contact: data.contact || data.contactName || '',
          contactId: data.contactId || '',
          phone: data.phone || '',
          telphone: data.telphone || '',
          email: data.email || '',
          wechat: data.wechat || '',
          address: data.address || '',
          website: data.website || '',
          deptName: data.deptName || '',
          positionName: data.positionName || '',
          referrer: data.referrer || '',
          activityName: data.activityName || '',
          pioneeringTime: data.pioneeringTime || '',
          belongEmployeeCode: data.belongEmployeeCode || '',
          sourceId: data.sourceId || '',
          remark: data.remark || '',
        } as ClueOceanFormValues;
      }
      return null;
    } catch (error) {
      logger.error('获取线索详情失败:', error);
      showToast('获取线索详情失败');
      return null;
    } finally {
      hideLoading();
    }
  }, [clueId, clueData, showLoading, hideLoading]);

  /**
   * 处理提交
   */
  const handleSubmit = useMemoizedFn(async (values: ClueOceanFormValues) => {
    try {
      // 验证至少有一种联系方式
      if (!values.phone?.trim() && !values.telphone?.trim() && !values.wechat?.trim() && !values.email?.trim()) {
        showToast('请至少填写一种联系方式（手机、座机、微信或邮箱）');
        return;
      }

      showLoading();

      // 构建提交数据，只提交非空字段
      const formData: ClueOceanFormData = {
        companyName: values.companyName.trim(),
        brandName: values.brandName.trim(),
        contact: values.contact.trim(),
        status: 1, // 默认有效状态
      };

      // 只添加非空字段
      if (values.brandNationCode?.trim()) {
        formData.brandNationCode = values.brandNationCode.trim();
      }
      if (values.contactId?.trim()) {
        formData.contactId = values.contactId.trim();
      }
      if (values.phone?.trim()) {
        formData.phone = values.phone.trim();
      }
      if (values.telphone?.trim()) {
        formData.telphone = values.telphone.trim();
      }
      if (values.email?.trim()) {
        formData.email = values.email.trim();
      }
      if (values.wechat?.trim()) {
        formData.wechat = values.wechat.trim();
      }
      if (values.address?.trim()) {
        formData.address = values.address.trim();
      }
      if (values.website?.trim()) {
        formData.website = values.website.trim();
      }
      if (values.deptName?.trim()) {
        formData.deptName = values.deptName.trim();
      }
      if (values.positionName?.trim()) {
        formData.positionName = values.positionName.trim();
      }
      if (values.referrer?.trim()) {
        formData.referrer = values.referrer.trim();
      }
      if (values.activityName?.trim()) {
        formData.activityName = values.activityName.trim();
      }
      if (values.pioneeringTime) {
        formData.pioneeringTime = values.pioneeringTime;
      }
      if (values.belongEmployeeCode?.trim()) {
        formData.belongEmployeeCode = values.belongEmployeeCode.trim();
      }
      if (values.sourceId?.trim()) {
        formData.sourceId = values.sourceId.trim();
      }
      if (values.remark?.trim()) {
        formData.remark = values.remark.trim();
      }

      if (clueId) {
        // 更新
        const res = await clueApi.updateClueOcean({ ...formData, id: clueId });
        if (res.code === '000') {
          showToast('更新成功');
          if (params?.onSuccess) {
            params.onSuccess();
          }
          goBack();
        } else {
          showToast(res.msg || '更新失败');
        }
      } else {
        // 创建
        const res = await clueApi.createClueOcean(formData);
        if (res.code === '000') {
          showToast('创建成功');
          if (params?.onSuccess) {
            params.onSuccess();
          }
          goBack();
        } else {
          showToast(res.msg || '创建失败');
        }
      }
    } catch (error) {
      logger.error('提交失败:', error);
      showToast('提交失败，请稍后重试');
    } finally {
      hideLoading();
    }
  });

  // 过滤选项
  const filteredCountryOptions = useMemo(() => {
    if (!countrySearchText.trim()) {
      return countryOptions;
    }
    const lowerSearchText = countrySearchText.toLowerCase();
    return countryOptions.filter(
      option =>
        option.text?.toLowerCase().includes(lowerSearchText) ||
        option.fullName?.toLowerCase().includes(lowerSearchText) ||
        option.countryCode?.toLowerCase().includes(lowerSearchText),
    );
  }, [countryOptions, countrySearchText]);

  const filteredContactOptions = useMemo(() => {
    if (!contactSearchText.trim()) {
      return contactOptions;
    }
    const lowerSearchText = contactSearchText.toLowerCase();
    return contactOptions.filter(
      option =>
        option.name?.toLowerCase().includes(lowerSearchText) ||
        option.phone?.includes(contactSearchText.trim()) ||
        option.email?.toLowerCase().includes(lowerSearchText),
    );
  }, [contactOptions, contactSearchText]);

  const filteredBelongEmployeeOptions = useMemo(() => {
    if (!belongEmployeeSearchText.trim()) {
      return belongEmployeeOptions;
    }
    const lowerSearchText = belongEmployeeSearchText.toLowerCase();
    return belongEmployeeOptions.filter(
      option =>
        option.name?.toLowerCase().includes(lowerSearchText) ||
        option.code?.toLowerCase().includes(lowerSearchText) ||
        option.organizationName?.toLowerCase().includes(lowerSearchText) ||
        option.email?.toLowerCase().includes(lowerSearchText),
    );
  }, [belongEmployeeOptions, belongEmployeeSearchText]);

  const filteredClueSourceOptions = useMemo(() => {
    if (!clueSourceSearchText.trim()) {
      return clueSourceOptions;
    }
    const lowerSearchText = clueSourceSearchText.toLowerCase();
    return clueSourceOptions.filter(
      option =>
        option.sourceName?.toLowerCase().includes(lowerSearchText) ||
        option.sourceNo?.toLowerCase().includes(lowerSearchText) ||
        option.channel?.toLowerCase().includes(lowerSearchText),
    );
  }, [clueSourceOptions, clueSourceSearchText]);

  /**
   * 渲染选择器字段
   */
  const renderSelector = (
    label: string,
    fieldName: keyof ClueOceanFormValues,
    placeholder: string,
    values: ClueOceanFormValues,
    setFieldValue: (field: string, value: any) => void,
    errors: Partial<Record<keyof ClueOceanFormValues, string>>,
    touched: Partial<Record<keyof ClueOceanFormValues, boolean>>,
    selectedValue: string,
    displayText: string,
    onPress: () => void,
  ) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return (
      <View className="mb-4">
        <Text className="text-sm text-textLight mb-2">{label}</Text>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          className={`px-4 py-3 rounded-lg border ${
            hasError ? 'border-error' : 'border-gray-200'
          } bg-white flex-row items-center justify-between`}
        >
          <Text
            className={`text-sm flex-1 ${
              selectedValue ? 'text-text' : 'text-textLight'
            }`}
            numberOfLines={1}
          >
            {displayText || placeholder}
          </Text>
          <Icon
            name="chevron-right"
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
        </TouchableOpacity>
        {hasError && (
          <Text className="text-xs text-error mt-1">{errors[fieldName]}</Text>
        )}
      </View>
    );
  };

  /**
   * 渲染输入框
   */
  const renderInput = (
    label: string,
    fieldName: keyof ClueOceanFormValues,
    placeholder: string,
    values: ClueOceanFormValues,
    setFieldValue: (field: string, value: any) => void,
    errors: Partial<Record<keyof ClueOceanFormValues, string>>,
    touched: Partial<Record<keyof ClueOceanFormValues, boolean>>,
    multiline: boolean = false,
    keyboardType: 'default' | 'email-address' | 'phone-pad' | 'url' = 'default',
  ) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return (
      <View className="mb-4">
        <Text className="text-sm text-textLight mb-2">{label}</Text>
        <TextInput
          value={values[fieldName]}
          onChangeText={(text) => setFieldValue(fieldName, text)}
          placeholder={placeholder}
          placeholderTextColor={colors.textDisabled}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          keyboardType={keyboardType}
          className={`px-4 py-3 rounded-lg border ${
            hasError ? 'border-error' : 'border-gray-200'
          } bg-white text-text`}
          style={{ fontSize: wp(4) }}
        />
        {hasError && (
          <Text className="text-xs text-error mt-1">{errors[fieldName]}</Text>
        )}
      </View>
    );
  };

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ values, setFieldValue, handleSubmit: submitForm, errors, touched, setValues }) => {
          // 获取详情数据
          useEffect(() => {
            if (clueId || clueData) {
              fetchClueDetail().then((formValues) => {
                if (formValues !== null) {
                  setValues(formValues);
                }
              });
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, [clueId, clueData]);

          return (
            <View className="flex-1">
              <ScrollView
                className="flex-1 px-4 pt-4"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* 基本信息 */}
                <View className="mb-4">
                  <Text className="text-base font-semibold text-text mb-3">基本信息</Text>
                  
                  {renderInput('公司名称', 'companyName', '请输入公司名称', values, setFieldValue, errors, touched, false, 'default')}
                  {renderInput('品牌名称', 'brandName', '请输入品牌名称', values, setFieldValue, errors, touched, false, 'default')}
                  
                  {/* 品牌国家/地区 */}
                  {renderSelector(
                    '品牌国家/地区',
                    'brandNationCode',
                    '请选择品牌国家/地区',
                    values,
                    setFieldValue,
                    errors,
                    touched,
                    values.brandNationCode,
                    countryOptions.find(opt => opt.countryCode === values.brandNationCode)?.text || '',
                    () => setCountryModalVisible(true),
                  )}

                  {/* 联系人选择器 */}
                  {renderSelector(
                    '联系人',
                    'contactId',
                    '请选择联系人',
                    values,
                    setFieldValue,
                    errors,
                    touched,
                    values.contactId,
                    contactOptions.find(opt => opt.id === values.contactId)?.name || values.contact || '',
                    () => setContactModalVisible(true),
                  )}

                  {/* 如果选择了联系人，自动填充联系人信息 */}
                  {values.contactId && (() => {
                    const selectedContact = contactOptions.find(opt => opt.id === values.contactId);
                    if (selectedContact && !values.contact) {
                      setFieldValue('contact', selectedContact.name || '');
                    }
                    return null;
                  })()}

                  {/* 归属人 */}
                  {renderSelector(
                    '归属人',
                    'belongEmployeeCode',
                    '请选择归属人',
                    values,
                    setFieldValue,
                    errors,
                    touched,
                    values.belongEmployeeCode,
                    belongEmployeeOptions.find(opt => opt.code === values.belongEmployeeCode)?.name || '',
                    () => setBelongEmployeeModalVisible(true),
                  )}

                  {/* 线索来源 */}
                  {renderSelector(
                    '线索来源',
                    'sourceId',
                    '请选择线索来源',
                    values,
                    setFieldValue,
                    errors,
                    touched,
                    values.sourceId,
                    clueSourceOptions.find(opt => opt.id === values.sourceId)?.sourceName || '',
                    () => setClueSourceModalVisible(true),
                  )}
                </View>

                {/* 联系方式 */}
                <View className="mb-4">
                  <Text className="text-base font-semibold text-text mb-3">联系方式</Text>
                  
                  <View className="mb-2">
                    <Text className="text-xs text-textLight">
                      提示：请至少填写一种联系方式（手机、座机、微信或邮箱）
                    </Text>
                  </View>
                  
                  {renderInput('手机', 'phone', '请输入手机号码（可选）', values, setFieldValue, errors, touched, false, 'phone-pad')}
                  {renderInput('座机', 'telphone', '请输入座机号码（可选）', values, setFieldValue, errors, touched, false, 'phone-pad')}
                  {renderInput('邮箱', 'email', '请输入邮箱地址（可选）', values, setFieldValue, errors, touched, false, 'email-address')}
                  {renderInput('微信', 'wechat', '请输入微信号（可选）', values, setFieldValue, errors, touched, false, 'default')}
                </View>

                {/* 其他信息 */}
                <View className="mb-4">
                  <Text className="text-base font-semibold text-text mb-3">其他信息</Text>
                  
                  {renderInput('地址', 'address', '请输入地址', values, setFieldValue, errors, touched, true)}
                  {renderInput('网站', 'website', '请输入网站地址', values, setFieldValue, errors, touched, false, 'url')}
                  {renderInput('部门名称', 'deptName', '请输入部门名称', values, setFieldValue, errors, touched)}
                  {renderInput('职位名称', 'positionName', '请输入职位名称', values, setFieldValue, errors, touched)}
                  {renderInput('介绍人', 'referrer', '请输入介绍人', values, setFieldValue, errors, touched)}
                  {renderInput('活动名称', 'activityName', '请输入活动名称', values, setFieldValue, errors, touched)}
                  
                  {/* 开拓时间 */}
                  <View className="mb-4">
                    <Text className="text-sm text-textLight mb-2">开拓时间</Text>
                    <UnifiedDatePicker
                      value={values.pioneeringTime ? new Date(values.pioneeringTime) : undefined}
                      onChange={(date: Date | undefined) => {
                        setFieldValue('pioneeringTime', date ? date.toISOString() : '');
                      }}
                      mode="datetime"
                      placeholder="请选择开拓时间（可选）"
                    />
                  </View>

                  {renderInput('备注', 'remark', '请输入备注', values, setFieldValue, errors, touched, true)}
                </View>
              </ScrollView>

              {/* 底部按钮 */}
              <View className="px-4 py-4 border-t border-gray-100 bg-white">
                <UnifiedButton
                  title={clueId ? '保存' : '创建'}
                  onPress={submitForm}
                  variant="solid"
                  color="primary"
                />
              </View>

              {/* 品牌国家/地区 BottomSheet */}
              <BottomSheet
                isVisible={countryModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setCountryModalVisible(false);
                  setCountrySearchText('');
                }}
              >
                <View className="w-full bg-white pt-2 rounded-t-2xl" style={{ maxHeight: '70%' }}>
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
                      value={countrySearchText}
                      placeholder="搜索国家/地区"
                      onChangeText={setCountrySearchText}
                      onClear={() => {
                        setCountrySearchText('');
                      }}
                      enterKeyHint="search"
                    />
                    <TouchableOpacity
                      className="p-3 bg-backgroundLight rounded-full"
                      onPress={() => {
                        setCountrySearchText('');
                        setCountryModalVisible(false);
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
                  <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
                    {loadingCountry ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>加载中...</Text>
                      </View>
                    ) : filteredCountryOptions.length === 0 ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>暂无选项</Text>
                      </View>
                    ) : (
                      filteredCountryOptions.map((option, index) => {
                        const isSelected = option.countryCode === values.brandNationCode;
                        return (
                          <TouchableOpacity
                            key={`${option.countryCode}-${index}`}
                            style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                            onPress={() => {
                              setFieldValue('brandNationCode', option.countryCode || '');
                              setCountryModalVisible(false);
                              setCountrySearchText('');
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
                                {option.text || option.fullName || option.countryCode}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              </BottomSheet>

              {/* 联系人 BottomSheet */}
              <BottomSheet
                isVisible={contactModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setContactModalVisible(false);
                  setContactSearchText('');
                }}
              >
                <View className="w-full bg-white pt-2 rounded-t-2xl" style={{ maxHeight: '70%' }}>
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
                      value={contactSearchText}
                      placeholder="搜索联系人"
                      onChangeText={setContactSearchText}
                      onClear={() => {
                        setContactSearchText('');
                      }}
                      enterKeyHint="search"
                    />
                    <TouchableOpacity
                      className="p-3 bg-backgroundLight rounded-full"
                      onPress={() => {
                        setContactSearchText('');
                        setContactModalVisible(false);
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
                  <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
                    {loadingContact ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>加载中...</Text>
                      </View>
                    ) : filteredContactOptions.length === 0 ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>暂无联系人</Text>
                      </View>
                    ) : (
                      filteredContactOptions.map((option, index) => {
                        const isSelected = option.id === values.contactId;
                        return (
                          <TouchableOpacity
                            key={`${option.id}-${index}`}
                            style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                            onPress={() => {
                              setFieldValue('contactId', option.id);
                              setFieldValue('contact', option.name || '');
                              setContactModalVisible(false);
                              setContactSearchText('');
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
                              <View className="flex-1">
                                <Text
                                  style={[
                                    pickerStyles.optionText,
                                    isSelected && pickerStyles.optionTextSelected,
                                  ]}
                                >
                                  {option.name || '未知联系人'}
                                </Text>
                                {(option.phone || option.email) && (
                                  <Text className="text-xs text-textLight mt-1">
                                    {option.phone && option.email
                                      ? `${option.phone} | ${option.email}`
                                      : option.phone || option.email}
                                  </Text>
                                )}
                              </View>
                            </View>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              </BottomSheet>

              {/* 归属人 BottomSheet */}
              <BottomSheet
                isVisible={belongEmployeeModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setBelongEmployeeModalVisible(false);
                  setBelongEmployeeSearchText('');
                }}
              >
                <View className="w-full bg-white pt-2 rounded-t-2xl" style={{ maxHeight: '70%' }}>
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
                      value={belongEmployeeSearchText}
                      placeholder="搜索归属人"
                      onChangeText={setBelongEmployeeSearchText}
                      onClear={() => {
                        setBelongEmployeeSearchText('');
                      }}
                      enterKeyHint="search"
                    />
                    <TouchableOpacity
                      className="p-3 bg-backgroundLight rounded-full"
                      onPress={() => {
                        setBelongEmployeeSearchText('');
                        setBelongEmployeeModalVisible(false);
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
                  <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
                    {loadingBelongEmployee ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>加载中...</Text>
                      </View>
                    ) : filteredBelongEmployeeOptions.length === 0 ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>暂无归属人</Text>
                      </View>
                    ) : (
                      filteredBelongEmployeeOptions.map((option, index) => {
                        const isSelected = option.code === values.belongEmployeeCode;
                        return (
                          <TouchableOpacity
                            key={`${option.id}-${index}`}
                            style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                            onPress={() => {
                              setFieldValue('belongEmployeeCode', option.code);
                              setBelongEmployeeModalVisible(false);
                              setBelongEmployeeSearchText('');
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
                              <View className="flex-1">
                                <Text
                                  style={[
                                    pickerStyles.optionText,
                                    isSelected && pickerStyles.optionTextSelected,
                                  ]}
                                >
                                  {option.name || '未知归属人'}
                                </Text>
                                {option.organizationName && (
                                  <Text className="text-xs text-textLight mt-1">
                                    {option.organizationName}
                                  </Text>
                                )}
                              </View>
                            </View>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              </BottomSheet>

              {/* 线索来源 BottomSheet */}
              <BottomSheet
                isVisible={clueSourceModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setClueSourceModalVisible(false);
                  setClueSourceSearchText('');
                }}
              >
                <View className="w-full bg-white pt-2 rounded-t-2xl" style={{ maxHeight: '70%' }}>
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
                      value={clueSourceSearchText}
                      placeholder="搜索线索来源"
                      onChangeText={setClueSourceSearchText}
                      onClear={() => {
                        setClueSourceSearchText('');
                      }}
                      enterKeyHint="search"
                    />
                    <TouchableOpacity
                      className="p-3 bg-backgroundLight rounded-full"
                      onPress={() => {
                        setClueSourceSearchText('');
                        setClueSourceModalVisible(false);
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
                  <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
                    {loadingClueSource ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>加载中...</Text>
                      </View>
                    ) : filteredClueSourceOptions.length === 0 ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>暂无线索来源</Text>
                      </View>
                    ) : (
                      filteredClueSourceOptions.map((option, index) => {
                        const isSelected = option.id === values.sourceId;
                        return (
                          <TouchableOpacity
                            key={`${option.id}-${index}`}
                            style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                            onPress={() => {
                              setFieldValue('sourceId', option.id);
                              setClueSourceModalVisible(false);
                              setClueSourceSearchText('');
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
                              <View className="flex-1">
                                <Text
                                  style={[
                                    pickerStyles.optionText,
                                    isSelected && pickerStyles.optionTextSelected,
                                  ]}
                                >
                                  {option.sourceName || '未知线索来源'}
                                </Text>
                                {option.channel && (
                                  <Text className="text-xs text-textLight mt-1">
                                    {option.channel}
                                  </Text>
                                )}
                              </View>
                            </View>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              </BottomSheet>
            </View>
          );
        }}
      </Formik>
    </GradientScreenContainer>
  );
}

// BottomSheet 选择器样式
const pickerStyles = StyleSheet.create({
  optionList: {
    maxHeight: wp(120),
    paddingHorizontal: wp(4),
  },
  emptyContainer: {
    paddingVertical: wp(8),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: wp(3.5),
    color: colors.textLight,
  },
  option: {
    paddingVertical: wp(4),
    paddingHorizontal: wp(2),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionSelected: {
    backgroundColor: colors.primary + '10',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary,
  },
  radioButtonInner: {
    width: wp(2.5),
    height: wp(2.5),
    borderRadius: wp(1.25),
    backgroundColor: colors.primary,
  },
  optionText: {
    fontSize: wp(3.5),
    color: colors.text,
    flex: 1,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
});

