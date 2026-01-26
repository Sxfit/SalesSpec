import { atom } from 'jotai';
import { LeadSource } from '../types';
import leadSourceService from '../services/leadSourceService';

/**
 * 线索来源列表
 */
export const leadSourceListAtom = atom<LeadSource[]>([]);

/**
 * 加载状态
 */
export const loadingAtom = atom<boolean>(false);

/**
 * 总数
 */
export const totalAtom = atom<number>(0);

/**
 * 当前页
 */
export const currentPageAtom = atom<number>(1);

/**
 * 每页大小
 */
export const pageSizeAtom = atom<number>(20);

/**
 * 查询参数
 */
export const queryParamsAtom = atom({
  sourceName: '',
  businessLine: [] as string[],
  enabled: undefined as boolean | undefined,
  sortField: 'updated_at',
  sortOrder: 'desc' as 'asc' | 'desc',
});

/**
 * 加载线索来源列表
 */
export const fetchLeadSourcesAtom = atom(
  async (get) => {
    get(loadingAtom);
  },
  async (get, set) => {
    set(loadingAtom, true);
    try {
      const params = get(queryParamsAtom);
      const page = get(currentPageAtom);
      const pageSize = get(pageSizeAtom);

      const response = await leadSourceService.query({
        ...params,
        page,
        pageSize,
      });

      if (response.code === 200 && response.data) {
        set(leadSourceListAtom, response.data.records);
        set(totalAtom, response.data.total);
      }
    } catch (error) {
      console.error('加载线索来源列表失败:', error);
    } finally {
      set(loadingAtom, false);
    }
  }
);
