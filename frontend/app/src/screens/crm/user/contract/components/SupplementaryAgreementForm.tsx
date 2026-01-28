/**
 * 补充协议表单组件
 * 实现补充协议特定字段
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
import { contractApi, type Contract } from '../../../../../api/contract';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 补充协议表单数据接口
 */
export interface SupplementaryAgreementFormData {
  associatedContractNumber?: string;       // 关联合同编号
  associatedContractId?: string;            // 关联合同ID
  buyer?: string;                           // 购买方（从关联合同自动填充）
  buyerPhone?: string;                      // 电话号码（购买方，从关联合同自动填充）
  buyerContact?: string;                    // 联系人（购买方，从关联合同自动填充）
  sellerContact?: string;                   // 联系人（销售方，从关联合同自动填充）
  sellerPhone?: string;                     // 电话号码（销售方，从关联合同自动填充）
  supplementaryTermsDescription?: string;   // 补充条款描述
  [key: string]: unknown;
}

/**
 * 补充协议表单组件属性
 */
export interface SupplementaryAgreementFormProps {
  /** 表单值 */
  values: SupplementaryAgreementFormData;
  /** 设置字段值 */
  setFieldValue: (field: string, value: any) => void;
  /** 是否只读 */
  onlyRead?: boolean;
  /** 客户ID（用于筛选关联合同） */
  customerId?: string;
}

/**
 * 补充协议表单组件
 */
