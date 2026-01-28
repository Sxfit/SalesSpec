/**
 * 用户管理菜单项
 * 对应 PC 端 /user 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const userMenuItems: MenuItem[] = [
  {
    id: '22',
    title: '订单明细',
    iconName: 'file-document-text-outline',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'OrderDetailList',
  },
  {
    id: '12',
    title: '订单工作',
    iconName: 'briefcase-outline',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'OrderWorkList',
  },
];

