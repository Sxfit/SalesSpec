/**
 * 渠道代理表单组件
 * 实现渠道代理协议特定字段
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
import { launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, type BrandData } from '../../../../../api/brand';
import { commonApi, type CountryOption } from '../../../../../api/common';
import { getCountryList, isCommonDataCached } from '../../../../../utils/enumCache';
import { contractApi } from '../../../../../api/contract';
import { partnerApi, type Partner } from '../../../../../api/partner';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { numberToChineseAmount } from '../../../../../utils/numberToChinese';
import { showToast } from '../../../../../utils/toast';

/**
 * 渠道代理表单数据接口
 */
export interface ChannelAgencyFormData {
  cooperativeChannel?: string;              // 合作渠道
  signingEntityType?: string;              // 签约主体类型
  signatoryDocumentType?: string;          // 签约人证件类型
  corporatePowerOfAttorney?: string;       // 企业委托函（文件链接）
  signatoryDocumentPhoto?: string;         // 签约人证件照片（文件链接）
  signingPartyBusinessLicense?: string;    // 签约方营业执照照片（文件链接）
  buyer?: string;                          // 甲方（固定为"上海睿食拓科技有限公司"）
  buyerContact?: string;                   // 联系人（甲方）
  buyerPhone?: string;                     // 电话号码（甲方）
  buyerEmail?: string;                     // 电子邮件（甲方）
  seller?: string;                         // 乙方
  sellerAddress?: string;                  // 乙方地址
  sellerContact?: string;                  // 乙方联系人
  sellerPhone?: string;                    // 乙方电话号码
  sellerEmail?: string;                    // 乙方电子邮件
  cooperationValidityStart?: string;       // 合作有效期-起始
  cooperationValidityEnd?: string;        // 合作有效期-结束
  commissionRules?: string;                // 返佣规则
  productDescription?: string;             // 产品说明
  authorizedRegion?: string;               // 授权使用地区
  country?: string;                        // 国家
  province?: string;                       // 省会
  city?: string;                           // 城市
  annualTargetVolume?: number;             // 全年任务量
  firstQuarter?: number;                    // 第一级季度
  secondQuarter?: number;                  // 第二级季度
  thirdQuarter?: number;                    // 第三级季度
  fourthQuarter?: number;                  // 第四级季度
  deposit?: number;                         // 保证金
  initialSoftwareAmount?: number;          // 首次软件金额
  initialSoftwareAmountU?: string;         // 首次软件金额（大写）
  softwareSets?: number;                    // 软件套数
  initialSoftwarePaymentType?: string;     // 首次软件付款类型
  [key: string]: unknown;
}

/**
 * 渠道代理表单组件属性
 */
export interface ChannelAgencyFormProps {
  /** 表单值 */
  values: ChannelAgencyFormData;
  /** 设置字段值 */
  setFieldValue: (field: string, value: any) => void;
  /** 是否只读 */
  onlyRead?: boolean;
}

/**
 * 签约主体类型选项
 */
const signingEntityTypeOptions = [
  { label: '企业委托人', value: 'CORPORATE_TRUSTEE' },
  { label: '企业法人', value: 'CORPORATE_LEGAL_PERSON' },
  { label: '个人', value: 'INDIVIDUAL' },
];

/**
 * 签约人证件类型选项
 */
const signatoryDocumentTypeOptions = [
  { label: '身份证', value: 'ID_CARD' },
  { label: '护照', value: 'PASSPORT' },
  { label: '营业执照', value: 'BUSINESS_LICENSE' },
];

/**
 * 渠道代理表单组件
 */
