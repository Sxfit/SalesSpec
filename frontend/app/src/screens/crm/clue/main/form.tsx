/**
 * 个人线索表单页面
 * 支持新增和编辑个人线索信息
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import dayjs from 'dayjs';
import { Formik } from 'formik';
import React, { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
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
import * as Yup from 'yup';
import {
  clueApi,
  type BelongEmployee,
  type ClueOceanFormData,
  type CountryOptionDetail,
} from '../../../../api/clue';
import { commonApi } from '../../../../api/common';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { ConfirmDialog, UnifiedDatePicker } from '../../../../components/unified';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { getCountryList, isCommonDataCached } from '../../../../utils/enumCache';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 个人线索表单数据接口
 */
interface CluePersonalFormValues {
  // 基本信息（必填）
  sourceId: string; // 线索来源ID*
  brandName: string; // 品牌名称*
  brandNationCode: string; // 品牌国家编码*
  contact: string; // 联系人*
  companyName: string; // 公司名称*
  status: number; // 线索状态* (个人线索池: 3-待处理, 4-跟进中, 5-已转化)
  belongEmployeeCode: string; // 归属人员工编号*
  belongEmployeeDept: string; // 归属人部门*
  // 可选字段
  activityName: string; // 活动名称
  referrer: string; // 介绍人
  referrerCode: string; // 介绍人编码
  deptName: string; // 部门名称
  positionName: string; // 职位名称
  phone: string; // 电话
  telphone: string; // 座机
  email: string; // 邮箱
  wechat: string; // 微信
  address: string; // 地址
  website: string; // 网站
  pioneeringTime: string; // 开拓时间
  remark: string; // 备注
}

/**
 * 线索状态选项（个人线索池）
 */
const clueStatusOptions = [
  { label: '待处理', value: 3 },
  { label: '跟进中', value: 4 },
  { label: '已转化', value: 5 },
];

/**
 * 表单验证规则
 */
const validationSchema = Yup.object()
  .shape({
    sourceId: Yup.string().trim().required('线索来源不能为空'),
    brandName: Yup.string().trim().required('品牌名称不能为空'),
    brandNationCode: Yup.string().trim().required('品牌国家/地区不能为空'),
    contact: Yup.string().trim().required('联系人不能为空'),
    companyName: Yup.string().trim().required('公司名称不能为空'),
    status: Yup.number().required('线索状态不能为空'),
    belongEmployeeCode: Yup.string().trim().required('归属人不能为空'),
    email: Yup.string().test('email-format', '邮箱格式不正确', value => {
      if (!value || !value.trim()) return true; // 空值不验证
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }),
    website: Yup.string().test('website-format', '网站地址格式不正确', value => {
      if (!value || !value.trim()) return true; // 空值不验证
      try {
        new URL(value.startsWith('http') ? value : `https://${value}`);
        return true;
      } catch {
        return false;
      }
    }),
    remark: Yup.string().max(500, '备注不能超过500个字符'),
    phone: Yup.string(),
    telphone: Yup.string(),
    wechat: Yup.string(),
  })
  .test('contact-method', '请至少填写一种联系方式（手机、座机、微信或邮箱）', value => {
    const { phone, telphone, wechat, email } = value as CluePersonalFormValues;
    return !!(phone?.trim() || telphone?.trim() || wechat?.trim() || email?.trim());
  });

/**
 * 个人线索表单页面
 */
