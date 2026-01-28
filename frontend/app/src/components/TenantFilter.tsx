/**
 * 租户高级筛选组件
 * 提供区域、服务类型、国家地区、销售组织、租户状态等筛选功能
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Button, Icon } from '@rneui/themed';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { tenantApi } from '../api/tenant';
import { UnifiedPicker } from './unified/UnifiedPicker';
import {
  ServiceTypeOptions,
  EnableStatusOptions,
  RegionOptions,
  CountryOptions,
} from '../constants/tenant';

interface FilterData {
  region?: string;
  serviceType?: number;
  primaryCountry?: string;
  salerOrgId?: number;
  salerOrgName?: string;
  enableStatus?: number;
}

interface TenantFilterProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: FilterData) => void;
  initialFilters?: FilterData;
}

/**
 * 销售组织选项类型
 */
interface SalesOrgOption {
  label: string;
  value: number;
  children?: SalesOrgOption[];
}

export default function TenantFilter({
  visible,
  onClose,
  onApply,
  initialFilters = {},
}: TenantFilterProps) {
  const [filters, setFilters] = useState<FilterData>(initialFilters);
  const [salesOrgOptions, setSalesOrgOptions] = useState<SalesOrgOption[]>([]);
  const [loadingSalesOrg, setLoadingSalesOrg] = useState(false);

  // 加载销售组织数据
  const loadSalesOrgOptions = async () => {
    setLoadingSalesOrg(true);
    try {
      const response = await tenantApi.getListOperationPersonInfo({});
      if (Array.isArray(response)) {
        const options: SalesOrgOption[] = response.map((item: any) => ({
          label: item.title || item.name || String(item.value),
          value: item.value,
          children: item.children ? item.children.map((child: any) => ({
            label: child.title || child.name || String(child.value),
            value: child.value,
          })) : undefined,
        }));
        setSalesOrgOptions(options);
      }
    } catch (error) {
      console.error('加载销售组织失败:', error);
    } finally {
      setLoadingSalesOrg(false);
    }
  };

  // 打开弹窗时加载销售组织
  useEffect(() => {
    if (visible && salesOrgOptions.length === 0) {
      loadSalesOrgOptions();
    }
  }, [visible]);

  // 重置筛选条件
  const handleReset = () => {
    setFilters({});
  };

  // 应用筛选条件
  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  // 更新筛选条件
  const updateFilter = (key: keyof FilterData, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // 清除单个筛选条件
  const clearFilter = (key: keyof FilterData) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  };

  // 渲染筛选条件标签
  const renderFilterChips = (): React.ReactNode[] => {
    const chips: React.ReactNode[] = [];

    if (filters.region) {
      const regionOption = RegionOptions.find(opt => opt.value === filters.region);
      chips.push(
        <View key="region" className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 mr-2 mb-2">
          <Text className="text-primary text-xs mr-1">
            区域: {regionOption?.label || String(filters.region)}
          </Text>
          <TouchableOpacity onPress={() => clearFilter('region')}>
            <Icon name="close" type="antdesign" size={wp(3)} color="#FF6B35" />
          </TouchableOpacity>
        </View>,
      );
    }

    if (filters.serviceType) {
      const serviceOption = ServiceTypeOptions.find(opt => opt.value === filters.serviceType);
      chips.push(
        <View key="serviceType" className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 mr-2 mb-2">
          <Text className="text-primary text-xs mr-1">
            服务类型: {serviceOption?.label || String(filters.serviceType)}
          </Text>
          <TouchableOpacity onPress={() => clearFilter('serviceType')}>
            <Icon name="close" type="antdesign" size={wp(3)} color="#FF6B35" />
          </TouchableOpacity>
        </View>,
      );
    }

    if (filters.primaryCountry) {
      const countryOption = CountryOptions.find(opt => opt.value === filters.primaryCountry);
      chips.push(
        <View key="primaryCountry" className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 mr-2 mb-2">
          <Text className="text-primary text-xs mr-1">
            国家: {countryOption?.label || String(filters.primaryCountry)}
          </Text>
          <TouchableOpacity onPress={() => clearFilter('primaryCountry')}>
            <Icon name="close" type="antdesign" size={wp(3)} color="#FF6B35" />
          </TouchableOpacity>
        </View>,
      );
    }

    if (filters.salerOrgId) {
      // 尝试从选项中找到对应名称
      let orgName = '';
      const findOrgName = (options: SalesOrgOption[], value: number): string => {
        for (const opt of options) {
          if (opt.value === value) return opt.label;
          if (opt.children) {
            const found = findOrgName(opt.children, value);
            if (found) return found;
          }
        }
        return '';
      };
      orgName = findOrgName(salesOrgOptions, filters.salerOrgId) || String(filters.salerOrgId);
      chips.push(
        <View key="salerOrgId" className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 mr-2 mb-2">
          <Text className="text-primary text-xs mr-1">
            销售组织: {orgName}
          </Text>
          <TouchableOpacity onPress={() => clearFilter('salerOrgId')}>
            <Icon name="close" type="antdesign" size={wp(3)} color="#FF6B35" />
          </TouchableOpacity>
        </View>,
      );
    }

    if (filters.enableStatus) {
      const statusOption = EnableStatusOptions.find(opt => opt.value === filters.enableStatus);
      chips.push(
        <View key="enableStatus" className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 mr-2 mb-2">
          <Text className="text-primary text-xs mr-1">
            状态: {statusOption?.label || String(filters.enableStatus)}
          </Text>
          <TouchableOpacity onPress={() => clearFilter('enableStatus')}>
            <Icon name="close" type="antdesign" size={wp(3)} color="#FF6B35" />
          </TouchableOpacity>
        </View>,
      );
    }

    return chips;
  };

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
            <Text className="text-lg font-semibold text-text">筛选条件</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" type="antdesign" size={wp(6)} color="#666" />
            </TouchableOpacity>
          </View>

          {/* 筛选条件标签 */}
          {Object.keys(filters).length > 0 && (
            <View className="px-4 py-3 border-b border-gray-100">
              <Text className="text-sm text-textLight mb-2">已选条件:</Text>
              <View className="flex-row flex-wrap">
                {renderFilterChips()}
              </View>
            </View>
          )}

          {/* 筛选选项 */}
          <View className="p-4" style={{ maxHeight: '60%' }}>
            {/* 区域环境 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">区域环境</Text>
              <UnifiedPicker
                options={RegionOptions}
                value={filters.region}
                onValueChange={(value) => updateFilter('region', value)}
                placeholder="请选择区域环境"
              />
            </View>

            {/* 服务类型 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">服务类型</Text>
              <UnifiedPicker
                options={ServiceTypeOptions}
                value={filters.serviceType}
                onValueChange={(value) => updateFilter('serviceType', value)}
                placeholder="请选择服务类型"
              />
            </View>

            {/* 国家地区 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">国家地区</Text>
              <UnifiedPicker
                options={CountryOptions}
                value={filters.primaryCountry}
                onValueChange={(value) => updateFilter('primaryCountry', value)}
                placeholder="请选择国家地区"
              />
            </View>

            {/* 租户状态 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">租户状态</Text>
              <UnifiedPicker
                options={EnableStatusOptions}
                value={filters.enableStatus}
                onValueChange={(value) => updateFilter('enableStatus', value)}
                placeholder="请选择租户状态"
              />
            </View>

            {/* 销售组织 */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">销售组织</Text>
              {loadingSalesOrg ? (
                <View className="flex-row items-center justify-center py-3 bg-gray-50 rounded-lg">
                  <ActivityIndicator size="small" color="#FF6B35" />
                  <Text className="text-sm text-textLight ml-2">加载中...</Text>
                </View>
              ) : (
                <UnifiedPicker
                  options={salesOrgOptions}
                  value={filters.salerOrgId}
                  onValueChange={(value) => updateFilter('salerOrgId', value)}
                  placeholder="请选择销售组织"
                />
              )}
            </View>
          </View>

          {/* 底部按钮 */}
          <View className="flex-row p-4 border-t border-gray-100">
            <View className="flex-1 mr-3">
              <Button
                title="重置"
                onPress={handleReset}
                buttonStyle={{
                  backgroundColor: '#F5F5F5',
                  borderRadius: wp(2),
                  paddingVertical: wp(3),
                }}
                titleStyle={{ color: '#666' }}
              />
            </View>
            <View className="flex-1">
              <Button
                title="应用筛选"
                onPress={handleApply}
                buttonStyle={{
                  backgroundColor: '#FF6B35',
                  borderRadius: wp(2),
                  paddingVertical: wp(3),
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
