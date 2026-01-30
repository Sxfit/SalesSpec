/**
 * 机会详情页面
 * 当前无后端接口时展示空态；支持加载失败重试
 */
import { useRoute } from '@react-navigation/native';
import { Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { getOpportunityDetail, type Opportunity } from '@/api/opportunity';
import GradientScreenContainer from '@/components/GradientScreenContainer';
import { goBack, useAppNavigation } from '@/navigation';
import { colors } from '@/theme';
import { logger } from '@/utils/logger';
import { showToast } from '@/utils/toast';

interface RouteParams {
  opportunityId?: string | number;
  id?: string | number;
}

function InfoRow({ label, value }: { label: string; value: string | number | undefined | null }) {
  const v = value !== undefined && value !== null ? String(value) : '—';
  return (
    <View className="flex-row items-start mb-3">
      <Text className="text-sm text-textLight w-24 flex-shrink-0">{label}</Text>
      <Text className="text-sm text-text flex-1">{v}</Text>
    </View>
  );
}

export default function OpportunityDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as RouteParams | undefined;
  const opportunityId =
    params?.opportunityId != null
      ? String(params.opportunityId)
      : params?.id != null
        ? String(params.id)
        : undefined;

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailError, setDetailError] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!opportunityId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setDetailError(false);
    try {
      const res = await getOpportunityDetail(String(opportunityId));
      setOpportunity(res ?? null);
    } catch (error) {
      logger.error('获取机会详情失败:', error);
      showToast('获取机会详情失败');
      setDetailError(true);
    } finally {
      setLoading(false);
    }
  }, [opportunityId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const retryDetail = useCallback(() => {
    setDetailError(false);
    fetchDetail();
  }, [fetchDetail]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity
          onPress={goBack}
          style={{ marginLeft: wp(-1) }}
          accessibilityRole="button"
        >
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
      headerTitle: '机会详情',
    });
  }, [navigation]);

  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">加载中…</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!opportunity) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-4">
          {detailError ? (
            <>
              <Text className="text-base text-textLight mb-4">加载失败，点击重试</Text>
              <TouchableOpacity
                onPress={retryDetail}
                className="py-3 px-4 rounded-lg bg-primary"
                activeOpacity={0.7}
              >
                <Text className="text-white">重试</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text className="text-textLight">暂无数据</Text>
          )}
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: wp(4), paddingBottom: wp(8) }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>
          <InfoRow label="机会名称" value={opportunity.opportunityName} />
          <InfoRow label="客户" value={opportunity.customerName} />
          <InfoRow label="金额" value={opportunity.amount} />
          <InfoRow label="阶段" value={opportunity.stageName ?? opportunity.stage} />
          <InfoRow label="状态" value={opportunity.status} />
          <InfoRow label="创建时间" value={opportunity.createdTime} />
        </View>

        {/* 阶段推进 / 赢单·输单（待后端接口后接入） */}
        <View className="flex-row gap-3 mt-2">
          <TouchableOpacity
            className="flex-1 py-3 rounded-xl bg-primary items-center"
            onPress={() => showToast('阶段推进功能待接口接入')}
            activeOpacity={0.7}
          >
            <Text className="text-white font-medium">阶段推进</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 py-3 rounded-xl bg-white border border-gray-300 items-center"
            onPress={() => showToast('赢单/输单功能待接口接入')}
            activeOpacity={0.7}
          >
            <Text className="text-text font-medium">赢单/输单</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </GradientScreenContainer>
  );
}
