/**
 * 付款说明表单组件
 * 实现付款说明特定字段
 */
import { BottomSheet, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, type BrandData } from '../../../../../api/brand';
import { commonApi, type CountryOption, type OrgTreeNode } from '../../../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../../../utils/enumCache';
import { customerApi, type Customer } from '../../../../../api/customer';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 付款说明表单数据接口
 */
export interface PaymentInstructionFormData {
  authorizationGranterType?: string;        // 授权发放方类型（客户/销售组织）
  authorizationGranter?: string;           // 授权发放方ID
  authorizationGranterName?: string;       // 授权发放方名称
  seller?: string;                         // 授权接收方（销售方，固定为"上海睿食拓科技有限公司"）
  buyer?: string;                          // 购买方（甲方，显示授权发放方名称）
  authorizedPartyIdentityType?: string;    // 被授权方身份类型
  authorizedPartyBuyerRelationship?: string; // 被授权方身份与采购方关系
  deliveryPartyType?: string;              // 交付方类型
  authorizedBrand?: string[];              // 授权品牌ID列表
  authorizedBrandNames?: string;          // 授权品牌名称（显示用）
  authorizedRegion?: string;                // 授权使用地区
  authorizationPeriod?: string;            // 授权期限
  paymentInstructionContent?: string;       // 代付说明内容
  [key: string]: unknown;
}

/**
 * 付款说明表单组件属性
 */
export interface PaymentInstructionFormProps {
  /** 表单值 */
  values: PaymentInstructionFormData;
  /** 设置字段值 */
  setFieldValue: (field: string, value: any) => void;
  /** 是否只读 */
  onlyRead?: boolean;
  /** 客户ID（用于筛选关联合同） */
  customerId?: string;
}

/**
 * 授权发放方类型选项
 */
const authorizationGranterTypeOptions = [
  { label: '客户', value: 'CUSTOMER' },
  { label: '销售组织', value: 'SALES_ORG' },
];

/**
 * 付款说明表单组件
 */
