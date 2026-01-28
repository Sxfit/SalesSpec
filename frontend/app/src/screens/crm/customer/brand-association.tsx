/**
 * 客户品牌关联管理页面
 * 支持查看、添加、删除客户品牌关联
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { BottomSheet, Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { brandApi, type BrandData } from '../../../api/brand';
import { customerManagementApi } from '../../../api/customer';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../components/list';
import { useLoading } from '../../../components/loading';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

interface BrandAssociationRouteParams {
  customerId?: string;
  id?: string;
  customerName?: string;
}

/**
 * 品牌卡片组件
 */
interface BrandCardProps {
  item: BrandData;
  onRemove?: () => void;
}

function BrandCard({ item, onRemove }: BrandCardProps) {
  return (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base font-semibold text-text mb-2" numberOfLines={2}>
            {item.brandName || '未知品牌'}
          </Text>
          {item.brandEcology && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-textLight">业态：</Text>
              <Text className="text-sm text-text">{item.brandEcology}</Text>
            </View>
          )}
          {item.remark && (
            <Text className="text-sm text-textLight mt-1" numberOfLines={2}>
              {item.remark}
            </Text>
          )}
        </View>
        {onRemove && (
          <TouchableOpacity
            onPress={onRemove}
            className="ml-2"
            accessibilityRole="button"
            accessibilityLabel="解除关联"
          >
            <Icon name="delete" type="material-community" size={wp(5)} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function BrandAssociationScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as BrandAssociationRouteParams | undefined;
  const customerId = params?.customerId || params?.id;
  const customerName = params?.customerName;
  const { show: showLoading, hide: hideLoading } = useLoading();

  const [associatedBrands, setAssociatedBrands] = useState<BrandData[]>([]);
  const [availableBrands, setAvailableBrands] = useState<BrandData[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [addBrandModalVisible, setAddBrandModalVisible] = useState(false);
  const isFirstRender = useRef(true);

  const headerLeft = useMemo(
    () => () =>
      (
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
          <Text className="text-xl font-semibold text-text ml-2">
            {customerName ? `品牌关联 - ${customerName}` : '品牌关联'}
          </Text>
        </View>
      ),
    [customerName],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            setAddBrandModalVisible(true);
            fetchAvailableBrands();
          }}
          style={{ marginRight: wp(2) }}
          accessibilityRole="button"
          accessibilityLabel="添加品牌"
        >
          <Icon name="plus" type="material-community" size={wp(6)} color={colors.primary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, headerLeft]);

  /**
   * 获取客户详情（包含品牌关联列表）
   */
  const fetchCustomerDetail = useCallback(async () => {
    if (!customerId) {
      showToast('客户ID不存在');
      return;
    }

    try {
      setLoading(true);
      const response = await customerManagementApi.queryCustomerDetail(String(customerId));
      
      // 从客户详情中获取品牌关联列表
      const customerBrandList = response.customerBrandList || [];
      const brandIdList = customerBrandList.map((brand: any) => brand.brandId).filter((id): id is string => !!id);
      
      if (brandIdList.length > 0) {
        // 如果有品牌ID列表，获取品牌详情
        const brandPromises = brandIdList.map((brandId: string) =>
          brandApi.detail(brandId).catch(() => null),
        );
        const brands = await Promise.all(brandPromises);
        setAssociatedBrands(brands.filter((b): b is BrandData => b !== null));
      } else {
        setAssociatedBrands([]);
      }
    } catch (error) {
      logger.error('获取客户详情失败:', error);
      showToast('获取客户详情失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customerId]);

  /**
   * 获取可用品牌列表
   */
  const fetchAvailableBrands = useCallback(async () => {
    try {
      const response = await brandApi.list({ pageNum: 1, pageSize: 1000 });
      
      // 处理响应格式：可能是 PaginationResponse 或 BrandData[]
      let allBrands: BrandData[] = [];
      if (Array.isArray(response)) {
        allBrands = response;
      } else if (response && typeof response === 'object' && 'list' in response) {
        allBrands = response.list;
      }
      
      // 过滤掉已关联的品牌
      const associatedBrandIds = new Set(associatedBrands.map((b) => b.id));
      const available = allBrands.filter((brand: BrandData) => !associatedBrandIds.has(brand.id));
      
      setAvailableBrands(available);
    } catch (error) {
      logger.error('获取品牌列表失败:', error);
      showToast('获取品牌列表失败');
    }
  }, [associatedBrands]);

  /**
   * 添加品牌关联
   */
  const handleAddBrand = useMemoizedFn(async (brand: BrandData) => {
    if (!customerId) {
      showToast('客户ID不存在');
      return;
    }

    // 检查是否已关联
    const isAlreadyAssociated = associatedBrands.some((b) => b.id === brand.id);
    if (isAlreadyAssociated) {
      showToast('该品牌已关联');
      return;
    }

    try {
      showLoading();
      
      // 构建新的品牌ID列表
      const newBrandIdList = [...associatedBrands.map((b) => b.id), brand.id];
      
      // 需要先获取客户详情，然后更新品牌关联
      const customerDetail = await customerManagementApi.queryCustomerDetail(String(customerId));
      
      // 调用更新客户接口，更新品牌关联
      await customerManagementApi.createOrModifyCustomer({
        ...customerDetail,
        customerId: String(customerId),
        id: typeof customerId === 'string' ? parseInt(customerId, 10) : customerId,
        brandIdList: newBrandIdList,
      } as any);
      
      showToast('添加成功');
      setAddBrandModalVisible(false);
      await fetchCustomerDetail();
    } catch (error) {
      logger.error('添加品牌关联失败:', error);
      showToast('添加品牌关联失败');
    } finally {
      hideLoading();
    }
  });

  /**
   * 删除品牌关联
   */
  const handleRemoveBrand = useMemoizedFn(async (brand: BrandData) => {
    if (!customerId) {
      showToast('客户ID不存在');
      return;
    }

    Alert.alert(
      '确认解除关联',
      `确定要解除与品牌"${brand.brandName}"的关联吗？`,
      [
        {
          text: '取消',
          style: 'cancel',
        },
        {
          text: '确定',
          style: 'destructive',
          onPress: async () => {
            try {
              showLoading();
              
              // 需要先获取客户详情，然后更新品牌关联
              const customerDetail = await customerManagementApi.queryCustomerDetail(String(customerId));
              
              // 构建新的品牌ID列表（移除当前品牌）
              const newBrandIdList = associatedBrands
                .filter((b) => b.id !== brand.id)
                .map((b) => b.id);
              
              // 调用更新客户接口，更新品牌关联
              await customerManagementApi.createOrModifyCustomer({
                ...customerDetail,
                customerId: String(customerId),
                id: typeof customerId === 'string' ? parseInt(customerId, 10) : customerId,
                brandIdList: newBrandIdList,
              } as any);
              
              showToast('解除关联成功');
              await fetchCustomerDetail();
            } catch (error) {
              logger.error('解除品牌关联失败:', error);
              showToast('解除品牌关联失败');
            } finally {
              hideLoading();
            }
          },
        },
      ],
    );
  });

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCustomerDetail();
  }, [fetchCustomerDetail]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchCustomerDetail();
      }
    }, [fetchCustomerDetail]),
  );

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: BrandData }) => (
      <BrandCard
        item={item}
        onRemove={() => {
          handleRemoveBrand(item);
        }}
      />
    ),
    [handleRemoveBrand],
  );

  /**
   * 渲染可用品牌项
   */
  const renderAvailableBrandItem = useCallback(
    ({ item: brand }: { item: BrandData }) => {
      const isAssociated = associatedBrands.some((b) => b.id === brand.id);
      return (
        <TouchableOpacity
          onPress={() => {
            if (!isAssociated) {
              handleAddBrand(brand);
            }
          }}
          disabled={isAssociated}
          className={`bg-white rounded-xl p-4 mb-2 ${
            isAssociated ? 'opacity-50' : 'opacity-100'
          }`}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-base font-semibold text-text">
                {brand.brandName || brand.id}
              </Text>
              {brand.brandEcology && (
                <Text className="text-sm text-textLight mt-1">业态：{brand.brandEcology}</Text>
              )}
            </View>
            {isAssociated && (
              <View className="ml-2">
                <Text className="text-xs text-textLight">已关联</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      );
    },
    [associatedBrands, handleAddBrand],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无品牌关联"
        searchEmptyText="未找到相关品牌"
        icon="tag-outline"
      />
    ),
    [loading],
  );

  if (loading && associatedBrands.length === 0) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <FlatList
          data={associatedBrands}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: wp(4),
            paddingTop: wp(2),
            paddingBottom: wp(4),
          }}
          showsVerticalScrollIndicator={false}
        />

        {/* 添加品牌底部弹窗 */}
        <BottomSheet
          isVisible={addBrandModalVisible}
          onBackdropPress={() => {
            setAddBrandModalVisible(false);
          }}
        >
          <View className="bg-white rounded-t-3xl p-4" style={{ maxHeight: wp(80) }}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text">选择品牌</Text>
              <TouchableOpacity
                onPress={() => {
                  setAddBrandModalVisible(false);
                }}
              >
                <Icon name="close" type="material-community" size={wp(6)} color={colors.text} />
              </TouchableOpacity>
            </View>

            {availableBrands.length === 0 ? (
              <View className="items-center justify-center py-8">
                <ActivityIndicator size="large" color={colors.primary} />
                <Text className="text-textLight mt-4">加载中...</Text>
              </View>
            ) : (
              <FlatList
                data={availableBrands}
                keyExtractor={(item) => item.id}
                renderItem={renderAvailableBrandItem}
                style={{ maxHeight: wp(60) }}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </BottomSheet>
      </View>
    </GradientScreenContainer>
  );
}
