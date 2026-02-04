/**
 * AI爬虫来源卡片组件
 * 用于在列表中展示单个AI爬虫来源信息，支持状态显示和操作
 */
import { Badge, Icon } from '@rneui/themed';
import dayjs from 'dayjs';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';

interface AiCrawlerSourceCardProps {
  item: AiCrawlerSourceEntity;
  onPress?: (item: AiCrawlerSourceEntity) => void;
  onEdit?: (item: AiCrawlerSourceEntity) => void;
  onDelete?: (item: AiCrawlerSourceEntity) => void;
}

/**
 * 来源类型映射
 */
const sourceTypeMap: Record<string, { label: string; color: string }> = {
  OVERSEAS: { label: '海外', color: '#1890ff' },
  DOMESTIC: { label: '国内', color: '#52c41a' },
};

/**
 * 状态映射
 */
const statusMap: Record<string, { label: string; color: string }> = {
  ENABLED: { label: '启用', color: colors.success },
  DISABLED: { label: '停用', color: colors.textLight },
};

/**
 * 爬取结果映射
 */
const crawlResultMap: Record<string, { label: string; color: string }> = {
  SUCCESS: { label: '成功', color: colors.success },
  FAIL: { label: '失败', color: colors.danger },
};

/**
 * AI爬虫来源卡片组件
 */
export default function AiCrawlerSourceCard({
  item,
  onPress,
  onEdit,
  onDelete,
}: AiCrawlerSourceCardProps) {
  const sourceTypeInfo = item.sourceType ? sourceTypeMap[item.sourceType] : null;
  const statusInfo = item.status ? statusMap[item.status] : null;
  const crawlResultInfo = item.lastCrawlResult ? crawlResultMap[item.lastCrawlResult] : null;

  return (
    <TouchableOpacity
      onPress={() => onPress?.(item)}
      activeOpacity={0.7}
      className="bg-white rounded-lg p-4 mb-3 shadow-sm"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      }}
      accessibilityRole="button"
      accessibilityLabel={`AI爬虫来源：${item.sourceName || '未知来源'}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          {/* 来源名称和状态 */}
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center flex-1">
              <Text
                className="text-base font-semibold text-gray-800"
                numberOfLines={1}
              >
                {item.sourceName || '未知来源'}
              </Text>
              {sourceTypeInfo && (
                <Badge
                  value={sourceTypeInfo.label}
                  badgeStyle={{
                    backgroundColor: sourceTypeInfo.color,
                    paddingHorizontal: wp(2),
                    paddingVertical: wp(0.5),
                    marginLeft: wp(2),
                  }}
                  textStyle={{ fontSize: wp(2.5), color: colors.white }}
                />
              )}
            </View>
            {statusInfo && (
              <Badge
                value={statusInfo.label}
                badgeStyle={{
                  backgroundColor: statusInfo.color,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
            )}
          </View>

          {/* 来源编码 */}
          {item.sourceCode && (
            <View className="flex-row items-center mb-1">
              <Text className="text-sm text-gray-500">编码：</Text>
              <Text className="text-sm text-gray-700">{item.sourceCode}</Text>
            </View>
          )}

          {/* 区域和爬取配置 */}
          <View className="flex-row items-center flex-wrap gap-x-4 mb-1">
            {item.regionCode && (
              <View className="flex-row items-center">
                <Text className="text-sm text-gray-500">区域：</Text>
                <Text className="text-sm text-gray-700">{item.regionCode}</Text>
              </View>
            )}
            {item.crawlInterval !== undefined && (
              <View className="flex-row items-center">
                <Text className="text-sm text-gray-500">间隔：</Text>
                <Text className="text-sm text-gray-700">{item.crawlInterval}分钟</Text>
              </View>
            )}
            {item.batchSize !== undefined && (
              <View className="flex-row items-center">
                <Text className="text-sm text-gray-500">数量：</Text>
                <Text className="text-sm text-gray-700">{item.batchSize}条/次</Text>
              </View>
            )}
          </View>

          {/* AI结构和累计爬取 */}
          <View className="flex-row items-center flex-wrap gap-x-4 mb-1">
            <View className="flex-row items-center">
              <Text className="text-sm text-gray-500">AI结构化：</Text>
              <Badge
                value={item.aiEnabled ? '已启用' : '未启用'}
                badgeStyle={{
                  backgroundColor: item.aiEnabled ? '#1890ff' : colors.textLight,
                  paddingHorizontal: wp(2),
                  paddingVertical: wp(0.5),
                }}
                textStyle={{ fontSize: wp(2.5), color: colors.white }}
              />
            </View>
            {item.totalCrawledCount !== undefined && (
              <View className="flex-row items-center">
                <Text className="text-sm text-gray-500">累计：</Text>
                <Text className="text-sm text-gray-700">{item.totalCrawledCount}条</Text>
              </View>
            )}
          </View>

          {/* 最后爬取信息 */}
          {(item.lastCrawlTime || item.lastCrawlResult) && (
            <View className="flex-row items-center mt-2 pt-2 border-t border-gray-100">
              <Text className="text-xs text-gray-400">最后爬取：</Text>
              {item.lastCrawlTime && (
                <Text className="text-xs text-gray-400">
                  {formatDateTime(item.lastCrawlTime)}
                </Text>
              )}
              {item.lastCrawlTime && item.lastCrawlResult && (
                <Text className="text-xs text-gray-400"> · </Text>
              )}
              {item.lastCrawlResult && crawlResultInfo && (
                <Badge
                  value={crawlResultInfo.label}
                  badgeStyle={{
                    backgroundColor: crawlResultInfo.color,
                    paddingHorizontal: wp(1.5),
                    paddingVertical: wp(0.3),
                  }}
                  textStyle={{ fontSize: wp(2), color: colors.white }}
                />
              )}
            </View>
          )}

          {/* 操作按钮 */}
          <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100 gap-4">
            <TouchableOpacity
              onPress={() => onEdit?.(item)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="编辑"
            >
              <Icon name="edit" type="antdesign" size={wp(4)} color={colors.primary} />
              <Text className="text-sm text-primary ml-1">编辑</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onDelete?.(item)}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="删除"
            >
              <Icon name="delete" type="antdesign" size={wp(4)} color={colors.danger} />
              <Text className="text-sm text-danger ml-1">删除</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

/**
 * AI爬虫来源实体（临时定义）
 */
interface AiCrawlerSourceEntity {
  id: string;
  sourceName?: string;
  sourceCode?: string;
  sourceType?: string;
  regionCode?: string;
  crawlInterval?: number;
  batchSize?: number;
  status?: string;
  aiEnabled?: boolean;
  lastCrawlTime?: string;
  lastCrawlResult?: string;
  totalCrawledCount?: number;
  updateTime?: string;
}
