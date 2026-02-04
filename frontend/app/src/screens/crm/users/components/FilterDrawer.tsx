/**
 * 筛选抽屉组件
 * 提供高级筛选功能：姓名、手机号、邮箱
 */
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button, Modal } from '@ant-design/react-native';
import { useMemoizedFn } from 'ahooks';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { Icon } from '@rneui/themed';
import { colors } from '../../../theme';

interface FilterParams {
  keyword?: string;
  name?: string;
  mobile?: string;
  email?: string;
}

interface FilterDrawerProps {
  visible: boolean;
  filters: FilterParams;
  onClose: () => void;
  onApply: (filters: FilterParams) => void;
  onReset: () => void;
}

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
   * 渲染输入框筛选项
   */
  const renderInputFilterItem = (
    label: string,
    value: string | undefined,
    onChangeText: (text: string) => void,
    placeholder: string,
  ) => (
    <View key={label} className="py-3 border-b border-gray-100 px-4">
      <Text className="text-sm text-gray-600 mb-2">{label}</Text>
      <TouchableOpacity
        className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
        onPress={() => {}}
        activeOpacity={0.7}
      >
        <Text
          className={`text-base flex-1 ${value ? 'text-gray-800' : 'text-gray-400'}`}
        >
          {value || placeholder}
        </Text>
      </TouchableOpacity>
    </View>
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
        {/* 姓名 */}
        <View className="py-3 border-b border-gray-100 px-4">
          <Text className="text-sm text-gray-600 mb-2">姓名</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base flex-1 ${localFilters.name ? 'text-gray-800' : 'text-gray-400'}`}
            >
              {localFilters.name || '支持模糊搜索'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 手机号 */}
        <View className="py-3 border-b border-gray-100 px-4">
          <Text className="text-sm text-gray-600 mb-2">手机号</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base flex-1 ${localFilters.mobile ? 'text-gray-800' : 'text-gray-400'}`}
            >
              {localFilters.mobile || '精确匹配'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 邮箱 */}
        <View className="py-3 px-4">
          <Text className="text-sm text-gray-600 mb-2">邮箱</Text>
          <TouchableOpacity
            className="border border-gray-200 rounded-lg px-3 py-2 flex-row justify-between items-center bg-gray-50"
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Text
              className={`text-base flex-1 ${localFilters.email ? 'text-gray-800' : 'text-gray-400'}`}
            >
              {localFilters.email || '支持模糊搜索'}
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
    </Modal>
  );
}
