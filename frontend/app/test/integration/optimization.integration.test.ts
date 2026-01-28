/**
 * 集成测试：验证优化效果
 * 测试整个系统的性能监控、缓存、验证和错误处理是否协同工作
 */

import { performanceMonitor, PERFORMANCE_MARKS } from '../../src/utils/performance';
import { memoryCache } from '../../src/utils/cache';
import {
  validate,
  createRequiredValidator,
  createEmailValidator,
  FormValidator,
} from '../../src/utils/validation';
import { errorHandler, ErrorCategory, ErrorLevel } from '../../src/utils/errorHandler';
import { paginate } from '../../src/api/helpers';

// Mock the client
jest.mock('../../src/api/client', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

import { get } from '../../src/api/client';

describe('集成测试：优化效果验证', () => {
  beforeEach(() => {
    // 清理所有监控和缓存
    performanceMonitor.clear();
    memoryCache.clear();
    errorHandler.clearErrors();
    jest.clearAllMocks();
  });

  describe('场景1：用户登录流程', () => {
    test('应该正确验证用户输入并处理错误', async () => {
      // 1. 验证邮箱格式
      const emailValidation = validate('user@example.com', [createEmailValidator()]);
      expect(emailValidation.success).toBe(true);

      // 2. 验证必填字段
      const passwordValidation = validate('', [createRequiredValidator('Password')]);
      expect(passwordValidation.success).toBe(false);
      expect(passwordValidation.errors).toContain('Password is required');

      // 3. 使用表单验证器验证整个表单
      const formValidator = new FormValidator();
      formValidator.validateField('email', 'user@example.com', [createEmailValidator()]);
      formValidator.validateField('password', 'password123', [createRequiredValidator('Password')]);

      expect(formValidator.hasErrors()).toBe(false);
    });
  });

  describe('场景2：品牌列表加载和缓存', () => {
    test('应该正确使用缓存减少 API 调用', async () => {
      // 1. 第一次加载（无缓存）
      (get as jest.Mock)
        .mockResolvedValueOnce({
          list: [
            { id: '1', brandName: 'Brand 1' },
            { id: '2', brandName: 'Brand 2' },
          ],
          total: 2,
        })
        .mockResolvedValueOnce({
          list: [
            { id: '1', brandName: 'Brand 1' },
            { id: '2', brandName: 'Brand 2' },
          ],
          total: 2,
        });

      const result1 = await paginate(get, '/api/brands', { pageNum: 1, pageSize: 10 });
      expect(result1.list).toHaveLength(2);
      expect(get).toHaveBeenCalledTimes(1);

      // 2. 第二次加载（有缓存，应该直接返回缓存数据）
      const result2 = await paginate(get, '/api/brands', { pageNum: 1, pageSize: 10 });
      expect(result2.list).toHaveLength(2);
      expect(get).toHaveBeenCalledTimes(1); // 没有额外调用

      // 3. 不同参数的请求（应该发起新的 API 调用）
      const result3 = await paginate(get, '/api/brands', { pageNum: 2, pageSize: 10 });
      expect(result3.list).toHaveLength(2);
      expect(get).toHaveBeenCalledTimes(2); // 有额外调用
    });
  });

  describe('场景3：错误处理和监控', () => {
    test('应该正确记录和处理错误', async () => {
      // 1. 模拟 API 错误
      const apiError = new Error('Network error');
      errorHandler.log(apiError, ErrorLevel.ERROR, ErrorCategory.NETWORK);

      // 2. 验证错误被正确记录
      const errors = errorHandler.getErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0].category).toBe(ErrorCategory.NETWORK);
      expect(errors[0].message).toBe('Network error');

      // 3. 验证可以按分类获取错误
      const networkErrors = errorHandler.getErrorsByCategory(ErrorCategory.NETWORK);
      expect(networkErrors).toHaveLength(1);
    });
  });

  describe('场景4：性能监控', () => {
    test('应该正确测量操作性能', async () => {
      // 1. 开始性能测量
      performanceMonitor.startMark(PERFORMANCE_MARKS.API_REQUEST);

      // 2. 模拟异步操作
      (get as jest.Mock).mockResolvedValue({ data: 'test' });
      await get('/api/test');

      // 3. 结束性能测量
      const duration = performanceMonitor.endMark(PERFORMANCE_MARKS.API_REQUEST);

      // 4. 验证性能数据
      expect(duration).toBeGreaterThan(0);
      const mark = performanceMonitor.getMark(PERFORMANCE_MARKS.API_REQUEST);
      expect(mark?.duration).toBe(duration);

      // 5. 生成性能报告
      const report = performanceMonitor.generateReport();
      expect(report).toContain('API_REQUEST');
      expect(report).toContain(`${duration.toFixed(2)}ms`);
    });
  });

  describe('场景5：完整业务流程', () => {
    test('应该协同工作整个优化系统', async () => {
      // 1. 性能监控开始
      performanceMonitor.startMark('business-process');

      // 2. 验证用户输入
      const formValidator = new FormValidator();
      formValidator.validateField('email', 'test@example.com', [createEmailValidator()]);
      formValidator.validateField('password', 'password123', [createRequiredValidator('Password')]);

      if (formValidator.hasErrors()) {
        const errors = formValidator.getErrors();
        throw new Error(`Validation failed: ${JSON.stringify(errors)}`);
      }

      // 3. 执行 API 调用（带缓存）
      (get as jest.Mock).mockResolvedValue({
        list: [{ id: '1', name: 'Item 1' }],
        total: 1,
      });

      const result = await paginate(get, '/api/items', { pageNum: 1, pageSize: 10 });
      expect(result.list).toHaveLength(1);

      // 4. 模拟错误情况
      try {
        (get as jest.Mock).mockRejectedValue(new Error('API Error'));
        await get('/api/error');
      } catch (error) {
        errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.BUSINESS_LOGIC);
      }

      // 5. 验证所有组件协同工作
      expect(formValidator.hasErrors()).toBe(false); // 验证通过
      expect(result.list).toHaveLength(1); // API 调用成功
      expect(errorHandler.hasErrors()).toBe(true); // 错误被记录

      // 6. 结束性能监控
      const duration = performanceMonitor.endMark('business-process');
      expect(duration).toBeGreaterThan(0);

      // 7. 生成综合报告
      const performanceReport = performanceMonitor.generateReport();
      const errorStats = errorHandler.getErrors();

      expect(performanceReport).toContain('business-process');
      expect(errorStats).toHaveLength(1);
      expect(errorStats[0].category).toBe(ErrorCategory.BUSINESS_LOGIC);
    });
  });

  describe('场景6：缓存失效和更新', () => {
    test('应该正确处理缓存失效和更新', async () => {
      const cacheKey = 'test-cache';

      // 1. 设置缓存
      memoryCache.set(cacheKey, { value: 'cached-data' }, 100);

      // 2. 验证缓存存在
      expect(memoryCache.get(cacheKey)).toEqual({ value: 'cached-data' });

      // 3. 手动删除缓存（模拟过期）
      memoryCache.delete(cacheKey);

      // 4. 验证缓存被删除
      expect(memoryCache.get(cacheKey)).toBeUndefined();

      // 5. 设置新数据
      memoryCache.set(cacheKey, { value: 'new-data' });

      // 6. 验证新数据
      expect(memoryCache.get(cacheKey)).toEqual({ value: 'new-data' });
    });
  });

  describe('场景7：批量操作和错误恢复', () => {
    test('应该正确处理批量操作和错误恢复', async () => {
      // 1. 记录初始错误状态
      const initialErrorCount = errorHandler.getErrors().length;

      // 2. 模拟多个操作，其中一些失败
      const operations = [
        () => Promise.resolve('success1'),
        () => Promise.reject(new Error('Error1')),
        () => Promise.resolve('success2'),
        () => Promise.reject(new Error('Error2')),
      ];

      // 3. 执行操作并记录错误
      for (const operation of operations) {
        try {
          await operation();
        } catch (error) {
          errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.BUSINESS_LOGIC);
        }
      }

      // 4. 验证错误被记录
      const errors = errorHandler.getErrors();
      expect(errors).toHaveLength(initialErrorCount + 2);

      // 5. 清理错误
      errorHandler.clearErrors();
      expect(errorHandler.getErrors()).toHaveLength(0);
    });
  });
});
