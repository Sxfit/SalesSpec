/**
 * UnifiedMultiPicker - 统一的多选选择器组件
 * 支持多选选项，用于语言、币种等多选场景
 */

import { Icon } from '@rneui/themed';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { colors } from '../../theme';
import { cn, getFormHelperTextStyles, getFormInputBaseStyles, getFormLabelStyles } from '../../utils/styles';
import { UnifiedModal } from './UnifiedModal';
import type { PickerOption } from './UnifiedPicker';

/**
 * 统一多选选择器组件属性
 */
export interface UnifiedMultiPickerProps<T = any> {
  /** 选中的值数组 */
  value?: T[];
  /** 值改变回调 */
  onValueChange: (values: T[]) => void;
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
  /** 模态框标题 */
  modalTitle?: string;
  /** 是否显示搜索框 */
  showSearch?: boolean;
  /** 最大选择数量 */
  maxCount?: number;
}

/**
 * UnifiedMultiPicker 组件
 */
export function UnifiedMultiPicker<T = any>({
  value = [],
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
  modalTitle = '请选择',
  showSearch = false,
  maxCount,
}: UnifiedMultiPickerProps<T>) {
  const [visible, setVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [tempSelected, setTempSelected] = useState<T[]>(value);

  // 查找选中的选项
  const selectedOptions = useMemo(
    () => options.filter((opt) => value.includes(opt.value)),
    [options, value],
  );

  // 打开选择器
  const handlePress = useCallback(() => {
    if (!disabled) {
      setTempSelected([...value]);
      setVisible(true);
    }
  }, [disabled, value]);

  // 关闭选择器
  const handleClose = useCallback(() => {
    setVisible(false);
    setSearchText('');
    setTempSelected([...value]);
  }, [value]);

  // 确认选择
  const handleConfirm = useCallback(() => {
    onValueChange(tempSelected);
    handleClose();
  }, [tempSelected, onValueChange, handleClose]);

  // 切换选项选中状态
  const toggleOption = useCallback(
    (optionValue: T) => {
      if (maxCount && tempSelected.length >= maxCount && !tempSelected.includes(optionValue)) {
        return; // 已达到最大选择数量
      }

      setTempSelected((prev) => {
        if (prev.includes(optionValue)) {
          return prev.filter((v) => v !== optionValue);
        } else {
          return [...prev, optionValue];
        }
      });
    },
    [maxCount, tempSelected.length],
  );

  // 过滤选项
  const filteredOptions = useMemo(
    () =>
      showSearch
        ? options.filter((opt) =>
            opt.label.toLowerCase().includes(searchText.toLowerCase()),
          )
        : options,
    [options, searchText, showSearch],
  );

  // 渲染显示值
  const displayValue = useMemo(() => {
    if (selectedOptions.length === 0) return placeholder;
    if (selectedOptions.length === 1) return selectedOptions[0].label;
    return `已选择 ${selectedOptions.length} 项`;
  }, [selectedOptions, placeholder]);

  const renderItem = useCallback(
    ({ item }: { item: PickerOption<T> }) => {
      const isSelected = tempSelected.includes(item.value);
      const isDisabled =
        item.disabled ||
        (maxCount !== undefined &&
          !isSelected &&
          tempSelected.length >= maxCount);

      return (
        <TouchableOpacity
          className={cn(
            'py-4 px-6 border-b border-gray-200',
            isSelected && 'bg-backgroundLight',
            isDisabled && 'opacity-50',
          )}
          onPress={() => !isDisabled && toggleOption(item.value)}
          disabled={isDisabled}
          activeOpacity={0.7}
        >
          <View className="flex-row items-center">
            <View
              className={cn(
                'w-5 h-5 rounded border-2 mr-4 items-center justify-center',
                isSelected
                  ? 'bg-primary border-primary'
                  : 'bg-white border-gray-200',
                isDisabled && 'opacity-50',
              )}
            >
              {isSelected && (
                <Icon
                  name="check"
                  type="material-community"
                  size={16}
                  color={colors.white}
                />
              )}
            </View>
            <Text
              className={cn(
                'flex-1 text-base',
                isSelected
                  ? 'text-text font-medium'
                  : isDisabled
                    ? 'text-textSecondary'
                    : 'text-text',
              )}
            >
              {item.label}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [tempSelected, maxCount, toggleOption],
  );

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
            displayValue === placeholder ? 'text-textSecondary' : 'text-text',
          )}
          numberOfLines={1}
        >
          {displayValue}
        </Text>
        <Icon
          name="chevron-down"
          type="material-community"
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {/* 帮助文本和错误提示 */}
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
        showCloseButton={false}
        closeButtonPosition="inside"
        closeOnBackdropPress={true}
      >
        <View className="max-h-[500px]">
          {/* 标题和确认按钮 */}
          <View className="flex-row items-center justify-between py-4 px-6 border-b border-gray-200">
            <TouchableOpacity onPress={handleClose}>
              <Text className="text-base text-textSecondary">取消</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-text">{modalTitle}</Text>
            <TouchableOpacity onPress={handleConfirm}>
              <Text className="text-base text-primary font-medium">确定</Text>
            </TouchableOpacity>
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

          {/* 已选择数量提示 */}
          {maxCount && (
            <View className="px-6 py-1 bg-backgroundLight">
              <Text className="text-xs text-textSecondary">
                已选择 {tempSelected.length} / {maxCount}
              </Text>
            </View>
          )}

          {/* 选项列表 */}
          <FlatList
            data={filteredOptions}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.value}-${index}`}
            className="max-h-[400px]"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="py-16 items-center">
                <Text className="text-sm text-textSecondary">暂无选项</Text>
              </View>
            }
          />
        </View>
      </UnifiedModal>
    </View>
  );
}


