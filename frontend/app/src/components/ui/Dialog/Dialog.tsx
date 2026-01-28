/**
 * Dialog - 对话框组件
 * 用于显示模态对话框
 */

import React from 'react';
import { Modal, View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Icon } from '@rneui/themed';
import { colors, spacing, borderRadius } from '../../../theme';
import { cn } from '../../../utils/styles';
import { Button } from '../Button';

/**
 * 对话框按钮配置
 */
export interface DialogButton {
  /** 按钮文本 */
  text: string;
  /** 按钮样式 */
  style?: 'default' | 'primary' | 'danger';
  /** 点击回调 */
  onPress: () => void;
}

/**
 * 对话框组件属性
 */
export interface DialogProps {
  /** 是否显示 */
  visible: boolean;
  /** 对话框标题 */
  title?: string;
  /** 对话框内容 */
  message?: string;
  /** 自定义内容 */
  children?: React.ReactNode;
  /** 按钮配置 */
  buttons?: DialogButton[];
  /** 是否显示关闭按钮 */
  showCloseButton?: boolean;
  /** 关闭回调 */
  onClose?: () => void;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 标题样式 */
  titleStyle?: TextStyle;
  /** 内容样式 */
  messageStyle?: TextStyle;
  /** 测试 ID */
  testID?: string;
}

/**
 * Dialog 组件
 */
export function Dialog({
  visible,
  title,
  message,
  children,
  buttons,
  showCloseButton = true,
  onClose,
  containerStyle,
  titleStyle,
  messageStyle,
  testID,
}: DialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      testID={testID}
    >
      <View
        className="flex-1 items-center justify-center bg-black/50"
        style={{ padding: spacing.xl }}
      >
        <View
          className="bg-white rounded-xl p-6 w-full max-w-sm"
          style={[
            {
              borderRadius: borderRadius.xl,
              ...containerStyle,
            },
          ]}
        >
          {/* 标题栏 */}
          {(title || showCloseButton) && (
            <View className="flex-row items-center justify-between mb-4">
              {title && (
                <Text
                  className="text-lg font-semibold text-text flex-1"
                  style={titleStyle}
                >
                  {title}
                </Text>
              )}
              {showCloseButton && (
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityRole="button"
                  accessibilityLabel="关闭"
                >
                  <Icon
                    name="close"
                    type="material-community"
                    size={24}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* 内容区域 */}
          {message && (
            <Text
              className="text-base text-textSecondary mb-4"
              style={messageStyle}
            >
              {message}
            </Text>
          )}
          {children && <View className="mb-4">{children}</View>}

          {/* 按钮区域 */}
          {buttons && buttons.length > 0 && (
            <View className="flex-row justify-end gap-2 mt-4">
              {buttons.map((button, index) => (
                <Button
                  key={index}
                  title={button.text}
                  variant={button.style === 'danger' ? 'solid' : button.style === 'primary' ? 'solid' : 'outlined'}
                  color={button.style === 'danger' ? 'error' : button.style === 'primary' ? 'primary' : 'secondary'}
                  size="medium"
                  onPress={button.onPress}
                />
              ))}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default Dialog;
