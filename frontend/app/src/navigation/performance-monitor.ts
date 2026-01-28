/**
 * 导航性能监控工具
 * 用于测量和分析导航性能
 */

interface NavigationMetric {
  routeName: string;
  timestamp: number;
  duration?: number;
  type: 'navigate' | 'goBack' | 'push' | 'replace';
}

class NavigationPerformanceMonitor {
  private metrics: NavigationMetric[] = [];
  private startTime: number = 0;
  private isEnabled: boolean = __DEV__;

  /**
   * 启用或禁用性能监控
   */
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  /**
   * 开始记录导航操作
   */
  startTracking(
    routeName: string,
    type: NavigationMetric['type'] = 'navigate',
  ) {
    if (!this.isEnabled) return;

    this.startTime = Date.now();
    this.metrics.push({
      routeName,
      timestamp: this.startTime,
      type,
    });
  }

  /**
   * 结束记录并计算耗时
   */
  endTracking() {
    if (!this.isEnabled || this.startTime === 0) return;

    const duration = Date.now() - this.startTime;
    const lastMetric = this.metrics[this.metrics.length - 1];
    
    if (lastMetric) {
      lastMetric.duration = duration;
    }

    if (__DEV__) {
      console.log(
        `[Navigation] ${lastMetric?.type} to ${lastMetric?.routeName}: ${duration}ms`,
      );
    }

    this.startTime = 0;
  }

  /**
   * 获取所有性能指标
   */
  getMetrics(): NavigationMetric[] {
    return [...this.metrics];
  }

  /**
   * 获取平均导航时间
   */
  getAverageNavigationTime(): number {
    const metricsWithDuration = this.metrics.filter((m) => m.duration);
    
    if (metricsWithDuration.length === 0) return 0;

    const totalDuration = metricsWithDuration.reduce(
      (sum, m) => sum + (m.duration || 0),
      0,
    );

    return totalDuration / metricsWithDuration.length;
  }

  /**
   * 获取最慢的导航操作
   */
  getSlowestNavigations(count: number = 5): NavigationMetric[] {
    return [...this.metrics]
      .filter((m) => m.duration)
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))
      .slice(0, count);
  }

  /**
   * 获取特定路由的性能统计
   */
  getRouteStatistics(routeName: string) {
    const routeMetrics = this.metrics.filter(
      (m) => m.routeName === routeName && m.duration,
    );

    if (routeMetrics.length === 0) {
      return null;
    }

    const durations = routeMetrics.map((m) => m.duration || 0);
    const sum = durations.reduce((a, b) => a + b, 0);
    const avg = sum / durations.length;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    return {
      routeName,
      count: routeMetrics.length,
      average: avg,
      min,
      max,
    };
  }

  /**
   * 生成性能报告
   */
  generateReport(): string {
    const avgTime = this.getAverageNavigationTime();
    const slowest = this.getSlowestNavigations(3);
    const totalNavigations = this.metrics.length;

    let report = '\n========== 导航性能报告 ==========\n';
    report += `总导航次数: ${totalNavigations}\n`;
    report += `平均导航时间: ${avgTime.toFixed(2)}ms\n`;
    report += '\n最慢的3次导航:\n';

    slowest.forEach((metric, index) => {
      report += `${index + 1}. ${metric.type} to ${metric.routeName}: ${metric.duration}ms\n`;
    });

    report += '=====================================\n';

    return report;
  }

  /**
   * 打印性能报告
   */
  printReport() {
    if (!this.isEnabled) {
      console.log('[Navigation] Performance monitoring is disabled');
      return;
    }

    console.log(this.generateReport());
  }

  /**
   * 清除所有指标
   */
  clearMetrics() {
    this.metrics = [];
    this.startTime = 0;
  }

  /**
   * 导出指标数据（用于分析）
   */
  exportMetrics(): string {
    return JSON.stringify(this.metrics, null, 2);
  }

  /**
   * 检测性能问题
   */
  detectPerformanceIssues(): Array<{
    issue: string;
    severity: 'low' | 'medium' | 'high';
    details: string;
  }> {
    const issues: Array<{
      issue: string;
      severity: 'low' | 'medium' | 'high';
      details: string;
    }> = [];

    // 检测平均导航时间过长
    const avgTime = this.getAverageNavigationTime();
    if (avgTime > 300) {
      issues.push({
        issue: '平均导航时间过长',
        severity: 'high',
        details: `平均导航时间 ${avgTime.toFixed(2)}ms 超过建议值 300ms`,
      });
    } else if (avgTime > 200) {
      issues.push({
        issue: '平均导航时间较长',
        severity: 'medium',
        details: `平均导航时间 ${avgTime.toFixed(2)}ms 超过建议值 200ms`,
      });
    }

    // 检测特定路由性能问题
    const uniqueRoutes = [...new Set(this.metrics.map((m) => m.routeName))];
    uniqueRoutes.forEach((routeName) => {
      const stats = this.getRouteStatistics(routeName);
      if (stats && stats.average > 400) {
        issues.push({
          issue: `路由 ${routeName} 性能较差`,
          severity: stats.average > 600 ? 'high' : 'medium',
          details: `平均加载时间 ${stats.average.toFixed(2)}ms，建议优化`,
        });
      }
    });

    return issues;
  }

  /**
   * 打印性能问题
   */
  printPerformanceIssues() {
    const issues = this.detectPerformanceIssues();

    if (issues.length === 0) {
      console.log('[Navigation] 未检测到性能问题 ✅');
      return;
    }

    console.log('\n========== 导航性能问题 ==========');
    issues.forEach((issue, index) => {
      const icon =
        issue.severity === 'high' ? '🔴' : issue.severity === 'medium' ? '🟡' : '🟢';
      console.log(`${index + 1}. ${icon} [${issue.severity.toUpperCase()}] ${issue.issue}`);
      console.log(`   ${issue.details}`);
    });
    console.log('=====================================\n');
  }
}

