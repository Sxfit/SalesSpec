import {
  commonApi,
  type ContractSubject,
  type CountryOption,
  type CurrencyOption,
  type FormatOption,
  type LanguageOption,
  type PartnerOption,
  type TimeZoneOption,
} from '../api/common';
import { productClassifyApi, type EnumItem } from '../api/productClassify';
import { memoryCache } from './cache';
import { logger } from './logger';

/**
 * 枚举类型键名
 */
export enum EnumType {
  // 商品分类相关枚举
  SELLING_UNIT = 'searchSellingUnitEnum',
  DELIVERY = 'searchDeliveryEnum',
  BILLING_METHOD = 'searchBillingMethodEnum',
  BILLING_ENTITY = 'searchBillingEntityEnum',
  XOR = 'searchXOREnum',
  RULE_TYPE = 'searchRuleTypeEnum',
  BILLING_ITEM = 'searchBillingItemEnum',
  COMPUTE_METHOD = 'searchComputeMethodEnum',
  ROUNDING_METHOD = 'searchRoundingMethodEnum',
  CURRENCY = 'searchCurrencyEnum',
  SETTLEMENT_TYPE = 'searchSettlementTypeEnum',
  TIME_UNIT = 'searchTimeUnitEnum',
  MONITOR_ITEM = 'searchMonitorItemEnum',
  DATA_CONDITION = 'searchDataConditionEnum',
  MONITOR_ACTION = 'searchMonitorActionEnum',
  // 通用配置相关枚举
  COUNTRY = 'country',
  AREA = 'area',
  LANGUAGE = 'language',
  TIMEZONE = 'timezone',
  DATE_FORMAT = 'dateFormat',
  TIME_FORMAT = 'timeFormat',
  NUMBER_FORMAT = 'numberFormat',
  PHONE_FORMAT = 'phoneFormat',
  ADDRESS_FORMAT = 'addressFormat',
  CURRENCY_LIST = 'currencyList',
  TENANT_CURRENCY = 'tenantCurrency',
  PARTNER = 'partner',
  CONTRACT_SUBJECT = 'contractSubject',
}

/**
 * 枚举值映射表（code -> value）
 * key: 枚举类型（如 'searchSellingUnitEnum'）
 * value: Map<code, value>（如 Map<'GROUP_YEAR', '集团/年'>）
 */
const enumValueMap: Record<string, Map<string, string>> = {};

/**
 * 通用数据缓存（完整对象数组）
 * key: 枚举类型（如 'country'）
 * value: 数据数组（如 CountryOption[]）
 */
const commonDataCache: Record<string, unknown[]> = {};

/**
 * 国家代码到国家对象的映射（用于快速查找）
 */
const countryCodeMap: Map<string, CountryOption> = new Map();

/**
 * 初始化枚举缓存
 * 在 App 启动时调用，加载所有枚举值
 */
