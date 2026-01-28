import FastImage from '@d11/react-native-fast-image';
import { useRoute } from '@react-navigation/native';
import { Button, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import ImageView from 'react-native-image-viewing';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, BrandDetail as BrandDetailType } from '../../../api/brand';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import { brandEcologyLabelMap } from './state/list';

interface BrandDetailRouteParams {
  brandId?: string;
  id?: string;
}

const PreviewImage = ({ images }: any) => {
  const [visible, setIsVisible] = useState(false);
  return (
    <>
      <ImageView
        images={images}
        imageIndex={0}
        visible={visible}
        onRequestClose={() => setIsVisible(false)}
      />
      <View className="flex-row items-center justify-between">
        {images.map((item: any, index: number) => (
          <TouchableOpacity
            key={index}
            className="mt-4 p-3 rounded bg-[#EDFBF3]"
            onPress={() => {
              setIsVisible(true);
            }}
          >
            <FastImage
              source={{ uri: item.uri }}
              style={{ width: wp(30), height: wp(30) }}
              resizeMode={FastImage.resizeMode.contain}
            />
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
};

const BrandDetailHeaderLeft = React.memo(() => (
  <View className="flex-row items-center">
    <TouchableOpacity
      onPress={goBack}
      style={{ marginLeft: wp(-1) }}
      accessibilityRole="button"
      accessibilityLabel="返回"
    >
      <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
    </TouchableOpacity>
    <Divider
      width={1}
      style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
      color="#999999"
      orientation="vertical"
    />
    <Text className="text-xl font-semibold text-text ml-2">品牌详情</Text>
  </View>
));

export default function BrandDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as BrandDetailRouteParams | undefined;
  const brandId = params?.brandId;

  const handleActionPress = useCallback((action: string) => {
    logger.debug('点击操作:', action);
    // 这里可以添加具体的操作逻辑
  }, []);

  // 品牌详情数据
  const [brandDetail, setBrandDetail] = useState<BrandDetailType | null>(null);
  const [loading, setLoading] = useState(false);

  // 获取品牌详情
  const fetchBrandDetail = useCallback(async () => {
    if (!brandId) {
      showToast('品牌ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await brandApi.detail(brandId);
      setBrandDetail(res);
    } catch (error) {
      logger.error('获取品牌详情失败:', error);
      showToast('获取品牌详情失败');
    } finally {
      setLoading(false);
    }
  }, [brandId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <BrandDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            console.log('编辑');
            navigation.navigate('BrandForm', {
              brandId: brandId || undefined,
              onSuccess: () => {
                fetchBrandDetail();
              },
            } as { brandId?: string; onSuccess?: () => void });
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useMount(() => {
    fetchBrandDetail();
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-textLight">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据状态
  if (!brandDetail) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Icon
            name="alert-circle-outline"
            type="material-community"
            size={wp(15)}
            color={colors.textLight}
          />
          <Text className="mt-4 text-base text-textLight">品牌信息不存在</Text>
          <Button
            title="返回"
            onPress={() => goBack()}
            buttonStyle={{
              backgroundColor: colors.primary,
              borderRadius: 8,
              paddingHorizontal: wp(8),
              marginTop: wp(4),
            }}
          />
        </View>
      </GradientScreenContainer>
    );
  }
  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 顶部品牌编号 + 标签图标 */}
          <Text className="text-xl font-bold text-text mb-2">
            {brandDetail.brandName ?? '未知品牌'}
          </Text>

          {/* 关键信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            {brandDetail.remark && (
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-sm text-text">品牌描述</Text>
                <Text className="text-sm text-text">{brandDetail.remark}</Text>
              </View>
            )}
            {brandDetail.brandEcology && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-text">品牌业态</Text>
                <Text className="text-sm text-text">
                  {brandEcologyLabelMap.get(brandDetail.brandEcology) ?? brandDetail.brandEcology}
                </Text>
              </View>
            )}
          </View>
          {brandDetail.brandLogoUrl && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <Text className="text-xl font-bold text-text">品牌LOGO</Text>
              <PreviewImage images={brandDetail.brandLogoUrl.map(item => ({ uri: item.url }))} />
            </View>
          )}
        </ScrollView>

        {/* 底部操作栏 */}
        {/* <BrandDetailActionBar onActionPress={handleActionPress} /> */}
      </View>
    </GradientScreenContainer>
  );
}