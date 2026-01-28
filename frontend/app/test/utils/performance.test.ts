/**
 * 性能监控工具单元测试
 */

import { performanceMonitor, PERFORMANCE_MARKS, PerformanceMarkName } from '../../src/utils/performance';

describe('PerformanceMonitor', () => {
  beforeEach(() => {
    performanceMonitor.clear();
  });

  test('should start and end mark', () => {
    performanceMonitor.startMark('test-mark');
    const duration = performanceMonitor.endMark('test-mark');

    expect(duration).toBeGreaterThanOrEqual(0);
    expect(duration).toBeLessThan(100); // Should be very fast
  });

  test('should measure function execution time', () => {
    const result = performanceMonitor.measure('test-measure', () => {
      // Simulate some work
      let sum = 0;
      for (let i = 0; i < 1000; i++) {
        sum += i;
      }
      return sum;
    });

    expect(result).toBe(499500);
  });

  test('should measure async function execution time', async () => {
    const result = await performanceMonitor.measureAsync('test-async', async () => {
      await new Promise(resolve => (setTimeout as any)(resolve, 50));
      return 'done';
    });

    expect(result).toBe('done');
  });

  test('should get mark by name', () => {
    performanceMonitor.startMark('test-mark');
    performanceMonitor.endMark('test-mark');

    const mark = performanceMonitor.getMark('test-mark');
    expect(mark).toBeDefined();
    expect(mark?.name).toBe('test-mark');
    expect(mark?.duration).toBeDefined();
  });

  test('should get all marks', () => {
    performanceMonitor.startMark('mark1');
    performanceMonitor.endMark('mark1');
    performanceMonitor.startMark('mark2');
    performanceMonitor.endMark('mark2');

    const marks = performanceMonitor.getAllMarks();
    expect(marks).toHaveLength(2);
  });

  test('should clear all marks', () => {
    performanceMonitor.startMark('test-mark');
    performanceMonitor.clear();

    const marks = performanceMonitor.getAllMarks();
    expect(marks).toHaveLength(0);
  });

  test('should generate report', () => {
    performanceMonitor.startMark('mark1');
    performanceMonitor.endMark('mark1');
    performanceMonitor.startMark('mark2');
    performanceMonitor.endMark('mark2');

    const report = performanceMonitor.generateReport();
    expect(report).toContain('Performance Report:');
    expect(report).toContain('mark1');
    expect(report).toContain('mark2');
  });

  test('should warn when mark already exists', () => {
    performanceMonitor.startMark('test-mark');

    // Spy on console.warn
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

    performanceMonitor.startMark('test-mark');

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('test-mark'),
    );

    consoleSpy.mockRestore();
  });

  test('should error when mark not found', () => {
    // Spy on console.error
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    performanceMonitor.endMark('non-existent');

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('non-existent'),
    );

    consoleSpy.mockRestore();
  });

  test('should handle promise with finally', async () => {
    performanceMonitor.startMark('promise-test');

    const promise = new Promise<string>((resolve) => {
      setTimeout(() => resolve('done'), 50);
    });

    const result = await performanceMonitor.measure('promise-test', () => promise);
    expect(result).toBe('done');

    const mark = performanceMonitor.getMark('promise-test');
    expect(mark?.duration).toBeDefined();
  });

  test('should handle errors in measure', () => {
    expect(() => {
      performanceMonitor.measure('error-test', () => {
        throw new Error('Test error');
      });
    }).toThrow('Test error');
  });

  test('should handle errors in measureAsync', async () => {
    await expect(
      performanceMonitor.measureAsync('error-test', async () => {
        throw new Error('Test error');
      }),
    ).rejects.toThrow('Test error');
  });
});

describe('PERFORMANCE_MARKS', () => {
  test('should have predefined marks', () => {
    expect(PERFORMANCE_MARKS.APP_INIT).toBe('APP_INIT');
    expect(PERFORMANCE_MARKS.NAVIGATION).toBe('NAVIGATION');
    expect(PERFORMANCE_MARKS.API_REQUEST).toBe('API_REQUEST');
    expect(PERFORMANCE_MARKS.SCREEN_RENDER).toBe('SCREEN_RENDER');
  });

  test('should have correct type', () => {
    const markName: PerformanceMarkName = PERFORMANCE_MARKS.APP_INIT;
    expect(markName).toBe('APP_INIT');
  });
});

// Note: Testing React hooks and components would require additional setup
// like @testing-library/react and react-test-renderer
// These tests focus on the core performance monitoring logic