export default function PaymentInstructionForm({
  values,
  setFieldValue,
  onlyRead = false,
  customerId,
}: PaymentInstructionFormProps) {
  const [granterTypeModalVisible, setGranterTypeModalVisible] = useState(false);
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [salesOrgModalVisible, setSalesOrgModalVisible] = useState(false);
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [authorizedRegionModalVisible, setAuthorizedRegionModalVisible] = useState(false);
  const [customerList, setCustomerList] = useState<Customer[]>([]);
  const [salesOrgTree, setSalesOrgTree] = useState<OrgTreeNode[]>([]);
  const [brandList, setBrandList] = useState<BrandData[]>([]);
  const [countryList, setCountryList] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * 获取国家列表
   */
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        // 优先从缓存获取
        let countries: any[] = [];
        if (isCommonDataCached('country')) {
          countries = getCountryList();
        } else {
          // 缓存未命中，降级到 API 调用
          countries = await commonApi.getListCountry();
        }
        setCountryList(Array.isArray(countries) ? countries : []);
      } catch (error) {
        logger.error('获取国家列表失败:', error);
      }
    };
    fetchCountries();
  }, []);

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
   * 获取品牌列表
   */
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await brandApi.list({});
        const brands = Array.isArray(response) 
          ? response 
          : ('list' in response && Array.isArray(response.list) ? response.list : []);
        setBrandList(brands);
      } catch (error) {
        logger.error('获取品牌列表失败:', error);
      }
    };
    fetchBrands();
  }, []);

  /**
   * 获取客户列表（当打开客户选择器时）
   */
  useEffect(() => {
    if (customerModalVisible && values.authorizationGranterType === 'CUSTOMER') {
      const fetchCustomers = async () => {
        try {
          setLoading(true);
          const response = await customerApi.list({
            pageNum: 1,
            pageSize: 1000,
          });
          const customers = (response as any).list || [];
          setCustomerList(customers);
        } catch (error) {
          logger.error('获取客户列表失败:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchCustomers();
    }
  }, [customerModalVisible, values.authorizationGranterType]);

  /**
   * 设置授权接收方固定值
   */
  useEffect(() => {
    if (!values.seller) {
      setFieldValue('seller', '上海睿食拓科技有限公司');
    }
  }, [values.seller, setFieldValue]);

  /**
   * 渲染组织树节点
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
   * 选择器字段组件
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
          disabled={onlyRead}
        >
          <Text
            className={`flex-1 text-sm ${selectedOption ? 'text-text' : 'text-textLight'}`}
          >
            {selectedOption ? selectedOption.label : `请选择${label}`}
          </Text>
          {!onlyRead && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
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

  return (
    <View className="mt-4">
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text">付款说明信息</Text>
      </View>

      {/* 授权发放方类型 */}
      <SelectorField
        label="授权发放方类型"
        value={values.authorizationGranterType}
        options={authorizationGranterTypeOptions}
        onSelect={(value) => {
          setFieldValue('authorizationGranterType', value);
          // 清空授权发放方
          setFieldValue('authorizationGranter', '');
          setFieldValue('authorizationGranterName', '');
          setFieldValue('buyer', '');
        }}
        isRequired={false}
      />

      {/* 授权发放方（根据类型显示客户选择器或销售组织选择器） */}
      {values.authorizationGranterType && (
        <View className="mx-4 mb-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-text">授权发放方</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              if (values.authorizationGranterType === 'CUSTOMER') {
                // 打开客户选择器
                setCustomerModalVisible(true);
              } else if (values.authorizationGranterType === 'SALES_ORG') {
                setSalesOrgModalVisible(true);
              }
            }}
            className="flex-row items-center border-b border-border py-2"
            activeOpacity={0.7}
            disabled={onlyRead}
          >
            <Text
              className={`flex-1 text-sm ${values.authorizationGranterName || values.buyer ? 'text-text' : 'text-textLight'}`}
            >
              {values.authorizationGranterName || values.buyer || '请选择授权发放方'}
            </Text>
            {!onlyRead && (
              <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
            )}
          </TouchableOpacity>

          {/* 客户选择器 */}
          <BottomSheet
            isVisible={customerModalVisible}
            onBackdropPress={() => setCustomerModalVisible(false)}
          >
            <View className="bg-white rounded-t-3xl p-4 max-h-96">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-text">选择授权发放方（客户）</Text>
                <TouchableOpacity onPress={() => setCustomerModalVisible(false)}>
                  <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
                </TouchableOpacity>
              </View>
              {loading ? (
                <View className="py-8 items-center">
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text className="text-sm text-textLight mt-2">加载中...</Text>
                </View>
              ) : customerList.length > 0 ? (
                <ScrollView showsVerticalScrollIndicator={false}>
                  {customerList.map(customer => {
                    const isSelected = customer.customerId === values.authorizationGranter;
                    return (
                      <TouchableOpacity
                        key={customer.customerId}
                        onPress={() => {
                          setFieldValue('authorizationGranter', customer.customerId);
                          setFieldValue('authorizationGranterName', customer.customerName);
                          setFieldValue('buyer', customer.customerName);
                          setCustomerModalVisible(false);
                        }}
                        className="py-3 border-b border-gray-100 flex-row items-center"
                        activeOpacity={0.7}
                      >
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
                        <Text className="text-base text-text flex-1">{customer.customerName}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <View className="py-8 items-center">
                  <Text className="text-sm text-textLight">暂无客户数据</Text>
                </View>
              )}
            </View>
          </BottomSheet>

          {/* 销售组织选择器 */}
          <BottomSheet
            isVisible={salesOrgModalVisible}
            onBackdropPress={() => setSalesOrgModalVisible(false)}
          >
            <View className="bg-white rounded-t-3xl p-4 max-h-96">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-text">选择授权发放方（销售组织）</Text>
                <TouchableOpacity onPress={() => setSalesOrgModalVisible(false)}>
                  <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                {salesOrgTree.length > 0 ? (
                  salesOrgTree.map(org =>
                    renderOrgNode(org, 0, values.authorizationGranter, (orgId, orgName) => {
                      setFieldValue('authorizationGranter', orgId);
                      setFieldValue('authorizationGranterName', orgName);
                      setFieldValue('buyer', orgName);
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
      )}


      {/* 授权接收方（销售方，固定值） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">授权接收方（销售方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.seller || '上海睿食拓科技有限公司'}
            placeholderTextColor={colors.textLight}
            editable={false}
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
          />
        </View>
      </View>

      {/* 购买方（甲方，显示授权发放方名称） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">购买方（甲方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.buyer || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从授权发放方自动填充"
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
          />
        </View>
      </View>

      {/* 授权品牌 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">授权品牌</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setBrandModalVisible(true);
          }}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead}
        >
          <Text
            className={`flex-1 text-sm ${values.authorizedBrandNames ? 'text-text' : 'text-textLight'}`}
          >
            {values.authorizedBrandNames || '请选择授权品牌'}
          </Text>
          {!onlyRead && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={brandModalVisible}
          onBackdropPress={() => setBrandModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择授权品牌（可多选）</Text>
              <TouchableOpacity onPress={() => setBrandModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {brandList.map(brand => {
                const brandId = (brand as any).id || (brand as any).brandId || '';
                const isSelected = values.authorizedBrand?.includes(brandId);
                return (
                  <TouchableOpacity
                    key={brandId}
                    onPress={() => {
                      const currentBrands = values.authorizedBrand || [];
                      const newBrands = isSelected
                        ? currentBrands.filter(id => id !== brandId)
                        : [...currentBrands, brandId];
                      setFieldValue('authorizedBrand', newBrands);
                      const selectedBrands = brandList.filter(b => {
                        const bId = (b as any).id || (b as any).brandId || '';
                        return newBrands.includes(bId);
                      });
                      setFieldValue('authorizedBrandNames', selectedBrands.map(b => b.brandName).join(', '));
                    }}
                    className="py-3 border-b border-gray-100 flex-row items-center"
                    activeOpacity={0.7}
                  >
                    <View
                      className="w-4 h-4 rounded border-2 mr-2 items-center justify-center"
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
                    <Text className="text-base text-text flex-1">{brand.brandName}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>

      {/* 授权使用地区 */}
      <SelectorField
        label="授权使用地区"
        value={values.authorizedRegion}
        options={countryList.map(c => ({ label: c.name || '', value: c.code || '' })).filter(opt => opt.label && opt.value)}
        onSelect={(value) => setFieldValue('authorizedRegion', value)}
        isRequired={false}
      />

      {/* 授权期限 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">授权期限</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入授权期限"
            value={values.authorizationPeriod}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => setFieldValue('authorizationPeriod', text)}
          />
        </View>
      </View>

      {/* 代付说明内容 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">代付说明内容</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入代付说明内容"
            value={values.paymentInstructionContent}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            multiline
            numberOfLines={6}
            style={{
              flex: 1,
              fontSize: wp(3),
              textAlignVertical: 'top',
              paddingVertical: 0,
              paddingHorizontal: 0,
              includeFontPadding: false,
              minHeight: wp(20),
            }}
            underlineColorAndroid="transparent"
            clearButtonMode="never"
            onChangeText={(text) => setFieldValue('paymentInstructionContent', text)}
          />
        </View>
      </View>
    </View>
  );
}
