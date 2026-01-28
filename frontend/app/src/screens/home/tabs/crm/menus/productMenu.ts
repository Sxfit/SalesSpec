/**
 * 商品管理菜单项
 * 对应 PC 端 /sell 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const productMenuItems: MenuItem[] = [
  {
    id: '7',
    title: '商品分类管理',
    iconName: 'folder-multiple',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'ProductClassifyList',
  },
  {
    id: '8',
    title: '商品类型',
    iconName: 'tag-multiple',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'ProductTypeList',
  },
  {
    id: '9',
    title: '商品管理',
    iconName: 'package-variant',
    iconType: 'material-community',
    iconColor: colors.success,
    path: 'ProductInstanceList',
  },
  {
    id: '16',
    title: '商品套餐管理',
    iconName: 'package-variant-closed',
    iconType: 'material-community',
    iconColor: colors.warning,
    path: 'PlanManagementList',
  },
];

