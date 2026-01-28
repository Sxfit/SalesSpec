import { Icon } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';

interface SettingListItemProps {
  title: string;
  subtitle?: string;
  note?: string;
  onPress: () => void;
  isFirst?: boolean;
}

function SettingListItem({
  title,
  subtitle,
  note,
  onPress,
  isFirst,
}: SettingListItemProps) {
  return (
    <TouchableOpacity
      className={`flex-row items-center px-6 py-4 bg-white border-b border-borderLight ${isFirst ? 'border-t border-borderLight' : ''}`}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="flex-1 mr-4">
        <Text className="text-base text-text font-normal mb-1">{title}</Text>
        {!!subtitle && (
          <Text className="text-sm text-textSecondary mt-1">{subtitle}</Text>
        )}
        {!!note && (
          <Text className="text-xs text-textLight mt-1 leading-[18px]">{note}</Text>
        )}
      </View>
      <Icon
        name="chevron-right"
        type="material-community"
        size={wp(5)}
        color={colors.textLight}
      />
    </TouchableOpacity>
  );
}

export default memo(SettingListItem);
