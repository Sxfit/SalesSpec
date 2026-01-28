/**
 * 共享模块菜单项
 * 对应 PC 端 /share 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const shareMenuItems: MenuItem[] = [
  {
    id: '26',
    title: '结果查询',
    iconName: 'magnify',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'ResultQueryList',
  },
  {
    id: '23',
    title: '清算记录',
    iconName: 'file-document-multiple',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'LiquidationRecordsList',
  },
  {
    id: '24',
    title: '清算规则',
    iconName: 'rule',
    iconType: 'material-community',
    iconColor: colors.warning,
    path: 'LiquidationRulesList',
  },
  {
    id: '25',
    title: '商户返利规则',
    iconName: 'cash-multiple',
    iconType: 'material-community',
    iconColor: colors.success,
    path: 'MerchantRebateRulesList',
  },
];

