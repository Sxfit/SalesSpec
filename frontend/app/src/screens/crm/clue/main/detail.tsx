/**
 * 线索详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { clueApi, type CluePersonal } from '../../../../api/clue';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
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
   * 获取线索详情
   */
  useEffect(() => {
    if (!clueId || initialClue) {
      // 如果没有 clueId 或者已经有初始数据，不需要请求
      return;
    }

    const fetchClueDetail = async () => {
      setLoading(true);
      try {
        const response = await clueApi.getCluePersonalDetail(clueId);
        setClue(response);
      } catch (error) {
        logger.error('获取线索详情失败:', error);
        showToast('获取线索详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchClueDetail();
  }, [clueId, initialClue]);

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

  // 无数据状态
  if (!clue) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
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
      </ScrollView>
    </GradientScreenContainer>
  );
}

