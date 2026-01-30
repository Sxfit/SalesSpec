/**
 * 线索详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type CluePersonal } from '../../../../api/clue';
import { convertFromLeads } from '../../../../api/customerConvert';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { memoryCache } from '../../../../utils/cache';
import { formatDate, formatDateTime } from '../../../../utils/date';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ClueDetailRouteParams {
  clueId?: string;
  id?: string;
  clue?: CluePersonal; // 从列表传递过来的详情数据（可选）
}

/**
 * 获取线索状态标签
 */
const getClueStatusLabel = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '未分配',
    1: '待处理',
    2: '跟进中',
    3: '已转化',
    4: '已作废',
    5: '无效',
  };
  return status !== undefined ? statusMap[status] || '未知' : '—';
};

/**
 * 获取线索状态颜色
 */
const getClueStatusColor = (status?: number): string => {
  const colorMap: Record<number, string> = {
    0: colors.textLight,
    1: colors.warning,
    2: colors.primary,
    3: colors.success,
    4: colors.textLight,
    5: colors.error,
  };
  return status !== undefined ? colorMap[status] || colors.textLight : colors.textLight;
};

const ClueDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">线索详情</Text>
  </View>
));

interface ClueDetailHeaderRightProps {
  onEdit: () => void;
}

const ClueDetailHeaderRight = React.memo<ClueDetailHeaderRightProps>(({ onEdit }) => (
  <TouchableOpacity
    onPress={onEdit}
    style={{ marginRight: wp(2) }}
    accessibilityRole="button"
    accessibilityLabel="编辑线索"
  >
    <Icon name="edit" type="antdesign" size={wp(6)} color={colors.primary} />
  </TouchableOpacity>
));

/**
 * 信息行组件
 */
interface InfoRowProps {
  label: string;
  value: string | number | undefined | null;
  valueColor?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value, valueColor }) => (
  <View className="flex-row items-start mb-3">
    <Text className="text-sm text-textLight w-24 flex-shrink-0">{label}</Text>
    <Text 
      className={`text-sm flex-1 ${valueColor ? '' : 'text-text'}`} 
      style={valueColor ? { color: valueColor } : undefined}
    >
      {value !== undefined && value !== null && value !== '' ? String(value) : '—'}
    </Text>
  </View>
);

