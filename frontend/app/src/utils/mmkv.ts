/**
 * MMKV 存储配置 (v4)
 * MMKV 是一个高性能的键值存储库，v4 版本使用 Nitro 模块架构
 * 
 * 性能优化要点：
 * - 使用同步 API，无需 async/await
 * - 支持加密存储
 * - 支持多实例，可分隔不同类型的数据
 * - 提供类型安全的访问方法
 */

import { createMMKV, type MMKV } from 'react-native-mmkv';
import { logger } from './logger';

/**
 * 主存储实例 - 用于应用数据
 * 使用加密确保数据安全
 */
export const storage = createMMKV({
  id: 'app-storage',
  encryptionKey: 'sales-app-encryption-key',
});

/**
 * 用户数据存储实例 - 用于用户相关数据
 * 可以与主存储分离，便于数据管理
 */
export const userStorage = createMMKV({
  id: 'user-storage',
  encryptionKey: 'sales-user-encryption-key',
});

/**
 * 缓存存储实例 - 用于临时缓存数据
 * 可以定期清理，不影响主数据
 */
export const cacheStorage = createMMKV({
  id: 'cache-storage',
});

/**
 * 存储键常量
 * 统一管理所有存储键，避免硬编码
 */
export const STORAGE_KEYS = {
  // 用户相关
  USER_AGREE: 'user-agree',
  USER_ID: 'userId',
  USER_NAME: 'userName',
  USER_CODE: 'userCode',
  NICKNAME: 'nickname',
  USER_CORPORATION_NAME: 'corporationName',
  ORGANIZATION_ID: 'organizationId',
  CORPORATION_ID: 'corporationId',
  ORGANIZATION_TYPE: 'organizationType',
  BRAND_ID: 'brandId',
  DISTRIBUTION_ID: 'distributionId',
  SHOP_ID: 'shopId',
  
  // 应用状态
  NAVIGATION_STATE: 'navigation-state',
  LAST_APP_VERSION: 'last-app-version',
  
  // 配置
  TIMEZONE: 'timezone',
  LANGUAGE: 'language',
  THEME: 'theme',
} as const;

/**
 * 类型安全的存储键类型
 */
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/**
 * 存储辅助函数接口
 * 提供类型安全的存储访问方法
 */
interface StorageHelper {
  // 字符串类型
  getString: (key: StorageKey) => string | undefined;
  setString: (key: StorageKey, value: string) => void;

  // 数字类型
  getNumber: (key: StorageKey) => number | undefined;
  setNumber: (key: StorageKey, value: number) => void;

  // 布尔类型
  getBoolean: (key: StorageKey) => boolean | undefined;
  setBoolean: (key: StorageKey, value: boolean) => void;

  // 对象类型（JSON序列化）
  getObject: <T = unknown>(key: StorageKey) => T | undefined;
  setObject: <T = unknown>(key: StorageKey, value: T) => void;

  // 基础操作
  delete: (key: StorageKey) => void;
  contains: (key: StorageKey) => boolean;
  clearAll: () => void;
  getAllKeys: () => string[];

  // 批量操作
  getMultiple: <T = unknown>(keys: StorageKey[]) => Partial<Record<StorageKey, T>>;
  setMultiple: <T = unknown>(data: Partial<Record<StorageKey, T>>) => void;
  deleteMultiple: (keys: StorageKey[]) => void;

  // 类型安全的泛型方法
  get: <T>(key: StorageKey, defaultValue?: T) => T | undefined;
  set: <T>(key: StorageKey, value: T) => void;
}

/**
 * 创建存储辅助函数的工厂函数
 * 减少重复代码，提供统一的存储访问接口
 */
