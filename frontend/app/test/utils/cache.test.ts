/**
 * 缓存工具单元测试
 */

import { memoryCache, persistentCache, CacheKeyBuilder } from '../../src/utils/cache';

describe('MemoryCache', () => {
  beforeEach(() => {
    memoryCache.clear();
  });

  test('should set and get cache', () => {
    memoryCache.set('test-key', 'test-value');
    const value = memoryCache.get<string>('test-key');
    expect(value).toBe('test-value');
  });

  test('should return undefined for non-existent key', () => {
    const value = memoryCache.get<string>('non-existent');
    expect(value).toBeUndefined();
  });

  test('should delete cache', () => {
    memoryCache.set('test-key', 'test-value');
    memoryCache.delete('test-key');
    const value = memoryCache.get<string>('test-key');
    expect(value).toBeUndefined();
  });

  test('should clear all cache', () => {
    memoryCache.set('key1', 'value1');
    memoryCache.set('key2', 'value2');
    memoryCache.clear();
    expect(memoryCache.size()).toBe(0);
  });

  test('should check if key exists', () => {
    memoryCache.set('test-key', 'test-value');
    expect(memoryCache.has('test-key')).toBe(true);
    expect(memoryCache.has('non-existent')).toBe(false);
  });

  test('should return correct size', () => {
    expect(memoryCache.size()).toBe(0);
    memoryCache.set('key1', 'value1');
    memoryCache.set('key2', 'value2');
    expect(memoryCache.size()).toBe(2);
  });

  test('should return all keys', () => {
    memoryCache.set('key1', 'value1');
    memoryCache.set('key2', 'value2');
    const keys = memoryCache.keys();
    expect(keys).toContain('key1');
    expect(keys).toContain('key2');
  });

  test('should expire cache after TTL', async () => {
    memoryCache.set('test-key', 'test-value', 100); // 100ms TTL
    expect(memoryCache.get('test-key')).toBe('test-value');

    await new Promise(resolve => (setTimeout as any)(resolve, 150));
    expect(memoryCache.get('test-key')).toBeUndefined();
  });
});

describe('CacheKeyBuilder', () => {
  test('should build cache key from parts', () => {
    const key = new CacheKeyBuilder()
      .add('user')
      .add('123')
      .addParams({ page: 1, size: 10 })
      .build();

    expect(key).toBe('user|123|page:1,size:10');
  });

  test('should filter out undefined values', () => {
    const key = new CacheKeyBuilder()
      .add('user')
      .add(undefined)
      .add('123')
      .build();

    expect(key).toBe('user|123');
  });

  test('should handle empty builder', () => {
    const key = new CacheKeyBuilder().build();
    expect(key).toBe('');
  });

  test('should sort params keys', () => {
    const key = new CacheKeyBuilder()
      .addParams({ z: 'last', a: 'first', m: 'middle' })
      .build();

    expect(key).toBe('a:first,m:middle,z:last');
  });
});

describe('PersistentCache', () => {
  beforeEach(() => {
    persistentCache.clear();
  });

  test('should set and get cache', () => {
    persistentCache.set('test-key', { name: 'test' });
    const value = persistentCache.get<{ name: string }>('test-key');
    expect(value).toEqual({ name: 'test' });
  });

  test('should delete cache', () => {
    persistentCache.set('test-key', 'test-value');
    persistentCache.delete('test-key');
    const value = persistentCache.get<string>('test-key');
    expect(value).toBeUndefined();
  });

  test('should clear all cache', () => {
    persistentCache.set('key1', 'value1');
    persistentCache.set('key2', 'value2');
    persistentCache.clear();
    expect(persistentCache.get('key1')).toBeUndefined();
    expect(persistentCache.get('key2')).toBeUndefined();
  });

  test('should check if key exists', () => {
    persistentCache.set('test-key', 'test-value');
    expect(persistentCache.has('test-key')).toBe(true);
    expect(persistentCache.has('non-existent')).toBe(false);
  });

  test('should expire cache after TTL', async () => {
    persistentCache.set('test-key', 'test-value', 100);
    expect(persistentCache.get('test-key')).toBe('test-value');

    await new Promise(resolve => (setTimeout as any)(resolve, 150));
    expect(persistentCache.get('test-key')).toBeUndefined();
  });
});
