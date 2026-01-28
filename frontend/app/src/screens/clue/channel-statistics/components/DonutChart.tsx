/**
 * 饼图组件（Donut Chart）
 * 用于展示渠道占比等数据
 */

import React from 'react';
import { View, Text } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { colors } from '../../../../theme';

interface DonutChartData {
  label: string;
  value: number; // 百分比值
  color: string;
}

interface DonutChartProps {
  /** 数据 */
  data: DonutChartData[];
  /** 图表大小 */
  size?: number;
  /** 内圆半径（相对于外圆） */
  innerRadiusRatio?: number;
  /** 中心显示文本 */
  centerText?: string;
}

/**
 * 饼图组件
 */
export default function DonutChart({
  data,
  size = 200,
  innerRadiusRatio = 0.6,
  centerText,
}: DonutChartProps) {
  const radius = size / 2;
  const innerRadius = radius * innerRadiusRatio;
  const centerX = size / 2;
  const centerY = size / 2;

  /**
   * 计算路径
   */
  const calculatePath = (
    startAngle: number,
    endAngle: number,
    outerRadius: number,
    innerRadius: number,
  ): string => {
    const startX = centerX + outerRadius * Math.cos((startAngle * Math.PI) / 180);
    const startY = centerY + outerRadius * Math.sin((startAngle * Math.PI) / 180);
    const endX = centerX + outerRadius * Math.cos((endAngle * Math.PI) / 180);
    const endY = centerY + outerRadius * Math.sin((endAngle * Math.PI) / 180);

    const innerStartX = centerX + innerRadius * Math.cos((startAngle * Math.PI) / 180);
    const innerStartY = centerY + innerRadius * Math.sin((startAngle * Math.PI) / 180);
    const innerEndX = centerX + innerRadius * Math.cos((endAngle * Math.PI) / 180);
    const innerEndY = centerY + innerRadius * Math.sin((endAngle * Math.PI) / 180);

    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return [
      `M ${startX} ${startY}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
      `L ${innerEndX} ${innerEndY}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStartX} ${innerStartY}`,
      'Z',
    ].join(' ');
  };

  /**
   * 生成扇形路径
   */
  const generatePaths = () => {
    let currentAngle = -90; // 从顶部开始
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return data.map((item, index) => {
      const angle = (item.value / total) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      currentAngle = endAngle;

      return {
        path: calculatePath(startAngle, endAngle, radius, innerRadius),
        color: item.color,
        key: `segment-${index}`,
      };
    });
  };

  const paths = generatePaths();
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G>
          {paths.map((segment) => (
            <Path
              key={segment.key}
              d={segment.path}
              fill={segment.color}
            />
          ))}
        </G>
      </Svg>
      <View
        className="absolute items-center justify-center"
        style={{
          width: innerRadius * 2,
          height: innerRadius * 2,
          borderRadius: innerRadius,
          backgroundColor: colors.white,
          left: (size - innerRadius * 2) / 2,
          top: (size - innerRadius * 2) / 2,
        }}
      >
        <Text className="text-2xl font-bold text-text">
          {centerText || `${Math.round(total)}%`}
        </Text>
      </View>
    </View>
  );
}
