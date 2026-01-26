import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { LeadSource } from '../../types';
import leadSourceService from '../../services/leadSourceService';

interface LeadSourceFormScreenProps {
  route?: {
    params?: {
      id?: number;
      leadSource?: LeadSource;
    };
  };
}

const validationSchema = Yup.object().shape({
  sourceName: Yup.string()
    .required('请输入来源名称')
    .max(50, '来源名称不能超过50个字符'),
  businessLine: Yup.string().required('请选择业务线'),
  description: Yup.string().max(200, '描述不能超过200个字符'),
});

/**
 * 线索来源表单页面(新增/编辑)
 */
function LeadSourceFormScreen({
  route,
}: LeadSourceFormScreenProps): JSX.Element {
  const navigation = useNavigation();
  const { id, leadSource } = route?.params || {};
  const isEdit = !!id;

  const initialValues = {
    sourceName: leadSource?.sourceName || '',
    businessLine: leadSource?.businessLine || '',
    enabled: leadSource?.enabled ?? true,
    externallyVisible: leadSource?.externallyVisible ?? false,
    description: leadSource?.description || '',
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void }
  ) => {
    try {
      if (isEdit) {
        await leadSourceService.update(id!, values);
        Alert.alert('成功', '修改成功');
      } else {
        await leadSourceService.create(values);
        Alert.alert('成功', '创建成功');
      }
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('错误', error.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}>
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue,
          isSubmitting,
        }) => (
          <ScrollView style={styles.scrollView}>
            <View style={styles.formContainer}>
              {/* 来源名称 */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  来源名称 <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    touched.sourceName && errors.sourceName && styles.inputError,
                  ]}
                  placeholder="请输入来源名称"
                  value={values.sourceName}
                  onChangeText={handleChange('sourceName')}
                  onBlur={handleBlur('sourceName')}
                  maxLength={50}
                />
                {touched.sourceName && errors.sourceName && (
                  <Text style={styles.errorText}>{errors.sourceName}</Text>
                )}
                <Text style={styles.charCount}>
                  {values.sourceName.length}/50
                </Text>
              </View>

              {/* 业务线 */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>
                  业务线 <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.pickerContainer}>
                  {['渠道', '直营', '通用'].map((line) => (
                    <TouchableOpacity
                      key={line}
                      style={[
                        styles.pickerItem,
                        values.businessLine === line && styles.pickerItemSelected,
                      ]}
                      onPress={() => setFieldValue('businessLine', line)}>
                      <Text
                        style={
                          values.businessLine === line
                            ? styles.pickerItemTextSelected
                            : styles.pickerItemText
                        }>
                        {line}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {touched.businessLine && errors.businessLine && (
                  <Text style={styles.errorText}>{errors.businessLine}</Text>
                )}
              </View>

              {/* 启用状态 */}
              <View style={styles.formGroup}>
                <View style={styles.switchContainer}>
                  <Text style={styles.label}>启用状态</Text>
                  <Switch
                    value={values.enabled}
                    onValueChange={(value) => setFieldValue('enabled', value)}
                    trackColor={{ false: '#d9d9d9', true: '#1890ff' }}
                    thumbColor="#fff"
                  />
                </View>
                <Text style={styles.hint}>
                  启用后该来源可在系统中正常使用
                </Text>
              </View>

              {/* 外部可见 */}
              <View style={styles.formGroup}>
                <View style={styles.switchContainer}>
                  <Text style={styles.label}>外部可见</Text>
                  <Switch
                    value={values.externallyVisible}
                    onValueChange={(value) =>
                      setFieldValue('externallyVisible', value)
                    }
                    trackColor={{ false: '#d9d9d9', true: '#1890ff' }}
                    thumbColor="#fff"
                  />
                </View>
                <Text style={styles.hint}>
                  开启后该来源将出现在外部API枚举中
                </Text>
              </View>

              {/* 描述 */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>描述</Text>
                <TextInput
                  style={[
                    styles.textArea,
                    touched.description && errors.description && styles.inputError,
                  ]}
                  placeholder="请输入描述"
                  value={values.description}
                  onChangeText={handleChange('description')}
                  onBlur={handleBlur('description')}
                  multiline
                  numberOfLines={4}
                  maxLength={200}
                />
                {touched.description && errors.description && (
                  <Text style={styles.errorText}>{errors.description}</Text>
                )}
                <Text style={styles.charCount}>
                  {values.description.length}/200
                </Text>
              </View>

              {/* 按钮组 */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => navigation.goBack()}>
                  <Text style={styles.cancelButtonText}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={() => handleSubmit()}
                  disabled={isSubmitting}>
                  <Text style={styles.submitButtonText}>
                    {isSubmitting ? '提交中...' : isEdit ? '保存' : '创建'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
      </Formik>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  formContainer: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 8,
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  required: {
    color: '#ff4d4f',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  inputError: {
    borderColor: '#ff4d4f',
  },
  errorText: {
    color: '#ff4d4f',
    fontSize: 12,
    marginTop: 4,
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  pickerItemSelected: {
    backgroundColor: '#e6f7ff',
    borderColor: '#1890ff',
  },
  pickerItemText: {
    fontSize: 14,
    color: '#666',
  },
  pickerItemTextSelected: {
    fontSize: 14,
    color: '#1890ff',
    fontWeight: '500',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#1890ff',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
});

export default LeadSourceFormScreen;
