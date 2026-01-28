import { useFocusEffect } from '@react-navigation/native';
import { useAtom, useAtomValue } from 'jotai';
import React, { Activity, memo, useCallback } from 'react'; // Activity 是 React 的原生组件
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import {
  brandEcologyFilterModalVisibleAtom,
  brandEcologyOptionsAtom,
  selectedBrandEcologyLabelsAtom,
} from '../state/list';
import BrandEcologyItem from './BrandEcologyItem';

/**
 * 品牌业态筛选弹窗组件
 */
function BrandEcologyModal({ onConfirm }: { onConfirm: () => void }) {
  const brandEcologyOptions = useAtomValue(brandEcologyOptionsAtom);
  const selectedBrandEcologyLabels = useAtomValue(selectedBrandEcologyLabelsAtom);
  const [brandEcologyFilterModalVisible, setBrandEcologyFilterModalVisible] = useAtom(
    brandEcologyFilterModalVisibleAtom,
  );

  const handleClose = useCallback(() => {
    setBrandEcologyFilterModalVisible(false);
  }, [setBrandEcologyFilterModalVisible]);

  // 页面失焦时关闭弹窗
  useFocusEffect(
    useCallback(() => {
      return () => {
        setBrandEcologyFilterModalVisible(false);
      };
    }, [setBrandEcologyFilterModalVisible]),
  );
  const handleConfirm = useCallback(() => {
    setBrandEcologyFilterModalVisible(false);
    onConfirm();
  }, [setBrandEcologyFilterModalVisible, onConfirm]);

  return (
    <Activity mode={brandEcologyFilterModalVisible ? 'visible' : 'hidden'}>
      <TouchableOpacity
        className="flex-1 items-center bg-black/50 absolute top-0 left-0 right-0 bottom-0 z-10"
        activeOpacity={1}
        onPress={handleClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          className="w-full"
        >
          <ScrollView className="px-4 pt-6 bg-white" showsVerticalScrollIndicator={false}>
            <Text className="text-base font-semibold text-text mb-4">
              品牌业态（可多选）
            </Text>
            <View className="flex-row flex-wrap">
              {brandEcologyOptions.map((option) => (
                <BrandEcologyItem key={option.toString()} option={option} />
              ))}
            </View>

            {selectedBrandEcologyLabels.length > 0 && (
              <View className="mt-4 p-3 bg-backgroundLight rounded-lg mb-4">
                <Text className="text-sm text-textLight mb-2">
                  已选择 {selectedBrandEcologyLabels.length} 项：
                </Text>
                <Text className="text-sm text-text">
                  {selectedBrandEcologyLabels.filter(Boolean).join('、')}
                </Text>
              </View>
            )}
          </ScrollView>
          <View className="flex-row items-center border-t border-border">
            <TouchableOpacity
              className="flex-1 bg-white py-3 rounded-bl-lg"
              onPress={handleClose}
              activeOpacity={0.7}
            >
              <Text className="text-center text-base text-text">取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-primary py-3 rounded-br-lg"
              onPress={handleConfirm}
              activeOpacity={0.7}
            >
              <Text className="text-center text-base text-white font-semibold">确定</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Activity>
  );
}

export default memo(BrandEcologyModal);
