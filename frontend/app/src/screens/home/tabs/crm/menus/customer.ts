/**
 * 用户管理菜单项
 * 对应 PC 端 /user 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const customerMenuItems: MenuItem[] = [
  {
    id: '5',
    title: '客户管理',
    iconName: 'account-group',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'Customer',
  },
  {
    id: '98',
    title: '品牌管理',
    iconName: 'palette',
    iconType: 'material-community',
    iconColor: colors.purple,
    path: 'BrandList',
  },
];
