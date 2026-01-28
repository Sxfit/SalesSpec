import c from 'classnames';
import { type ReactNode } from 'react';
import s from './index.module.less';

export type ToolBarProps = {
  className?: string;
  children?: ReactNode;
};

export function ToolBar(props: ToolBarProps) {
  const { children, className, ...others } = props;

  return (
    <div className={c(s.root, className)} {...others}>
      {children}
    </div>
  );
}
