/**
 * 用户管理菜单项
 * 对应 PC 端 /user 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const tenantMenuItems: MenuItem[] = [
  {
    id: '13',
    title: '租户管理',
    iconName: 'domain',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'TenantMainList',
  },
  {
    id: '101',
    title: '店铺列表',
    iconName: 'store',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'TenantShopList',
  },
  {
    id: '15',
    title: '授权管理',
    iconName: 'key',
    iconType: 'material-community',
    iconColor: colors.warning,
    path: 'OrderAuthorizationList',
  },
];
