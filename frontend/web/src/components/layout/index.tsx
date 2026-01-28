import { getPageConfig, isInIframe } from '@/commons';
import { Logo } from '@/components';
import { LocaleSelect } from '@/i18n';
import { MenuFoldOutlined } from '@ant-design/icons';
import { useFunction } from '@ts-max/hooks';
import { useLocalStorageState } from 'ahooks';
import { Space } from 'antd';
import c from 'classnames';
import { Resizable } from 're-resizable';
import { type ReactNode } from 'react';
import { menus } from '~pages-config';
import { LayoutMenu, User } from './components';
import s from './style.module.less';

export type LayoutProps = {
  children: ReactNode;
};

export function Layout(props: LayoutProps) {
  const { children } = props;
  const [collapsed, setCollapsed] = useLocalStorageState('menu-collapsed', {
    defaultValue: false,
  });
  const [leftWidth, setLeftWidth] = useLocalStorageState('menu-width', {
    defaultValue: 256,
  });

  const handleToggle = useFunction(() => {
    setCollapsed((c) => !c);
  });

  const { layout = true } = getPageConfig();

  if (!layout || isInIframe) return children;

  const currentWidth = collapsed ? 80 : leftWidth;

  return (
    <div className={s.root}>
      <Resizable
        className={c(s.left, collapsed && s.collapsed)}
        style={{ position: 'fixed' }}
        size={{ width: currentWidth, height: '100vh' }}
        minWidth={collapsed ? 80 : 180}
        maxWidth={collapsed ? 80 : 400}
        enable={{ right: !collapsed }}
        handleClasses={{ right: s.resizeHandle }}
        onResizeStop={(_e, _direction, _ref, d) => {
          if (!collapsed) {
            setLeftWidth((leftWidth || 256) + d.width);
          }
        }}
      >
        <div className={s.top}>
          <Logo collapsed={collapsed} />
        </div>
        <div className={s.menu}>
          <LayoutMenu menus={menus} collapsed={collapsed} />
        </div>
      </Resizable>
      <div
        className={s.center}
        style={{ paddingLeft: currentWidth, paddingTop: 48 }}
      >
        <div className={s.header} style={{ left: currentWidth }}>
          <div className={s.actionIcon} onClick={handleToggle}>
            <MenuFoldOutlined />
          </div>
          <Space size={16} className={s.tabRight}>
            <LocaleSelect />
            <User />
          </Space>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
