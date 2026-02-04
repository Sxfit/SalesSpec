/**
 * 线索转客户页面
 * 提供线索转化为客户的功能
 */
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button, Modal, Picker } from '@ant-design/react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { showToast } from '../../../utils/toast';

interface LeadInfo {
  id: string;
  leadNo?: string;
  customerName?: string;
  brandCountry?: string;
  contact?: string;
  phone?: string;
}

/**
 * 客户类型选项
 */
const CUSTOMER_TYPE_OPTIONS = [
  { label: '国内客户', value: '国内客户' },
  { label: '中餐出海客户', value: '中餐出海客户' },
  { label: '海外客户', value: '海外客户' },
  { label: '渠道客户', value: '渠道客户' },
];

/**
 * 企业识别码类型选项
 */
const ENTERPRISE_ID_TYPE_OPTIONS = [
  { label: '统一社会信用代码', value: 'CN_CREDIT_CODE' },
  { label: '美国 EIN', value: 'US_EIN' },
  { label: '香港 BR', value: 'HK_BR' },
  { label: '新加坡 UEN', value: 'SG_UEN' },
];

/**
 * 线索转客户页面
 */
export default function ConvertToCustomerScreen() {
  const navigation = useAppNavigation();
  const [loading, setLoading] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadIds, setLeadIds] = useState<string[]>([]);
  const [leads, setLeads] = useState<LeadInfo[]>([]);
  const [convertedCustomer, setConvertedCustomer] = useState<CustomerEntity | null>(null);

  // 表单状态
  const [customerName, setCustomerName] = useState('');
  const [customerType, setCustomerType] = useState<string>('');
  const [enterpriseIdType, setEnterpriseIdType] = useState<string>('');
  const [enterpriseIdNumber, setEnterpriseIdNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [remark, setRemark] = useState('');
  const [customerTypePickerVisible, setCustomerTypePickerVisible] = useState(false);
  const [enterpriseIdTypePickerVisible, setEnterpriseIdTypePickerVisible] = useState(false);

  const isFirstFocus = useRef(true);

  // 配置导航栏
  const headerLeft = useMemo(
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

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '线索转客户',
      headerTitleAlign: 'center',
      headerLeft,
    });
  }, [navigation, headerLeft]);

  // 从 navigation params 获取 leadIds
  useEffect(() => {
    const unsubscribe = navigation.addListener('state', () => {
      const state = navigation.getState();
      const params = state.routes[state.index]?.params as { leadIds?: string } | undefined;
      if (params?.leadIds) {
        const ids = params.leadIds.split(',').filter(Boolean);
        setLeadIds(ids);
        // TODO: 调用 API 获取线索详情
        // loadLeadsDetails(ids);
      }
    });
    return unsubscribe;
  }, [navigation]);

  /**
   * 加载线索详情
   */
  const loadLeadsDetails = useMemoizedFn(async (ids: string[]) => {
    if (!ids.length) return;

    setLoadingLeads(true);
    try {
      // TODO: 调用实际 API 获取线索详情
      // const results = await Promise.all(ids.map(id =>
      //   ajax.get<LeadInfo>(`/personal-leads/${id}`)
      // ));
      // const list = results.map(r => r.data).filter(Boolean);
      // setLeads(list);

      // 模拟数据
      const mockLeads: LeadInfo[] = ids.map((id, index) => ({
        id,
        leadNo: `LD${id.padStart(6, '0')}`,
        customerName: `示例客户${index + 1}`,
        brandCountry: '中国',
        contact: `联系人${index + 1}`,
        phone: `13800138${String(index).padStart(4, '0')}`,
      }));
      setLeads(mockLeads);

      // 单条时预填客户名称
      if (mockLeads.length === 1 && mockLeads[0].customerName) {
        setCustomerName(mockLeads[0].customerName || '');
      }
    } catch (error) {
      showToast('加载线索详情失败');
    } finally {
      setLoadingLeads(false);
    }
  });

  /**
   * 提交转化
   */
  const handleSubmit = useMemoizedFn(async () => {
    if (!customerName.trim()) {
      showToast('请输入客户名称');
      return;
    }

    if (!leadIds.length) {
      showToast('请先选择要转化的线索');
      return;
    }

    setLoading(true);
    try {
      // TODO: 调用实际 API
      // const payload = {
      //   leadIds,
      //   customerName,
      //   customerType,
      //   enterpriseIdType,
      //   enterpriseIdNumber,
      //   ownerName,
      //   remark,
      // };
      // const res = await ajax.post<CustomerEntity>('/customer/convert-from-leads', payload);

      // 模拟转化成功
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockCustomer: CustomerEntity = {
        id: `C${Date.now()}`,
        customerName,
        customerType,
      };
      setConvertedCustomer(mockCustomer);
      showToast('转化成功！');
    } catch (error) {
      showToast('转化失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 返回个人线索
   */
  const handleGoBack = useMemoizedFn(() => {
    navigation.navigate('ClueMain' as never);
  });

  // 页面获得焦点时加载数据
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        if (leadIds.length) {
          loadLeadsDetails(leadIds);
        }
      }
    }, [leadIds, loadLeadsDetails]),
  );

  // 转化成功展示
  if (convertedCustomer) {
    return (
      <GradientScreenContainer>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <View className="flex-1 justify-center items-center p-8">
            <Icon
              name="checkcircle"
              type="antdesign"
              size={wp(20)}
              color={colors.success}
            />
            <Text className="text-2xl font-bold text-gray-800 mt-4">转化成功</Text>
            <View className="bg-white rounded-lg p-4 mt-6 w-full shadow-sm">
              <Text className="text-base text-gray-600 mb-2">
                客户名称：{convertedCustomer.customerName}
              </Text>
              <Text className="text-base text-gray-600">
                客户 ID：{convertedCustomer.id}
              </Text>
            </View>
            <TouchableOpacity
              className="mt-6 bg-primary rounded-lg py-3 px-8"
              onPress={handleGoBack}
              accessibilityRole="button"
            >
              <Text className="text-white font-medium">返回个人线索</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </GradientScreenContainer>
    );
  }

  // 没有选择线索
  if (leadIds.length === 0) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 justify-center items-center p-8">
          <Icon name="infocirlce" type="antdesign" size={wp(16)} color={colors.textSecondary} />
          <Text className="text-base text-gray-500 mt-4 text-center">
            请从「我的线索」选择要转化的线索，点击「转为客户」进入本页
          </Text>
          <TouchableOpacity
            className="mt-6 bg-primary rounded-lg py-3 px-8"
            onPress={handleGoBack}
            accessibilityRole="button"
          >
            <Text className="text-white font-medium">返回</Text>
          </TouchableOpacity>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView className="flex-1">
          {/* 待转化线索信息 */}
          <View className="px-4 py-4">
            <View className="bg-white rounded-lg p-4 shadow-sm">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-base font-semibold text-gray-800">待转化线索</Text>
                <Text className="text-sm text-gray-500">共 {leadIds.length} 条线索</Text>
              </View>
              {leadIds.length > 1 && (
                <Text className="text-xs text-orange-500 mb-2">
                  批量合并时，介绍人、线索来源、活动名称需一致
                </Text>
              )}
              <View className="flex-row flex-wrap gap-2">
                {leads.map(lead => (
                  <View
                    key={lead.id}
                    className="bg-blue-50 rounded px-3 py-1"
                  >
                    <Text className="text-xs text-blue-600">
                      {lead.leadNo} - {lead.customerName} ({lead.brandCountry})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* 客户信息表单 */}
          <View className="px-4 pb-8">
            <View className="bg-white rounded-lg p-4 shadow-sm">
              <Text className="text-base font-semibold text-gray-800 mb-4">
                客户信息核实与确认
              </Text>

              {/* 客户名称 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">
                  客户名称 <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="border border-gray-200 rounded-lg px-3 py-2 text-base"
                  placeholder="请输入客户名称"
                  value={customerName}
                  onChangeText={setCustomerName}
                  maxLength={200}
                />
              </View>

              {/* 客户类型 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">客户类型</Text>
                <TouchableOpacity
                  className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center"
                  onPress={() => setCustomerTypePickerVisible(true)}
                >
                  <Text className={`text-base ${customerType ? 'text-gray-800' : 'text-gray-400'}`}>
                    {customerType || '请选择'}
                  </Text>
                  <Icon name="down" type="antdesign" size={wp(4)} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* 企业识别码类型 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">企业识别码类型</Text>
                <TouchableOpacity
                  className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center"
                  onPress={() => setEnterpriseIdTypePickerVisible(true)}
                >
                  <Text className={`text-base ${enterpriseIdType ? 'text-gray-800' : 'text-gray-400'}`}>
                    {enterpriseIdType || '请选择'}
                  </Text>
                  <Icon name="down" type="antdesign" size={wp(4)} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* 企业识别号码 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">企业识别号码</Text>
                <TextInput
                  className="border border-gray-200 rounded-lg px-3 py-2 text-base"
                  placeholder="请输入企业识别号码"
                  value={enterpriseIdNumber}
                  onChangeText={setEnterpriseIdNumber}
                  maxLength={100}
                />
              </View>

              {/* 负责人姓名 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">负责人姓名</Text>
                <TextInput
                  className="border border-gray-200 rounded-lg px-3 py-2 text-base"
                  placeholder="请输入负责人姓名"
                  value={ownerName}
                  onChangeText={setOwnerName}
                  maxLength={50}
                />
              </View>

              {/* 备注 */}
              <View className="mb-4">
                <Text className="text-sm text-gray-600 mb-1">备注</Text>
                <TextInput
                  className="border border-gray-200 rounded-lg px-3 py-2 text-base"
                  placeholder="请输入备注"
                  value={remark}
                  onChangeText={setRemark}
                  maxLength={1000}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={{ minHeight: wp(20) }}
                />
              </View>

              {/* 提交按钮 */}
              <View className="flex-row gap-3 mt-4">
                <TouchableOpacity
                  className="flex-1 bg-primary rounded-lg py-3"
                  onPress={handleSubmit}
                  disabled={loading}
                  accessibilityRole="button"
                >
                  <Text className="text-white text-center font-medium">
                    {loading ? '提交中...' : '确认提交'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-1 bg-gray-100 rounded-lg py-3"
                  onPress={handleGoBack}
                  accessibilityRole="button"
                >
                  <Text className="text-gray-600 text-center font-medium">取消</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* 客户类型选择器 */}
        <Picker
          visible={customerTypePickerVisible}
          data={CUSTOMER_TYPE_OPTIONS}
          value={customerType ? [customerType] : undefined}
          onChange={([value]) => {
            setCustomerType(value as string);
            setCustomerTypePickerVisible(false);
          }}
          onClose={() => setCustomerTypePickerVisible(false)}
          itemStyle={{ height: wp(12) }}
        />

        {/* 企业识别码类型选择器 */}
        <Picker
          visible={enterpriseIdTypePickerVisible}
          data={ENTERPRISE_ID_TYPE_OPTIONS}
          value={enterpriseIdType ? [enterpriseIdType] : undefined}
          onChange={([value]) => {
            setEnterpriseIdType(value as string);
            setEnterpriseIdTypePickerVisible(false);
          }}
          onClose={() => setEnterpriseIdTypePickerVisible(false)}
          itemStyle={{ height: wp(12) }}
        />
      </KeyboardAvoidingView>
    </GradientScreenContainer>
  );
}

/**
 * 客户实体（临时定义）
 */
interface CustomerEntity {
  id: string;
  customerName: string;
  customerType?: string;
}
