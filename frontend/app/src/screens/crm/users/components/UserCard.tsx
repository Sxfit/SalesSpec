/**
 * 用户卡片组件
 * 用于在列表中展示单个用户信息，支持操作
 */
import { Icon } from '@rneui/themed';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { colors } from '../../../theme';
import { formatDateTime } from '../../../utils/date';

interface UserCardProps {
  item: UserEntity;
  onPress?: (item: UserEntity) => void;
  onEdit?: (item: UserEntity) => void;
  onDelete?: (item: UserEntity) => void;
}

/**
 * 用户卡片组件
 */
export default function UserCard({
  item,
  onPress,
  onEdit,
  onDelete,
}: UserCardProps) {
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
      accessibilityLabel={`用户：${item.name || '未知用户'}`}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          {/* 用户名称 */}
          <View className="flex-row items-center mb-3">
            <View
              className="w-10 h-10 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-white font-bold text-base">
                {item.name?.charAt(0) || 'U'}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-800" numberOfLines={1}>
                {item.name || '未知用户'}
              </Text>
              {item.age !== undefined && (
                <Text className="text-xs text-gray-400 mt-1">{item.age} 岁</Text>
              )}
            </View>
          </View>

          {/* 联系信息 */}
          <View className="flex-row items-center mb-2">
            <Icon
              name="phone"
              type="antdesign"
              size={wp(4)}
              color={colors.textSecondary}
              style={{ marginRight: wp(2) }}
            />
            <Text className="text-sm text-gray-700 flex-1">
              {item.mobile || '-'}
            </Text>
          </View>

          <View className="flex-row items-center mb-2">
            <Icon
              name="mail"
              type="antdesign"
              size={wp(4)}
              color={colors.textSecondary}
              style={{ marginRight: wp(2) }}
            />
            <Text className="text-sm text-gray-700 flex-1" numberOfLines={1}>
              {item.email || '-'}
            </Text>
          </View>

          {/* 时间信息 */}
          {(item.createdAt || item.updatedAt) && (
            <View className="flex-row items-center mt-2 pt-2 border-t border-gray-100 gap-3">
              {item.createdAt && (
                <Text className="text-xs text-gray-400">
                  创建: {formatDateTime(item.createdAt)}
                </Text>
              )}
              {item.updatedAt && (
                <Text className="text-xs text-gray-400">
                  更新: {formatDateTime(item.updatedAt)}
                </Text>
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
 * 用户实体（临时定义）
 */
interface UserEntity {
  id: string;
  name?: string;
  mobile?: string;
  email?: string;
  age?: number;
  createdAt?: string;
  updatedAt?: string;
}
