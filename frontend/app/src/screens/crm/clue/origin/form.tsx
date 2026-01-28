/**
 * 线索来源表单页面
 * 支持新增和编辑线索来源信息
 */
import { useNavigation, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import { Formik } from 'formik';
import React, { useLayoutEffect } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Switch } from 'react-native-switch';
import * as Yup from 'yup';
import { clueApi, type ClueOriginFormData } from '../../../../api/clue';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { UnifiedButton } from '../../../../components/unified';
import { goBack } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

/**
 * 线索来源表单数据接口
 */
interface ClueOriginFormValues {
  sourceName: string; // 线索来源名称
  sourceNo: string; // 线索来源编号
  status: number; // 状态（1-有效，0-无效）
}

/**
 * 表单验证规则
 */
const validationSchema = Yup.object().shape({
  sourceName: Yup.string()
    .trim()
    .required('线索来源名称不能为空')
    .max(100, '线索来源名称不能超过100个字符'),
  sourceNo: Yup.string().trim().max(50, '线索来源编号不能超过50个字符'),
  channel: Yup.string().trim().max(100, '渠道不能超过100个字符'),
});

/**
 * 线索来源表单页面
 */
export default function ClueOriginForm() {
  const route = useRoute();
  const params = route.params as {
    originId?: string;
    origin?: any; // 从列表页传递过来的线索来源数据
    onSuccess?: () => void;
  };
  const originId = params?.originId;
  const originData = params?.origin; // 从列表页传递过来的线索来源数据
  const navigation = useNavigation();
  const { show: showLoading, hide: hideLoading } = useLoading();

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
            {originId ? '编辑线索来源' : '新增线索来源'}
          </Text>
        </View>
      ),
      headerRight: () => null,
    });
  }, [navigation, originId]);

  // 初始值
  const initialValues: ClueOriginFormValues = {
    sourceName: originData?.sourceName || '',
    sourceNo: originData?.sourceNo || '',
    status: originData?.status !== undefined ? originData.status : 1, // 默认启用（1-有效）
  };

  /**
   * 提交表单
   */
  const handleSubmit = useMemoizedFn(async (values: ClueOriginFormValues) => {
    // 确认提交
    Alert.alert('确认提交', '确定要提交线索来源信息吗？', [
      {
        text: '取消',
        style: 'cancel',
      },
      {
        text: '确认',
        onPress: async () => {
          try {
            showLoading();

            // 构建提交数据
            const formData: ClueOriginFormData = {
              sourceName: values.sourceName.trim(),
              status: values.status,
            };

            // 只添加非空字段
            if (values.sourceNo?.trim()) {
              formData.sourceNo = values.sourceNo.trim();
            }

            if (originId) {
              // 更新
              const res = await clueApi.updateClueOrigin({ ...formData, id: originId });
              console.log('updateClueOrigin res:', res);
            } else {
              // 创建
              const res = await clueApi.createClueOrigin(formData);
              console.log('createClueOrigin res:', res);
            }
            goBack();
            if (params?.onSuccess) {
              params.onSuccess();
            }
          } catch (error) {
            logger.error('提交失败:', error);
            showToast('提交失败，请稍后重试');
          } finally {
            hideLoading();
          }
        },
      },
    ]);
  });

  /**
   * 渲染输入框
   */
  const renderInput = (
    label: string,
    fieldName: keyof ClueOriginFormValues,
    placeholder: string,
    values: ClueOriginFormValues,
    setFieldValue: (field: string, value: any) => void,
    errors: Partial<Record<keyof ClueOriginFormValues, string>>,
    touched: Partial<Record<keyof ClueOriginFormValues, boolean>>,
    multiline = false,
    required = false,
    disabled = false,
  ) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return (
      <View className="mb-4">
        <View className="flex-row items-center mb-2">
          <Text className="text-sm font-medium text-text">
            {label}
            {required && <Text className="text-error"> *</Text>}
          </Text>
        </View>
        <TextInput
          className={`border rounded-lg p-3 text-sm ${
            hasError ? 'border-error' : 'border-gray-300'
          } ${disabled ? 'bg-gray-100 text-textLight' : 'text-text'}`}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          value={String(values[fieldName] || '')}
          onChangeText={text => setFieldValue(fieldName, text)}
          multiline={multiline}
          numberOfLines={multiline ? 4 : 1}
          textAlignVertical={multiline ? 'top' : 'center'}
          editable={!disabled}
          style={{
            borderColor: hasError ? colors.error : colors.border,
            minHeight: multiline ? 100 : 44,
          }}
        />
        {hasError && <Text className="text-xs text-error mt-1">{errors[fieldName]}</Text>}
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
        {({ values, setFieldValue, handleSubmit: submitForm, errors, touched }) => (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
          >
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm mt-4">
              {/* 线索来源名称 */}
              {renderInput(
                '线索来源名称',
                'sourceName',
                '请输入线索来源名称',
                values,
                setFieldValue,
                errors,
                touched,
                false,
                true,
              )}

              {/* 参数值 */}
              {originId &&
                renderInput(
                  '参数值',
                  'sourceNo',
                  '请输入线索来源编号（可选）',
                  values,
                  setFieldValue,
                  errors,
                  touched,
                  false,
                  false,
                  true, // 编辑模式下禁用
                )}

              {/* 状态开关 */}
              <View className="mb-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-text mb-2">状态</Text>
                    <Text className="text-xs text-textLight">
                      {values.status === 1 ? '启用' : '停用'}
                    </Text>
                  </View>
                  <Switch
                    value={values.status === 1}
                    onValueChange={value => {
                      setFieldValue('status', value ? 1 : 0);
                    }}
                    backgroundActive={colors.primary}
                    backgroundInactive={colors.border}
                    renderActiveText={false}
                    renderInActiveText={false}
                    circleSize={wp(5)}
                    switchWidthMultiplier={2}
                    innerCircleStyle={{
                      backgroundColor: colors.white,
                      borderWidth: 0,
                      borderColor: colors.border,
                    }}
                  />
                </View>
              </View>

              {/* 提交按钮 */}
              <View className="mt-6">
                <UnifiedButton
                  title={originId ? '更新' : '创建'}
                  onPress={submitForm}
                  buttonStyle={{
                    backgroundColor: colors.primary,
                    borderRadius: 8,
                    paddingVertical: wp(3),
                  }}
                  titleStyle={{
                    color: colors.white,
                    fontSize: wp(4),
                    fontWeight: '600',
                  }}
                />
              </View>
            </View>
          </ScrollView>
        )}
      </Formik>
    </GradientScreenContainer>
  );
}
