/**
 * 缓存工具
 * 提供内存缓存和持久化缓存功能
 */

import { cacheStorage } from './mmkv';

/**
 * 缓存项接口
 */
interface CacheItem<T> {
  data: T;
  expires: number;
  key: string;
}

/**
 * 内存缓存实现
 */
class MemoryCache {
  private cache = new Map<string, CacheItem<unknown>>();

  /**
   * 设置缓存
   * @param key - 缓存键
   * @param data - 缓存数据
   * @param ttl - 有效期（毫秒）
   */
  set<T>(key: string, data: T, ttl = 5 * 60 * 1000): void {
    const expires = Date.now() + ttl;
    this.cache.set(key, { data, expires, key });
  }

  /**
   * 获取缓存
   * @param key - 缓存键
   * @returns 缓存数据或 undefined
   */
  get<T>(key: string): T | undefined {
    const item = this.cache.get(key);
    if (!item) {
      return undefined;
    }

    // 检查是否过期
    if (item.expires < Date.now()) {
      this.cache.delete(key);
      return undefined;
    }

    return item.data as T;
  }

  /**
   * 删除缓存
   * @param key - 缓存键
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 检查是否存在有效缓存
   * @param key - 缓存键
   * @returns 是否存在有效缓存
   */
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  /**
   * 获取缓存数量
   * @returns 缓存数量
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * 获取所有缓存键
   * @returns 缓存键数组
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }
}

/**
 * 持久化缓存实现
 */
class PersistentCache {
  /**
   * 设置缓存
   * @param key - 缓存键
   * @param data - 缓存数据
   * @param ttl - 有效期（毫秒）
   */
  set<T>(key: string, data: T, ttl = 5 * 60 * 1000): void {
    const item: CacheItem<T> = {
      data,
      expires: Date.now() + ttl,
      key,
    };
    // 使用 cacheStorage 原始实例，支持动态键
    cacheStorage.set(key, JSON.stringify(item));
  }

  /**
   * 获取缓存
   * @param key - 缓存键
   * @returns 缓存数据或 undefined
   */
  get<T>(key: string): T | undefined {
    try {
      const itemStr = cacheStorage.getString(key);
      if (!itemStr) {
        return undefined;
      }
      
      const item = JSON.parse(itemStr) as CacheItem<T>;
      
      // 检查是否过期
      if (item.expires < Date.now()) {
        this.delete(key);
        return undefined;
      }

      return item.data;
    } catch {
      return undefined;
    }
  }

  /**
   * 删除缓存
   * @param key - 缓存键
   */
  delete(key: string): void {
    cacheStorage.remove(key);
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    cacheStorage.clearAll();
  }

  /**
   * 检查是否存在有效缓存
   * @param key - 缓存键
   * @returns 是否存在有效缓存
   */
  has(key: string): boolean {
    return this.get(key) !== undefined;
  }
}

/**
 * 全局内存缓存实例
 */
export const memoryCache = new MemoryCache();

/**
 * 全局持久化缓存实例
 */
export const persistentCache = new PersistentCache();

/**
 * 缓存装饰器选项
 */
interface CachedOptions {
  /** 缓存有效期（毫秒） */
  ttl?: number;
  /** 是否使用持久化缓存 */
  usePersistent?: boolean;
  /** 自定义缓存键生成函数 */
  keyGenerator?: (...args: unknown[]) => string;
}

/**
 * 缓存装饰器
 * 用于缓存函数执行结果
 * @param options - 缓存选项
 * @returns 装饰器函数
 */
export function cached(
  options: CachedOptions = {},
): (target: unknown, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor {
  const {
    ttl = 5 * 60 * 1000,
    usePersistent = false,
    keyGenerator,
  } = options;
  
  const cache = usePersistent ? persistentCache : memoryCache;

  return function (target: unknown, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value as (...args: unknown[]) => unknown;

    descriptor.value = async function (...args: unknown[]): Promise<unknown> {
      // 生成缓存键
      const cacheKey = keyGenerator 
        ? keyGenerator(...args)
        : `${propertyKey}:${JSON.stringify(args)}`;

      // 尝试从缓存获取
      const cachedResult = cache.get<unknown>(cacheKey);
      if (cachedResult !== undefined) {
        return cachedResult;
      }

      // 执行原方法
      const result = await originalMethod.apply(this, args);

      // 存储到缓存
      cache.set(cacheKey, result, ttl);

      return result;
    };

    return descriptor;
  };
}

/**
 * 缓存函数包装器
 * 为函数添加缓存功能
 * @param fn - 要缓存的函数
 * @param options - 缓存选项
 * @returns 包装后的函数
 */
export function withCache<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn> | TReturn,
  options: CachedOptions = {},
): (...args: TArgs) => Promise<TReturn> {
  const {
    ttl = 5 * 60 * 1000,
    usePersistent = false,
    keyGenerator,
  } = options;
  
  const cache = usePersistent ? persistentCache : memoryCache;
  const fnName = fn.name || 'anonymous';

  return async (...args: TArgs): Promise<TReturn> => {
    // 生成缓存键
    const cacheKey = keyGenerator 
      ? keyGenerator(...args)
      : `${fnName}:${JSON.stringify(args)}`;

    // 尝试从缓存获取
    const cachedResult = cache.get<TReturn>(cacheKey);
    if (cachedResult !== undefined) {
      return cachedResult;
    }

    // 执行原函数
    const result = await fn(...args);

    // 存储到缓存
    cache.set(cacheKey, result, ttl);

    return result;
  };
}

/**
 * LRU 缓存策略（优化实现）
 * 使用双向链表 + Map 实现真正的 LRU 算法
 */
class LRUCache<T> {
  private maxSize: number;
  private cache = new Map<string, CacheItem<T>>();
  private cleanupInterval?: ReturnType<typeof setInterval>;
  private cleanupIntervalMs: number;