export default function SupplementaryAgreementForm({
  values,
  setFieldValue,
  onlyRead = false,
  customerId,
}: SupplementaryAgreementFormProps) {
  const [contractModalVisible, setContractModalVisible] = useState(false);
  const [contractList, setContractList] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * 获取关联合同列表（只显示电子签合同，且根据客户筛选）
   */
  const fetchContractList = useMemoizedFn(async () => {
    try {
      setLoading(true);
      // 使用合同列表查询API
      const response = await contractApi.getContractList({
        pageNum: 1,
        pageSize: 1000,
        contractMedium: '1', // 电子签合同
        ...(customerId && { customerId }),
      });
      // 处理响应格式
      let contracts: Contract[] = [];
      if (response && typeof response === 'object') {
        if ('code' in response && response.code === '000' && 'data' in response && response.data) {
          contracts = Array.isArray(response.data.list) ? response.data.list : [];
        } else if ('list' in response) {
          contracts = Array.isArray((response as any).list) ? (response as any).list : [];
        } else if (Array.isArray(response)) {
          contracts = response;
        }
      }
      
      // 如果 contracts 为空，尝试从 data.list 获取
      if (contracts.length === 0 && (response as any)?.data?.list) {
        contracts = Array.isArray((response as any).data.list) ? (response as any).data.list : [];
      }
      // 过滤：只显示销售合同和框架合同
      const filteredContracts = contracts.filter((contract: Contract) => {
        const contractType = contract.contractType || '';
        return contractType.startsWith('SC') || contractType.startsWith('FA');
      });
      setContractList(filteredContracts);
    } catch (error) {
      logger.error('获取关联合同列表失败:', error);
      showToast('获取关联合同列表失败');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 当打开合同选择器时，获取合同列表
   */
  useEffect(() => {
    if (contractModalVisible) {
      fetchContractList();
    }
  }, [contractModalVisible, fetchContractList]);

  /**
   * 根据关联合同编号获取合同详情并填充表单字段
   */
  const fetchContractDetail = useMemoizedFn(async (contractId: string) => {
    if (!contractId) return;

    try {
      const res = await contractApi.getContractDetail({ id: contractId });
      const contractDetail = res as any;

      // 解析 customJson 获取合同个性化字段
      let customData: any = {};
      if (contractDetail.customJson) {
        try {
          customData = JSON.parse(contractDetail.customJson);
        } catch (parseError) {
          logger.error('解析 customJson 失败:', parseError);
        }
      }

      // 填充购买方和销售方信息
      if (customData.buyer) {
        setFieldValue('buyer', customData.buyer);
      }
      if (customData.buyerPhone) {
        setFieldValue('buyerPhone', customData.buyerPhone);
      }
      if (customData.buyerContact) {
        setFieldValue('buyerContact', customData.buyerContact);
      }
      if (customData.sellerPhone) {
        setFieldValue('sellerPhone', customData.sellerPhone);
      }
      if (customData.sellerContact) {
        setFieldValue('sellerContact', customData.sellerContact);
      }
    } catch (error) {
      logger.error('获取合同详情失败:', error);
      showToast('获取合同详情失败');
    }
  });

  return (
    <View className="mt-4">
      <View className="mx-4 mb-4">
        <Text className="text-base font-semibold text-text">补充协议信息</Text>
      </View>

      {/* 关联合同编号 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">关联合同编号</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            if (!customerId) {
              showToast('请先选择客户');
              return;
            }
            setContractModalVisible(true);
          }}
          className="flex-row items-center border-b border-border py-2"
          activeOpacity={0.7}
          disabled={onlyRead || !customerId}
        >
          <Text
            className={`flex-1 text-sm ${values.associatedContractNumber ? 'text-text' : 'text-textLight'}`}
          >
            {values.associatedContractNumber || (customerId ? '请选择关联合同编号' : '请先选择客户')}
          </Text>
          {!onlyRead && customerId && (
            <Icon name="chevron-down" type="material-community" size={wp(4)} color={colors.textLight} />
          )}
        </TouchableOpacity>

        <BottomSheet
          isVisible={contractModalVisible}
          onBackdropPress={() => setContractModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-4 max-h-96">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择关联合同编号</Text>
              <TouchableOpacity onPress={() => setContractModalVisible(false)}>
                <Icon name="close" type="material-community" size={wp(5)} color={colors.text} />
              </TouchableOpacity>
            </View>
            {loading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="text-sm text-textLight mt-2">加载中...</Text>
              </View>
            ) : contractList.length > 0 ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                {contractList.map(contract => {
                  const contractNo = contract.contractNo || contract.id || '';
                  const isSelected = contractNo === values.associatedContractNumber;
                  return (
                    <TouchableOpacity
                      key={contract.id}
                      onPress={async () => {
                        setFieldValue('associatedContractNumber', contractNo);
                        setFieldValue('associatedContractId', contract.id);
                        setContractModalVisible(false);
                        
                        // 获取合同详情并填充购买方和销售方信息
                        if (contract.id) {
                          await fetchContractDetail(contract.id);
                          showToast('已从关联合同加载信息');
                        }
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
                      <View className="flex-1">
                        <Text className="text-base text-text">{contractNo}</Text>
                        {contract.contractName && (
                          <Text className="text-xs text-textLight mt-1">{contract.contractName}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : (
              <View className="py-8 items-center">
                <Text className="text-sm text-textLight">暂无关联合同数据</Text>
              </View>
            )}
          </View>
        </BottomSheet>
      </View>

      {/* 购买方（从关联合同自动填充） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">购买方</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.buyer || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从关联合同自动填充"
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

      {/* 电话号码（购买方，从关联合同自动填充） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">电话号码（购买方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.buyerPhone || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从关联合同自动填充"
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

      {/* 联系人（购买方，从关联合同自动填充） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">联系人（购买方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.buyerContact || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从关联合同自动填充"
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

      {/* 联系人（销售方，从关联合同自动填充） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">联系人（销售方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.sellerContact || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从关联合同自动填充"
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

      {/* 电话号码（销售方，从关联合同自动填充） */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">电话号码（销售方）</Text>
        </View>
        <View className="flex-row items-center border-b border-border py-2">
          <TextInput
            value={values.sellerPhone || ''}
            placeholderTextColor={colors.textLight}
            editable={false}
            placeholder="从关联合同自动填充"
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

      {/* 补充条款描述 */}
      <View className="mx-4 mb-4">
        <View className="flex-row items-center mb-2">
          <View className="w-3">
            <Text className="text-error ml-1">*</Text>
          </View>
          <Text className="text-sm text-text">补充条款描述</Text>
        </View>
        <View className="flex-row items-start border-b border-border py-2">
          <TextInput
            placeholder="请输入补充条款描述"
            value={values.supplementaryTermsDescription}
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
            onChangeText={(text) => setFieldValue('supplementaryTermsDescription', text)}
          />
        </View>
      </View>
    </View>
  );
}