function createStorageHelper(instance: MMKV): StorageHelper {
  return {
    // 字符串类型
    getString: (key: StorageKey) => instance.getString(key),
    setString: (key: StorageKey, value: string) => {
      instance.set(key, value);
    },

    // 数字类型
    getNumber: (key: StorageKey) => instance.getNumber(key),
    setNumber: (key: StorageKey, value: number) => {
      instance.set(key, value);
    },

    // 布尔类型
    getBoolean: (key: StorageKey) => instance.getBoolean(key),
    setBoolean: (key: StorageKey, value: boolean) => {
      instance.set(key, value);
    },

    // 对象类型（JSON序列化）
    getObject: <T = unknown>(key: StorageKey): T | undefined => {
      const str = instance.getString(key);
      if (!str) return undefined;
      try {
        return JSON.parse(str) as T;
      } catch (error) {
        logger.warn(`Failed to parse object for key "${key}":`, error);
        return undefined;
      }
    },

    setObject: <T = unknown>(key: StorageKey, value: T) => {
      try {
        instance.set(key, JSON.stringify(value));
      } catch (error) {
        logger.error(`Failed to set object for key "${key}":`, error);
        throw error;
      }
    },

    // 基础操作
    delete: (key: StorageKey) => {
      instance.remove(key);
    },

    contains: (key: StorageKey) => instance.contains(key),

    clearAll: () => {
      instance.clearAll();
    },

    getAllKeys: () => instance.getAllKeys(),

    // 批量操作
    getMultiple: <T = unknown>(keys: StorageKey[]): Partial<Record<StorageKey, T>> => {
      const result: Partial<Record<StorageKey, T>> = {};
      for (const key of keys) {
        const str = instance.getString(key);
        if (str) {
          try {
            result[key] = JSON.parse(str) as T;
          } catch {
            result[key] = str as unknown as T;
          }
        } else {
          result[key] = undefined;
        }
      }
      return result;
    },

    setMultiple: <T = unknown>(data: Partial<Record<StorageKey, T>>) => {
      for (const [key, value] of Object.entries(data)) {
        if (value === undefined || value === null) continue;
        if (typeof value === 'string') {
          instance.set(key, value);
        } else if (typeof value === 'number') {
          instance.set(key, value);
        } else if (typeof value === 'boolean') {
          instance.set(key, value);
        } else {
          instance.set(key, JSON.stringify(value));
        }
      }
    },

    deleteMultiple: (keys: StorageKey[]) => {
      for (const key of keys) {
        instance.remove(key);
      }
    },

    // 类型安全的泛型方法
    get: <T>(key: StorageKey, defaultValue?: T): T | undefined => {
      try {
        const str = instance.getString(key);
        if (!str) return defaultValue;
        return JSON.parse(str) as T;
      } catch (error) {
        logger.warn(`Failed to parse stored value for key "${key}":`, error);
        return defaultValue;
      }
    },

    set: <T>(key: StorageKey, value: T) => {
      try {
        if (value === undefined || value === null) {
          instance.remove(key);
        } else if (typeof value === 'string') {
          instance.set(key, value);
        } else if (typeof value === 'number') {
          instance.set(key, value);
        } else if (typeof value === 'boolean') {
          instance.set(key, value);
        } else {
          instance.set(key, JSON.stringify(value));
        }
      } catch (error) {
        logger.error(`Failed to set value for key "${key}":`, error);
        throw error;
      }
    },
  };
}

/**
 * 主存储辅助函数
 * 提供类型安全和便捷的访问方法
 */
export const mmkvStorage = createStorageHelper(storage);

/**
 * 用户存储辅助函数
 * 专门用于用户相关数据的存储
 */
export const userMmkvStorage = createStorageHelper(userStorage);

/**
 * 缓存存储辅助函数
 * 用于临时缓存数据，可以定期清理
 */
export const cacheMmkvStorage = createStorageHelper(cacheStorage);

/**
 * 清空所有存储（兼容旧 API）
 * 同时清空主存储、用户存储和缓存存储
 */
export const clearStorage = (): void => {
  storage.clearAll();
  userStorage.clearAll();
  cacheStorage.clearAll();
  logger.info('MMKV storage successfully cleared!');
};