export async function initEnumCache(): Promise<void> {
  try {
    logger.debug('开始初始化枚举缓存...');

    // 定义需要缓存的枚举列表（商品分类相关）
    const enumApiList = [
      { key: EnumType.SELLING_UNIT, api: productClassifyApi.searchSellingUnitEnum },
      { key: EnumType.DELIVERY, api: productClassifyApi.searchDeliveryEnum },
      { key: EnumType.BILLING_METHOD, api: productClassifyApi.searchBillingMethodEnum },
      { key: EnumType.BILLING_ENTITY, api: productClassifyApi.searchBillingEntityEnum },
      { key: EnumType.XOR, api: productClassifyApi.searchXOREnum },
      { key: EnumType.RULE_TYPE, api: productClassifyApi.searchRuleTypeEnum },
      { key: EnumType.BILLING_ITEM, api: productClassifyApi.searchBillingItemEnum },
      { key: EnumType.COMPUTE_METHOD, api: productClassifyApi.searchComputeMethodEnum },
      { key: EnumType.ROUNDING_METHOD, api: productClassifyApi.searchRoundingMethodEnum },
      { key: EnumType.CURRENCY, api: productClassifyApi.searchCurrencyEnum },
      { key: EnumType.SETTLEMENT_TYPE, api: productClassifyApi.searchSettlementTypeEnum },
      { key: EnumType.TIME_UNIT, api: productClassifyApi.searchTimeUnitEnum },
      { key: EnumType.MONITOR_ITEM, api: productClassifyApi.searchMonitorItemEnum },
      { key: EnumType.DATA_CONDITION, api: productClassifyApi.searchDataConditionEnum },
      { key: EnumType.MONITOR_ACTION, api: productClassifyApi.searchMonitorActionEnum },
    ];

    // 并行加载所有枚举
    const enumResults = await Promise.allSettled(
      enumApiList.map(async ({ key, api }) => {
        try {
          const items = await api();
          const valueMap = new Map<string, string>();
          
          // 根据 API 文档，枚举项结构是 { code: string, value: string }
          // 构建 code -> value 映射
          items.forEach((item: EnumItem) => {
            if (item.code && item.value) {
              valueMap.set(String(item.code), String(item.value));
            }
          });

          enumValueMap[key] = valueMap;
          
          // 同时缓存到内存缓存（可选，用于持久化）
          memoryCache.set(`enum:${key}`, Array.from(valueMap.entries()), 24 * 60 * 60 * 1000); // 24小时

          logger.debug(`枚举缓存加载成功: ${key}`, { count: valueMap.size });
          return { key, success: true, count: valueMap.size };
        } catch (error) {
          logger.error(`枚举缓存加载失败: ${key}`, error);
          return { key, success: false, error };
        }
      }),
    );

    // 定义需要缓存的通用接口列表
    const commonApiList: Array<{
      key: EnumType;
      api: () => Promise<unknown[]>;
      processor: (data: unknown[]) => unknown[];
    }> = [
      {
        key: EnumType.COUNTRY,
        api: commonApi.getListCountry,
        processor: (data: unknown[]) => {
          const countries = data as CountryOption[];
          // 建立 countryCode -> CountryOption 映射
          countryCodeMap.clear();
          countries.forEach((item) => {
            const code = item.countryCode || item.code || '';
            if (code) {
              countryCodeMap.set(String(code), item);
            }
          });
          return countries;
        },
      },
      {
        key: EnumType.AREA,
        api: commonApi.listArea,
        processor: (data: unknown[]) => data,
      },
      {
        key: EnumType.LANGUAGE,
        api: commonApi.listTenantSupportLanguages,
        processor: (data: unknown[]) => data as LanguageOption[],
      },
      {
        key: EnumType.TIMEZONE,
        api: commonApi.listTenantTimeZone,
        processor: (data: unknown[]) => data as TimeZoneOption[],
      },
      {
        key: EnumType.DATE_FORMAT,
        api: commonApi.listDateFormat,
        processor: (data: unknown[]) => data as FormatOption[],
      },
      {
        key: EnumType.TIME_FORMAT,
        api: commonApi.listTimeFormat,
        processor: (data: unknown[]) => data as FormatOption[],
      },
      {
        key: EnumType.NUMBER_FORMAT,
        api: commonApi.listNumberFormatOpt,
        processor: (data: unknown[]) => data as FormatOption[],
      },
      {
        key: EnumType.PHONE_FORMAT,
        api: commonApi.getAllPhoneFormat,
        processor: (data: unknown[]) => data as FormatOption[],
      },
      {
        key: EnumType.ADDRESS_FORMAT,
        api: commonApi.listAddressFormatAll,
        processor: (data: unknown[]) => data as FormatOption[],
      },
      {
        key: EnumType.CURRENCY_LIST,
        api: commonApi.queryCurrencyList,
        processor: (data: unknown[]) => data as CurrencyOption[],
      },
      {
        key: EnumType.TENANT_CURRENCY,
        api: commonApi.listTenantCurrency,
        processor: (data: unknown[]) => data as CurrencyOption[],
      },
      {
        key: EnumType.PARTNER,
        api: commonApi.listPartners,
        processor: (data: unknown[]) => data as PartnerOption[],
      },
      // {
      //   key: EnumType.CONTRACT_SUBJECT,
      //   api: commonApi.listContractSubject,
      //   processor: (data: unknown[]) => data as ContractSubject[],
      // },
    ];

    // 并行加载所有通用接口
    const commonResults = await Promise.allSettled(
      commonApiList.map(async ({ key, api, processor }) => {
        try {
          const data = await api();
          const processedData = Array.isArray(data) ? processor(data) : [];
          
          commonDataCache[key] = processedData;
          
          // 同时缓存到内存缓存
          memoryCache.set(`common:${key}`, processedData, 24 * 60 * 60 * 1000); // 24小时

          logger.debug(`通用接口缓存加载成功: ${key}`, { count: processedData.length });
          return { key, success: true, count: processedData.length };
        } catch (error) {
          logger.error(`通用接口缓存加载失败: ${key}`, error);
          return { key, success: false, error };
        }
      }),
    );

    const enumSuccessCount = enumResults.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const commonSuccessCount = commonResults.filter(r => r.status === 'fulfilled' && r.value.success).length;
    logger.debug(
      `枚举缓存初始化完成: 枚举 ${enumSuccessCount}/${enumApiList.length} 成功, 通用接口 ${commonSuccessCount}/${commonApiList.length} 成功`,
    );
  } catch (error) {
    logger.error('枚举缓存初始化失败:', error);
  }
}

