/**
 * 我的通知列表页面
 */

import { Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { notifyApi, type NotifyItem } from '../../../api/notify';
import GradientScreenContainer from '../../../components/GradientScreenContainer';
import ListEmpty from '../../../components/list/ListEmpty';
import { goBack, useAppNavigation } from '../../../navigation';
import { colors } from '../../../theme';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';
import { NotifyCard } from './components/NotifyCard';

/**
 * 通知列表页面
 */
export default function NotifyListScreen() {
  const navigation = useAppNavigation();
  const [data, setData] = useState<NotifyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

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
          <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
        </TouchableOpacity>
      ),
    [],
  );
  /**
   * 设置导航栏
   */
  useLayoutEffect(() => {
    navigation.setOptions({
      title: '我的通知',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation]);

  /**
   * 获取通知列表
   */
  const fetchNotifyList = useMemoizedFn(async (isRefresh = false) => {
    if (loading && !isRefresh) return;

    try {
      setLoading(true);

      const list = await notifyApi.getNotifyList();

      setData(list);
      return true;
    } catch (error) {
      logger.error('获取通知列表失败:', error);
      showToast('获取通知列表失败');
      return false;
    } finally {
      setLoading(false);
    }
  });

  /**
   * 下拉刷新
   */
  const onRefresh = useMemoizedFn(async () => {
    setRefreshing(true);
    await fetchNotifyList(true);
    setRefreshing(false);
  });

  /**
   * 处理通知项点击
   */
  const handleNotifyPress = useCallback((item: NotifyItem) => {
    logger.debug('点击通知:', item);
    // 可以根据业务类型和业务ID跳转到对应的详情页
    // 例如：如果是实施工单，可以跳转到工单详情页
    // if (item.bizType === 3 && item.bizId) {
    //   navigate('OrderWorkDetail', { workOrderId: item.bizId });
    // }
  }, []);

  /**
   * 渲染通知项
   */
  const renderItem = useCallback(
    ({ item }: { item: NotifyItem }) => <NotifyCard item={item} onPress={handleNotifyPress} />,
    [handleNotifyPress],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useCallback(() => {
    return <ListEmpty isLoading={loading} emptyText="暂无通知" icon="bell-outline" />;
  }, [loading]);

  /**
   * 初始加载
   */
  useEffect(() => {
    void fetchNotifyList();
  }, [fetchNotifyList]);

  return (
    <GradientScreenContainer>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, index) => {
          // 优先使用 bizId，如果不存在或重复则使用组合 key 确保唯一性
          if (item.bizId) {
            // 组合 bizType 和 bizId 确保唯一性（因为不同业务类型可能有相同的 bizId）
            const bizType = item.bizType !== undefined ? String(item.bizType) : 'unknown';
            return `notify-${bizType}-${item.bizId}`;
          }
          // 如果 bizId 不存在，使用多个字段组合确保唯一性
          const bizType = item.bizType !== undefined ? String(item.bizType) : 'unknown';
          const createTime = item.createTime || '';
          const projectCode = item.projectCode || '';
          // 组合 bizType + createTime + projectCode + index 确保唯一性
          return `notify-${bizType}-${createTime}-${projectCode}-${index}`;
        }}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{
          paddingTop: wp(2),
          paddingBottom: wp(4),
        }}
        showsVerticalScrollIndicator={false}
      />
    </GradientScreenContainer>
  );
}

