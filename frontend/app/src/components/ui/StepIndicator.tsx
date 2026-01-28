/**
 * 步骤指示器组件
 * 用于展示多步骤流程的进度
 */
import React, { useRef } from 'react';
import { ScrollView, Text, View } from 'react-native';

interface Step {
  key: string;
  label: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  scrollEnabled?: boolean;
}

/**
 * 步骤指示器
 * 显示多步骤流程的进度和当前状态
 */
const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  scrollEnabled = true,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  // 自动滚动到当前步骤
  React.useEffect(() => {
    if (scrollEnabled && scrollViewRef.current) {
      // 计算每个步骤的宽度（步骤圆圈 + 标签 + 连接线）
      // 估算：圆圈32px + 间距8px + 标签宽度 + 连接线
      const stepWidth = 120; // 估算每个步骤的宽度
      const scrollToX = Math.max(0, currentStep * stepWidth - 50); // 减去一些padding让当前步骤不在最边缘

      scrollViewRef.current.scrollTo({
        x: scrollToX,
        y: 0,
        animated: true,
      });
    }
  }, [currentStep, scrollEnabled]);

  return (
    <View className="bg-white px-2 py-4 border-b border-gray-100">
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={scrollEnabled}
        contentContainerStyle={{
          paddingHorizontal: 12,
          minWidth: '100%',
        }}
      >
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <View key={step.key} className="flex-row items-center">
              <View className="flex-row items-center">
                {/* 步骤圆圈 */}
                <View
                  className={`w-8 h-8 rounded-full items-center justify-center ${
                    isActive ? 'bg-primary' : isCompleted ? 'bg-success' : 'bg-gray-200'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      isActive || isCompleted ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {index + 1}
                  </Text>
                </View>

                {/* 步骤标签 */}
                <Text
                  className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-gray-500'
                  }`}
                  numberOfLines={1}
                >
                  {step.label}
                </Text>
              </View>

              {/* 连接线 */}
              {!isLast && (
                <View
                  className={`w-8 h-0.5 mx-2 ${isCompleted ? 'bg-success' : 'bg-gray-200'}`}
                />
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default StepIndicator;