/**
 * 获取枚举值对应的标签
 * @param enumType - 枚举类型
 * @param code - 枚举代码（如 'GROUP_YEAR'）
 * @returns 枚举值（如 '集团/年'），如果未找到则返回原值
 */
export function getEnumLabel(enumType: EnumType | string, code: string | number | null | undefined): string {
  if (code === null || code === undefined || code === '') {
    return '—';
  }

  const typeKey = typeof enumType === 'string' ? enumType : enumType;
  const valueMap = enumValueMap[typeKey];

  if (!valueMap) {
    logger.warn(`枚举类型未缓存: ${typeKey}`);
    return String(code);
  }

  // 根据 code 查找对应的 value
  const value = valueMap.get(String(code));
  return value || String(code);
}

/**
 * 获取售卖单位标签（便捷方法）
 * @param value - 单位值
 * @returns 单位标签
 */
export function getSellingUnitLabel(value: string | number | null | undefined): string {
  return getEnumLabel(EnumType.SELLING_UNIT, value);
}

/**
 * 检查枚举缓存是否已初始化
 * @param enumType - 枚举类型
 * @returns 是否已缓存
 */
export function isEnumCached(enumType: EnumType | string): boolean {
  const typeKey = typeof enumType === 'string' ? enumType : enumType;
  return !!enumValueMap[typeKey];
}

/**
 * 从内存缓存恢复枚举值（可选，用于持久化恢复）
 */
export function restoreEnumFromCache(): void {
  try {
    // 恢复枚举值映射
    Object.values(EnumType).forEach(key => {
      const cached = memoryCache.get<[string, string][]>(`enum:${key}`);
      if (cached && Array.isArray(cached)) {
        const valueMap = new Map<string, string>(cached);
        enumValueMap[key] = valueMap;
        logger.debug(`从缓存恢复枚举: ${key}`, { count: valueMap.size });
      }
    });

    // 恢复通用数据缓存
    const commonKeys = [
      EnumType.COUNTRY,
      EnumType.AREA,
      EnumType.LANGUAGE,
      EnumType.TIMEZONE,
      EnumType.DATE_FORMAT,
      EnumType.TIME_FORMAT,
      EnumType.NUMBER_FORMAT,
      EnumType.PHONE_FORMAT,
      EnumType.ADDRESS_FORMAT,
      EnumType.CURRENCY_LIST,
      EnumType.TENANT_CURRENCY,
      EnumType.PARTNER,
      EnumType.CONTRACT_SUBJECT,
    ];

    commonKeys.forEach(key => {
      const cached = memoryCache.get<unknown[]>(`common:${key}`);
      if (cached && Array.isArray(cached)) {
        commonDataCache[key] = cached;
        
        // 如果是国家列表，重建 countryCodeMap
        if (key === EnumType.COUNTRY) {
          countryCodeMap.clear();
          const countries = cached as CountryOption[];
          countries.forEach((item) => {
            const code = item.countryCode || item.code || '';
            if (code) {
              countryCodeMap.set(String(code), item);
            }
          });
        }
        
        logger.debug(`从缓存恢复通用数据: ${key}`, { count: cached.length });
      }
    });
  } catch (error) {
    logger.error('从缓存恢复枚举失败:', error);
  }
}

