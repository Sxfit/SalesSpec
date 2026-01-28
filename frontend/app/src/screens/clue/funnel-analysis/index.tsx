/**
 * 销售漏斗分析页面
 * 展示销售流程各阶段的转化情况
 */

import { Icon } from '@rneui/themed';
import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { goBack, useAppNavigation } from '../../../navigation';
import { spacing } from '../../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * 漏斗阶段数据
 */
interface FunnelStage {
  id: string;
  stage: string;
  label: string;
  count: number;
  percentage: number; // 相对上一阶段的转化率
  width: number; // 宽度百分比
}

/**
 * 销售漏斗分析页面
 */
export default function FunnelAnalysisScreen() {
  const navigation = useAppNavigation();
  const [timeRange, setTimeRange] = useState('30days');
  const [storeFilter, setStoreFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // 模拟数据
  const funnelData: FunnelStage[] = [
    {
      id: '1',
      stage: 'STAGE 01',
      label: '新线索',
      count: 2480,
      percentage: 100,
      width: 100,
    },
    {
      id: '2',
      stage: 'STAGE 02',
      label: '已联系',
      count: 1785,
      percentage: 72,
      width: 90,
    },
    {
      id: '3',
      stage: 'STAGE 03',
      label: '面谈中',
      count: 802,
      percentage: 45,
      width: 80,
    },
    {
      id: '4',
      stage: 'STAGE 04',
      label: '合同发送',
      count: 256,
      percentage: 32,
      width: 70,
    },
    {
      id: '5',
      stage: 'CONVERTED',
      label: '已签约',
      count: 182,
      percentage: 71,
      width: 60,
    },
  ];

  const totalConversionRate = 7.34;
  const avgCycleDays = 12.5;

  // 配置导航栏
  const headerLeft = useMemo(
    () => () =>
      (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
          accessibilityLabel="返回"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color="#FFFFFF" />
        </TouchableOpacity>
      ),
    [],
  );

  const headerRight = useMemo(
    () => () =>
      (
        <TouchableOpacity
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="筛选"
          onPress={() => setShowFilters(!showFilters)}
          activeOpacity={0.7}
        >
          <Icon
            name="equalizer"
            type="material"
            size={wp(6)}
            color="#00F2FF"
          />
        </TouchableOpacity>
      ),
    [showFilters],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '销售漏斗分析',
      headerTitleAlign: 'center',
      headerTitleStyle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#FFFFFF',
      },
      headerStyle: {
        backgroundColor: 'transparent',
      },
      headerTransparent: true,
      headerLeft,
      headerRight,
    });
  }, [navigation, headerLeft, headerRight]);

  /**
   * 渲染漏斗阶段
   */
  const renderFunnelStage = (stage: FunnelStage, index: number) => {
    const isLast = index === funnelData.length - 1;
    const isFirst = index === 0;
    const neonBlue = '#00F2FF';
    const deepBg = '#0B1015';
    const containerWidth = SCREEN_WIDTH - spacing.md * 4;

    if (isLast) {
      // 最后一个阶段（已签约）- 特殊样式
      const stageWidth = (containerWidth * stage.width) / 100;
      return (
        <View key={stage.id} className="items-center mt-2">
          <View
            style={{
              width: stageWidth,
            }}
          >
            <LinearGradient
              colors={[neonBlue, `${neonBlue}66`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={{
                height: 96,
                borderRadius: 24,
                paddingVertical: spacing.lg,
                alignItems: 'center',
                justifyContent: 'center',
                borderTopWidth: 1,
                borderTopColor: 'rgba(255, 255, 255, 0.3)',
                shadowColor: neonBlue,
                shadowOffset: { width: 0, height: 15 },
                shadowOpacity: 0.5,
                shadowRadius: 20,
                elevation: 20,
              }}
            >
              <Text
                className="text-[10px] font-black uppercase tracking-widest"
                style={{ color: 'rgba(11, 16, 21, 0.6)' }}
              >
                {stage.stage}
              </Text>
              <Text
                className="text-3xl font-black"
                style={{ color: deepBg, marginTop: -4 }}
              >
                {stage.label}
              </Text>
              <Text
                className="text-2xl font-black"
                style={{ color: deepBg }}
              >
                {stage.count}
              </Text>
            </LinearGradient>
          </View>
        </View>
      );
    }

    // 普通漏斗阶段 - 使用梯形效果
    const opacity = 0.1 + (index * 0.1);
    const borderOpacity = 0.2 + (index * 0.1);
    const shadowOpacity = 0.2 + (index * 0.05);
    const stageWidth = (containerWidth * stage.width) / 100;
    const nextWidth = index < funnelData.length - 1 
      ? (containerWidth * funnelData[index + 1].width) / 100 
      : stageWidth;
    
    // 计算梯形的左右偏移量（实现梯形效果）
    const widthDiff = (stageWidth - nextWidth) / 2;
    const leftOffset = widthDiff;
    const rightOffset = widthDiff;

    return (
      <View key={stage.id} className="items-center">
        <View
          style={{
            width: stageWidth,
            marginLeft: leftOffset,
            marginRight: rightOffset,
          }}
        >
          <LinearGradient
            colors={[
              `rgba(0, 242, 255, ${opacity * 2})`,
              `rgba(0, 242, 255, ${opacity})`,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              height: 80,
              borderTopLeftRadius: 0,
              borderTopRightRadius: 0,
              borderBottomLeftRadius: 12,
              borderBottomRightRadius: 12,
              paddingHorizontal: spacing.xl,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTopWidth: 1,
              borderTopColor: `rgba(0, 242, 255, ${borderOpacity})`,
              shadowColor: neonBlue,
              shadowOffset: { width: 0, height: -10 },
              shadowOpacity: shadowOpacity,
              shadowRadius: 20 + index * 10,
              elevation: 10 + index * 5,
            }}
          >
            <View className="flex-col">
              <Text
                className="text-[10px] font-black uppercase tracking-tighter"
                style={{ color: `rgba(0, 242, 255, ${0.6 + index * 0.2})` }}
              >
                {stage.stage}
              </Text>
              <Text className="text-lg font-bold text-white">
                {stage.label}
              </Text>
            </View>
            <View className="flex-col items-end">
              <Text className="text-2xl font-black text-white">
                {stage.count.toLocaleString()}
              </Text>
              {isFirst && (
                <Text className="text-[10px] text-white/50">基准 100%</Text>
              )}
            </View>
          </LinearGradient>
        </View>
        {!isLast && (
          <View className="flex-row items-center gap-2 py-1">
            <View
              style={{
                width: 32,
                height: 1,
              }}
            >
              <LinearGradient
                colors={['transparent', 'rgba(255, 255, 255, 0.2)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </View>
            <View
              className="px-2 py-0.5 rounded border"
              style={{
                backgroundColor: 'rgba(0, 242, 255, 0.1)',
                borderColor: 'rgba(0, 242, 255, 0.2)',
              }}
            >
              <Text
                className="text-[10px] font-bold"
                style={{ color: neonBlue }}
              >
                转化率 {funnelData[index + 1].percentage}%
              </Text>
            </View>
            <View
              style={{
                width: 32,
                height: 1,
              }}
            >
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.2)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View className="flex-1" style={{ backgroundColor: '#0B1015' }}>
      <LinearGradient
        colors={['#0B1015', '#0B1015']}
        style={{ flex: 1 }}
      >
        {/* 背景光效 */}
        <View
          className="absolute"
          style={{
            top: '-10%',
            left: '-20%',
            width: 300,
            height: 300,
            backgroundColor: 'rgba(0, 242, 255, 0.1)',
            borderRadius: 150,
          }}
        />
        <View
          className="absolute"
          style={{
            bottom: '20%',
            right: '-20%',
            width: 300,
            height: 300,
            backgroundColor: 'rgba(112, 0, 255, 0.1)',
            borderRadius: 150,
          }}
        />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: spacing.md,
            paddingBottom: spacing.xxl * 2,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* 筛选器 */}
          <View className="flex-row gap-3 px-2 py-4">
            <TouchableOpacity
              className="flex-row h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 active:scale-95"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.1)',
              }}
              activeOpacity={0.8}
            >
              <Icon
                name="calendar-today"
                type="material"
                size={20}
                color="#00F2FF"
              />
              <Text className="text-sm font-bold text-white">过去 30 天</Text>
              <Icon
                name="expand-more"
                type="material"
                size={18}
                color="#666666"
              />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 active:scale-95"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.1)',
              }}
              activeOpacity={0.8}
            >
              <Icon
                name="storefront"
                type="material"
                size={20}
                color="#00F2FF"
              />
              <Text className="text-sm font-bold text-white">所有门店</Text>
              <Icon
                name="expand-more"
                type="material"
                size={18}
                color="#666666"
              />
            </TouchableOpacity>
          </View>

          {/* 漏斗可视化 */}
          <View className="flex-col items-center space-y-2 mt-4">
            {funnelData.map((stage, index) => renderFunnelStage(stage, index))}
          </View>

          {/* 总转化率卡片 */}
          <View
            className="rounded-3xl p-6 relative overflow-hidden mt-12"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.1)',
            }}
          >
            <View
              className="absolute"
              style={{
                right: -32,
                top: -32,
                width: 128,
                height: 128,
                backgroundColor: 'rgba(0, 242, 255, 0.1)',
                borderRadius: 64,
              }}
            />
            <View className="flex-row justify-between items-start mb-6">
              <View>
                <Text
                  className="text-[10px] font-black uppercase tracking-widest mb-1"
                  style={{ color: 'rgba(255, 255, 255, 0.5)' }}
                >
                  总转化率 (线索-签约)
                </Text>
                <View className="flex-row items-end gap-2">
                  <Text className="text-4xl font-black tracking-tighter text-white">
                    {totalConversionRate}%
                  </Text>
                  <View className="flex-row items-center pb-1">
                    <Icon
                      name="trending-up"
                      type="material"
                      size={18}
                      color="#00F2FF"
                    />
                    <Text
                      className="text-xs font-bold ml-1"
                      style={{ color: '#00F2FF' }}
                    >
                      +1.2%
                    </Text>
                  </View>
                </View>
              </View>
              <View
                className="w-12 h-12 rounded-2xl items-center justify-center"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                }}
              >
                <Icon
                  name="insights"
                  type="material"
                  size={24}
                  color="#00F2FF"
                />
              </View>
            </View>

            <View className="space-y-4">
              <View className="flex-row justify-between">
                <Text className="text-[11px] font-bold" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  平均成交周期
                </Text>
                <Text className="text-[11px] font-bold" style={{ color: '#00F2FF' }}>
                  {avgCycleDays} 天
                </Text>
              </View>
              <View
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                <LinearGradient
                  colors={['#00F2FF', '#7000FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    height: '100%',
                    width: '34%',
                    borderRadius: 6,
                  }}
                />
              </View>
            </View>

            <View className="mt-4 flex-row justify-center">
              <View className="flex-row items-center gap-1">
                <Icon
                  name="touch-app"
                  type="material"
                  size={14}
                  color="rgba(255, 255, 255, 0.2)"
                />
                <Text
                  className="text-[10px]"
                  style={{ color: 'rgba(255, 255, 255, 0.2)' }}
                >
                  点击查看详细漏斗分析报告
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}
