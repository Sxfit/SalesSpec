/**
 * 确认对话框组件
 * 用于在提交前确认用户操作
 */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../theme';
import { UnifiedModal } from './UnifiedModal';

export interface ConfirmDialogProps {
  /** 是否显示对话框 */
  visible: boolean;
  /** 对话框标题 */
  title?: string;
  /** 对话框内容 */
  message: string;
  /** 确认按钮文本 */
  confirmText?: string;
  /** 取消按钮文本 */
  cancelText?: string;
  /** 确认回调 */
  onConfirm: () => void;
  /** 取消回调 */
  onCancel: () => void;
}

/**
 * 确认对话框组件
 */
export function ConfirmDialog({
  visible,
  title = '确认提交',
  message,
  confirmText = '确认',
  cancelText = '取消',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <UnifiedModal
      visible={visible}
      position="center"
      onClose={onCancel}
      closeOnBackdropPress={true}
    >
      <View
        style={{
          backgroundColor: 'white',
          borderRadius: wp(4),
          padding: wp(5),
          width: wp(80),
          maxWidth: 400,
          // height: wp(80),

        }}
      >
        {/* 标题 */}
        <Text
          style={{
            fontSize: wp(4.5),
            fontWeight: '600',
            color: colors.text,
            marginBottom: wp(3),
            textAlign: 'center',
          }}
        >
          {title}
        </Text>

        {/* 内容 */}
        <Text
          style={{
            fontSize: wp(3.5),
            color: colors.textLight,
            marginBottom: wp(5),
            textAlign: 'center',
            lineHeight: wp(5),
          }}
        >
          {message}
        </Text>

        {/* 按钮 */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: wp(3),
          }}
        >
          <TouchableOpacity
            onPress={onCancel}
            style={{
              flex: 1,
              paddingVertical: wp(3),
              paddingHorizontal: wp(4),
              borderRadius: wp(2),
              backgroundColor: colors.backgroundLight,
              alignItems: 'center',
            }}
            activeOpacity={0.7}
          >
            <Text
              style={{
                fontSize: wp(3.5),
                color: colors.text,
                fontWeight: '500',
              }}
            >
              {cancelText}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onConfirm}
            style={{
              flex: 1,
              paddingVertical: wp(3),
              paddingHorizontal: wp(4),
              borderRadius: wp(2),
              backgroundColor: colors.primary,
              alignItems: 'center',
            }}
            activeOpacity={0.7}
          >
            <Text
              style={{
                fontSize: wp(3.5),
                color: colors.white,
                fontWeight: '500',
              }}
            >
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </UnifiedModal>
  );
}