/**
 * 获取国家列表
 * @returns 国家列表，如果缓存未命中则返回空数组
 */
export function getCountryList(): CountryOption[] {
  const cached = commonDataCache[EnumType.COUNTRY];
  return Array.isArray(cached) ? (cached as CountryOption[]) : [];
}

/**
 * 根据国家代码获取国家信息
 * @param code - 国家代码（如 'CN'）
 * @returns 国家信息，如果未找到则返回 undefined
 */
export function getCountryByCode(code: string | null | undefined): CountryOption | undefined {
  if (!code) return undefined;
  return countryCodeMap.get(String(code));
}

/**
 * 根据国家代码获取国家名称
 * @param code - 国家代码（如 'CN'）
 * @param defaultValue - 默认值，如果未找到国家信息时返回（默认为 '—'）
 * @returns 国家名称，如果未找到则返回默认值或国家代码
 */
export function getCountryName(code: string | null | undefined, defaultValue: string = '—'): string {
  if (!code) return defaultValue;
  
  const country = getCountryByCode(code);
  if (country) {
    return country.text || country.name || code;
  }
  
  return defaultValue === '—' ? code : defaultValue;
}

/**
 * 获取地区列表
 * @returns 地区列表，如果缓存未命中则返回空数组
 */
export function getAreaList(): unknown[] {
  const cached = commonDataCache[EnumType.AREA];
  return Array.isArray(cached) ? cached : [];
}

/**
 * 获取语言列表
 * @returns 语言列表，如果缓存未命中则返回空数组
 */
export function getLanguageList(): LanguageOption[] {
  const cached = commonDataCache[EnumType.LANGUAGE];
  return Array.isArray(cached) ? (cached as LanguageOption[]) : [];
}

/**
 * 获取时区列表
 * @returns 时区列表，如果缓存未命中则返回空数组
 */
export function getTimeZoneList(): TimeZoneOption[] {
  const cached = commonDataCache[EnumType.TIMEZONE];
  return Array.isArray(cached) ? (cached as TimeZoneOption[]) : [];
}

/**
 * 获取日期格式列表
 * @returns 日期格式列表，如果缓存未命中则返回空数组
 */
export function getDateFormatList(): FormatOption[] {
  const cached = commonDataCache[EnumType.DATE_FORMAT];
  return Array.isArray(cached) ? (cached as FormatOption[]) : [];
}

/**
 * 获取时间格式列表
 * @returns 时间格式列表，如果缓存未命中则返回空数组
 */
export function getTimeFormatList(): FormatOption[] {
  const cached = commonDataCache[EnumType.TIME_FORMAT];
  return Array.isArray(cached) ? (cached as FormatOption[]) : [];
}

/**
 * 获取数字格式列表
 * @returns 数字格式列表，如果缓存未命中则返回空数组
 */
export function getNumberFormatList(): FormatOption[] {
  const cached = commonDataCache[EnumType.NUMBER_FORMAT];
  return Array.isArray(cached) ? (cached as FormatOption[]) : [];
}

/**
 * 获取电话区号列表
 * @returns 电话区号列表，如果缓存未命中则返回空数组
 */
export function getPhoneFormatList(): FormatOption[] {
  const cached = commonDataCache[EnumType.PHONE_FORMAT];
  return Array.isArray(cached) ? (cached as FormatOption[]) : [];
}

/**
 * 获取地址格式列表
 * @returns 地址格式列表，如果缓存未命中则返回空数组
 */
export function getAddressFormatList(): FormatOption[] {
  const cached = commonDataCache[EnumType.ADDRESS_FORMAT];
  return Array.isArray(cached) ? (cached as FormatOption[]) : [];
}

/**
 * 获取币种列表（查询用）
 * @returns 币种列表，如果缓存未命中则返回空数组
 */
export function getCurrencyList(): CurrencyOption[] {
  const cached = commonDataCache[EnumType.CURRENCY_LIST];
  return Array.isArray(cached) ? (cached as CurrencyOption[]) : [];
}

/**
 * 获取租户支持的币种列表
 * @returns 币种列表，如果缓存未命中则返回空数组
 */
