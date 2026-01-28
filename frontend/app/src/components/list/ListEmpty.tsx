import { Icon } from '@rneui/themed';
import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../theme';

interface ListEmptyProps {
  searchText?: string;
  isLoading: boolean;
  emptyText?: string;
  searchEmptyText?: string;
  icon?: string;
}

/**
 * 列表空状态组件
 * 显示无数据提示
 */
function ListEmpty({
  searchText = '',
  isLoading,
  emptyText = '暂无数据',
  searchEmptyText = '未找到相关内容',
  icon = 'file-document-outline',
}: ListEmptyProps) {
  if (isLoading) return null;

  return (
    <View className="items-center justify-center py-20">
      <Icon
        name={icon}
        type="material-community"
        size={wp(15)}
        color={colors.textLight}
      />
      <Text className="mt-4 text-base text-textLight">
        {searchText ? searchEmptyText : emptyText}
      </Text>
    </View>
  );
}

export default memo(ListEmpty);