export default function CluePersonalForm() {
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
  const [onlyRequired, setOnlyRequired] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // 选项数据状态
  const [countryOptions, setCountryOptions] = useState<CountryOptionDetail[]>([]);
  const [belongEmployeeOptions, setBelongEmployeeOptions] = useState<BelongEmployee[]>([]);
  const [clueSourceOptions, setClueSourceOptions] = useState<any[]>([]);

  // 加载状态
  const [loadingCountry, setLoadingCountry] = useState(false);
  const [loadingBelongEmployee, setLoadingBelongEmployee] = useState(false);
  const [loadingClueSource, setLoadingClueSource] = useState(false);

  // BottomSheet 显示状态
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [belongEmployeeModalVisible, setBelongEmployeeModalVisible] = useState(false);
  const [clueSourceModalVisible, setClueSourceModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);

  // 搜索文本
  const [countrySearchText, setCountrySearchText] = useState('');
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
  const initialValues: CluePersonalFormValues = {
    sourceId: '',
    brandName: '',
    brandNationCode: '',
    contact: '',
    companyName: '',
    status: 3, // 默认待处理
    belongEmployeeCode: '',
    belongEmployeeDept: '',
    activityName: '',
    referrer: '',
    referrerCode: '',
    deptName: '',
    positionName: '',
    phone: '',
    telphone: '',
    email: '',
    wechat: '',
    address: '',
    website: '',
    pioneeringTime: '',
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
        res = await commonApi.getListCountry();
      }

      if (res && Array.isArray(res)) {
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
   * 加载归属人列表
   */
  const loadBelongEmployeeOptions = useCallback(async () => {
    try {
      setLoadingBelongEmployee(true);
      const res = await clueApi.listBelongEmployee();
      setBelongEmployeeOptions(res);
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
      const res = await clueApi.listClueSource({});
      console.log('res', res);
      setClueSourceOptions(res);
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
    loadBelongEmployeeOptions();
    loadClueSourceOptions();
  }, [loadCountryOptions, loadBelongEmployeeOptions, loadClueSourceOptions]);

  /**
   * 获取线索详情并填充表单
   */
  const fetchClueDetail = useCallback(async (): Promise<CluePersonalFormValues | null> => {
    // 如果从详情页传递了线索数据，直接使用
    if (clueData) {
      return {
        sourceId: clueData.sourceId || '',
        brandName: clueData.brandName || '',
        brandNationCode: clueData.brandNationCode || '',
        contact: clueData.contact || '',
        companyName: clueData.companyName || '',
        status: typeof clueData.status === 'number' ? clueData.status : 3,
        belongEmployeeCode: clueData.belongEmployeeCode || '',
        belongEmployeeDept: clueData.belongEmployeeDept || '',
        activityName: clueData.activityName || '',
        referrer: clueData.referrer || '',
        referrerCode: clueData.referrerCode || '',
        deptName: clueData.deptName || '',
        positionName: clueData.positionName || '',
        phone: clueData.phone || '',
        telphone: clueData.telphone || '',
        email: clueData.email || '',
        wechat: clueData.wechat || '',
        address: clueData.address || '',
        website: clueData.website || '',
        pioneeringTime: clueData.pioneeringTime || '',
        remark: clueData.remark || '',
      } as CluePersonalFormValues;
    }

    // 如果没有传递数据，则通过 API 获取
    if (!clueId) return null;

    try {
      showLoading();
      const data = await clueApi.getCluePersonalDetail(clueId);
      logger.debug('获取线索详情成功:', data);

     return {
       sourceId: data.sourceId || '',
       brandName: data.brandName || '',
       brandNationCode: data.brandNationCode || '',
       contact: data.contact || '',
       companyName: data.companyName || '',
       status: typeof data.status === 'number' ? data.status : 3,
       belongEmployeeCode: data.belongEmployeeCode || '',
       belongEmployeeDept: data.belongEmployeeDept || '',
       activityName: data.activityName || '',
       referrer: data.referrer || '',
       referrerCode: data.referrerCode || '',
       deptName: data.deptName || '',
       positionName: data.positionName || '',
       phone: data.phone || '',
       telphone: data.telphone || '',
       email: data.email || '',
       wechat: data.wechat || '',
       address: data.address || '',
       website: data.website || '',
       pioneeringTime: data.pioneeringTime || '',
       remark: data.remark || '',
     } as CluePersonalFormValues;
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
  const handleSubmit = useMemoizedFn(async (values: CluePersonalFormValues) => {
    try {
      // 验证至少有一种联系方式
      if (
        !values.phone?.trim() &&
        !values.telphone?.trim() &&
        !values.wechat?.trim() &&
        !values.email?.trim()
      ) {
        showToast('请至少填写一种联系方式（手机、座机、微信或邮箱）');
        return;
      }

      showLoading();

      // 构建提交数据，只提交非空字段
      const formData: ClueOceanFormData = {
        sourceId: values.sourceId.trim(),
        brandName: values.brandName.trim(),
        contact: values.contact.trim(),
        companyName: values.companyName.trim(),
        brandNationCode: values.brandNationCode.trim(),
        belongEmployeeCode: values.belongEmployeeCode.trim(),
        belongEmployeeDept: values.belongEmployeeDept.trim(),
        status: values.status,
      };

      // 只添加非空字段
      if (values.activityName?.trim()) {
        formData.activityName = values.activityName.trim();
      }
      if (values.referrer?.trim()) {
        formData.referrer = values.referrer.trim();
      }
      if (values.referrerCode?.trim()) {
        formData.referrerCode = values.referrerCode.trim();
      }
      if (values.deptName?.trim()) {
        formData.deptName = values.deptName.trim();
      }
      if (values.positionName?.trim()) {
        formData.positionName = values.positionName.trim();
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
      if (values.pioneeringTime) {
        // formData.pioneeringTime = values.pioneeringTime;
        formData.pioneeringTime = dayjs(values.pioneeringTime).format('YYYY-MM-DD HH:mm:ss');
      }
      if (values.remark?.trim()) {
        formData.remark = values.remark.trim();
      }

      if (clueId) {
        // 更新
        const res = await clueApi.updateCluePersonal({ ...formData, id: clueId });
        console.log('updateCluePersonal res:', res);
        showToast('更新成功');
        if (params?.onSuccess) {
          params.onSuccess();
        }
        goBack();
      } else {
        // 创建
        const res = await clueApi.createCluePersonal(formData);
        console.log('createCluePersonal res:', res);
        showToast('创建成功');
        if (params?.onSuccess) {
          params.onSuccess();
        }
        goBack();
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

  // 判断字段是否显示
  const shouldShowField = (isRequired: boolean) => {
    return !onlyRequired || isRequired;
  };

  // 获取选项标签
  const getOptionLabel = (options: Array<{ label: string; value: any }>, value: any): string => {
    const option = options.find(opt => opt.value === value);
    return option?.label || '请选择';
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
              fetchClueDetail().then(formValues => {
                if (formValues !== null) {
                  setValues(formValues);
                }
              });
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, [clueId, clueData]);

          /**
           * 渲染选择器
           */
          const renderSelector = (
            label: string,
            fieldName: keyof CluePersonalFormValues,
            placeholder: string,
            selectedValue: string | number,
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
                    className={`text-sm flex-1 ${selectedValue ? 'text-text' : 'text-textLight'}`}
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
                  <Text className="text-xs text-error mt-1">{String(errors[fieldName])}</Text>
                )}
              </View>
            );
          };

          /**
           * 渲染输入框
           */
          const renderInput = (
            label: string,
            fieldName: keyof CluePersonalFormValues,
            placeholder: string,
            required: boolean = false,
            multiline: boolean = false,
            keyboardType: 'default' | 'email-address' | 'phone-pad' | 'url' = 'default',
            readonly: boolean = false,
          ) => {
            const hasError = touched[fieldName] && errors[fieldName];
            return (
              <View className="mb-4">
                <View className="flex-row items-center mb-2">
                  <Text className="text-sm text-textLight">{label}</Text>
                  {required && <Text className="text-error ml-1">*</Text>}
                </View>
                <TextInput
                  value={String(values[fieldName] || '')}
                  onChangeText={text => setFieldValue(fieldName, text)}
                  placeholder={placeholder}
                  placeholderTextColor={colors.textLight}
                  multiline={multiline}
                  readOnly={readonly}
                  numberOfLines={multiline ? 4 : 1}
                  textAlignVertical={multiline ? 'top' : 'center'}
                  keyboardType={keyboardType}
                  autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
                  className={`px-4 py-3 rounded-lg border ${
                    hasError ? 'border-error' : 'border-gray-200'
                  } bg-white text-text`}
                  style={{
                    fontSize: wp(4),
                    minHeight: multiline ? 100 : 44,
                    lineHeight: Platform.select({
                      ios: wp(4) * 1.2,
                      android: wp(4) * 1.4,
                    }),
                  }}
                />
                {hasError && (
                  <Text className="text-xs text-error mt-1">{String(errors[fieldName])}</Text>
                )}
              </View>
            );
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
                  <View className="bg-white rounded-2xl pt-4 mx-4 mb-4">
                    <Text className="text-base font-semibold text-text mb-4 mx-4">基本信息</Text>

                    {/* 线索来源 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderSelector(
                          '线索来源',
                          'sourceId',
                          '请选择线索来源',
                          values.sourceId,
                          clueSourceOptions.find(opt => opt.id === values.sourceId)?.sourceName ||
                            '',
                          () => setClueSourceModalVisible(true),
                        )}
                      </View>
                    )}

                    {/* 品牌名称 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderInput('品牌名称', 'brandName', '请输入品牌名称', true)}
                      </View>
                    )}

                    {/* 品牌国家/地区 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderSelector(
                          '品牌国家/地区',
                          'brandNationCode',
                          '请选择品牌国家/地区',
                          values.brandNationCode,
                          countryOptions.find(opt => opt.countryCode === values.brandNationCode)
                            ?.text || '',
                          () => setCountryModalVisible(true),
                        )}
                      </View>
                    )}

                    {/* 公司名称 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderInput('公司名称', 'companyName', '请输入公司名称', true)}
                      </View>
                    )}

                    {/* 联系人 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderInput('联系人', 'contact', '请输入联系人', true)}
                      </View>
                    )}

                    {/* 线索状态 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderSelector(
                          '线索状态',
                          'status',
                          '请选择线索状态',
                          values.status,
                          getOptionLabel(clueStatusOptions, values.status),
                          () => setStatusModalVisible(true),
                        )}
                      </View>
                    )}

                    {/* 归属人 */}
                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderSelector(
                          '归属人',
                          'belongEmployeeCode',
                          '请选择归属人',
                          values.belongEmployeeCode,
                          belongEmployeeOptions.find(opt => opt.code === values.belongEmployeeCode)
                            ?.name || '',
                          () => setBelongEmployeeModalVisible(true),
                        )}
                      </View>
                    )}

                    {shouldShowField(true) && (
                      <View className="mx-4 mb-4">
                        {renderInput('归属人部门', 'belongEmployeeDept', '请输入归属人部门', false, false, 'default', true)}
                      </View>
                    )}

                    {/* 活动名称 */}
                    {shouldShowField(false) && (
                      <View className="mx-4 mb-4">
                        {renderInput('活动名称', 'activityName', '请输入活动名称', false)}
                      </View>
                    )}

                    {/* 介绍人 */}
                    {shouldShowField(false) && (
                      <View className="mx-4 mb-4">
                        {renderInput('介绍人', 'referrer', '请输入介绍人', false)}
                      </View>
                    )}

                    {/* 部门名称 */}
                    {shouldShowField(false) && (
                      <View className="mx-4 mb-4">
                        {renderInput('部门名称', 'deptName', '请输入部门名称', false)}
                      </View>
                    )}

                    {/* 职位名称 */}
                    {shouldShowField(false) && (
                      <View className="mx-4 mb-4">
                        {renderInput('职位名称', 'positionName', '请输入职位名称', false)}
                      </View>
                    )}
                  </View>

                  {/* 联系方式 */}
                  <View className="bg-white rounded-2xl pt-4 mx-4 mb-4">
                    <Text className="text-base font-semibold text-text mb-4 mx-4">联系方式</Text>

                    <View className="mb-2 mx-4">
                      <Text className="text-xs text-textLight">
                        提示：请至少填写一种联系方式（手机、座机、微信或邮箱）
                      </Text>
                    </View>

                    <View className="mx-4 mb-4">
                      {renderInput(
                        '手机',
                        'phone',
                        '请输入手机号码（可选）',
                        false,
                        false,
                        'phone-pad',
                      )}
                    </View>
                    <View className="mx-4 mb-4">
                      {renderInput(
                        '座机',
                        'telphone',
                        '请输入座机号码（可选）',
                        false,
                        false,
                        'phone-pad',
                      )}
                    </View>
                    <View className="mx-4 mb-4">
                      {renderInput(
                        '邮箱',
                        'email',
                        '请输入邮箱地址（可选）',
                        false,
                        false,
                        'email-address',
                      )}
                    </View>
                    <View className="mx-4 mb-4">
                      {renderInput('微信', 'wechat', '请输入微信号（可选）', false)}
                    </View>
                  </View>

                  {/* 其他信息 */}
                  <View className="bg-white rounded-2xl pt-4 mx-4 mb-4">
                    <Text className="text-base font-semibold text-text mb-4 mx-4">其他信息</Text>

                    <View className="mx-4 mb-4">
                      {renderInput('地址', 'address', '请输入地址', false, true)}
                    </View>
                    <View className="mx-4 mb-4">
                      {renderInput('网站', 'website', '请输入网站地址', false, false, 'url')}
                    </View>

                    {/* 开拓时间 */}
                    <View className="mx-4 mb-4">
                      <View className="flex-row items-center mb-2">
                        <Text className="text-sm text-textLight">开拓时间</Text>
                      </View>
                      <UnifiedDatePicker
                        value={values.pioneeringTime ? new Date(values.pioneeringTime) : undefined}
                        onChange={(date: Date | undefined) => {
                          setFieldValue('pioneeringTime', date ? date.toISOString() : '');
                        }}
                        mode="datetime"
                        placeholder="请选择开拓时间（可选）"
                      />
                    </View>

                    <View className="mx-4 mb-4">
                      {renderInput('备注', 'remark', '请输入备注', false, true)}
                    </View>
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
                      // const errors = validationSchema.validateSync(values, { abortEarly: false });
                      // console.log('errors', errors);
                      // if (errors && Object.keys(errors).length > 0) {
                      //   // 显示第一个错误
                      //   const firstError = Object.values(errors)[0];
                      //   if (firstError) {
                      //     showToast(String(firstError));
                      //   }
                      //   return;
                      // }

                      // 验证至少有一种联系方式
                      if (
                        !values.phone?.trim() &&
                        !values.telphone?.trim() &&
                        !values.wechat?.trim() &&
                        !values.email?.trim()
                      ) {
                        showToast('请至少填写一种联系方式（手机、座机、微信或邮箱）');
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
                message={clueId ? '确定要保存修改吗？' : '确定要创建该线索吗？'}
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
                              setFieldValue('belongEmployeeDept', option.organizationName);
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

              {/* 线索状态 BottomSheet */}
              <BottomSheet
                isVisible={statusModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setStatusModalVisible(false);
                }}
              >
                <View className="w-full bg-white pt-2 rounded-t-2xl">
                  <View className="flex-row items-center justify-between px-4 py-2">
                    <Text className="text-lg font-semibold text-text">选择线索状态</Text>
                    <TouchableOpacity className="p-2" onPress={() => setStatusModalVisible(false)}>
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
                    {clueStatusOptions.map((option, index) => {
                      const isSelected = option.value === values.status;
                      return (
                        <TouchableOpacity
                          key={`${option.value}-${index}`}
                          style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                          onPress={() => {
                            setFieldValue('status', option.value);
                            setStatusModalVisible(false);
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
                    })}
                  </ScrollView>
                </View>
              </BottomSheet>
            </Fragment>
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
