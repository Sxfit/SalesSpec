import type { Menu } from '@/menus/types.ts';
import { processMenus } from '@/menus/util.ts';
import { menus } from '~pages-config';
import system from './system';

console.log(menus);

export * from './util';

const mergedMenus = [...system];

export async function getMenus(): Promise<{
  /** 所有菜单 */
  allMenus: Menu[];
  /** 菜单及功能 */
  menus: Menu[];
  /** 用户可见菜单 */
  userMenus: Menu[];
}> {
  return {
    allMenus: processMenus(mergedMenus, () => {
      return true;
    }),
    menus: processMenus(mergedMenus, (node) => {
      const { type } = node;
      return type != 'api';
    }),
    userMenus: processMenus(mergedMenus, (node) => {
      const { type } = node;
      return type === undefined || type === 'menu';
    }),
  };
}
