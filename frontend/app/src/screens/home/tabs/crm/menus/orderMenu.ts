/**
 * 订购管理菜单项
 * 对应 PC 端 /order 路由
 */
import { colors } from '../../../../../theme';
import type { MenuItem } from '../types';

export const orderMenuItems: MenuItem[] = [
  {
    id: '17',
    title: '合同管理',
    iconName: 'file-document-edit-outline',
    iconType: 'material-community',
    iconColor: colors.primary,
    path: 'ContractManagementList',
  },
  {
    id: '14',
    title: '订单管理',
    iconName: 'cart-outline',
    iconType: 'material-community',
    iconColor: colors.info,
    path: 'OrderManagementList',
  },
  {
    id: '97',
    title: '收款管理',
    iconName: 'cash-multiple',
    iconType: 'material-community',
    iconColor: colors.success,
    path: 'ReceiptDetail',
  },
  {
    id: '11',
    title: '开票管理',
    iconName: 'receipt',
    iconType: 'material-community',
    iconColor: colors.warning,
    path: 'InvoiceList',
  },
  {
    id: '15',
    title: '硬件出库管理',
    iconName: 'truck-delivery',
    iconType: 'material-community',
    iconColor: colors.purple,
    path: 'HardwareShipmentList',
  },
];

