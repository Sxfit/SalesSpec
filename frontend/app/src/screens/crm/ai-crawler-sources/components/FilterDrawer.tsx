/**
 * 筛选抽屉组件
 * 提供高级筛选功能：来源类型、区域/国家代码、状态、AI结构化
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
  sourceName?: string;
  sourceCode?: string;
  sourceType?: string;
  regionCode?: string;
  status?: string;
  aiEnabled?: boolean | string;
}

interface FilterDrawerProps {
  visible: boolean;
  filters: FilterParams;
  onClose: () => void;
  onApply: (filters: FilterParams) => void;
  onReset: () => void;
}

/**
 * 来源类型选项
 */
const SOURCE_TYPE_OPTIONS = [
  { label: '全部', value: '' },
  { label: '国内', value: 'DOMESTIC' },
  { label: '海外', value: 'OVERSEAS' },
];

/**
 * 状态选项
 */
const STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '启用', value: 'ENABLED' },
  { label: '停用', value: 'DISABLED' },
];

/**
 * AI结构化选项
 */
const AI_ENABLED_OPTIONS = [
  { label: '全部', value: '' },
  { label: '已启用', value: 'true' },
  { label: '未启用', value: 'false' },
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
  const [sourceTypePickerVisible, setSourceTypePickerVisible] = useState(false);
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [aiEnabledPickerVisible, setAiEnabledPickerVisible] = useState(false);

  /**
   * 选择来源类型
   */
  const onSourceTypeChange = useMemoizedFn((value: string) => {
    setLocalFilters((prev) => ({ ...prev, sourceType: value }));
    setSourceTypePickerVisible(false);
  });

  /**
   * 选择状态
   */
  const onStatusChange = useMemoizedFn((value: string) => {
    setLocalFilters((prev) => ({ ...prev, status: value }));
    setStatusPickerVisible(false);
  });

  /**
   * 选择AI结构化
   */
  const onAiEnabledChange = useMemoizedFn((value: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      aiEnabled: value === '' ? undefined : value === 'true',
    }));
    setAiEnabledPickerVisible(false);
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
    value: string | undefined,
    options: { label: string; value: string }[],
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
          className={`text-sm ${value ? 'text-gray-800' : 'text-gray-400'}`}
        >
          {value ? options.find((opt) => opt.value === value)?.label || value : '请选择'}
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
        {/* 来源类型 */}
        {renderFilterItem(
          '来源类型',
          localFilters.sourceType,
          SOURCE_TYPE_OPTIONS,
          () => setSourceTypePickerVisible(true),
        )}

        {/* 状态 */}
        {renderFilterItem(
          '状态',
          localFilters.status,
          STATUS_OPTIONS,
          () => setStatusPickerVisible(true),
        )}

        {/* AI结构化 */}
        {renderFilterItem(
          'AI结构化',
          localFilters.aiEnabled === undefined ? '' : String(localFilters.aiEnabled),
          AI_ENABLED_OPTIONS,
          () => setAiEnabledPickerVisible(true),
        )}

        {/* 区域/国家代码 */}
        <View className="py-3 border-b border-gray-100 px-4">
          <Text className="text-sm text-gray-600 mb-2">区域/国家代码</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base ${
                localFilters.regionCode ? 'text-gray-800' : 'text-gray-400'
              }`}
            >
              {localFilters.regionCode || '如 CN/US/SG'}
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

      {/* 来源类型选择器 */}
      <Picker
        visible={sourceTypePickerVisible}
        data={SOURCE_TYPE_OPTIONS}
        value={localFilters.sourceType ? [localFilters.sourceType] : undefined}
        onChange={([value]) => onSourceTypeChange(value as string)}
        onClose={() => setSourceTypePickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* 状态选择器 */}
      <Picker
        visible={statusPickerVisible}
        data={STATUS_OPTIONS}
        value={localFilters.status ? [localFilters.status] : undefined}
        onChange={([value]) => onStatusChange(value as string)}
        onClose={() => setStatusPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* AI结构化选择器 */}
      <Picker
        visible={aiEnabledPickerVisible}
        data={AI_ENABLED_OPTIONS}
        value={
          localFilters.aiEnabled !== undefined
            ? [String(localFilters.aiEnabled)]
            : undefined
        }
        onChange={([value]) => onAiEnabledChange(value as string)}
        onClose={() => setAiEnabledPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />
    </Modal>
  );
}
