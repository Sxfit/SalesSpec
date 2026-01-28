/**
 * 二维码显示组件
 * 使用 WebView 显示二维码（临时方案，后续可替换为 react-native-qrcode-svg）
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface QRCodeDisplayProps {
  /** 二维码内容 */
  value: string;
  /** 二维码尺寸（默认 200） */
  size?: number;
  /** 背景色（默认白色） */
  backgroundColor?: string;
  /** 前景色（默认黑色） */
  foregroundColor?: string;
}

/**
 * 二维码显示组件
 */
export default function QRCodeDisplay({
  value,
  size = 200,
  backgroundColor = '#FFFFFF',
  foregroundColor = '#000000',
}: QRCodeDisplayProps) {
  // 使用在线二维码生成服务（qrcode.tec-it.com）
  const qrCodeUrl = `https://qrcode.tec-it.com/API/QRCode?data=${encodeURIComponent(value)}&backcolor=${backgroundColor.replace('#', '')}&forecolor=${foregroundColor.replace('#', '')}&size=${size}`;

  // 或者使用 Google Charts API（备选方案）
  // const qrCodeUrl = `https://chart.googleapis.com/chart?chs=${size}x${size}&cht=qr&chl=${encodeURIComponent(value)}`;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <WebView
        source={{ uri: qrCodeUrl }}
        style={styles.webview}
        scalesPageToFit
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
