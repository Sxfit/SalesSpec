import { Icon } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../../theme';

interface ActionItem {
  icon: string;
  label: string;
  onPress?: () => void;
}

const ACTION_ITEMS: ActionItem[] = [
  { icon: 'phone-outline', label: '打电话' },
  { icon: 'email-outline', label: '发邮件' },
  { icon: 'share-variant', label: '转发' },
  { icon: 'bell-outline', label: '提醒' },
  { icon: 'dots-horizontal', label: '更多' },
];

interface BrandDetailActionBarProps {
  onActionPress?: (action: string) => void;
}

/**
 * 品牌详情底部操作栏组件
 */
function BrandDetailActionBar({ onActionPress }: BrandDetailActionBarProps) {
  return (
    <View className="flex-row items-center justify-between bg-white px-4 py-3 border-t border-border">
      {ACTION_ITEMS.map((action) => (
        <TouchableOpacity
          key={action.label}
          className="items-center flex-1"
          onPress={() => {
            action.onPress?.();
            onActionPress?.(action.label);
          }}
          activeOpacity={0.7}
        >
          <Icon
            name={action.icon}
            type="material-community"
            size={wp(5.5)}
            color={colors.textSecondary}
          />
          <Text className="mt-1 text-xs text-textSecondary">{action.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default memo(BrandDetailActionBar);