  constructor(maxSize = 100, autoCleanupMs = 60 * 1000) {
    this.maxSize = maxSize;
    this.cleanupIntervalMs = autoCleanupMs;
    
    // 启动自动过期清理
    if (autoCleanupMs > 0) {
      this.startAutoCleanup();
    }
  }

  /**
   * 启动自动清理过期项
   */
  private startAutoCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpired();
    }, this.cleanupIntervalMs);
  }

  /**
   * 停止自动清理
   */
  stopAutoCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
    }
  }

  /**
   * 清理所有过期项
   */
  private cleanupExpired(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (item.expires < now) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key));

    if (keysToDelete.length > 0 && __DEV__) {
      console.log(`[LRUCache] Cleaned up ${keysToDelete.length} expired items`);
    }
  }

  set(key: string, data: T, ttl = 5 * 60 * 1000): void {
    // 如果缓存已满，删除最旧的项（最先插入的）
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    const expires = Date.now() + ttl;
    // 如果键已存在，先删除后重新插入（更新访问顺序）
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }
    this.cache.set(key, { data, expires, key });
  }

  get(key: string): T | undefined {
    const item = this.cache.get(key);
    if (!item) {
      return undefined;
    }

    // 检查是否过期
    if (item.expires < Date.now()) {
      this.cache.delete(key);
      return undefined;
    }

    // 将访问的项移到末尾（LRU 策略）
    this.cache.delete(key);
    this.cache.set(key, item);

    return item.data;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  size(): number {
    return this.cache.size;
  }

  /**
   * 获取缓存键列表
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * 手动清理过期项
   */
  cleanup(): void {
    this.cleanupExpired();
  }

  /**
   * 销毁缓存实例
   */
  destroy(): void {
    this.stopAutoCleanup();
    this.clear();
  }
}

/**
 * 创建 LRU 缓存实例
 * @param maxSize - 最大缓存数量
 * @returns LRU 缓存实例
 */
export function createLRUCache<T>(maxSize = 100): LRUCache<T> {
  return new LRUCache<T>(maxSize);
}

/**
 * 缓存键生成器
 */
export class CacheKeyBuilder {
  private parts: (string | undefined)[] = [];

  /**
   * 添加键部分
   * @param part - 键部分
   * @returns CacheKeyBuilder 实例
   */
  add(part: string | undefined): CacheKeyBuilder {
    if (part !== undefined && part !== null) {
      this.parts.push(String(part));
    }
    return this;
  }

  /**
   * 添加参数对象
   * @param params - 参数对象
   * @returns CacheKeyBuilder 实例
   */
  addParams(params: Record<string, unknown>): CacheKeyBuilder {
    const sortedKeys = Object.keys(params).sort();
    const paramString = sortedKeys
      .map((key) => `${key}:${params[key]}`)
      .join(',');
    this.parts.push(paramString);
    return this;
  }

  /**
   * 构建缓存键
   * @returns 缓存键字符串
   */
  build(): string {
    return this.parts.filter(Boolean).join('|');
  }
}

/**
 * 缓存管理工具
 */
export class CacheManager {
  /**
   * 清空所有缓存（内存和持久化）
   */
  static clearAll(): void {
    memoryCache.clear();
    persistentCache.clear();
  }

  /**
   * 获取缓存统计信息
   * @returns 缓存统计信息
   */
  static getStats() {
    return {
      memory: {
        size: memoryCache.size(),
        keys: memoryCache.keys(),
      },
      persistent: {
        // 无法直接获取持久化缓存的键列表
        // 因为 MMKV 不提供 getAllKeys 的公共访问
      },
    };
  }

  /**
   * 预热缓存
   * @param tasks - 预热任务数组
   */
  static async warmup(tasks: Array<() => Promise<unknown>>): Promise<void> {
    await Promise.all(tasks.map((task) => task()));
  }
}

/**
 * 导出类型
 */
export type { CacheItem };
