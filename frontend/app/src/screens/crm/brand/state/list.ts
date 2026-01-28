import { atom } from 'jotai';
import { atomWithReset } from 'jotai/utils';

export const searchTextAtom = atomWithReset('');

// 品牌业态选项数据
export interface BrandEcologyOption {
  label: string;
  value: string;
  selected: boolean;
}

// 品牌业态选项配置（数据驱动）
export const BRAND_ECOLOGY_OPTIONS_DATA: Array<{ label: string; value: string }> = [
  { label: '快餐', value: '0' },
  { label: '茶饮', value: '1' },
  { label: '正餐', value: '2' },
  { label: '酒吧', value: '3' },
  { label: '综合', value: '4' },
  { label: '咖啡厅', value: '5' },
  { label: '烘焙店', value: '6' },
  { label: '麻辣烫', value: '7' },
  { label: '火锅', value: '8' },
  { label: '烧烤', value: '9' },
  { label: '中式自助餐', value: '10' },
  { label: '西式自助餐', value: '11' },
  { label: '团餐/堂食', value: '12' },
  { label: '大正餐', value: '13' },
  { label: '零售', value: '14' },
];

// 动态创建业态选项原子
export const brandEcologyOptionsAtom = atomWithReset(
  BRAND_ECOLOGY_OPTIONS_DATA.map((option) =>
    atomWithReset<BrandEcologyOption>({
      ...option,
      selected: false,
    }),
  ),
);

// 已选择的业态标签
export const selectedBrandEcologyLabelsAtom = atom<string[]>((get) =>
  get(brandEcologyOptionsAtom)
    .map((optionAtom) => get(optionAtom))
    .filter((option) => option.selected)
    .map((option) => option.label),
);

// 已选择的业态值
export const selectedBrandEcologyValuesAtom = atom<string[]>((get) =>
  get(brandEcologyOptionsAtom)
    .map((optionAtom) => get(optionAtom))
    .filter((option) => option.selected)
    .map((option) => option.value),
);

// 业态值到标签的映射（用于快速查找）
export const brandEcologyLabelMap = new Map<string, string>(BRAND_ECOLOGY_OPTIONS_DATA.map((option) => [option.value, option.label] as [string, string]));

// 筛选弹窗显示状态
export const brandEcologyFilterModalVisibleAtom = atomWithReset(false);

// 刷新计数器（用于触发列表刷新）
export const refreshCountAtom = atomWithReset(0);