/**
 * 错误处理工具
 * 统一处理和报告错误
 */

import { showToast } from './toast';

/**
 * 错误级别（避免使用 enum）
 */
export const ErrorLevel = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical',
} as const;

export type ErrorLevel = (typeof ErrorLevel)[keyof typeof ErrorLevel];

/**
 * 错误分类（避免使用 enum）
 */
export const ErrorCategory = {
  NETWORK: 'network',
  VALIDATION: 'validation',
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  BUSINESS_LOGIC: 'business_logic',
  SYSTEM: 'system',
  UNKNOWN: 'unknown',
} as const;

export type ErrorCategory = (typeof ErrorCategory)[keyof typeof ErrorCategory];

/**
 * 错误信息接口
 */
interface AppError {
  message: string;
  level: ErrorLevel;
  category: ErrorCategory;
  code?: string | number;
  details?: unknown;
  stack?: string;
  timestamp: number;
}

/**
 * 错误指纹（用于去重）
 */
interface ErrorFingerprint {
  message: string;
  category: ErrorCategory;
  code?: string | number;
  timestamp: number;
}

/**
 * 错误处理器类
 */
class ErrorHandler {
  private errors: AppError[] = [];
  private maxErrors = 100; // 最多保存 100 条错误记录
  private recentFingerprints: ErrorFingerprint[] = [];
  private dedupeWindowMs = 5000; // 5秒内的相同错误去重

  /**
   * 生成错误指纹
   */
  private generateFingerprint(
    message: string,
    category: ErrorCategory,
    code?: string | number,
  ): string {
    return `${category}:${code || 'no-code'}:${message}`;
  }

  /**
   * 检查是否为重复错误
   */
  private isDuplicateError(
    message: string,
    category: ErrorCategory,
    code?: string | number,
  ): boolean {
    const fingerprint = this.generateFingerprint(message, category, code);
    const now = Date.now();

    // 清理过期的指纹
    this.recentFingerprints = this.recentFingerprints.filter(
      (fp) => now - fp.timestamp < this.dedupeWindowMs,
    );

    // 检查是否存在相同指纹
    const isDuplicate = this.recentFingerprints.some(
      (fp) => this.generateFingerprint(fp.message, fp.category, fp.code) === fingerprint,
    );

    if (!isDuplicate) {
      // 添加新指纹
      this.recentFingerprints.push({
        message,
        category,
        code,
        timestamp: now,
      });
    }

    return isDuplicate;
  }

  /**
   * 记录错误
   * @param error - 错误对象或错误消息
   * @param level - 错误级别
   * @param category - 错误分类
   * @param code - 错误码
   * @param details - 错误详情
   * @param skipDedupe - 跳过去重（默认 false）
   */
  log(
    error: unknown,
    level: ErrorLevel = ErrorLevel.ERROR,
    category: ErrorCategory = ErrorCategory.UNKNOWN,
    code?: string | number,
    details?: unknown,
    skipDedupe = false,
  ): void {
    const errorMessage = this.extractErrorMessage(error);
    
    // 错误去重（可选）
    if (!skipDedupe && this.isDuplicateError(errorMessage, category, code)) {
      if (__DEV__) {
        console.log('[ErrorHandler] Duplicate error suppressed:', errorMessage);
      }
      return;
    }

    const stack = error instanceof Error ? error.stack : undefined;

    const appError: AppError = {
      message: errorMessage,
      level,
      category,
      code,
      details,
      stack,
      timestamp: Date.now(),
    };

    // 添加到错误列表
    this.errors.push(appError);

    // 保持错误列表大小
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    // 记录到控制台
    this.logToConsole(appError);

    // 上报错误（生产环境）
    this.reportError(appError);
  }

