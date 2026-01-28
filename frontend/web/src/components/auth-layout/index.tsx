import { Logo } from '@/components';
import type { ReactNode } from 'react';
import s from './style.module.less';

export type AuthLayoutProps = {
  children: ReactNode;
  /** 内容区最大宽度，默认 350px */
  maxWidth?: number;
};

/**
 * 登录/注册/忘记密码等认证页面的公共布局
 */
export function AuthLayout(props: AuthLayoutProps) {
  const { children, maxWidth = 350 } = props;

  return (
    <div className={s.root}>
      <div className={s.logo}>
        <Logo className={s.logoText} />
      </div>
      <div className={s.left}></div>
      <div className={s.right}>
        <div className={s.box} style={{ maxWidth }}>
          {children}
        </div>
      </div>
    </div>
  );
}
