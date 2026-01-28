/**
 * UnifiedDatePicker - 统一的日期选择器组件
 * 解决 iOS 和 Android 平台之间日期选择器样式和交互差异
 * 
 * 主要解决的问题：
 * 1. iOS 和 Android 原生日期选择器样式完全不同
 * 2. 交互方式差异
 * 3. 使用统一的底部弹出选择方式
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import { Icon } from '@rneui/themed';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { colors } from '../../theme';
import { UnifiedModal } from './UnifiedModal';
import { cn, getFormLabelStyles, getFormInputBaseStyles, getFormHelperTextStyles } from '../../utils/styles';

/**
 * 日期模式
 */
export type DateMode = 'date' | 'time' | 'datetime';

/**
 * 统一日期选择器组件属性
 */
export interface UnifiedDatePickerProps {
  /** 选中的日期 */
  value?: Date;
  /** 日期改变回调 */
  onChange: (date: Date) => void;
  /** 日期模式 */
  mode?: DateMode;
  /** 最小日期 */
  minimumDate?: Date;
  /** 最大日期 */
  maximumDate?: Date;
  /** 占位文本 */
  placeholder?: string;
  /** 标签 */
  label?: string;
  /** 是否必填 */
  required?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 错误提示 */
  error?: string;
  /** 帮助文本 */
  helperText?: string;
  /** 日期格式化函数 */
  formatDate?: (date: Date) => string;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 输入框样式 */
  inputStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
  /** 模态框标题 */
  modalTitle?: string;
}

/**
 * 默认日期格式化函数
 */
const defaultFormatDate = (date: Date, mode: DateMode): string => {
  if (mode === 'time') {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  
  if (mode === 'datetime') {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

/**
 * UnifiedDatePicker 组件
 */
export const UnifiedDatePicker: React.FC<UnifiedDatePickerProps> = ({
  value,
  onChange,
  mode = 'date',
  minimumDate,
  maximumDate,
  placeholder = '请选择日期',
  label,
  required = false,
  disabled = false,
  error,
  helperText,
  formatDate,
  containerStyle,
  inputStyle,
  labelStyle,
  modalTitle = '选择日期',
}) => {
  const [visible, setVisible] = useState(false);
  const [tempDate, setTempDate] = useState(value || new Date());

  // 格式化显示的日期
  const displayValue = useMemo(() => {
    if (!value) return placeholder;
    return formatDate ? formatDate(value) : defaultFormatDate(value, mode);
  }, [value, mode, formatDate, placeholder]);

  // 打开选择器
  const handlePress = useCallback(() => {
    if (!disabled) {
      setTempDate(value || new Date());
      if (Platform.OS === 'android') {
        // Android 直接显示原生选择器
        setVisible(true);
      } else {
        // iOS 显示模态框
        setVisible(true);
      }
    }
  }, [disabled, value]);

  // 关闭选择器
  const handleClose = useCallback(() => {
    setVisible(false);
  }, []);

  // 确认选择
  const handleConfirm = useCallback(() => {
    onChange(tempDate);
    handleClose();
  }, [tempDate, onChange, handleClose]);

  // 日期改变
  const handleDateChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === 'android') {
        setVisible(false);
        if (event.type === 'set' && selectedDate) {
          onChange(selectedDate);
        }
      } else {
        if (selectedDate) {
          setTempDate(selectedDate);
        }
      }
    },
    [onChange],
  );

  // Android 原生选择器
  if (Platform.OS === 'android' && visible) {
    return (
      <>
        <View className="mb-4" style={containerStyle}>
          {/* 标签 */}
          {label && (
            <View className="mb-2">
              <Text
                className={getFormLabelStyles(required, error, disabled)}
                style={labelStyle}
              >
                {label}
                {required && <Text className="text-error"> *</Text>}
              </Text>
            </View>
          )}

          {/* 输入框 */}
          <TouchableOpacity
            className={cn(
              'flex-row items-center justify-between h-11 px-4 rounded-xl border-1.5 bg-white',
              getFormInputBaseStyles(error, disabled),
            )}
            style={[
              error && { borderColor: colors.error },
              inputStyle,
            ]}
            onPress={handlePress}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text
              className={cn(
                'flex-1 text-base mr-1',
                value ? 'text-text' : 'text-textSecondary',
              )}
            >
              {displayValue}
            </Text>
            <Icon
              name="calendar"
              type="material-community"
              size={20}
              color={disabled ? colors.textDisabled : colors.textSecondary}
            />
          </TouchableOpacity>

          {/* 底部辅助信息 */}
          <View className="mt-1 min-h-[18px]">
            {(error || helperText) && (
              <Text className={getFormHelperTextStyles(error)}>
                {error || helperText}
              </Text>
            )}
          </View>
        </View>

        <DateTimePicker
          value={tempDate}
          mode={mode}
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      </>
    );
  }

  return (
    <View className="mb-4" style={containerStyle}>
      {/* 标签 */}
      {label && (
        <View className="mb-2">
          <Text
            className={getFormLabelStyles(required, error, disabled)}
            style={labelStyle}
          >
            {label}
            {required && <Text className="text-error"> *</Text>}
          </Text>
        </View>
      )}

      {/* 输入框 */}
      <TouchableOpacity
        className={cn(
          'flex-row items-center justify-between h-11 px-4 rounded-xl border-1.5 bg-white',
          getFormInputBaseStyles(error, disabled),
        )}
        style={[
          error && { borderColor: colors.error },
          inputStyle,
        ]}
        onPress={handlePress}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text
          className={cn(
            'flex-1 text-base mr-1',
            value ? 'text-text' : 'text-textSecondary',
          )}
        >
          {displayValue}
        </Text>
        <Icon
          name="calendar"
          type="material-community"
          size={20}
          color={disabled ? colors.textDisabled : colors.textSecondary}
        />
      </TouchableOpacity>

      {/* 底部辅助信息 */}
      <View className="mt-1 min-h-[18px]">
        {(error || helperText) && (
          <Text className={getFormHelperTextStyles(error)}>
            {error || helperText}
          </Text>
        )}
      </View>

      {/* iOS 模态框选择器 */}
      {Platform.OS === 'ios' && (
        <UnifiedModal
          visible={visible}
          onClose={handleClose}
          position="bottom"
          animationType="slide"
          showCloseButton={false}
          closeOnBackdropPress={true}
        >
          <View className="bg-white">
            {/* 头部 */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
              <TouchableOpacity onPress={handleClose}>
                <Text className="text-base text-primary">取消</Text>
              </TouchableOpacity>
              <Text className="text-base font-semibold text-text">{modalTitle}</Text>
              <TouchableOpacity onPress={handleConfirm}>
                <Text className="text-base text-primary font-semibold">
                  确定
                </Text>
              </TouchableOpacity>
            </View>

            {/* 日期选择器 */}
            <DateTimePicker
              value={tempDate}
              mode={mode}
              display="spinner"
              onChange={handleDateChange}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              style={{ height: 216 }}
            />
          </View>
        </UnifiedModal>
      )}
    </View>
  );
};

export default UnifiedDatePicker;
