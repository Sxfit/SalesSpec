/**
 * UnifiedPicker - 统一的选择器组件
 * 解决 iOS 和 Android 平台之间 Picker 样式和交互差异
 * 
 * 主要解决的问题：
 * 1. iOS 和 Android Picker 交互方式完全不同
 * 2. 样式差异巨大
 * 3. 使用统一的底部弹出选择方式
 */

import { Icon } from '@rneui/themed';
import React, { useCallback, useState } from 'react';
import {
  ScrollView,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '../../theme';
import { UnifiedModal } from './UnifiedModal';
import { cn, getFormLabelStyles, getFormInputBaseStyles, getFormHelperTextStyles } from '../../utils/styles';

/**
 * 选择器选项
 */
export interface PickerOption<T = any> {
  /** 选项值 */
  value: T;
  /** 显示标签 */
  label: string;
  /** 是否禁用 */
  disabled?: boolean;
}

/**
 * 统一选择器组件属性
 */
export interface UnifiedPickerProps<T = any> {
  /** 选中的值 */
  value?: T;
  /** 值改变回调 */
  onValueChange: (value: T, index: number) => void;
  /** 选项列表 */
  options: PickerOption<T>[];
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
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 输入框样式 */
  inputStyle?: ViewStyle;
  /** 标签样式 */
  labelStyle?: TextStyle;
  /** 显示值的格式化函数 */
  renderValue?: (option: PickerOption<T>) => string;
  /** 模态框标题 */
  modalTitle?: string;
  /** 是否显示搜索框 */
  showSearch?: boolean;
}

/**
 * UnifiedPicker 组件
 */
export function UnifiedPicker<T = any>({
  value,
  onValueChange,
  options,
  placeholder = '请选择',
  label,
  required = false,
  disabled = false,
  error,
  helperText,
  containerStyle,
  inputStyle,
  labelStyle,
  renderValue,
  modalTitle = '请选择',
  showSearch = false,
}: UnifiedPickerProps<T>) {
  const [visible, setVisible] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 查找选中的选项
  const selectedOption = options.find((opt) => opt.value === value);

  // 打开选择器
  const handlePress = useCallback(() => {
    if (!disabled) {
      setVisible(true);
    }
  }, [disabled]);

  // 关闭选择器
  const handleClose = useCallback(() => {
    setVisible(false);
    setSearchText('');
  }, []);

  // 选择选项
  const handleSelectOption = useCallback(
    (option: PickerOption<T>, index: number) => {
      if (!option.disabled) {
        onValueChange(option.value, index);
        handleClose();
      }
    },
    [onValueChange, handleClose],
  );

  // 过滤选项
  const filteredOptions = showSearch
    ? options.filter((opt) =>
        opt.label?.toLowerCase().includes(searchText?.toLowerCase()),
      )
    : options;

  // 渲染显示值
  const displayValue = selectedOption
    ? renderValue
      ? renderValue(selectedOption)
      : selectedOption.label
    : placeholder;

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
            selectedOption ? 'text-text' : 'text-textSecondary',
          )}
          numberOfLines={1}
        >
          {displayValue}
        </Text>
        <Icon
          name="chevron-down"
          type="material-community"
          size={24}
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

      {/* 选择器模态框 */}
      <UnifiedModal
        visible={visible}
        onClose={handleClose}
        position="bottom"
        animationType="slide"
        showCloseButton={true}
        closeButtonPosition="inside"
        closeOnBackdropPress={true}
      >
        <View className="max-h-[500px]">
          {/* 标题 */}
          <View className="py-4 px-6 border-b border-gray-200">
            <Text className="text-lg font-semibold text-text text-center">{modalTitle}</Text>
          </View>

          {/* 搜索框 */}
          {showSearch && (
            <View className="px-4 py-2 mx-4 my-4 bg-backgroundLight rounded-lg">
              <View className="flex-row items-center">
              <Icon
                name="magnify"
                type="material-community"
                size={20}
                color={colors.textSecondary}
              />
              <TextInput
                  className="flex-1 ml-2 text-base text-text"
                value={searchText}
                onChangeText={setSearchText}
                placeholder="搜索..."
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
              />
              </View>
            </View>
          )}

          {/* 选项列表 */}
          <ScrollView
            className="max-h-[400px]"
            showsVerticalScrollIndicator={false}
          >
            {filteredOptions.length === 0 ? (
              <View className="py-16 items-center justify-center">
                <Text className="text-base text-textSecondary">暂无选项</Text>
              </View>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                return (
                  <TouchableOpacity
                    key={`${option.value}-${index}`}
                    className={cn(
                      'flex-row items-center justify-between py-4 px-6 border-b border-gray-200',
                      isSelected && 'bg-backgroundLight',
                      option.disabled && 'opacity-50',
                    )}
                    onPress={() => handleSelectOption(option, index)}
                    disabled={option.disabled}
                    activeOpacity={0.7}
                  >
                    <Text
                      className={cn(
                        'text-base',
                        isSelected
                          ? 'text-primary font-semibold'
                          : option.disabled
                            ? 'text-textDisabled'
                            : 'text-text',
                      )}
                    >
                      {option.label}
                    </Text>
                    {isSelected && (
                      <Icon
                        name="check"
                        type="material-community"
                        size={20}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </UnifiedModal>
    </View>
  );
}

export default UnifiedPicker;
