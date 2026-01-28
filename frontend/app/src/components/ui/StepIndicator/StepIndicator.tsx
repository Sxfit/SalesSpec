/**
 * StepIndicator - 步骤指示器组件
 * 用于多步骤表单显示当前步骤
 */

import { Icon } from '@rneui/themed';
import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';
import { cn } from '../../../utils/styles';

export interface Step {
  /** 步骤的唯一标识 */
  key: string;
  /** 步骤显示文本 */
  label: string;
}

export interface StepIndicatorProps {
  /** 步骤列表 */
  steps: Step[];
  /** 当前步骤索引（从0开始） */
  currentStep: number;
  /** 容器样式 */
  containerStyle?: ViewStyle;
  /** 是否显示底部边框 */
  showBorder?: boolean;
}

/**
 * StepIndicator组件
 */
export function StepIndicator({
  steps,
  currentStep,
  containerStyle,
  showBorder = true,
}: StepIndicatorProps) {
  return (
    <View
      className={cn(
        'bg-white px-4 py-4',
        showBorder && 'border-b border-gray-100',
      )}
      style={containerStyle}
    >
      <View className="flex-row items-center justify-between">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.key}>
              <View className="flex-1 items-center">
                {/* 步骤圆圈 */}
                <View
                  className={cn(
                    'w-8 h-8 rounded-full items-center justify-center',
                    isActive
                      ? 'bg-primary'
                      : isCompleted
                        ? 'bg-success'
                        : 'bg-backgroundLight',
                  )}
                >
                  {isCompleted ? (
                    <Icon
                      name="check"
                      type="antdesign"
                      size={wp(4)}
                      color={colors.white}
                    />
                  ) : (
                    <Text
                      className={cn(
                        'text-sm font-medium',
                        isActive ? 'text-white' : 'text-textLight',
                      )}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>
                {/* 步骤标签 */}
                <Text
                  className={cn(
                    'text-xs mt-1 text-center',
                    isActive ? 'text-primary font-medium' : 'text-textLight',
                  )}
                  numberOfLines={1}
                >
                  {step.label}
                </Text>
              </View>
              {/* 连接线 */}
              {!isLast && (
                <View
                  className={cn(
                    'flex-1 h-0.5 mx-2',
                    isCompleted ? 'bg-success' : 'bg-gray-200',
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

