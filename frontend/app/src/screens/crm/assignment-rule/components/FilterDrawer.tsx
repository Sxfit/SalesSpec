/**
 * 筛选抽屉组件
 * 提供高级筛选功能：业务线、启用状态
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
  businessLine?: string;
  enabled?: number | string;
}

interface FilterDrawerProps {
  visible: boolean;
  filters: FilterParams;
  onClose: () => void;
  onApply: (filters: FilterParams) => void;
  onReset: () => void;
}

/**
 * 业务线选项
 */
const BUSINESS_LINE_OPTIONS = [
  { label: '全部', value: '' },
  { label: '渠道', value: 'CHANNEL' },
  { label: '直营', value: 'DIRECT' },
  { label: '通用', value: 'ALL' },
];

/**
 * 启用状态选项
 */
const STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '已启用', value: 1 },
  { label: '已停用', value: 0 },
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
  const [businessLinePickerVisible, setBusinessLinePickerVisible] = useState(false);
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);

  /**
   * 选择业务线
   */
  const onBusinessLineChange = useMemoizedFn((value: string) => {
    setLocalFilters((prev) => ({ ...prev, businessLine: value }));
    setBusinessLinePickerVisible(false);
  });

  /**
   * 选择启用状态
   */
  const onStatusChange = useMemoizedFn((value: string | number) => {
    setLocalFilters((prev) => ({ ...prev, enabled: value }));
    setStatusPickerVisible(false);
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
            ? STATUS_OPTIONS.find((opt) => opt.value === value)?.label || String(value)
            : value}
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
        {/* 业务线 */}
        {renderFilterItem(
          '业务线',
          localFilters.businessLine,
          () => setBusinessLinePickerVisible(true),
        )}

        {/* 启用状态 */}
        {renderFilterItem(
          '启用状态',
          localFilters.enabled,
          () => setStatusPickerVisible(true),
        )}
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

      {/* 业务线选择器 */}
      <Picker
        visible={businessLinePickerVisible}
        data={BUSINESS_LINE_OPTIONS}
        value={
          localFilters.businessLine && localFilters.businessLine !== ''
            ? [localFilters.businessLine]
            : undefined
        }
        onChange={([value]) => onBusinessLineChange(value as string)}
        onClose={() => setBusinessLinePickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* 启用状态选择器 */}
      <Picker
        visible={statusPickerVisible}
        data={STATUS_OPTIONS}
        value={
          localFilters.enabled !== undefined && localFilters.enabled !== ''
            ? [String(localFilters.enabled)]
            : undefined
        }
        onChange={([value]) => onStatusChange(value)}
        onClose={() => setStatusPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />
    </Modal>
  );
}
