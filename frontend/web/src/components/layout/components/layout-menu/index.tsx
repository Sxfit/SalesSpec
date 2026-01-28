import { getParentKeys, type TreeNode } from '@ts-max/utils';
import { Menu } from 'antd';
import type { ItemType } from 'antd/es/menu/interface';
import { type Key, useCallback, useEffect, useMemo, useState } from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';

export interface LayoutMenuProps {
  // 副标题
  menus?: TreeNode<ItemType>[];
  // 主题
  theme?: 'light' | 'dark';
  // 菜单类型，现在支持垂直、水平、和内嵌模式三种
  mode?: 'vertical' | 'horizontal' | 'inline';
  // 是否收起
  collapsed?: boolean;

  [x: string]: any;
}

export function LayoutMenu(props: LayoutMenuProps) {
  const {
    menus = [],
    theme = 'dark',
    mode = 'inline',
    collapsed,
    ...others
  } = props;

  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = useMemo(() => {
    if (!menus?.length) return '';

    let selectedKey: string = '';
    const loop = (nodes: any) =>
      (nodes || []).forEach((node: any) => {
        const { path, children } = node;

        if (path && matchPath(path, location.pathname)) {
          selectedKey = path;
          return;
        }

        loop(children);
      });
    loop(menus);

    return selectedKey;
  }, [location, menus]);

  const [openKeys, setOpenKeys] = useState<Key[]>([]);

  useEffect(() => {
    if (mode !== 'inline' || !selectedKey) return;
    const parentKeys = getParentKeys(menus, selectedKey) || [];
    if (parentKeys.length === 0) return;

    setOpenKeys((keys) => {
      const newKeys = Array.from(new Set([...keys, ...parentKeys]));
      // 避免不必要的更新
      if (
        newKeys.length === keys.length &&
        newKeys.every((k) => keys.includes(k))
      ) {
        return keys;
      }
      return newKeys;
    });
  }, [menus, mode, selectedKey]);

  const items = useMemo(() => {
    if (!menus?.length) return [];

    const loop = (nodes: any) =>
      (nodes || []).map((node: any) => {
        const { key, title, label, children, path } = node;

        return {
          key: path || key,
          title, // 收起时，鼠标移入气泡提示
          label,
          children: children ? loop(children) : children,
          path,
        };
      });
    return loop(menus);
  }, [menus]);

  const handleMenuClick = useCallback(
    ({ key }: any) => {
      navigate(key);
    },
    [navigate],
  );

  return (
    <Menu
      items={items}
      theme={theme}
      mode={mode}
      inlineCollapsed={collapsed}
      onClick={handleMenuClick}
      selectedKeys={[selectedKey]}
      onOpenChange={setOpenKeys}
      openKeys={openKeys as string[]}
      {...others}
    />
  );
}
