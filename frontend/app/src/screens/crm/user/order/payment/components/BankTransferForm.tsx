/**
 * 银行转账补充信息表单组件
 */
import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useState } from 'react';
import { Alert, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Config from 'react-native-config';
import { launchImageLibrary } from 'react-native-image-picker';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import * as Yup from 'yup';
import { paymentOperationApi, type BankTransferAuditData, type PaymentInfoType } from '../../../../../../api/payment';
import { Loader } from '../../../../../../components/loading';
import { UnifiedButton } from '../../../../../../components/unified';
import { UnifiedDatePicker } from '../../../../../../components/unified/UnifiedDatePicker';
import { colors } from '../../../../../../theme';
import { logger } from '../../../../../../utils/logger';
import { getAuthHeaders } from '../../../../../../utils/requestHeaders';
import { showToast } from '../../../../../../utils/toast';

interface BankTransferFormProps {
  paymentInfo: PaymentInfoType;
  onSuccess: () => void;
}

/**
 * 表单数据接口
 */
interface BankTransferFormData {
  paymentName: string;              // 付款方名称
  paymentBank: string;               // 付款方银行
  paymentAccountNo: string;          // 付款方账号
  channelTransactionNo: string;     // 付款流水号
  paymentTime: Date | null;          // 付款时间
  paymentFile: string[];             // 付款截图URL列表
}

/**
 * 表单验证规则
 */
const validationSchema = Yup.object().shape({
  paymentName: Yup.string().required('请输入付款方名称'),
  paymentBank: Yup.string().required('请输入付款方银行'),
  paymentAccountNo: Yup.string().required('请输入付款方账号'),
  paymentTime: Yup.date().required('请选择付款时间'),
  paymentFile: Yup.array().min(1, '请上传付款截图'),
});

/**
 * 上传图片
 */
const uploadImage = async (): Promise<{ fileLink: string; fileName?: string } | null> => {
  const result: any = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.6,
  });

  if (result.didCancel || result.errorCode) {
    if (result.errorCode) {
      logger.error('图片选择失败:', result.errorMessage);
      showToast('图片选择失败');
    }
    return null;
  }

  if (!result.assets || result.assets.length === 0) {
    logger.error('未选择图片');
    return null;
  }

  const asset = result.assets[0];
  logger.debug('选择的图片:', {
    uri: asset.uri,
    fileName: asset.fileName,
    type: asset.type,
    fileSize: asset.fileSize,
  });

  Loader?.current?.show?.();
  try {
    let fileUri = asset.uri;
    if (
      Platform.OS === 'android' &&
      !fileUri.startsWith('file://') &&
      !fileUri.startsWith('content://')
    ) {
      fileUri = `file://${fileUri}`;
    }

    const authHeaders = await getAuthHeaders();
    const headers: Record<string, string> = {};
    Object.entries(authHeaders).forEach(([key, value]) => {
      if (key.toLowerCase() !== 'content-type' && typeof value === 'string' && value) {
        headers[key] = value;
      }
    });

    let responseData: any;

    if (Platform.OS === 'ios') {
      const formData = new FormData();
      const fileData: any = {
        uri: fileUri,
        name: asset.fileName || `image_${Date.now()}.jpg`,
        type: asset.type || 'image/jpeg',
      };
      
      formData.append('file', fileData);
      formData.append('expiresDayNum', '1');

      const response = await fetch(`${Config.BASE_SERVER}/resource/management/file/uploadFile`, {
        method: 'POST',
        body: formData,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      responseData = await response.json();
    } else {
      let androidFileUri = fileUri;
      if (!fileUri.startsWith('file://') && !fileUri.startsWith('content://')) {
        androidFileUri = `file://${fileUri}`;
      }

      const uploadResult = await ReactNativeBlobUtil.fetch(
        'POST',
        `${Config.BASE_SERVER}/resource/management/file/uploadFile`,
        headers,
        [
          {
            name: 'file',
            filename: asset.fileName || `image_${Date.now()}.jpg`,
            type: asset.type || 'image/jpeg',
            data: ReactNativeBlobUtil.wrap(androidFileUri),
          },
          { name: 'expiresDayNum', data: '1' },
        ],
      );
      responseData = await uploadResult.json();
    }

    logger.debug('上传成功:', responseData);

    if (responseData.code !== '000') {
      throw new Error(responseData.msg || '上传失败');
    }

    return {
      fileLink: responseData.data?.fileLink || responseData.data?.url || '',
      fileName: responseData.data?.fileName || asset.fileName || '',
    };
  } catch (error: any) {
    logger.error('上传失败:', error);
    const errorMessage = error?.response?.data?.msg || error?.message || '上传失败，请重试';
    showToast(errorMessage);
    return null;
  } finally {
    Loader?.current?.hide?.();
  }
};

/**
 * 银行转账补充信息表单组件
 */
export default function BankTransferForm({ paymentInfo, onSuccess }: BankTransferFormProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: BankTransferFormData) => {
    if (!paymentInfo.id) {
      showToast('支付ID不存在');
      return;
    }

    try {
      // 将文件URL列表拼接成逗号分隔的字符串
      const paymentFileUrls = values.paymentFile.join(',');
      if (!paymentFileUrls) {
        showToast('请上传付款截图');
        return;
      }

      // 格式化付款时间
      const paymentTime = values.paymentTime
        ? values.paymentTime.toISOString()
        : undefined;

      const auditData: BankTransferAuditData = {
        paymentId: paymentInfo.id,
        paymentAccountNo: values.paymentAccountNo,
        paymentName: values.paymentName,
        paymentBank: values.paymentBank,
        paymentTime,
        channelTransactionNo: values.channelTransactionNo || undefined,
        paymentFile: paymentFileUrls,
      };

      await paymentOperationApi.bankTransferAudit(auditData);
      showToast('补充信息提交成功');
      onSuccess();
    } catch (error) {
      logger.error('提交补充信息失败:', error);
      showToast('提交补充信息失败');
    }
  });

  /**
   * 处理图片上传
   */
  const handleImageUpload = useMemoizedFn(async (setFieldValue: any, currentFiles: string[]) => {
    if (currentFiles.length >= 5) {
      showToast('最多只能上传5张图片');
      return;
    }

    const result = await uploadImage();
    if (result && result.fileLink) {
      setFieldValue('paymentFile', [...currentFiles, result.fileLink]);
    }
  });

  /**
   * 删除图片
   */
  const handleRemoveImage = useMemoizedFn((setFieldValue: any, currentFiles: string[], index: number) => {
    Alert.alert('确认删除', '确定要删除这张图片吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          const newFiles = currentFiles.filter((_, i) => i !== index);
          setFieldValue('paymentFile', newFiles);
        },
      },
    ]);
  });

  // 初始化表单值（如果有已保存的数据，回显）
  const initialValues: BankTransferFormData = {
    paymentName: paymentInfo.paymentName || '',
    paymentBank: paymentInfo.paymentBank || '',
    paymentAccountNo: paymentInfo.paymentAccountNo || '',
    channelTransactionNo: paymentInfo.channelTransactionNo || '',
    paymentTime: paymentInfo.paymentTime ? new Date(paymentInfo.paymentTime) : null,
    paymentFile: paymentInfo.paymentFile
      ? paymentInfo.paymentFile.split(',').filter(Boolean)
      : [],
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ values, errors, touched, setFieldValue, handleSubmit: submitForm }) => (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">补充信息</Text>
            </View>

            {/* 付款方名称 */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <Text className="text-error mr-1">*</Text>
                <Text className="text-sm text-textLight">付款方名称</Text>
              </View>
              <TextInput
                value={values.paymentName}
                onChangeText={(text) => setFieldValue('paymentName', text)}
                placeholder="请输入付款方名称"
                className="bg-white px-4 py-3 rounded-lg border border-gray-200 text-sm text-text"
                maxLength={200}
              />
              {errors.paymentName && touched.paymentName && (
                <Text className="text-xs text-error mt-1">{errors.paymentName}</Text>
              )}
            </View>

            {/* 付款方银行 */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <Text className="text-error mr-1">*</Text>
                <Text className="text-sm text-textLight">付款方银行</Text>
              </View>
              <TextInput
                value={values.paymentBank}
                onChangeText={(text) => setFieldValue('paymentBank', text)}
                placeholder="请输入付款方银行"
                className="bg-white px-4 py-3 rounded-lg border border-gray-200 text-sm text-text"
                maxLength={200}
              />
              {errors.paymentBank && touched.paymentBank && (
                <Text className="text-xs text-error mt-1">{errors.paymentBank}</Text>
              )}
            </View>

            {/* 付款方账号 */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <Text className="text-error mr-1">*</Text>
                <Text className="text-sm text-textLight">付款方账号</Text>
              </View>
              <TextInput
                value={values.paymentAccountNo}
                onChangeText={(text) => setFieldValue('paymentAccountNo', text)}
                placeholder="请输入付款方账号"
                className="bg-white px-4 py-3 rounded-lg border border-gray-200 text-sm text-text"
                maxLength={200}
              />
              {errors.paymentAccountNo && touched.paymentAccountNo && (
                <Text className="text-xs text-error mt-1">{errors.paymentAccountNo}</Text>
              )}
            </View>

            {/* 付款流水号 */}
            <View className="mb-4">
              <Text className="text-sm text-textLight mb-2">付款流水号</Text>
              <TextInput
                value={values.channelTransactionNo}
                onChangeText={(text) => setFieldValue('channelTransactionNo', text)}
                placeholder="请输入付款流水号（可选）"
                className="bg-white px-4 py-3 rounded-lg border border-gray-200 text-sm text-text"
                maxLength={200}
              />
            </View>

            {/* 付款金额（只读） */}
            <View className="mb-4">
              <Text className="text-sm text-textLight mb-2">付款金额</Text>
              <View className="bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
                <Text className="text-sm text-text font-medium">
                  {paymentInfo.currency || 'CNY'} {paymentInfo.paymentAmount?.toFixed(2)}
                </Text>
              </View>
            </View>

            {/* 付款时间 */}
            <View className="mb-4">
              <UnifiedDatePicker
                value={values.paymentTime || undefined}
                onChange={(date) => setFieldValue('paymentTime', date)}
                mode="datetime"
                label="付款时间"
                required
                placeholder="请选择付款时间"
                error={errors.paymentTime && touched.paymentTime ? errors.paymentTime : undefined}
              />
            </View>

            {/* 付款截图 */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <Text className="text-error mr-1">*</Text>
                <Text className="text-sm text-textLight">付款截图</Text>
                <Text className="text-xs text-textLight ml-2">
                  （最多5张，单张不超过20MB）
                </Text>
              </View>
              
              <View className="flex-row flex-wrap">
                {values.paymentFile.map((url, index) => (
                  <View key={index} className="relative mr-2 mb-2">
                    <TouchableOpacity
                      onPress={() => setPreviewImage(url)}
                      className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200"
                    >
                      <Image
                        source={{ uri: url }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleRemoveImage(setFieldValue, values.paymentFile, index)}
                      className="absolute -top-1 -right-1 bg-error rounded-full p-1"
                    >
                      <Icon name="close" type="material-community" size={wp(3.5)} color={colors.white} />
                    </TouchableOpacity>
                  </View>
                ))}
                
                {values.paymentFile.length < 5 && (
                  <TouchableOpacity
                    onPress={() => handleImageUpload(setFieldValue, values.paymentFile)}
                    className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 items-center justify-center bg-gray-50"
                  >
                    <Icon name="plus" type="material-community" size={wp(6)} color={colors.textLight} />
                  </TouchableOpacity>
                )}
              </View>
              
              {errors.paymentFile && touched.paymentFile && (
                <Text className="text-xs text-error mt-1">{errors.paymentFile}</Text>
              )}
            </View>

            {/* 提交按钮 */}
            <View className="mt-4">
              <UnifiedButton
                title="提交补充信息"
                onPress={submitForm}
                variant="solid"
                color="primary"
              />
            </View>
          </View>

          {/* 图片预览 */}
          {previewImage && (
            <View className="absolute inset-0 bg-black/90 items-center justify-center z-50">
              <TouchableOpacity
                onPress={() => setPreviewImage(null)}
                className="absolute top-10 right-4 z-10"
              >
                <Icon name="close" type="material-community" size={wp(7)} color={colors.white} />
              </TouchableOpacity>
              <Image
                source={{ uri: previewImage }}
                className="w-full h-2/3"
                resizeMode="contain"
              />
            </View>
          )}
        </ScrollView>
      )}
    </Formik>
  );
}
