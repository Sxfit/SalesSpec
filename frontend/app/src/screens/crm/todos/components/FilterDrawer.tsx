/**
 * 筛选抽屉组件
 * 提供高级筛选功能：品牌名称、品牌国家、待办状态、拜访形式
 */
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button, Modal, Picker } from '@ant-design/react-native';
import { useMemoizedFn } from 'ahooks';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Icon } from '@rneui/themed';
import { colors } from '../../../theme';

interface FilterParams {
  keyword?: string;
  brandName?: string;
  brandCountry?: string;
  todoStatus?: number | string;
  visitMethod?: string;
}

interface FilterDrawerProps {
  visible: boolean;
  filters: FilterParams;
  onClose: () => void;
  onApply: (filters: FilterParams) => void;
  onReset: () => void;
}

/**
 * 拜访方式选项
 */
const VISIT_METHOD_OPTIONS = [
  { label: '全部', value: '' },
  { label: '电话沟通', value: '1' },
  { label: '发邮件', value: '2' },
  { label: '实地拜访', value: '3' },
  { label: '微信沟通', value: '4' },
  { label: '其他', value: '99' },
];

/**
 * 待办状态选项
 */
const TODO_STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '未完成', value: 0 },
  { label: '已完成', value: 1 },
];

/**
 * 筛选抽屉组件
 */
export default function FilterDrawer({
  visible,
  filters,
  onClose,
  onApply,
  onReset,
}: FilterDrawerProps) {
  const [localFilters, setLocalFilters] = useState<FilterParams>(filters);
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [visitMethodPickerVisible, setVisitMethodPickerVisible] = useState(false);

  /**
   * 选择待办状态
   */
  const onStatusChange = useMemoizedFn((value: string | number) => {
    setLocalFilters((prev) => ({ ...prev, todoStatus: value }));
    setStatusPickerVisible(false);
  });

  /**
   * 选择拜访方式
   */
  const onVisitMethodChange = useMemoizedFn((value: string) => {
    setLocalFilters((prev) => ({ ...prev, visitMethod: value }));
    setVisitMethodPickerVisible(false);
  });

  /**
   * 应用筛选
   */
  const handleApply = useMemoizedFn(() => {
    onApply(localFilters);
  });

  /**
   * 重置筛选
   */
  const handleReset = useMemoizedFn(() => {
    setLocalFilters({});
    onReset();
  });

  /**
   * 渲染筛选项
   */
  const renderFilterItem = (
    label: string,
    value: string | number | undefined,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      key={label}
      className="flex-row items-center justify-between py-3 border-b border-gray-100 px-4"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text className="text-sm text-gray-600">{label}</Text>
      <View className="flex-row items-center">
        <Text
          className={`text-sm ${
            value !== undefined && value !== '' ? 'text-gray-800' : 'text-gray-400'
          }`}
        >
          {value === undefined || value === ''
            ? '请选择'
            : typeof value === 'number'
            ? TODO_STATUS_OPTIONS.find((opt) => opt.value === value)?.label || String(value)
            : value === 'upcoming'
            ? '即将开始'
            : value === 'inProgress'
            ? '进行中'
            : value === 'expired'
            ? '已过期'
            : VISIT_METHOD_OPTIONS.find((opt) => opt.value === value)?.label || String(value)}
        </Text>
        <Icon
          name="right"
          type="antdesign"
          size={wp(4)}
          color={colors.textSecondary}
          style={{ marginLeft: wp(2) }}
        />
      </View>
    </TouchableOpacity>
  );

  /**
   * 获取状态显示文本
   */
  const getStatusDisplayText = (status: number | string | undefined): string => {
    if (status === undefined || status === '') return '请选择';
    if (status === 'upcoming') return '即将开始';
    if (status === 'inProgress') return '进行中';
    if (status === 'expired') return '已过期';
    const option = TODO_STATUS_OPTIONS.find((opt) => opt.value === status);
    return option?.label || String(status);
  };

  /**
   * 获取拜访方式显示文本
   */
  const getVisitMethodDisplayText = (method: string | undefined): string => {
    if (!method) return '请选择';
    const option = VISIT_METHOD_OPTIONS.find((opt) => opt.value === method);
    return option?.label || method;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      maskClosable
      onClose={onClose}
      bodyStyle={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.white,
        borderTopLeftRadius: wp(4),
        borderTopRightRadius: wp(4),
        maxHeight: '70%',
      }}
    >
      {/* 头部 */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={handleReset}>
          <Text className="text-sm text-gray-500">重置</Text>
        </TouchableOpacity>
        <Text className="text-base font-semibold text-gray-800">筛选</Text>
        <TouchableOpacity onPress={onClose}>
          <Icon
            name="close"
            type="antdesign"
            size={wp(5)}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* 筛选内容 */}
      <ScrollView className="py-2" showsVerticalScrollIndicator={false}>
        {/* 待办状态 */}
        {renderFilterItem(
          '待办状态',
          localFilters.todoStatus,
          () => setStatusPickerVisible(true),
        )}

        {/* 拜访方式 */}
        {renderFilterItem(
          '拜访形式',
          localFilters.visitMethod,
          () => setVisitMethodPickerVisible(true),
        )}

        {/* 品牌名称 */}
        <View className="py-3 border-b border-gray-100 px-4">
          <Text className="text-sm text-gray-600 mb-2">品牌名称</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base ${
                localFilters.brandName ? 'text-gray-800' : 'text-gray-400'
              }`}
            >
              {localFilters.brandName || '支持模糊搜索'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 品牌国家 */}
        <View className="py-3 px-4">
          <Text className="text-sm text-gray-600 mb-2">品牌国家/地区</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base ${
                localFilters.brandCountry ? 'text-gray-800' : 'text-gray-400'
              }`}
            >
              {localFilters.brandCountry || '支持模糊搜索'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 底部按钮 */}
      <View className="flex-row px-4 py-3 border-t border-gray-100">
        <Button
          type="primary"
          style={{
            flex: 1,
            borderRadius: wp(2),
            backgroundColor: colors.primary,
          }}
          onPress={handleApply}
        >
          <Text className="text-white font-medium">应用筛选</Text>
        </Button>
      </View>

      {/* 待办状态选择器 */}
      <Picker
        visible={statusPickerVisible}
        data={TODO_STATUS_OPTIONS}
        value={
          localFilters.todoStatus !== undefined && localFilters.todoStatus !== ''
            ? [String(localFilters.todoStatus)]
            : undefined
        }
        onChange={([value]) => onStatusChange(value)}
        onClose={() => setStatusPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* 拜访方式选择器 */}
      <Picker
        visible={visitMethodPickerVisible}
        data={VISIT_METHOD_OPTIONS}
        value={localFilters.visitMethod ? [localFilters.visitMethod] : undefined}
        onChange={([value]) => onVisitMethodChange(value as string)}
        onClose={() => setVisitMethodPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />
    </Modal>
  );
}
