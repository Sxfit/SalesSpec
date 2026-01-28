/**
 * 合同模板选择页面
 * 支持查看、选择合同模板
 */
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Linking,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { contractApi, type ContractTemplate } from '../../../../api/contract';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { ListEmpty } from '../../../../components/list';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ContractTemplateSelectorRouteParams {
  onSelect?: (template: ContractTemplate) => void;
}

/**
 * 合同模板卡片组件
 */
interface ContractTemplateCardProps {
  item: ContractTemplate;
  onSelect?: () => void;
  onPreview?: () => void;
}

function ContractTemplateCard({ item, onSelect, onPreview }: ContractTemplateCardProps) {
  return (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-1">
          <Text className="text-base font-semibold text-text mb-1" numberOfLines={2}>
            {item.templateName || '未知模板'}
          </Text>
          {item.templateVersion && (
            <Text className="text-sm text-textLight">版本：{item.templateVersion}</Text>
          )}
        </View>
        {item.status === 1 && (
          <View className="px-2 py-1 rounded bg-success/20 ml-2">
            <Text className="text-xs text-success">启用</Text>
          </View>
        )}
      </View>

      {item.templateType && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">类型：</Text>
          <Text className="text-sm text-text flex-1">{item.templateType}</Text>
        </View>
      )}

      {item.category && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">分类：</Text>
          <Text className="text-sm text-text flex-1">{item.category}</Text>
        </View>
      )}

      {item.language && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">语言：</Text>
          <Text className="text-sm text-text flex-1">{item.language}</Text>
        </View>
      )}

      {item.responsibleUser && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">负责人：</Text>
          <Text className="text-sm text-text flex-1">{item.responsibleUser}</Text>
        </View>
      )}

      {item.showRegions && (
        <View className="flex-row items-start mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">适用区域：</Text>
          <Text className="text-sm text-text flex-1">{item.showRegions}</Text>
        </View>
      )}

      {item.templateFiles && item.templateFiles.length > 0 && (
        <View className="flex-row items-center mb-2">
          <Text className="text-sm text-textLight w-20 flex-shrink-0">文件：</Text>
          <Text className="text-sm text-text flex-1">
            {item.templateFiles.length} 个文件
          </Text>
        </View>
      )}

      <View className="flex-row items-center justify-end mt-3 pt-3 border-t border-gray-100">
        {item.templateFiles && item.templateFiles.length > 0 && (
          <TouchableOpacity
            onPress={onPreview}
            className="px-3 py-1 rounded bg-primary/20 mr-2"
          >
            <Text className="text-xs text-primary">预览</Text>
          </TouchableOpacity>
        )}
        {onSelect && (
          <TouchableOpacity
            onPress={onSelect}
            className="px-3 py-1 rounded"
            style={{ backgroundColor: colors.primary }}
          >
            <Text className="text-xs text-white">选择</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function ContractTemplateSelectorScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ContractTemplateSelectorRouteParams | undefined;
  const onSelect = params?.onSelect;

  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
          <Text className="text-xl font-semibold text-text ml-2">选择合同模板</Text>
        </View>
      ),
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTitleAlign: 'center',
      headerLeft,
      headerRight: () => null,
    });
  }, [navigation, headerLeft]);

  /**
   * 获取合同模板列表
   */
  const fetchTemplateList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await contractApi.getContractTemplateList();
      setTemplates(Array.isArray(response) ? response : []);
    } catch (error) {
      logger.error('获取合同模板列表失败:', error);
      showToast('获取合同模板列表失败');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  /**
   * 刷新列表
   */
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTemplateList();
  }, [fetchTemplateList]);

  /**
   * 页面获得焦点时加载数据
   */
  useFocusEffect(
    useCallback(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        fetchTemplateList();
      }
    }, [fetchTemplateList]),
  );

  /**
   * 选择模板
   */
  const handleSelect = useMemoizedFn((template: ContractTemplate) => {
    if (onSelect) {
      onSelect(template);
      goBack();
    } else {
      showToast('未设置选择回调');
    }
  });

  /**
   * 预览模板文件
   */
  const handlePreview = useMemoizedFn(async (template: ContractTemplate) => {
    if (!template.templateFiles || template.templateFiles.length === 0) {
      showToast('该模板没有文件');
      return;
    }

    // 打开第一个文件
    const firstFile = template.templateFiles[0];
    if (firstFile.fileUrl) {
      try {
        const canOpen = await Linking.canOpenURL(firstFile.fileUrl);
        if (canOpen) {
          await Linking.openURL(firstFile.fileUrl);
        } else {
          showToast('无法打开该文件链接');
        }
      } catch (error) {
        logger.error('打开文件链接失败:', error);
        showToast('打开文件链接失败');
      }
    }
  });

  /**
   * 渲染列表项
   */
  const renderItem = useCallback(
    ({ item }: { item: ContractTemplate }) => (
      <ContractTemplateCard
        item={item}
        onSelect={() => {
          handleSelect(item);
        }}
        onPreview={() => {
          handlePreview(item);
        }}
      />
    ),
    [handleSelect, handlePreview],
  );

  /**
   * 渲染空状态
   */
  const renderEmpty = useMemo(
    () => (
      <ListEmpty
        searchText=""
        isLoading={loading}
        emptyText="暂无合同模板"
        searchEmptyText="未找到相关模板"
        icon="file-text-outline"
      />
    ),
    [loading],
  );

  if (loading && templates.length === 0) {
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
          data={templates}
          keyExtractor={(item) => item.templateId}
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
      </View>
    </GradientScreenContainer>
  );
}