export default function ChannelAgencyForm({
  values,
  setFieldValue,
  onlyRead = false,
}: ChannelAgencyFormProps) {
  const [channelModalVisible, setChannelModalVisible] = useState(false);
  const [signingEntityTypeModalVisible, setSigningEntityTypeModalVisible] = useState(false);
  const [documentTypeModalVisible, setDocumentTypeModalVisible] = useState(false);
  const [authorizedRegionModalVisible, setAuthorizedRegionModalVisible] = useState(false);
  const [channelList, setChannelList] = useState<Partner[]>([]);
  const [countryList, setCountryList] = useState<CountryOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null); // 当前上传的文件类型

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
   * 获取合作渠道列表
   */
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const response = await partnerApi.list({ pageNum: 1, pageSize: 1000 });
        const partners = (response as any).list || [];
        setChannelList(partners);
      } catch (error) {
        logger.error('获取合作渠道列表失败:', error);
      }
    };
    fetchChannels();
  }, []);

  /**
   * 当选择合作渠道时，自动填充乙方信息
   */
  useEffect(() => {
    if (values.cooperativeChannel && channelList.length > 0) {
      const channel = channelList.find(
        p => String(p.partnerId) === String(values.cooperativeChannel),
      );
      if (channel) {
        if (!values.seller) {
          setFieldValue('seller', channel.partnerName);
        }
        // 可以添加更多自动填充逻辑
      }
    }
  }, [values.cooperativeChannel, channelList, setFieldValue, values.seller]);

  /**
   * 设置甲方固定值
   */
  useEffect(() => {
    if (!values.buyer) {
      setFieldValue('buyer', '上海睿食拓科技有限公司');
    }
  }, [values.buyer, setFieldValue]);

  /**
   * 计算全年任务量
   */
  useEffect(() => {
    const q1 = values.firstQuarter || 0;
    const q2 = values.secondQuarter || 0;
    const q3 = values.thirdQuarter || 0;
    const q4 = values.fourthQuarter || 0;
    const total = q1 + q2 + q3 + q4;
    if (total > 0) {
      setFieldValue('annualTargetVolume', total);
    }
  }, [values.firstQuarter, values.secondQuarter, values.thirdQuarter, values.fourthQuarter, setFieldValue]);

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

  /**
   * 文件上传处理
   */
  const handleFileUpload = useMemoizedFn(async (fieldName: string) => {
    try {
      setUploading(fieldName);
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

        try {
          const formData = new FormData();
          formData.append('file', {
            uri: file.uri,
            type: file.type || 'application/octet-stream',
            name: file.fileName || 'file',
          } as any);

          const uploadResult = await contractApi.uploadContractFile(formData as any);
          const fileUrl = (uploadResult as any).fileLink || (uploadResult as any).url || file.uri;
          
          setFieldValue(fieldName, fileUrl);
          showToast('文件上传成功');
        } catch (error) {
          logger.error('文件上传失败:', error);
          showToast('文件上传失败');
        }
      }
    } catch (error: any) {
      if (error.message !== '用户取消') {
        logger.error('选择文件失败:', error);
        showToast(error.message || '选择文件失败');
      }
    } finally {
      setUploading(null);
    }
  });

  return (
    <View className="mt-4">
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text">渠道代理协议信息</Text>
      </View>

      {/* 合作渠道 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">合作渠道</Text>
        </View>
        <TouchableOpacity
          onPress={() => setChannelModalVisible(true)}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead}
        >
          <Text
            className={`flex-1 text-sm ${values.cooperativeChannel ? 'text-text' : 'text-textLight'}`}
          >
            {channelList.find(p => String(p.partnerId) === String(values.cooperativeChannel))?.partnerName || '请选择合作渠道'}
          </Text>
          {!onlyRead && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={channelModalVisible}
          onBackdropPress={() => setChannelModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择合作渠道</Text>
              <TouchableOpacity onPress={() => setChannelModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {channelList.map(channel => {
                const isSelected = String(channel.partnerId) === String(values.cooperativeChannel);
                return (
                  <TouchableOpacity
                    key={String(channel.partnerId)}
                    onPress={() => {
                      setFieldValue('cooperativeChannel', String(channel.partnerId));
                      setChannelModalVisible(false);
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
                    <Text className="text-base text-text flex-1">{channel.partnerName}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </BottomSheet>
      </View>

      {/* 签约主体类型 */}
      <SelectorField
        label="签约主体类型"
        value={values.signingEntityType}
        options={signingEntityTypeOptions}
        onSelect={(value) => setFieldValue('signingEntityType', value)}
        isRequired={false}
      />

      {/* 签约人证件类型 */}
      <SelectorField
        label="签约人证件类型"
        value={values.signatoryDocumentType}
        options={signatoryDocumentTypeOptions}
        onSelect={(value) => setFieldValue('signatoryDocumentType', value)}
        isRequired={false}
      />

      {/* 企业委托函（当签约主体类型为企业委托人时显示） */}
      {values.signingEntityType === 'CORPORATE_TRUSTEE' && (
        <View className="mx-4 mb-4">
          <View className="flex-row items-center mb-2">
            <View className="w-3">
              <Text className="text-error ml-1">*</Text>
            </View>
            <Text className="text-sm text-text">企业委托函</Text>
          </View>
          {values.corporatePowerOfAttorney ? (
            <View className="flex-row items-center justify-between bg-gray-50 rounded-lg p-3">
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                已上传
              </Text>
              <TouchableOpacity
                onPress={() => setFieldValue('corporatePowerOfAttorney', '')}
                className="p-1"
                disabled={onlyRead}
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
              onPress={() => handleFileUpload('corporatePowerOfAttorney')}
              className="flex-row items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-4"
              activeOpacity={0.7}
              disabled={onlyRead || uploading === 'corporatePowerOfAttorney'}
            >
              {uploading === 'corporatePowerOfAttorney' ? (
                <>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text className="text-sm text-text ml-2">上传中...</Text>
                </>
              ) : (
                <>
                  <Icon name="upload" type="antdesign" size={wp(5)} color={colors.primary} />
                  <Text className="text-sm text-primary ml-2">上传企业委托函</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* 签约人证件照片 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">签约人证件照片</Text>
        </View>
        {values.signatoryDocumentPhoto ? (
          <View className="flex-row items-center justify-between bg-gray-50 rounded-lg p-3">
            <Text className="text-sm text-text flex-1" numberOfLines={1}>
              已上传
            </Text>
            <TouchableOpacity
              onPress={() => setFieldValue('signatoryDocumentPhoto', '')}
              className="p-1"
              disabled={onlyRead}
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
            onPress={() => handleFileUpload('signatoryDocumentPhoto')}
            className="flex-row items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-4"
            activeOpacity={0.7}
            disabled={onlyRead || uploading === 'signatoryDocumentPhoto'}
          >
            {uploading === 'signatoryDocumentPhoto' ? (
              <>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="text-sm text-text ml-2">上传中...</Text>
              </>
            ) : (
              <>
                <Icon name="upload" type="antdesign" size={wp(5)} color={colors.primary} />
                <Text className="text-sm text-primary ml-2">上传证件照片</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* 签约方营业执照照片（当签约主体类型为企业委托人或企业法人时显示） */}
      {(values.signingEntityType === 'CORPORATE_TRUSTEE' || values.signingEntityType === 'CORPORATE_LEGAL_PERSON') && (
        <View className="mx-4 mb-4">
          <View className="flex-row items-center mb-2">
            <View className="w-3">
              <Text className="text-error ml-1">*</Text>
            </View>
            <Text className="text-sm text-text">签约方营业执照照片</Text>
          </View>
          {values.signingPartyBusinessLicense ? (
            <View className="flex-row items-center justify-between bg-gray-50 rounded-lg p-3">
              <Text className="text-sm text-text flex-1" numberOfLines={1}>
                已上传
              </Text>
              <TouchableOpacity
                onPress={() => setFieldValue('signingPartyBusinessLicense', '')}
                className="p-1"
                disabled={onlyRead}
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
              onPress={() => handleFileUpload('signingPartyBusinessLicense')}
              className="flex-row items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-4"
              activeOpacity={0.7}
              disabled={onlyRead || uploading === 'signingPartyBusinessLicense'}
            >
              {uploading === 'signingPartyBusinessLicense' ? (
                <>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text className="text-sm text-text ml-2">上传中...</Text>
                </>
              ) : (
                <>
                  <Icon name="upload" type="antdesign" size={wp(5)} color={colors.primary} />
                  <Text className="text-sm text-primary ml-2">上传营业执照照片</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* 甲方信息 */}
      <View className="mx-4 mb-4 mt-4">
        <Text className="text-base font-semibold text-text mb-2">甲方信息</Text>
      </View>

      {/* 甲方（固定值） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">甲方</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.buyer || '上海睿食拓科技有限公司'}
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

      {/* 联系人（甲方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">联系人（甲方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入联系人（甲方）"
            value={values.buyerContact}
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
            onChangeText={(text) => setFieldValue('buyerContact', text)}
          />
        </View>
      </View>

      {/* 电话号码（甲方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电话号码（甲方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电话号码（甲方）"
            value={values.buyerPhone}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="phone-pad"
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
            onChangeText={(text) => setFieldValue('buyerPhone', text)}
          />
        </View>
      </View>

      {/* 电子邮件（甲方） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">电子邮件（甲方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入电子邮件（甲方）"
            value={values.buyerEmail}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="email-address"
            autoCapitalize="none"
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
            onChangeText={(text) => setFieldValue('buyerEmail', text)}
          />
        </View>
      </View>

      {/* 乙方信息 */}
      <View className="mx-4 mb-4 mt-4">
        <Text className="text-base font-semibold text-text mb-2">乙方信息</Text>
      </View>

      {/* 乙方 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">乙方</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入乙方"
            value={values.seller}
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
            onChangeText={(text) => setFieldValue('seller', text)}
          />
        </View>
      </View>

      {/* 乙方地址 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">乙方地址</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入乙方地址"
            value={values.sellerAddress}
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
            onChangeText={(text) => setFieldValue('sellerAddress', text)}
          />
        </View>
      </View>

      {/* 乙方联系人 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">乙方联系人</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入乙方联系人"
            value={values.sellerContact}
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
            onChangeText={(text) => setFieldValue('sellerContact', text)}
          />
        </View>
      </View>

      {/* 乙方电话号码 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">乙方电话号码</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入乙方电话号码"
            value={values.sellerPhone}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="phone-pad"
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
            onChangeText={(text) => setFieldValue('sellerPhone', text)}
          />
        </View>
      </View>

      {/* 乙方电子邮件 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">乙方电子邮件</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入乙方电子邮件"
            value={values.sellerEmail}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="email-address"
            autoCapitalize="none"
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
            onChangeText={(text) => setFieldValue('sellerEmail', text)}
          />
        </View>
      </View>

      {/* 合作有效期 */}
      <View className="mx-4 mb-4 mt-4">
        <Text className="text-base font-semibold text-text mb-2">合作有效期</Text>
      </View>

      {/* 合作有效期-起始 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">合作有效期-起始</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请选择合作有效期-起始"
            value={values.cooperationValidityStart}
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
            onChangeText={(text) => setFieldValue('cooperationValidityStart', text)}
          />
        </View>
      </View>

      {/* 合作有效期-结束 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">合作有效期-结束</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请选择合作有效期-结束"
            value={values.cooperationValidityEnd}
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
            onChangeText={(text) => setFieldValue('cooperationValidityEnd', text)}
          />
        </View>
      </View>

      {/* 返佣规则 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">返佣规则</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入返佣规则"
            value={values.commissionRules}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => setFieldValue('commissionRules', text)}
          />
        </View>
      </View>

      {/* 产品说明 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">产品说明</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入产品说明"
            value={values.productDescription}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => setFieldValue('productDescription', text)}
          />
        </View>
      </View>

      {/* 授权使用地区 */}
      <SelectorField
        label="授权使用地区"
        value={values.authorizedRegion}
        options={countryList.map(c => ({ label: c.name || '', value: c.code || '' })).filter(opt => opt.label && opt.value)}
        onSelect={(value) => setFieldValue('authorizedRegion', value)}
        isRequired={true}
      />

      {/* 国家、省会、城市 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">国家</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入国家"
            value={values.country}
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
            onChangeText={(text) => setFieldValue('country', text)}
          />
        </View>
      </View>

      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">省会</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入省会"
            value={values.province}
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
            onChangeText={(text) => setFieldValue('province', text)}
          />
        </View>
      </View>

      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">城市</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入城市"
            value={values.city}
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
            onChangeText={(text) => setFieldValue('city', text)}
          />
        </View>
      </View>

      {/* 全年任务量 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">全年任务量</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="全年任务量=1+2+3+4"
            value={values.annualTargetVolume ? String(values.annualTargetVolume) : ''}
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

      {/* 季度任务量 */}
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text mb-2">季度任务量</Text>
      </View>

      {/* 第一级季度 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">第一级季度</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入第一级季度任务量"
            value={values.firstQuarter ? String(values.firstQuarter) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('firstQuarter', num);
            }}
          />
        </View>
      </View>

      {/* 第二级季度 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">第二级季度</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入第二级季度任务量"
            value={values.secondQuarter ? String(values.secondQuarter) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('secondQuarter', num);
            }}
          />
        </View>
      </View>

      {/* 第三级季度 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">第三级季度</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入第三级季度任务量"
            value={values.thirdQuarter ? String(values.thirdQuarter) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('thirdQuarter', num);
            }}
          />
        </View>
      </View>

      {/* 第四级季度 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">第四级季度</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入第四级季度任务量"
            value={values.fourthQuarter ? String(values.fourthQuarter) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('fourthQuarter', num);
            }}
          />
        </View>
      </View>

      {/* 保证金 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">保证金</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入保证金"
            value={values.deposit ? String(values.deposit) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('deposit', num);
            }}
          />
        </View>
      </View>

      {/* 首次软件金额 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">首次软件金额</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入首次软件金额"
            value={values.initialSoftwareAmount ? String(values.initialSoftwareAmount) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
            keyboardType="decimal-pad"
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('initialSoftwareAmount', num);
              // 自动转换为大写
              if (num !== undefined && num !== null && !Number.isNaN(num)) {
                const chineseAmount = numberToChineseAmount(num);
                setFieldValue('initialSoftwareAmountU', chineseAmount);
              } else {
                setFieldValue('initialSoftwareAmountU', '');
              }
            }}
          />
        </View>
      </View>

      {/* 首次软件金额（大写） */}
      {values.initialSoftwareAmountU && (
        <View className="mx-4 mb-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-sm text-text">首次软件金额（大写）</Text>
          </View>
          <View className="flex-row items-center border-b border-border py-2">
            <Text
              className="flex-1 text-sm text-text"
              style={{
                fontSize: wp(3),
              }}
            >
              {values.initialSoftwareAmountU}
            </Text>
          </View>
        </View>
      )}

      {/* 软件套数 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">软件套数（单位：套）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入软件套数"
            value={values.softwareSets ? String(values.softwareSets) : ''}
            placeholderTextColor={colors.textLight}
            editable={!onlyRead}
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
            onChangeText={(text) => {
              const num = text ? Number(text) : undefined;
              setFieldValue('softwareSets', num);
            }}
          />
        </View>
      </View>

      {/* 首次软件付款类型 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-text">首次软件付款类型</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            placeholder="请输入首次软件付款类型"
            value={values.initialSoftwarePaymentType}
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
            onChangeText={(text) => setFieldValue('initialSoftwarePaymentType', text)}
          />
        </View>
      </View>
    </View>
  );
}
