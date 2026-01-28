import React, { memo, useMemo } from 'react';
import { Dimensions, Text, View } from 'react-native';
import { useMMKVString } from 'react-native-mmkv';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { STORAGE_KEYS, userStorage } from '../../utils/mmkv';

interface WatermarkProps {
  /**
   * 自定义水印文本，如果不提供则使用用户名和用户编号
   */
  text?: string;
  /**
   * 水印透明度，默认 0.08
   */
  opacity?: number;
}

/**
 * 水印组件
 * 在页面上显示用户信息水印，用于防截屏或标识
 */
function Watermark({ text, opacity = 0.08 }: WatermarkProps) {
  const { width, height } = Dimensions.get('window');

  const [username] = useMMKVString(STORAGE_KEYS.USER_NAME, userStorage);
  const [code] = useMMKVString(STORAGE_KEYS.USER_CODE, userStorage);

  const watermarkText = useMemo(() => {
    if (text) return text;
    const userName = username || '用户';
    const no = code || '';
    return code ? `${userName} ${no}` : userName;
  }, [text, username, code]);

  const watermarkCount = useMemo(() => {
    const cols = Math.ceil(width / 120) + 1;
    const rows = Math.ceil(height / 80) + 1;
    return Math.max(cols * rows, 12);
  }, [width, height]);

  const watermarkItems = useMemo(
    () => Array.from({ length: Math.min(watermarkCount, 30) }, (_, i) => i),
    [watermarkCount],
  );

  return (
    <View
      className="absolute inset-0"
      style={{
        zIndex: 1,
        opacity,
        overflow: 'hidden',
      }}
      pointerEvents="none"
    >
      <View
        className="flex-row flex-wrap justify-evenly items-start"
        style={{ paddingTop: wp(20), paddingHorizontal: wp(2) }}
      >
        {watermarkItems.map((index) => (
          <Text
            key={index}
            className="text-lg font-bold text-text"
            style={{
              transform: [{ rotate: '-30deg' }],
              marginRight: wp(5),
              marginBottom: wp(20),
            }}
          >
            {watermarkText}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default memo(Watermark);
