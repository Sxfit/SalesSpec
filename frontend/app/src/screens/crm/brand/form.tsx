import FastImage from '@d11/react-native-fast-image';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon, SearchBar } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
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
import ReactNativeBlobUtil from 'react-native-blob-util';
import Config from 'react-native-config';
import { launchImageLibrary } from 'react-native-image-picker';
import ImageView from 'react-native-image-viewing';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Switch } from 'react-native-switch';
import { brandApi } from '../../../api';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { Loader, useLoading } from '../../../components/loading';
import { ConfirmDialog } from '../../../components/unified';
import { goBack } from '../../../navigation';
import { borderRadius, colors, spacing } from '../../../theme';
import { logger } from '../../../utils/logger';
import { getAuthHeaders } from '../../../utils/requestHeaders';
import { showToast } from '../../../utils/toast';
import { FormValidator } from '../../../utils/validation';
import { BRAND_ECOLOGY_OPTIONS_DATA, brandEcologyLabelMap } from '../brand/state/list';

/**
 * 销售线索表单数据接口
 */
interface SalesLeadFormData {
  // 基本信息
  remark: string; // 品牌描述
  brandName: string; // 品牌名*
  brandEcology: string; // 品牌业态
  brandLogoUrl: {
    url: string;
    alt: string;
    uid: string;
  }[]; // 品牌LOGO
}

/**
 * 品牌表单页面
 */
