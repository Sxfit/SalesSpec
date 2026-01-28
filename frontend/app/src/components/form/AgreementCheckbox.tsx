import { CheckBox } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../theme';

interface AgreementCheckboxProps {
  checked: boolean;
  onToggle: (checked: boolean) => void;
  onLinkPress?: (type: 'use' | 'private') => void;
  protocolURL?: string;
}

export function AgreementCheckbox({
  checked,
  onToggle,
  onLinkPress,
  protocolURL: _protocolURL,
}: AgreementCheckboxProps) {
  const handleLinkPress = (type: 'use' | 'private') => {
    if (onLinkPress) {
      onLinkPress(type);
    }
  };

  return (
    <View className="flex-row items-center mt-6 mb-4  justify-start w-full">
      <CheckBox
        size={wp(5)}
        checked={checked}
        onPress={() => onToggle(!checked)}
        checkedColor={colors.primary}
        uncheckedColor={colors.textLight}
        checkedIcon="dot-circle-o"
        uncheckedIcon="circle-o"
      />
      <View className="flex-1 flex-row flex-wrap">
        <Text className="text-sm text-text">登录即表示您同意纷享销客</Text>
        <TouchableOpacity onPress={() => handleLinkPress('use')}>
          <Text className="text-sm text-primary">《服务协议》</Text>
        </TouchableOpacity>
        <Text className="text-sm text-text">及</Text>
        <TouchableOpacity onPress={() => handleLinkPress('private')}>
          <Text className="text-sm text-primary">《隐私政策》</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
