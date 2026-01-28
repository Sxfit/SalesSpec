
import { Icon, SearchBar } from '@rneui/themed';
import { useAtom, useSetAtom } from 'jotai';
import React, { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../../theme';
import { brandEcologyFilterModalVisibleAtom, searchTextAtom } from '../state/list';

interface BrandSearchAndActionBarProps {
  onSearchChange: () => void;
  openRightDrawer: () => void;
}

function BrandSearchAndActionBar({ onSearchChange, openRightDrawer }: BrandSearchAndActionBarProps) {
  const [searchText, setSearchText] = useAtom(searchTextAtom);
  const setBrandEcologyFilterModalVisible = useSetAtom(
    brandEcologyFilterModalVisibleAtom,
  );
  return (
    <View className="flex-row items-center px-4">
      <SearchBar
        placeholderTextColor={colors.textLight}
        containerStyle={{ flex: 1 }}
        inputContainerStyle={{
          borderRadius: wp(15),
          backgroundColor: colors.white,
        }}
        round
        value={searchText}
        placeholder="搜索"
        onFocus={() => setBrandEcologyFilterModalVisible(false)}
        onChangeText={setSearchText}
        onClear={() => {
          setSearchText('');
          debugger;
        }}
        // 关闭内部的 clear 按钮，避免库内部调用未初始化的 ref 导致报错
        // clearIcon={false}
        enterKeyHint="search"
        onSubmitEditing={onSearchChange}
      />
      <View className="flex-row items-center">
        <TouchableOpacity
          className="px-2 py-2 bg-white rounded-full ml-3"
          // onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          activeOpacity={0.7}
          onPress={openRightDrawer}
          accessibilityRole="button"
          accessibilityLabel="筛选"
        >
          <Icon
            name="filter-outline"
            type="material-community"
            size={wp(5.5)}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default memo(BrandSearchAndActionBar);
