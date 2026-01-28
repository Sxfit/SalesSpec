/**
 * 国家代码映射表 Hook
 * 对齐PC端：国家列表加载逻辑（第183-201行）
 */

import { useCallback, useState } from 'react';
import { commonApi } from '../../../../../api/common';
import { logger } from '../../../../../utils/logger';
import type { CountryMap } from '../constants';
import { normalizeCountryCode } from '../utils/dataTransform';

/**
 * 加载国家代码映射表
 */
export function useCountryMap() {
  const [countryMap, setCountryMap] = useState<CountryMap>({});
  const [loading, setLoading] = useState(false);

  const fetchCountryList = useCallback(async () => {
    if (loading) return;

    try {
      setLoading(true);
      const res = await commonApi.getListCountry();
      const list = Array.isArray(res) ? res : (res as any)?.data || [];

      const map: CountryMap = {};
      list.forEach((item: any) => {
        if (item?.countryCode) {
          const code = normalizeCountryCode(item.countryCode);
          if (code) {
            map[code] = item.text || item.countryCode;
          }
        }
      });

      setCountryMap(map);
    } catch (error) {
      logger.error('加载国家列表失败:', error);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  return { countryMap, fetchCountryList, loading };
}

/**
 * 获取适用地区标签文本
 * 对齐PC端：getApplyAreaLabel 函数（第76-83行）
 */
export function createGetApplyAreaLabel(countryMap: CountryMap) {
  return (value: any): string => {
    const code = normalizeCountryCode(value);
    if (!code) return '';
    return countryMap[code] || code;
  };
}
