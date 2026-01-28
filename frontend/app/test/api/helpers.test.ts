/**
 * API 辅助工具单元测试
 */

import {
  paginate,
  queryList,
  fetchDetail,
  create,
  update,
  removeItem,
  batch,
  withRetry,
  withCache,
  buildQueryString,
  validatePageParams,
  DEFAULT_PAGE_PARAMS,
  // PageQuery, // TODO: 将来需要时再启用
} from '../../src/api/helpers';

// Mock the client module
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  remove: jest.fn(),
}));

import { get, post, put, remove } from '../../src/api/client';

describe('API Helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('paginate', () => {
    test('should call get with correct params', async () => {
      (get as jest.Mock).mockResolvedValue({
        list: [{ id: 1 }],
        total: 1,
      });

      const result = await paginate(get, '/api/test', { pageNum: 1, pageSize: 10 });

      expect(get).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          params: expect.objectContaining({
            pageNum: 1,
            pageSize: 10,
          }),
        }),
      );
      expect(result.list).toHaveLength(1);
    });

    test('should use default page params', async () => {
      (get as jest.Mock).mockResolvedValue({
        list: [],
        total: 0,
      });

      await paginate(get, '/api/test');

      expect(get).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          params: expect.objectContaining(DEFAULT_PAGE_PARAMS),
        }),
      );
    });

    test('should merge params with defaults', async () => {
      (get as jest.Mock).mockResolvedValue({
        list: [],
        total: 0,
      });

      await paginate(get, '/api/test', { pageNum: 2, sortField: 'name' });

      expect(get).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          params: expect.objectContaining({
            pageNum: 2,
            pageSize: 20,
            sortField: 'name',
          }),
        }),
      );
    });

    test('should call post with correct params', async () => {
      (post as jest.Mock).mockResolvedValue({
        list: [{ id: 1 }],
        total: 1,
      });

      await paginate(post, '/api/test', { pageNum: 1 });

      expect(post).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          pageNum: 1,
          pageSize: 20,
        }),
        undefined,
      );
    });
  });

  describe('queryList', () => {
    test('should call get and return list', async () => {
      (get as jest.Mock).mockResolvedValue({
        list: [{ id: 1 }, { id: 2 }],
      });

      const result = await queryList(get, '/api/test', { keyword: 'test' });

      expect(get).toHaveBeenCalledWith('/api/test', { keyword: 'test' }, undefined);
      expect(result).toHaveLength(2);
    });

    test('should call post and return list', async () => {
      (post as jest.Mock).mockResolvedValue({
        list: [{ id: 1 }],
      });

      const result = await queryList(post, '/api/test', { filter: 'active' });

      expect(post).toHaveBeenCalledWith('/api/test', { filter: 'active' }, undefined);
      expect(result).toHaveLength(1);
    });
  });

  describe('fetchDetail', () => {
    test('should fetch detail with id', async () => {
      (get as jest.Mock).mockResolvedValue({ id: 1, name: 'Test' });

      const result = await fetchDetail(get, '/api/test', '123');

      expect(get).toHaveBeenCalledWith('/api/test/123', undefined);
      expect(result).toEqual({ id: 1, name: 'Test' });
    });

    test('should fetch detail without id', async () => {
      (get as jest.Mock).mockResolvedValue({ id: 1, name: 'Test' });

      await fetchDetail(get, '/api/test');

      expect(get).toHaveBeenCalledWith('/api/test', undefined);
    });
  });

  describe('create', () => {
    test('should create resource', async () => {
      (post as jest.Mock).mockResolvedValue({ id: 1, name: 'Created' });

      const result = await create(post, '/api/test', { name: 'Created' });

      expect(post).toHaveBeenCalledWith('/api/test', { name: 'Created' }, undefined);
      expect(result).toEqual({ id: 1, name: 'Created' });
    });
  });

  describe('update', () => {
    test('should update resource', async () => {
      (put as jest.Mock).mockResolvedValue({ id: 1, name: 'Updated' });

      const result = await update(put, '/api/test', '123', { name: 'Updated' });

      expect(put).toHaveBeenCalledWith('/api/test/123', { name: 'Updated' }, undefined);
      expect(result).toEqual({ id: 1, name: 'Updated' });
    });
  });

  describe('removeItem', () => {
    test('should remove resource', async () => {
      (remove as jest.Mock).mockResolvedValue(undefined);

      await removeItem(remove, '/api/test', '123');

      expect(remove).toHaveBeenCalledWith('/api/test/123', undefined);
    });
  });

  describe('batch', () => {
    test('should perform batch operation', async () => {
      (post as jest.Mock).mockResolvedValue(undefined);

      await batch(post, '/api/test', [{ id: 1 }, { id: 2 }]);

      expect(post).toHaveBeenCalledWith('/api/test/batch', [{ id: 1 }, { id: 2 }], undefined);
    });
  });

  describe('withRetry', () => {
    test('should retry on failure', async () => {
      let attempts = 0;
      const mockFn = jest.fn().mockImplementation(() => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Retry error');
        }
        return 'success';
      });

      const retryFn = withRetry(mockFn, 3, 10);
      const result = await retryFn();

      expect(attempts).toBe(3);
      expect(result).toBe('success');
    });

    test('should fail after max retries', async () => {
      const mockFn = jest.fn().mockRejectedValue(new Error('Always fails'));

      const retryFn = withRetry(mockFn, 2, 10);

      await expect(retryFn()).rejects.toThrow('Always fails');
      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    test('should succeed on first try', async () => {
      const mockFn = jest.fn().mockResolvedValue('success');

      const retryFn = withRetry(mockFn, 3, 10);
      const result = await retryFn();

      expect(result).toBe('success');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('withCache', () => {
    test('should cache and return value', async () => {
      const mockFn = jest.fn().mockResolvedValue('cached-value');

      const cachedFn = withCache(mockFn, 'test-cache', 1000);
      const result1 = await cachedFn();
      const result2 = await cachedFn();

      expect(result1).toBe('cached-value');
      expect(result2).toBe('cached-value');
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    test('should expire cache after TTL', async () => {
      const mockFn = jest.fn()
        .mockResolvedValueOnce('value1')
        .mockResolvedValueOnce('value2');

      const cachedFn = withCache(mockFn, 'test-cache', 50);
      const result1 = await cachedFn();

      await new Promise(resolve => (setTimeout as any)(resolve, 100));

      const result2 = await cachedFn();

      expect(result1).toBe('value1');
      expect(result2).toBe('value2');
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });

  describe('buildQueryString', () => {
    test('should build query string from params', () => {
      const params = {
        page: 1,
        size: 10,
        keyword: 'test',
      };

      const queryString = buildQueryString(params);

      expect(queryString).toContain('page=1');
      expect(queryString).toContain('size=10');
      expect(queryString).toContain('keyword=test');
    });

    test('should handle array values', () => {
      const params = {
        ids: [1, 2, 3],
      };

      const queryString = buildQueryString(params);

      expect(queryString).toContain('ids=1');
      expect(queryString).toContain('ids=2');
      expect(queryString).toContain('ids=3');
    });

    test('should skip undefined and null values', () => {
      const params = {
        valid: 'value',
        undefined: undefined,
        null: null,
      };

      const queryString = buildQueryString(params);

      expect(queryString).toContain('valid=value');
      expect(queryString).not.toContain('undefined');
      expect(queryString).not.toContain('null');
    });
  });

  describe('validatePageParams', () => {
    test('should return default values for empty params', () => {
      const result = validatePageParams();

      expect(result.pageNum).toBe(1);
      expect(result.pageSize).toBe(20);
    });

    test('should merge params with defaults', () => {
      const result = validatePageParams({ pageNum: 2 });

      expect(result.pageNum).toBe(2);
      expect(result.pageSize).toBe(20);
    });

    test('should ensure pageNum is at least 1', () => {
      const result = validatePageParams({ pageNum: 0 });

      expect(result.pageNum).toBe(1);
    });

    test('should ensure pageSize is at most 100', () => {
      const result = validatePageParams({ pageSize: 150 });

      expect(result.pageSize).toBe(100);
    });

    test('should ensure pageSize is at least 1', () => {
      const result = validatePageParams({ pageSize: 0 });

      expect(result.pageSize).toBe(1);
    });
  });
});