// 创建单例实例
export const navigationPerformanceMonitor = new NavigationPerformanceMonitor();

/**
 * 性能监控装饰器（用于包装导航函数）
 */
export function withPerformanceTracking<T extends (...args: unknown[]) => unknown>(
  fn: T,
  name: string,
  type: NavigationMetric['type'] = 'navigate',
): T {
  return ((...args: unknown[]) => {
    navigationPerformanceMonitor.startTracking(name, type);
    
    try {
      const result = fn(...args);
      
      // 如果是 Promise，等待完成后再结束追踪
      if (result instanceof Promise) {
        return result.finally(() => {
          navigationPerformanceMonitor.endTracking();
        });
      }
      
      navigationPerformanceMonitor.endTracking();
      return result;
    } catch (error) {
      navigationPerformanceMonitor.endTracking();
      throw error;
    }
  }) as T;
}

/**
 * React Hook 用于监控组件导航性能
 */
export function useNavigationPerformance(routeName: string) {
  if (__DEV__) {
    const startTime = Date.now();

    // 组件挂载时开始记录
    console.log(`[Navigation] Screen mounted: ${routeName}`);

    // 组件卸载时结束记录
    return () => {
      const duration = Date.now() - startTime;
      console.log(
        `[Navigation] Screen unmounted: ${routeName} (stayed for ${duration}ms)`,
      );
    };
  }

  return () => {};
}

/**
 * 导航性能基准测试
 */
export async function runNavigationBenchmark() {
  if (!__DEV__) {
    console.warn('Benchmark should only run in development');
    return;
  }

  console.log('\n========== 导航性能基准测试 ==========');

  // Import dynamically to avoid circular dependencies in benchmark context
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { navigate, goBack } = require('./index');
  
  // 清除之前的指标
  navigationPerformanceMonitor.clearMetrics();

  // 测试多次导航
  const testRoutes = ['Brand', 'Setting', 'Todo'];
  
  for (const route of testRoutes) {
    navigationPerformanceMonitor.startTracking(route, 'navigate');
    navigate(route);
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 500));
    navigationPerformanceMonitor.endTracking();
    
    navigationPerformanceMonitor.startTracking(route, 'goBack');
    goBack();
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 500));
    navigationPerformanceMonitor.endTracking();
  }

  // 打印报告
  navigationPerformanceMonitor.printReport();
  navigationPerformanceMonitor.printPerformanceIssues();
  
  console.log('=====================================\n');
}

export default navigationPerformanceMonitor;