  /**
   * 提取错误消息
   * @param error - 错误对象
   * @returns 错误消息字符串
   */
  private extractErrorMessage(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }

    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'object' && error !== null) {
      try {
        return JSON.stringify(error);
      } catch {
        return 'Unknown error';
      }
    }

    return 'Unknown error';
  }

  /**
   * 记录到控制台
   * @param error - 错误对象
   */
  private logToConsole(error: AppError): void {
    if (!__DEV__) {
      return;
    }

    const logMethod = error.level === ErrorLevel.CRITICAL ? 'error' : 'warn';
    console[logMethod]('[ErrorHandler]', {
      message: error.message,
      category: error.category,
      code: error.code,
      details: error.details,
      stack: error.stack,
    });
  }

  /**
   * 上报错误
   * @param error - 错误对象
   */
  private reportError(_error: AppError): void {
    // TODO: 在生产环境中集成错误监控服务，如 Sentry、Bugsnag 等
    // 这里可以发送错误到后端监控系统
    if (!__DEV__) {
      // 模拟上报
      // fetch('/api/errors', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(error),
      // }).catch(() => {});
    }
  }

  /**
   * 获取错误列表
   * @returns 错误列表
   */
  getErrors(): AppError[] {
    return [...this.errors];
  }

  /**
   * 清空错误列表
   */
  clearErrors(): void {
    this.errors = [];
    // 同时清理去重指纹，避免“清空后仍被判定为重复错误”
    this.recentFingerprints = [];
  }

  /**
   * 根据分类获取错误
   * @param category - 错误分类
   * @returns 错误列表
   */
  getErrorsByCategory(category: ErrorCategory): AppError[] {
    return this.errors.filter((error) => error.category === category);
  }

  /**
   * 获取最新错误
   * @returns 最新错误
   */
  getLatestError(): AppError | undefined {
    return this.errors[this.errors.length - 1];
  }

  /**
   * 是否有错误
   * @returns 是否有错误
   */
  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  /**
   * 配置去重窗口时间
   * @param windowMs - 去重窗口时间（毫秒）
   */
  setDedupeWindow(windowMs: number): void {
    this.dedupeWindowMs = Math.max(0, windowMs);
  }

  /**
   * 获取错误统计
   */
  getStats(): {
    total: number;
    byCategory: Record<ErrorCategory, number>;
    byLevel: Record<ErrorLevel, number>;
  } {
    const byCategory = {} as Record<ErrorCategory, number>;
    const byLevel = {} as Record<ErrorLevel, number>;

    this.errors.forEach((error) => {
      byCategory[error.category] = (byCategory[error.category] || 0) + 1;
      byLevel[error.level] = (byLevel[error.level] || 0) + 1;
    });

    return {
      total: this.errors.length,
      byCategory,
      byLevel,
    };
  }
}

/**
 * 全局错误处理器实例
 */
export const errorHandler = new ErrorHandler();

/**
 * 创建错误处理装饰器
 * @param category - 错误分类
 * @param level - 错误级别
 * @returns 装饰器函数
 */
export function handleErrors(
  category: ErrorCategory = ErrorCategory.UNKNOWN,
  level: ErrorLevel = ErrorLevel.ERROR,
) {
  return function (target: unknown, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: unknown[]) {
      try {
        return await originalMethod.apply(this, args);
      } catch (error) {
        errorHandler.log(error, level, category);
        throw error;
      }
    };

    return descriptor;
  };
}

/**
 * 异步错误处理包装器
 * @param promise - Promise
 * @param category - 错误分类
 * @param level - 错误级别
 * @returns 包装后的 Promise
 */
export function withErrorHandling<T>(
  promise: Promise<T>,
  category: ErrorCategory = ErrorCategory.UNKNOWN,
  level: ErrorLevel = ErrorLevel.ERROR,
): Promise<T> {
  return promise.catch((error) => {
    errorHandler.log(error, level, category);
    throw error;
  });
}

/**
 * 网络错误处理
 * @param error - 网络错误
 * @returns 处理后的错误消息
 */
export function handleNetworkError(error: unknown): string {
  errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.NETWORK);

  // 提取错误消息
  let message = 'Network error';

  if (error instanceof Error) {
    if (error.message.includes('Network request failed')) {
      message = 'Network connection failed. Please check your network.';
    } else if (error.message.includes('timeout')) {
      message = 'Request timeout. Please try again.';
    } else {
      message = error.message;
    }
  }

  // 显示 toast 提示用户
  showToast(message);

  return message;
}

/**
 * 验证错误处理
 * @param error - 验证错误
 * @returns 处理后的错误消息
 */
export function handleValidationError(error: unknown): string {
  errorHandler.log(error, ErrorLevel.WARNING, ErrorCategory.VALIDATION);

  let message = 'Validation failed';

  if (error instanceof Error) {
    message = error.message;
  }

  // 显示 toast 提示用户
  showToast(message);

  return message;
}

/**
 * 从错误对象中提取后端返回的 message（与统一响应 message/msg 一致）
 */
function getBackendMessage(error: unknown): string | undefined {
  if (error && typeof error === 'object') {
    const o = error as Record<string, unknown>;
    const msg = (o.message ?? o.msg) as string | undefined;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  if (error instanceof Error && error.message) return error.message;
  return undefined;
}

/**
 * 认证错误处理
 * 优先展示后端返回的 message，否则使用默认文案
 * @param error - 认证错误
 */
export function handleAuthError(error: unknown): void {
  errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.AUTHENTICATION);
  const message = getBackendMessage(error) ?? '登录失败，请重试';
  showToast(message);
}

/**
 * 业务逻辑错误处理
 * @param error - 业务错误
 * @returns 处理后的错误消息
 */
export function handleBusinessError(error: unknown): string {
  errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.BUSINESS_LOGIC);

  let message = 'Business logic error';

  if (error instanceof Error) {
    message = error.message;
  }

  // 显示 toast 提示用户
  showToast(message);

  return message;
}

/**
 * 未知错误处理
 * @param error - 未知错误
 * @returns 处理后的错误消息
 */
export function handleUnknownError(error: unknown): string {
  errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.UNKNOWN);

  let message = 'An unknown error occurred';

  if (error instanceof Error) {
    message = error.message;
  }

  // 显示 toast 提示用户
  showToast(message);

  return message;
}

/**
 * 导出类型
 */
export type { AppError };
