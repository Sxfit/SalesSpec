/**
 * 公海池筛选抽屉组件
 * 移动端筛选条件面板
 */

import { Icon } from '@rneui/themed';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import FilterSection from '../../../../components/list/FilterSection';
import { UnifiedPicker } from '../../../../components/unified';
import { Input } from '../../../../components/ui';
import { colors } from '../../../../theme';

interface OceanFilterDrawerProps {
  /** 是否显示 */
  visible: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 应用筛选回调 */
  onApply: (filters: Record<string, any>) => void;
  /** 初始筛选条件 */
  initialFilters?: Record<string, any>;
}

/**
 * 公海池筛选抽屉组件
 */
export default function OceanFilterDrawer({
  visible,
  onClose,
  onApply,
  initialFilters = {},
}: OceanFilterDrawerProps) {
  const [filters, setFilters] = useState<Record<string, any>>(initialFilters);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    basic: true,
    status: false,
    source: false,
  });

  /**
   * 切换区块展开状态
   */
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  /**
   * 更新筛选条件
   */
  const updateFilter = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  /**
   * 重置筛选条件
   */
  const handleReset = () => {
    setFilters({});
  };

  /**
   * 应用筛选条件
   */
  const handleApply = () => {
    onApply(filters);
  };

  /**
   * 获取已选条件数量
   */
  const activeFilterCount = Object.keys(filters).filter(
    key => filters[key] !== undefined && filters[key] !== null && filters[key] !== '',
  ).length;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl" style={{ maxHeight: '90%' }}>
          {/* 头部 */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
            <View className="flex-row items-center gap-2">
              <Text className="text-lg font-semibold text-text">筛选条件</Text>
              {activeFilterCount > 0 && (
                <View
                  className="bg-primary rounded-full px-2 py-0.5"
                  style={{ minWidth: wp(6) }}
                >
                  <Text className="text-xs text-white font-medium text-center">
                    {activeFilterCount}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" type="antdesign" size={wp(6)} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* 筛选内容 */}
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {/* 基础信息筛选 */}
            <FilterSection
              title="基础信息"
              isExpanded={expandedSections.basic}
              onToggle={() => toggleSection('basic')}
            >
              <View className="gap-3 pt-2">
                <Input
                  label="品牌名"
                  placeholder="请输入品牌名"
                  value={filters.brandName || ''}
                  onChangeText={value => updateFilter('brandName', value)}
                  variant="outlined"
                  size="medium"
                />
                <Input
                  label="手机号"
                  placeholder="请输入手机号"
                  value={filters.phone || ''}
                  onChangeText={value => updateFilter('phone', value)}
                  variant="outlined"
                  size="medium"
                  keyboardType="phone-pad"
                />
                <Input
                  label="联系人姓名"
                  placeholder="请输入联系人姓名"
                  value={filters.contactName || ''}
                  onChangeText={value => updateFilter('contactName', value)}
                  variant="outlined"
                  size="medium"
                />
              </View>
            </FilterSection>

            {/* 线索状态筛选 */}
            <FilterSection
              title="线索状态"
              isExpanded={expandedSections.status}
              onToggle={() => toggleSection('status')}
            >
              <View className="gap-3 pt-2">
                <UnifiedPicker
                  label="线索状态"
                  placeholder="请选择线索状态"
                  value={filters.status}
                  onValueChange={value => updateFilter('status', value)}
                  options={[
                    { label: '待跟进', value: '0' },
                    { label: '跟进中', value: '1' },
                    { label: '已转化', value: '2' },
                    { label: '已作废', value: '3' },
                  ]}
                />
              </View>
            </FilterSection>

            {/* 线索来源筛选 */}
            <FilterSection
              title="线索来源"
              isExpanded={expandedSections.source}
              onToggle={() => toggleSection('source')}
            >
              <View className="gap-3 pt-2">
                <UnifiedPicker
                  label="介绍人"
                  placeholder="请选择介绍人"
                  value={filters.referrer}
                  onValueChange={value => updateFilter('referrer', value)}
                  options={[]} // TODO: 从 API 获取
                />
                <UnifiedPicker
                  label="线索来源"
                  placeholder="请选择线索来源"
                  value={filters.sourceId}
                  onValueChange={value => updateFilter('sourceId', value)}
                  options={[]} // TODO: 从 API 获取
                />
                <UnifiedPicker
                  label="品牌国家地区"
                  placeholder="请选择品牌国家地区"
                  value={filters.brandNationCode}
                  onValueChange={value => updateFilter('brandNationCode', value)}
                  options={[]} // TODO: 从 API 获取
                />
              </View>
            </FilterSection>
          </ScrollView>

          {/* 底部操作按钮 */}
          <View className="flex-row gap-3 p-4 border-t border-gray-100">
            <TouchableOpacity
              className="flex-1 bg-backgroundLight rounded-xl py-3 items-center"
              onPress={handleReset}
              activeOpacity={0.7}
            >
              <Text className="text-base font-medium text-text">重置</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-primary rounded-xl py-3 items-center"
              onPress={handleApply}
              activeOpacity={0.7}
            >
              <Text className="text-base font-medium text-white">确定</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
