/**
 * 列表搜索 Hook
 * 封装列表页面的搜索逻辑，减少冗余代码
 * 
 * @example
 * ```tsx
 * const { searchText, setSearchText, searchKeyword, triggerSearch } = useListSearch({
 *   onSearch: (keyword) => {
 *     fetchList({ page: 1, isRefresh: true, keyword });
 *   },
 *   debounceWait: 500,
 * });
 * ```
 */
import { useDebounceFn, useMemoizedFn } from 'ahooks';
import { useEffect, useRef, useState } from 'react';

export interface UseListSearchOptions {
  /** 搜索回调函数，接收搜索关键词 */
  onSearch: (keyword: string) => void | Promise<void>;
  /** 防抖延迟时间（毫秒），默认 500ms */
  debounceWait?: number;
  /** 是否跳过首次渲染，默认 true */
  skipFirstRender?: boolean;
}

export interface UseListSearchReturn {
  /** 搜索文本 */
  searchText: string;
  /** 设置搜索文本 */
  setSearchText: (text: string) => void;
  /** 当前搜索关键词（从 ref 获取，避免闭包问题） */
  searchKeyword: string;
  /** 手动触发搜索 */
  triggerSearch: () => void;
  /** 清空搜索 */
  clearSearch: () => void;
}

/**
 * 列表搜索 Hook
 * 
 * 功能：
 * 1. 管理搜索文本状态
 * 2. 使用 useRef 存储最新搜索文本，避免闭包问题
 * 3. 防抖搜索，避免频繁触发
 * 4. 自动监听搜索文本变化并触发搜索
 */
export function useListSearch(options: UseListSearchOptions): UseListSearchReturn {
  const { onSearch, debounceWait = 500, skipFirstRender = true } = options;
  
  const [searchText, setSearchText] = useState('');
  const searchTextRef = useRef(searchText);
  const isFirstRender = useRef(true);

  // 更新 searchTextRef，确保始终获取最新值
  useEffect(() => {
    searchTextRef.current = searchText;
  }, [searchText]);

  /**
   * 搜索处理函数
   */
  const handleSearch = useMemoizedFn(async () => {
    const currentSearchText = searchTextRef.current;
    await onSearch(currentSearchText);
  });

  /**
   * 防抖搜索
   */
  const debouncedSearch = useDebounceFn(handleSearch, { wait: debounceWait });

  /**
   * 监听搜索文本变化
   */
  useEffect(() => {
    if (skipFirstRender && isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    debouncedSearch.run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  /**
   * 手动触发搜索
   */
  const triggerSearch = useMemoizedFn(() => {
    handleSearch();
  });

  /**
   * 清空搜索
   */
  const clearSearch = useMemoizedFn(() => {
    setSearchText('');
  });

  return {
    searchText,
    setSearchText,
    searchKeyword: searchTextRef.current,
    triggerSearch,
    clearSearch,
  };
}
