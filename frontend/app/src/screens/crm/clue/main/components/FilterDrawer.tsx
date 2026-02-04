/**
 * 筛选抽屉组件
 * 提供高级筛选功能：品牌国家、线索来源、线索状态、创建时间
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
  brandCountry?: string;
  leadSource?: string;
  leadStatus?: number | string;
  createTimeStart?: string;
  createTimeEnd?: string;
}

interface FilterDrawerProps {
  visible: boolean;
  filters: FilterParams;
  onClose: () => void;
  onApply: (filters: FilterParams) => void;
  onReset: () => void;
}

/**
 * 品牌国家选项
 */
const BRAND_COUNTRY_OPTIONS = [
  { label: '中国', value: 'CN' },
  { label: '美国', value: 'US' },
  { label: '新加坡', value: 'SG' },
  { label: '马来西亚', value: 'MY' },
  { label: '印度尼西亚', value: 'ID' },
  { label: '泰国', value: 'TH' },
  { label: '越南', value: 'VN' },
  { label: '菲律宾', value: 'PH' },
];

/**
 * 线索状态选项
 */
const LEAD_STATUS_OPTIONS = [
  { label: '待处理', value: 1 },
  { label: '跟进中', value: 2 },
  { label: '已转化', value: 3 },
];

/**
 * 线索来源选项（简化版）
 */
const LEAD_SOURCE_OPTIONS = [
  { label: 'AI 爬虫', value: 'AI' },
  { label: '官网注册', value: 'WEB' },
  { label: '线下活动', value: 'OFFLINE' },
  { label: '客户转介绍', value: 'REFERRAL' },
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
  const [brandCountryPickerVisible, setBrandCountryPickerVisible] = useState(false);
  const [sourcePickerVisible, setSourcePickerVisible] = useState(false);
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);

  /**
   * 选择品牌国家
   */
  const onBrandCountryChange = useMemoizedFn((value: string) => {
    setLocalFilters(prev => ({ ...prev, brandCountry: value }));
    setBrandCountryPickerVisible(false);
  });

  /**
   * 选择线索来源
   */
  const onSourceChange = useMemoizedFn((value: string) => {
    setLocalFilters(prev => ({ ...prev, leadSource: value }));
    setSourcePickerVisible(false);
  });

  /**
   * 选择线索状态
   */
  const onStatusChange = useMemoizedFn((value: string | number) => {
    setLocalFilters(prev => ({ ...prev, leadStatus: value }));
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
        <Text className={`text-sm ${value ? 'text-gray-800' : 'text-gray-400'}`}>
          {value || '请选择'}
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
          <Icon name="close" type="antdesign" size={wp(5)} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* 筛选内容 */}
      <ScrollView className="py-2" showsVerticalScrollIndicator={false}>
        {/* 品牌国家 */}
        {renderFilterItem(
          '品牌国家',
          localFilters.brandCountry,
          () => setBrandCountryPickerVisible(true),
        )}

        {/* 线索来源 */}
        {renderFilterItem(
          '线索来源',
          localFilters.leadSource,
          () => setSourcePickerVisible(true),
        )}

        {/* 线索状态 */}
        {renderFilterItem(
          '线索状态',
          localFilters.leadStatus,
          () => setStatusPickerVisible(true),
        )}

        {/* 创建时间范围 */}
        <View className="px-4 py-3 border-b border-gray-100">
          <Text className="text-sm text-gray-600 mb-3">创建时间</Text>
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              className="flex-1 bg-gray-50 rounded-lg py-2 px-3 mr-2"
              onPress={() => {}}
            >
              <Text className={`text-sm ${localFilters.createTimeStart ? 'text-gray-800' : 'text-gray-400'}`}>
                {localFilters.createTimeStart || '开始时间'}
              </Text>
            </TouchableOpacity>
            <Text className="text-gray-400">至</Text>
            <TouchableOpacity
              className="flex-1 bg-gray-50 rounded-lg py-2 px-3 ml-2"
              onPress={() => {}}
            >
              <Text className={`text-sm ${localFilters.createTimeEnd ? 'text-gray-800' : 'text-gray-400'}`}>
                {localFilters.createTimeEnd || '结束时间'}
              </Text>
            </TouchableOpacity>
          </View>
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

      {/* 品牌国家选择器 */}
      <Picker
        visible={brandCountryPickerVisible}
        data={BRAND_COUNTRY_OPTIONS}
        value={localFilters.brandCountry ? [localFilters.brandCountry] : undefined}
        onChange={([value]) => onBrandCountryChange(value as string)}
        onClose={() => setBrandCountryPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* 线索来源选择器 */}
      <Picker
        visible={sourcePickerVisible}
        data={LEAD_SOURCE_OPTIONS}
        value={localFilters.leadSource ? [localFilters.leadSource] : undefined}
        onChange={([value]) => onSourceChange(value as string)}
        onClose={() => setSourcePickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />

      {/* 线索状态选择器 */}
      <Picker
        visible={statusPickerVisible}
        data={LEAD_STATUS_OPTIONS}
        value={localFilters.leadStatus ? [String(localFilters.leadStatus)] : undefined}
        onChange={([value]) => onStatusChange(value)}
        onClose={() => setStatusPickerVisible(false)}
        itemStyle={{
          height: wp(12),
        }}
      />
    </Modal>
  );
}
