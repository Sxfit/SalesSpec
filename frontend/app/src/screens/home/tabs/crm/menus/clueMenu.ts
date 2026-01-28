/**
 * 线索管理菜单项
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const clueMenuItems: MenuItem[] = [
  {
    id: '6',
    title: '线索管理',
    iconName: 'account-search',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'ClueMain',
  },
  {
    id: '19',
    title: '线索来源',
    iconName: 'source-branch',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'ClueOriginList',
  },
  {
    id: '20',
    title: '线索公海',
    iconName: 'waves',
    iconType: 'material-community',
    iconColor: colors.success,
    path: 'ClueOcean',
  },
];

