import { useFocusEffect } from '@react-navigation/native';
import { createStore, Provider } from 'jotai';
import React, { useCallback, useMemo, useRef } from 'react';

/**
 * 页面级别的 Jotai Store 管理
 * 为每个页面创建独立的 store，并在页面返回时自动重置
 */

/**
 * Jotai Store 类型
 */
type JotaiStore = ReturnType<typeof createStore>;

/**
 * 重置 store 中所有 atom 的函数类型
 */
export type ResetStoreFunction = (store: JotaiStore) => void;

/**
 * 页面 Store 配置
 */
export interface PageStoreConfig {
  /**
   * 重置 store 的函数
   * 在页面返回时调用，用于重置所有 atom 值
   */
  resetStore?: ResetStoreFunction;
}

/**
 * 使用页面级别的 Jotai Store
 * 
 * @param resetStore - 可选的重置函数，在页面返回时调用
 * @returns 包含 store 和 Provider 组件的对象
 * 
 * @example
 * ```tsx
 * function MyPage() {
 *   const { store, PageProvider } = usePageStore((store) => {
 *     store.set(searchTextAtom, '');
 *     store.set(filterAtom, null);
 *   });
 * 
 *   return (
 *     <PageProvider>
 *       <MyContent />
 *     </PageProvider>
 *   );
 * }
 * ```
 */
export function usePageStore(resetStore?: ResetStoreFunction) {
  const storeRef = useRef<JotaiStore | null>(null);

  // 创建 store（仅在首次渲染时创建）
  const store = useMemo(() => {
    if (!storeRef.current) {
      storeRef.current = createStore();
    }
    return storeRef.current;
  }, []);

  // 监听页面返回，自动重置 store
  useFocusEffect(
    useCallback(() => {
      // 页面获得焦点时不做任何操作
      return () => {
        // 页面失去焦点时（返回）重置 store
        if (resetStore && storeRef.current) {
          resetStore(storeRef.current);
        }
      };
    }, [resetStore]),
  );

  // Provider 组件
  const PageProvider = useMemo(
    () => {
      const PageProviderWrapper = ({ children }: { children: React.ReactNode }) => {
        return React.createElement(Provider, { store }, children);
      };
      return PageProviderWrapper;
    },
    [store],
  );

  return {
    store,
    PageProvider,
  };
}

/**
 * 监听页面返回并执行回调
 * 用于在页面返回时重置 store 或其他清理操作
 * 
 * @param onBlur - 页面失去焦点时（返回）执行的回调
 * 
 * @example
 * ```tsx
 * function MyPage() {
 *   usePageBlur(() => {
 *     // 页面返回时执行清理操作
 *     resetStore();
 *   });
 * 
 *   return <MyContent />;
 * }
 * ```
 */
export function usePageBlur(onBlur: () => void) {
  useFocusEffect(
    useCallback(() => {
      // 页面获得焦点时不做任何操作
      return () => {
        // 页面失去焦点时（返回）执行回调
        onBlur();
      };
    }, [onBlur]),
  );
}

/**
 * 创建页面级别的 Jotai Store（非 Hook 版本）
 * 适用于需要在组件外部创建 store 的场景
 * 
 * @param resetStore - 可选的重置函数
 * @returns 包含 store 和重置函数的对象
 * 
 * @example
 * ```tsx
 * const { store, resetStore, PageProvider } = createPageStore((store) => {
 *   store.set(searchTextAtom, '');
 * });
 * ```
 */
export function createPageStore(resetStore?: ResetStoreFunction) {
  const store = createStore();

  const reset = () => {
    if (resetStore) {
      resetStore(store);
    }
  };

  const PageProvider = ({ children }: { children: React.ReactNode }) => {
    return React.createElement(Provider, { store }, children);
  };

  return {
    store,
    resetStore: reset,
    PageProvider,
  };
}
