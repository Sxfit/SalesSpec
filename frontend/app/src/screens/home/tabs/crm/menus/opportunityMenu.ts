/**
 * 机会管理菜单项
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const opportunityMenuItems: MenuItem[] = [
  {
    id: 'opportunity-list',
    title: '机会管理',
    iconName: 'chart-box',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'OpportunityList',
  },
];