export default function BrandForm() {
  const route = useRoute();
  const params = route.params as { brandId?: string; onSuccess?: () => void };
  const brandId = params?.brandId;
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();
  const [onlyRequired, setOnlyRequired] = useState(false);
  const [brandEcologyModalVisible, setBrandEcologyModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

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
            {brandId ? '编辑品牌' : '新建品牌'}
          </Text>
        </View>
      ),
    });
  }, [navigation, onlyRequired]);

  // 获取品牌详情并填充表单
  const fetchBrandDetail = useCallback(
    async (setValues: (values: SalesLeadFormData) => void) => {
      if (brandId) {
        try {
          showLoading();
          const res = await brandApi.detail(brandId);
          logger.debug('获取品牌详情成功:', res);

          // 将品牌详情数据映射到表单字段
          const formValues: SalesLeadFormData = {
            brandName: res.brandName || '',
            brandEcology: res.brandEcology || '',
            remark: res.remark || '',
            brandLogoUrl: Array.isArray(res.brandLogoUrl)
              ? res.brandLogoUrl.map((item, index) => ({
                  url: item.url || '',
                  alt: item.alt || '',
                  uid: item.uid || `existing_${index}_${Date.now()}`,
                }))
              : [],
          };

          // 填充表单数据
          setValues(formValues);
        } catch (error) {
          logger.error('获取品牌详情失败:', error);
          showToast('获取品牌详情失败');
        } finally {
          hideLoading();
        }
      }
    },
    [brandId, showLoading, hideLoading],
  );

  // 处理提交（内部函数）
  const handleSubmitForm = useMemoizedFn(async (values: SalesLeadFormData, createNew: boolean) => {
    try {
      // 验证必填字段
      const validator = new FormValidator();

      validator.validateField('brandName', values.brandName, [
        value => (value ? null : '品牌名称不能为空'),
      ]);

      showLoading();
      if (brandId) {
        await brandApi.updateBrand({
          id: brandId,
          brandName: values.brandName,
          brandEcology: values.brandEcology,
          remark: values.remark,
          brandLogoUrl: values.brandLogoUrl,
        });
      } else {
        await brandApi.addBrand({
          brandName: values.brandName,
          brandEcology: values.brandEcology,
          remark: values.remark,
          brandLogoUrl: values.brandLogoUrl,
        });
      }

      // const data = await brandApi.addBrand({
      //   brandName: values.brandName,
      //   brandEcology: values.brandEcology,
      //   remark: values.remark,
      //   brandLogoUrl: values.brandLogoUrl,
      // });

      // console.log('data', data);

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

  // 过滤后的选项
  const filteredBrandEcologyOptions = useMemo(() => {
    if (!searchText.trim()) {
      return BRAND_ECOLOGY_OPTIONS_DATA;
    }
    const lowerSearchText = searchText.toLowerCase();
    return BRAND_ECOLOGY_OPTIONS_DATA.filter(option =>
      option.label.toLowerCase().includes(lowerSearchText),
    );
  }, [searchText]);

  // 初始值
  const initialValues: SalesLeadFormData = {
    brandName: '',
    remark: '',
    brandEcology: '',
    brandLogoUrl: [],
  };

  // 判断字段是否显示（根据 onlyRequired 和是否必填）
  const shouldShowField = (isRequired: boolean) => {
    return !onlyRequired || isRequired;
  };

  return (
    <GradientScreenContainer>
      <Formik
        initialValues={initialValues}
        onSubmit={async values => {
          await handleSubmitForm(values, !!brandId);
        }}
        enableReinitialize={true}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
          setValues,
          values,
          errors,
          touched,
        }) => {
          // 在组件挂载时获取品牌详情并填充表单
          useEffect(() => {
            fetchBrandDetail(setValues);
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, []);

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
                  <View className="bg-white rounded-2xl pt-4 mb-4 mx-4">
                    <Text className="text-base font-semibold text-text mb-4 mx-4">基本信息</Text>
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-row items-center border-b ${
                            touched.brandName && errors.brandName ? 'border-error' : 'border-border'
                          } py-2 flex-1`}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">品牌名称</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.brandName}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 4,
                              fontSize: wp(3),
                              // 解决 Android 文字垂直对齐问题
                              textAlignVertical: 'center',
                              // 统一 padding，消除平台差异
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              // 解决 iOS 文字被截断问题
                              includeFontPadding: false,
                              // 统一行高
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            // Android 特定优化
                            underlineColorAndroid="transparent"
                            // iOS 特定优化
                            clearButtonMode="never"
                            onChangeText={handleChange('brandName')}
                            onBlur={handleBlur('brandName')}
                          />
                        </View>
                      </View>
                    )}
                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <TouchableOpacity
                          className={`flex-row items-center border-b ${
                            touched.brandEcology && errors.brandEcology
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                          onPress={() => {
                            setBrandEcologyModalVisible(true);
                          }}
                          activeOpacity={0.7}
                        >
                          <View className="flex-1">
                            <Text className="text-sm text-text">品牌业态</Text>
                          </View>
                          <View className="flex-row items-center justify-between flex-[4]">
                            <Text
                              className={`text-sm ${
                                values.brandEcology ? 'text-text' : 'text-textLight'
                              }`}
                            >
                              {values.brandEcology
                                ? brandEcologyLabelMap.get(values.brandEcology) || '请选择'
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

                    {shouldShowField(true) && (
                      <View className="flex-row items-baseline">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View
                          className={`flex-col border-b ${
                            touched.brandEcology && errors.brandEcology
                              ? 'border-error'
                              : 'border-border'
                          } py-2 flex-1`}
                        >
                          <Text className="text-sm text-text">品牌LOGO</Text>
                          <View className="flex-row items-center flex-wrap mt-2">
                            <PreviewImage
                              images={values.brandLogoUrl.map(item => ({ uri: item.url }))}
                            />
                            <TouchableOpacity
                              className="p-3 bg-backgroundLight border border-border rounded-sm"
                              onPress={async () => {
                                const result: any = await uploadImage();
                                if (result) {
                                  setFieldValue('brandLogoUrl', [
                                    ...values.brandLogoUrl,
                                    {
                                      url: result.fileLink,
                                      alt: result.fileName || '',
                                      uid: Date.now().toString(),
                                    },
                                  ]);
                                }
                              }}
                            >
                              <Icon
                                name="plus"
                                type="material-community"
                                size={wp(5)}
                                color={colors.textLight}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    )}

                    {shouldShowField(true) && (
                      <View className="flex-row items-center">
                        <View className="w-3">
                          <Text className="text-error ml-1">*</Text>
                        </View>
                        <View className={'flex-row items-center py-2 flex-1'}>
                          <View className="w-20">
                            <Text className="text-sm text-text">品牌描述</Text>
                          </View>
                          <TextInput
                            placeholder="请输入"
                            value={values.remark}
                            placeholderTextColor={colors.textLight}
                            style={{
                              flex: 1,
                              fontSize: wp(3),
                              // 解决 Android 文字垂直对齐问题
                              textAlignVertical: 'center',
                              // 统一 padding，消除平台差异
                              paddingVertical: 0,
                              paddingHorizontal: 0,
                              // 解决 iOS 文字被截断问题
                              includeFontPadding: false,
                              // 统一行高
                              lineHeight: Platform.select({
                                ios: wp(3) * 1.2,
                                android: wp(3) * 1.4,
                              }),
                            }}
                            // Android 特定优化
                            underlineColorAndroid="transparent"
                            // iOS 特定优化
                            clearButtonMode="never"
                            onChangeText={handleChange('remark')}
                            onBlur={handleBlur('remark')}
                          />
                        </View>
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
                      // handleSubmit();
                      setShowConfirmDialog(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text className="text-center text-base text-white font-semibold">提交</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <ConfirmDialog
                visible={showConfirmDialog}
                title="确认提交"
                message={brandId ? '确定要保存修改吗？' : '确定要创建该品牌吗？'}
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

              <BottomSheet
                isVisible={brandEcologyModalVisible}
                containerStyle={{
                  backgroundColor: 'rgb(0 0 0 / 0.5)',
                }}
                onBackdropPress={() => {
                  setBrandEcologyModalVisible(false);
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
                      placeholder="搜索"
                      onChangeText={setSearchText}
                      onClear={() => {
                        setSearchText('');
                      }}
                      enterKeyHint="search"
                      // onSubmitEditing={onSearchChange}
                    />
                    <TouchableOpacity
                      className="p-3 bg-backgroundLight rounded-full"
                      onPress={() => {
                        setSearchText('');
                        setBrandEcologyModalVisible(false);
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
                  {/* 选项列表 */}
                  <ScrollView style={pickerStyles.optionList} showsVerticalScrollIndicator={false}>
                    {filteredBrandEcologyOptions.length === 0 ? (
                      <View style={pickerStyles.emptyContainer}>
                        <Text style={pickerStyles.emptyText}>暂无选项</Text>
                      </View>
                    ) : (
                      filteredBrandEcologyOptions.map((option, index) => {
                        const isSelected = option.value === values.brandEcology;
                        return (
                          <TouchableOpacity
                            key={`${option.value}-${index}`}
                            style={[pickerStyles.option, isSelected && pickerStyles.optionSelected]}
                            onPress={() => {
                              setFieldValue('brandEcology', option.value);
                              setBrandEcologyModalVisible(false);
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
            </Fragment>
          );
        }}
      </Formik>
    </GradientScreenContainer>
  );
}

const PreviewImage = ({ images }: any) => {
  const [visible, setIsVisible] = useState(false);
  return (
    <>
      <ImageView
        images={images}
        imageIndex={0}
        visible={visible}
        onRequestClose={() => setIsVisible(false)}
      />
      <View className="flex-row items-center">
        {images.map((item: any, index: number) => (
          <TouchableOpacity
            key={index}
            className="rounded-sm mr-2 border border-border"
            onPress={() => {
              setIsVisible(true);
            }}
          >
            <FastImage
              source={{ uri: item.uri }}
              style={{ width: wp(11), height: wp(11) }}
              resizeMode={FastImage.resizeMode.cover}
            />
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
};

// const requestStoragePermission = async () => {
//   if (Platform.OS !== 'android') return true;

//   if (Platform.Version >= 33) {
//     // Android 13+
//     const result = await PermissionsAndroid.requestMultiple([
//       PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
//       PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
//     ]);
//     return Object.values(result).every(r => r === 'granted');
//   } else {
//     const result = await PermissionsAndroid.request(
//       PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//     );
//     return result === 'granted';
//   }
// };

const uploadImage = async (): Promise<{ fileLink: string; fileName?: string } | null> => {
  // const hasPermission = await requestStoragePermission();
  // if (!hasPermission) {
  //   showToast('请授予存储权限');
  //   return null;
  // }

  // 选择图片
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
    // 处理 Android URI 格式
    // Android 上可能是 content:// 或 file:// 格式，需要确保格式正确
    let fileUri = asset.uri;
    if (
      Platform.OS === 'android' &&
      !fileUri.startsWith('file://') &&
      !fileUri.startsWith('content://')
    ) {
      fileUri = `file://${fileUri}`;
    }

    logger.debug('fileUri', fileUri);

    // 获取认证请求头
    const authHeaders = await getAuthHeaders();

    // 构建请求头，确保不包含 Content-Type 和 undefined 值
    const headers: Record<string, string> = {};
    Object.entries(authHeaders).forEach(([key, value]) => {
      // 跳过 Content-Type，让系统自动处理
      // 只添加有效的字符串值
      if (key.toLowerCase() !== 'content-type' && typeof value === 'string' && value) {
        headers[key] = value;
      }
    });

    let uploadResult: any;
    let responseData: any;

    if (Platform.OS === 'ios') {
      // iOS 使用原生 fetch API，React Native 的 NetworkingModule 会自动处理 FormData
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
      // Android 使用 ReactNativeBlobUtil
      // 处理 Android URI 格式
      let androidFileUri = fileUri;
      if (!fileUri.startsWith('file://') && !fileUri.startsWith('content://')) {
        androidFileUri = `file://${fileUri}`;
      }

      uploadResult = await ReactNativeBlobUtil.fetch(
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

    // 检查业务错误码
    if (responseData.code !== '000') {
      throw new Error(responseData.msg || '上传失败');
    }

    // 返回文件信息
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
    height: wp(100),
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
