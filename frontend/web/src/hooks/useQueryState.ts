import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * 配置项接口
 */
interface UseQueryStateOptions<T> {
  // 默认值，当 URL 中没有该参数时返回
  defaultValue?: T;
  // 序列化函数：将状态转换为字符串写入 URL
  serialize?: (value: T) => string;
  // 反序列化函数：将 URL 字符串转换为状态
  deserialize?: (value: string) => T;
  // 是否替换当前历史记录而不是添加新记录（默认 false）
  replace?: boolean;
}

/**
 * 封装 Hook：useQueryState
 */
export function useQueryState<T = string>(
  key: string,
  options: UseQueryStateOptions<T> = {},
): [T, (newValue: T | ((prev: T) => T)) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. 设置默认配置
  const {
    defaultValue,
    serialize = String,
    deserialize = (v) => v as unknown as T,
    replace = false,
  } = options;

  // 2. 读取状态 (Read)
  const state = useMemo(() => {
    const valueInUrl = searchParams.get(key);
    if (valueInUrl === null) {
      return defaultValue as T;
    }
    try {
      return deserialize(valueInUrl);
    } catch (error) {
      console.error(`Error deserializing query param "${key}":`, error);
      return defaultValue as T;
    }
  }, [searchParams, key, defaultValue, deserialize]);

  // 3. 更新状态 (Write)
  const setState = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setSearchParams(
        (prevParams) => {
          // 获取当前最新的值（用于处理函数式更新）
          const currentValueStr = prevParams.get(key);
          const currentValue =
            currentValueStr === null
              ? defaultValue
              : deserialize(currentValueStr);

          // 计算新值
          const resolvedValue =
            newValue instanceof Function
              ? newValue(currentValue as T)
              : newValue;

          // 创建新的 URLSearchParams 对象以保持不可变性
          const newParams = new URLSearchParams(prevParams);

          if (
            resolvedValue === undefined ||
            resolvedValue === null ||
            resolvedValue === ''
          ) {
            // 如果值为空，从 URL 中移除该参数，保持 URL 干净
            newParams.delete(key);
          } else {
            newParams.set(key, serialize(resolvedValue));
          }

          return newParams;
        },
        { replace }, // 控制是 push 还是 replace 历史记录
      );
    },
    [key, setSearchParams, serialize, deserialize, defaultValue, replace],
  );

  return [state, setState];
}
