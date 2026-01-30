/**
 * 发票文件列表组件
 * 对齐PC端：文件列表展示和下载逻辑（第379-419行）
 */

import { Icon } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../../../theme';
import { showToast } from '../../../../../utils/toast';
import type { InvoiceFile } from '../types';

interface InvoiceFileListProps {
  files: InvoiceFile[];
  invoiceMethod?: string; // 开票方式，用于决定标题文本
}

/**
 * 发票文件列表组件
 * 显示多个外部发票文件，支持点击下载
 */
export default function InvoiceFileList({ files, invoiceMethod }: InvoiceFileListProps) {
  /**
   * 处理文件下载
   * 对齐PC端：handleFileDownload 函数（第168-181行）
   */
  const handleDownload = React.useCallback(async (url: string, name: string) => {
    if (!url) {
      showToast('文件下载地址不存在');
      return;
    }

    // try {
    //   // 使用 React Native 的 Linking API 打开链接
    //   const { Linking } = await import('react-native');
    //   const canOpen = await Linking.canOpenURL(url);

    //   if (canOpen) {
    //     await Linking.openURL(url);
    //   } else {
    //     showToast('无法打开该链接');
    //   }
    // } catch (error) {
    //   logger.error('打开链接失败', error);
    //   showToast('打开链接失败');
    // }

    console.log('url', url);
    ReactNativeBlobUtil.config({
      // add this option that makes response data to be stored as a file,
      // this is much more performant.
      fileCache: true,
    })
      .fetch('GET', url, {
        // some headers ..
      })
      .then(res => {
        showToast('文件保存成功');
        // the temp file path
        console.log('The file saved to ', res.path());
      })
      .catch(error => {
        showToast('文件保存失败');
        console.log('error', error);
      });
  }, []);

  if (!files || files.length === 0) {
    return null;
  }

  const labelTitle = invoiceMethod === 'external' ? '外部发票文件' : '发票文件 URL';

  return (
    <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
      {/* 标题 */}
      <View className="flex-row items-center mb-4">
        <View className="w-1 h-5 bg-primary mr-2 rounded" />
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-lg font-semibold text-text">{labelTitle}</Text>
            <Text className="text-sm text-textLight ml-2">（点击文件名下载）</Text>
          </View>
        </View>
      </View>

      {/* 文件列表 */}
      {files.map((file) => (
        <TouchableOpacity
          key={file.url || file.name}
          onPress={() => handleDownload(file.url, file.name)}
          className="flex-row items-center py-3 border-b border-gray-100 last:border-b-0"
          activeOpacity={0.7}
        >
          <Icon name="file-download-outline" type="material-community" size={wp(5)} color={colors.primary} />
          <Text className="text-sm text-primary ml-3 flex-1" numberOfLines={1}>
            {file.name || '文件'}
          </Text>
          <Icon name="chevron-right" type="material-community" size={wp(4)} color={colors.textLight} />
        </TouchableOpacity>
      ))}
    </View>
  );
}