export function getTenantCurrencyList(): CurrencyOption[] {
  const cached = commonDataCache[EnumType.TENANT_CURRENCY];
  return Array.isArray(cached) ? (cached as CurrencyOption[]) : [];
}

/**
 * 获取合作伙伴列表
 * @returns 合作伙伴列表，如果缓存未命中则返回空数组
 */
export function getPartnerList(): PartnerOption[] {
  const cached = commonDataCache[EnumType.PARTNER];
  return Array.isArray(cached) ? (cached as PartnerOption[]) : [];
}

/**
 * 获取签约主体列表
 * @returns 签约主体列表，如果缓存未命中则返回空数组
 */
export function getContractSubjectList(): ContractSubject[] {
  const cached = commonDataCache[EnumType.CONTRACT_SUBJECT];
  return Array.isArray(cached) ? (cached as ContractSubject[]) : [];
}

/**
 * 检查通用数据缓存是否已初始化
 * @param enumType - 枚举类型
 * @returns 是否已缓存
 */
export function isCommonDataCached(enumType: EnumType | string): boolean {
  const typeKey = typeof enumType === 'string' ? enumType : enumType;
  return Array.isArray(commonDataCache[typeKey]) && commonDataCache[typeKey].length > 0;
}

// ==================== 通用工具函数 ====================

/**
 * 格式化金额（保留两位小数，千位分隔）
 * @param amount - 金额数值（任意类型）
 * @returns 格式化后的金额字符串
 */
export function formatAmount(amount?: unknown): string {
  if (amount === null || amount === undefined || amount === '' || amount === '—') return '—';
  const numberValue = Number(amount);
  if (Number.isNaN(numberValue)) return String(amount);
  return numberValue.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * 获取选项标签
 * @param options - 选项数组
 * @param value - 要查找的值
 * @returns 选项标签，如果未找到则返回字符串化的值
 */
export function getOptionLabel<T>(
  options: Array<{ value: T; label: string }>,
  value: T,
): string {
  if (value === null || value === undefined) return '—';
  const option = options.find(opt => opt.value === value);
  return option?.label || String(value);
}

/**
 * 授权状态颜色映射
 */
const authStatusColorMap: Record<number | string, string> = {
  1: '#1CC860', // 已授权 - 绿色
  2: '#FC5A5A', // 过期停用 - 红色
  3: '#FE7E04', // 待续期 - 橙色
  4: '#999999', // 未授权 - 灰色
  5: '#FE7E04', // 过期缓冲期 - 橙色
  AUTHORIZED: '#1CC860',
  UNAUTHORIZED: '#999999',
  PENDING: '#FE7E04',
  PENDING_RENEWAL: '#FE7E04',
  EXPIRED_BUFFER: '#FE7E04',
  EXPIRED_DISABLED: '#FC5A5A',
  REJECTED: '#FC5A5A',
};

/**
 * 订单状态颜色映射
 */
const orderStatusColorMap: Record<string, string> = {
  PENDING: '#FE7E04',      // 待处理 - 橙色
  PROCESSING: '#1890FF',   // 处理中 - 蓝色
  COMPLETED: '#1CC860',    // 已完成 - 绿色
  CANCELLED: '#999999',    // 已取消 - 灰色
  REFUNDED: '#FC5A5A',     // 已退款 - 红色
};

/**
 * 经营状态颜色映射
 */
const storeStatusColorMap: Record<string, string> = {
  ACTIVE: '#1CC860',       // 营业中 - 绿色
  INACTIVE: '#FE7E04',     // 停业 - 橙色
  CLOSED: '#FC5A5A',       // 已关闭 - 红色
};

/**
 * 获取状态颜色
 * @param status - 状态值（数字或字符串）
 * @param colorMap - 自定义颜色映射（可选）
 * @returns 颜色值
 */
export function getStatusColor(
  status?: number | string | null,
  customMap?: Record<string | number, string>,
): string {
  if (status === null || status === undefined) return '#999999';
  const statusNum = typeof status === 'string' ? parseInt(status, 10) : status;
  if (customMap) {
    return customMap[status] || customMap[statusNum] || '#999999';
  }
  return authStatusColorMap[status] || orderStatusColorMap[status as string] || storeStatusColorMap[status as string] || '#999999';
}
