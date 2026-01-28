import { Icon } from '@rneui/themed';
import React, { memo, ReactNode } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../theme';

interface FilterSectionProps {
  title: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/**
 * 筛选区块组件
 * 可折叠的筛选区块，用于筛选抽屉或筛选面板
 */
function FilterSection({
  title,
  isExpanded,
  onToggle,
  children,
}: FilterSectionProps) {
  return (
    <View className="px-4 py-3 border-b border-borderLight">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-base font-medium text-text">{title}</Text>
        <TouchableOpacity className="p-2" onPress={onToggle} activeOpacity={0.7}>
          <Icon
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
        </TouchableOpacity>
      </View>
      {isExpanded && children}
    </View>
  );
}

export default memo(FilterSection);