export default function ClueDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ClueDetailRouteParams | undefined;
  const clueId = params?.clueId || params?.id;
  const initialClue = params?.clue;

  const [clue, setClue] = useState<CluePersonal | null>(initialClue || null);
  const [loading, setLoading] = useState(!initialClue);
  const [detailError, setDetailError] = useState(false);
  const [convertVisible, setConvertVisible] = useState(false);
  const [convertCustomerName, setConvertCustomerName] = useState('');
  const [convertSubmitting, setConvertSubmitting] = useState(false);

  /**
   * 编辑线索
   */
  const handleEdit = useMemoizedFn(() => {
    if (!clueId) {
      showToast('线索ID不存在');
      return;
    }
    // 导航到个人线索表单页面（编辑模式）
    navigation.navigate('CluePersonalForm', {
      clueId,
      clue: clue,
      onSuccess: () => {
        // 编辑成功后，重新加载详情
        if (clueId) {
          clueApi.getCluePersonalDetail(clueId).then((response) => {
            if (response) {
              setClue(response);
            }
          }).catch((error) => {
            logger.error('获取线索详情失败:', error);
          });
        }
      },
    } as any);
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ClueDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => <ClueDetailHeaderRight onEdit={handleEdit} />,
    });
  }, [navigation, handleEdit]);

  /**
   * 获取线索详情（可选短期缓存）
   */
  useEffect(() => {
    if (!clueId || initialClue) {
      return;
    }

    const cacheKey = `clue-detail:${clueId}`;
    const cached = memoryCache.get<CluePersonal>(cacheKey);
    if (cached) {
      setClue(cached);
      setLoading(false);
      setDetailError(false);
      return;
    }

    const fetchClueDetail = async () => {
      setLoading(true);
      setDetailError(false);
      try {
        const response = await clueApi.getCluePersonalDetail(clueId);
        setClue(response);
        memoryCache.set(cacheKey, response, 5 * 60 * 1000);
      } catch (error) {
        logger.error('获取线索详情失败:', error);
        showToast('获取线索详情失败');
        setDetailError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchClueDetail();
  }, [clueId, initialClue]);

  const retryDetail = useCallback(() => {
    if (!clueId) return;
    setDetailError(false);
    setLoading(true);
    clueApi
      .getCluePersonalDetail(clueId)
      .then(res => {
        setClue(res);
        memoryCache.set(`clue-detail:${clueId}`, res, 5 * 60 * 1000);
      })
      .catch(() => {
        showToast('获取线索详情失败');
        setDetailError(true);
      })
      .finally(() => setLoading(false));
  }, [clueId]);

  const openConvert = useCallback(() => {
    const name = clue?.brandName || clue?.companyName || '';
    setConvertCustomerName(name);
    setConvertVisible(true);
  }, [clue]);

  const submitConvert = useMemoizedFn(async () => {
    const name = convertCustomerName?.trim();
    if (!name) {
      showToast('请输入客户名称');
      return;
    }
    if (!clue?.id) {
      showToast('线索信息异常');
      return;
    }
    setConvertSubmitting(true);
    try {
      const customer = await convertFromLeads({
        leadIds: [Number(clue.id)],
        customerName: name,
        ownerName: clue.belongEmployeeName ?? undefined,
      });
      setConvertVisible(false);
      showToast('转化成功');
      (navigation as any).navigate('CustomerDetail', { customerId: customer.id, id: customer.id });
    } catch (error) {
      logger.error('线索转化失败:', error);
      showToast('转化失败，请稍后重试');
    } finally {
      setConvertSubmitting(false);
    }
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 无数据状态或加载失败
  if (!clue) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-4">
          {detailError ? (
            <TouchableOpacity
              onPress={retryDetail}
              className="py-3 px-4 rounded-lg bg-primary"
              activeOpacity={0.7}
            >
              <Text className="text-white">加载失败，点击重试</Text>
            </TouchableOpacity>
          ) : (
            <Text className="text-textLight">暂无数据</Text>
          )}
        </View>
      </GradientScreenContainer>
    );
  }

  const statusLabel = getClueStatusLabel(clue.status);
  const statusColor = getClueStatusColor(clue.status);

  // 组合电话号码
  const fullPhone = clue.phone
    ? `${clue.phoneAreaCode || ''}${clue.phone}`.replace(/^\+/, '')
    : clue.telphone;

  return (
    <GradientScreenContainer>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: wp(4), paddingBottom: wp(8) }}
        showsVerticalScrollIndicator={false}
      >
        {/* 基本信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">基本信息</Text>
          
          <InfoRow label="公司名称" value={clue.companyName} />
          <InfoRow label="品牌名称" value={clue.brandName} />
          <InfoRow label="线索状态" value={statusLabel} valueColor={statusColor} />
          <InfoRow label="联系人" value={clue.contact} />
          <InfoRow label="联系电话" value={fullPhone} />
          <InfoRow label="座机" value={clue.telphone} />
          <InfoRow label="邮箱" value={clue.email} />
          <InfoRow label="微信" value={clue.wechat} />
          <InfoRow label="部门名称" value={clue.deptName} />
          <InfoRow label="职位名称" value={clue.positionName} />
          <InfoRow label="地址" value={clue.address} />
          <InfoRow label="网站" value={clue.website} />
        </View>

        {/* 归属信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">归属信息</Text>
          
          <InfoRow label="归属人" value={clue.belongEmployeeName} />
          <InfoRow label="归属部门" value={clue.belongEmployeeDept} />
          <InfoRow label="归属人员工编号" value={clue.belongEmployeeCode} />
          <InfoRow label="最后归属人" value={clue.lastBelongEmployeeName} />
          <InfoRow label="最后归属部门" value={clue.lastBelongEmployeeDeptName} />
          <InfoRow label="最后归属人员工编号" value={clue.lastBelongEmployeeCode} />
        </View>

        {/* 来源信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">来源信息</Text>
          
          <InfoRow label="来源ID" value={clue.sourceId} />
          <InfoRow label="活动编码" value={clue.activityCode} />
          <InfoRow label="活动名称" value={clue.activityName} />
          <InfoRow label="品牌国家编码" value={clue.brandNationCode} />
          <InfoRow label="介绍人编码" value={clue.referrerCode} />
          <InfoRow label="介绍人" value={clue.referrer} />
        </View>

        {/* 时间信息卡片 */}
        <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
          <Text className="text-lg font-semibold text-text mb-4">时间信息</Text>
          
          <InfoRow label="开拓时间" value={clue.pioneeringTime ? formatDate(clue.pioneeringTime) : undefined} />
          <InfoRow label="分配时间" value={clue.distributeTime ? formatDate(clue.distributeTime) : undefined} />
          <InfoRow label="创建时间" value={clue.createdTime ? formatDateTime(clue.createdTime) : undefined} />
          <InfoRow label="更新时间" value={clue.updatedTime ? formatDateTime(clue.updatedTime) : undefined} />
        </View>

        {/* 其他信息卡片 */}
        {(clue.remark || clue.createdUser || clue.updatedUser) && (
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-text mb-4">其他信息</Text>
            
            <InfoRow label="备注" value={clue.remark} />
            <InfoRow label="创建人" value={clue.createdUser} />
            <InfoRow label="更新人" value={clue.updatedUser} />
          </View>
        )}

        {/* 转化为客户入口（非已转化状态可显示） */}
        {clue.status !== 3 && (
          <TouchableOpacity
            className="bg-primary rounded-2xl py-4 mb-8 items-center shadow-sm"
            onPress={openConvert}
            activeOpacity={0.7}
          >
            <Text className="text-white font-semibold text-base">转化为客户</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* 转化为客户弹窗 */}
      <Modal
        visible={convertVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !convertSubmitting && setConvertVisible(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-center px-6"
          activeOpacity={1}
          onPress={() => !convertSubmitting && setConvertVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={e => e.stopPropagation()}
            className="bg-white rounded-2xl p-5"
          >
            <Text className="text-lg font-semibold text-text mb-4">转化为客户</Text>
            <Text className="text-sm text-textLight mb-2">客户名称</Text>
            <TextInput
              className="border border-gray-300 rounded-xl px-4 py-3 text-base text-text mb-4"
              placeholder="请输入客户名称"
              value={convertCustomerName}
              onChangeText={setConvertCustomerName}
              editable={!convertSubmitting}
            />
            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 py-3 rounded-xl bg-gray-200 items-center"
                onPress={() => !convertSubmitting && setConvertVisible(false)}
                disabled={convertSubmitting}
              >
                <Text className="text-text">取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-3 rounded-xl bg-primary items-center"
                onPress={submitConvert}
                disabled={convertSubmitting}
                activeOpacity={0.7}
              >
                <Text className="text-white font-medium">
                  {convertSubmitting ? '提交中…' : '确认转化'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </GradientScreenContainer>
  );
}

