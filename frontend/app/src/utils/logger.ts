/**
 * 统一日志工具
 * 提供统一的日志接口，支持开发/生产环境的不同行为
 */

/**
 * 日志级别
 */
export const LogLevel = {
  DEBUG: 'debug',
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
} as const;

export type LogLevel = (typeof LogLevel)[keyof typeof LogLevel];

/**
 * 日志工具接口
 */
interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

/**
 * 日志配置
 */
interface LoggerConfig {
  /** 是否启用日志 */
  enabled: boolean;
  /** 最小日志级别 */
  minLevel: LogLevel;
  /** 是否包含时间戳 */
  includeTimestamp: boolean;
  /** 是否包含调用栈 */
  includeStackTrace: boolean;
}

/**
 * 默认配置
 */
const defaultConfig: LoggerConfig = {
  enabled: __DEV__,
  minLevel: LogLevel.DEBUG,
  includeTimestamp: __DEV__,
  includeStackTrace: __DEV__,
};

/**
 * 日志级别优先级
 */
const levelPriority: Record<LogLevel, number> = {
  [LogLevel.DEBUG]: 0,
  [LogLevel.INFO]: 1,
  [LogLevel.WARN]: 2,
  [LogLevel.ERROR]: 3,
};

/**
 * 格式化日志消息
 */
function formatMessage(level: LogLevel, args: unknown[]): unknown[] {
  const isTestEnv = typeof globalThis !== 'undefined' && (globalThis as any).__TEST__ === true;
  if (isTestEnv) {
    const message = args
      .map((a) => {
        if (typeof a === 'string') return a;
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      })
      .join(' ');
    return [`[${level.toUpperCase()}] ${message}`];
  }

  const parts: unknown[] = [];
  
  if (defaultConfig.includeTimestamp) {
    parts.push(`[${new Date().toISOString()}]`);
  }
  
  parts.push(`[${level.toUpperCase()}]`);
  
  if (defaultConfig.includeStackTrace && level === LogLevel.ERROR) {
    const stack = new Error().stack;
    if (stack) {
      parts.push('\nStack:', stack);
    }
  }
  
  return [...parts, ...args];
}

/**
 * 检查是否应该记录日志
 */
function shouldLog(level: LogLevel): boolean {
  if (!defaultConfig.enabled) {
    return false;
  }
  
  return levelPriority[level] >= levelPriority[defaultConfig.minLevel];
}

/**
 * 创建日志方法
 */
function createLogMethod(level: LogLevel): (...args: unknown[]) => void {
  return (...args: unknown[]) => {
    if (!shouldLog(level)) {
      return;
    }
    
    const formattedArgs = formatMessage(level, args);
    const consoleMethod = level === LogLevel.ERROR ? console.error 
      : level === LogLevel.WARN ? console.warn
      : level === LogLevel.INFO ? console.info
      : console.log;
    
    consoleMethod(...formattedArgs);
    
    // TODO: 生产环境可以在这里上报日志到监控服务
    if (!__DEV__ && level === LogLevel.ERROR) {
      // 上报错误日志到 Sentry 等服务
    }
  };
}

/**
 * 日志工具实例
 */
export const logger: Logger = {
  debug: createLogMethod(LogLevel.DEBUG),
  info: createLogMethod(LogLevel.INFO),
  warn: createLogMethod(LogLevel.WARN),
  error: createLogMethod(LogLevel.ERROR),
};

/**
 * 配置日志工具
 * @param config - 日志配置
 */
export function configureLogger(config: Partial<LoggerConfig>): void {
  Object.assign(defaultConfig, config);
}

/**
 * 导出默认 logger
 */
export default logger;
