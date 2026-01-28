import { Icon } from '@rneui/themed';
import { useAtom, useAtomValue } from 'jotai';
import React, { memo, useCallback, useMemo } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../../theme';
import { brandEcologyFilterModalVisibleAtom, selectedBrandEcologyLabelsAtom } from '../state/list';


/**
 * 品牌业态筛选按钮组件
 */
function BrandEcologyFilterButton() {
  const [brandEcologyFilterModalVisible, setBrandEcologyFilterModalVisible] = useAtom(
    brandEcologyFilterModalVisibleAtom,
  );
  const handlePress = useCallback(() => {
    setBrandEcologyFilterModalVisible(!brandEcologyFilterModalVisible);
  }, [brandEcologyFilterModalVisible, setBrandEcologyFilterModalVisible]);
  const selectedBrandEcologyLabels = useAtomValue(selectedBrandEcologyLabelsAtom);
  const hasSelected = useMemo(
    () => selectedBrandEcologyLabels.length > 0,
    [selectedBrandEcologyLabels],
  );
  return (
    <View style={{ height: wp(8) }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          className={`flex-row items-center bg-white px-3 h-7 rounded-full mr-2 mb-2 shadow-sm ${hasSelected ? 'border border-primary' : ''
            }`}
          onPress={handlePress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="品牌业态"
          accessibilityState={{ selected: hasSelected }}
        >
          <Text
            className={`text-sm mr-1 ${hasSelected ? 'text-primary font-semibold' : 'text-text'
              }`}
          >
            品牌业态
          </Text>
          <Icon
            name={brandEcologyFilterModalVisible ? 'chevron-up' : 'chevron-down'}
            type="material-community"
            size={wp(3.5)}
            color={hasSelected ? colors.primary : colors.text}
          />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export default memo(BrandEcologyFilterButton);
