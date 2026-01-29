import { useEffect, useState } from 'react';

export type TimezoneOption = {
  value: string;
  label: string;
  offset: string;
};

/**
 * 常用时区列表
 */
export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  // 亚洲
  { value: 'Asia/Shanghai', label: '中国标准时间 (北京)', offset: 'UTC+8' },
  { value: 'Asia/Hong_Kong', label: '香港时间', offset: 'UTC+8' },
  { value: 'Asia/Taipei', label: '台北时间', offset: 'UTC+8' },
  { value: 'Asia/Macau', label: '澳门时间', offset: 'UTC+8' },
  { value: 'Asia/Tokyo', label: '日本标准时间 (东京)', offset: 'UTC+9' },
  { value: 'Asia/Seoul', label: '韩国标准时间 (首尔)', offset: 'UTC+9' },
  { value: 'Asia/Singapore', label: '新加坡时间', offset: 'UTC+8' },
  { value: 'Asia/Bangkok', label: '曼谷时间', offset: 'UTC+7' },
  { value: 'Asia/Jakarta', label: '雅加达时间', offset: 'UTC+7' },
  { value: 'Asia/Kuala_Lumpur', label: '吉隆坡时间', offset: 'UTC+8' },
  { value: 'Asia/Manila', label: '马尼拉时间', offset: 'UTC+8' },
  { value: 'Asia/Ho_Chi_Minh', label: '胡志明市时间', offset: 'UTC+7' },
  { value: 'Asia/Kolkata', label: '印度标准时间 (新德里)', offset: 'UTC+5:30' },
  { value: 'Asia/Dubai', label: '迪拜时间', offset: 'UTC+4' },
  { value: 'Asia/Riyadh', label: '利雅得时间', offset: 'UTC+3' },

  // 欧洲
  { value: 'Europe/London', label: '格林威治标准时间 (伦敦)', offset: 'UTC+0' },
  { value: 'Europe/Paris', label: '欧洲中部时间 (巴黎)', offset: 'UTC+1' },
  { value: 'Europe/Berlin', label: '欧洲中部时间 (柏林)', offset: 'UTC+1' },
  { value: 'Europe/Moscow', label: '莫斯科时间', offset: 'UTC+3' },
  { value: 'Europe/Istanbul', label: '土耳其时间 (伊斯坦布尔)', offset: 'UTC+3' },

  // 美洲
  { value: 'America/New_York', label: '东部时间 (纽约)', offset: 'UTC-5' },
  { value: 'America/Los_Angeles', label: '太平洋时间 (洛杉矶)', offset: 'UTC-8' },
  { value: 'America/Chicago', label: '中部时间 (芝加哥)', offset: 'UTC-6' },
  { value: 'America/Toronto', label: '多伦多时间', offset: 'UTC-5' },
  { value: 'America/Vancouver', label: '温哥华时间', offset: 'UTC-8' },
  { value: 'America/Sao_Paulo', label: '巴西利亚时间 (圣保罗)', offset: 'UTC-3' },
  { value: 'America/Mexico_City', label: '墨西哥城时间', offset: 'UTC-6' },

  // 大洋洲
  { value: 'Australia/Sydney', label: '澳大利亚东部时间 (悉尼)', offset: 'UTC+11' },
  { value: 'Australia/Melbourne', label: '澳大利亚东部时间 (墨尔本)', offset: 'UTC+11' },
  { value: 'Australia/Perth', label: '澳大利亚西部时间 (珀斯)', offset: 'UTC+8' },
  { value: 'Pacific/Auckland', label: '新西兰标准时间 (奥克兰)', offset: 'UTC+13' },
];

/**
 * 时区存储键
 */
const TIMEZONE_STORAGE_KEY = 'user_timezone';

/**
 * 获取用户当前时区设置
 */
export function getTimezone(): string {
  const stored = localStorage.getItem(TIMEZONE_STORAGE_KEY);
  if (stored) {
    return stored;
  }
  // 返回浏览器时区
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * 设置用户时区
 */
export function setTimezone(timezone: string): void {
  localStorage.setItem(TIMEZONE_STORAGE_KEY, timezone);
}

/**
 * 获取时区偏移量（用于显示）
 */
export function getTimezoneOffset(timezone: string): string {
  const option = TIMEZONE_OPTIONS.find((opt) => opt.value === timezone);
  if (option) {
    return option.offset;
  }
  try {
    const date = new Date();
    const tzDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
    const diff = (tzDate.getTime() - date.getTime()) / 60 / 60 / 1000;
    const sign = diff >= 0 ? '+' : '';
    return `UTC${sign}${diff}`;
  } catch {
    return 'UTC';
  }
}

/**
 * 根据时区ID获取显示名称
 */
export function getTimezoneLabel(timezone: string): string {
  const option = TIMEZONE_OPTIONS.find((opt) => opt.value === timezone);
  if (option) {
    return option.label;
  }
  // 返回时区ID
  return timezone.split('/').pop()?.replace(/_/g, ' ') || timezone;
}

/**
 * 获取所有可用时区选项
 */
export function getTimezoneOptions(): TimezoneOption[] {
  return TIMEZONE_OPTIONS;
}

/**
 * 时区选择组件 Hook
 */
export function useTimezone() {
  const [timezone, setTimezoneState] = useState<string>(() => getTimezone());

  useEffect(() => {
    // 监听存储变化
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === TIMEZONE_STORAGE_KEY) {
        setTimezoneState(e.newValue || Intl.DateTimeFormat().resolvedOptions().timeZone);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updateTimezone = (newTimezone: string) => {
    setTimezone(newTimezone);
    setTimezoneState(newTimezone);
  };

  return {
    timezone,
    setTimezone: updateTimezone,
    offset: getTimezoneOffset(timezone),
    label: getTimezoneLabel(timezone),
    options: TIMEZONE_OPTIONS,
  };
}
