import { Button, type ButtonProps, Tooltip } from 'antd';
import c from 'classnames';
import { type ReactNode } from 'react';
import s from './style.module.less';

export type IconButtonProps = ButtonProps & {
  tooltip?: string;
  showTooltip?: boolean;
  showText?: boolean;
  children?: ReactNode;
};

export function IconButton(props: IconButtonProps) {
  const {
    className,
    showTooltip = false,
    showText = true,
    children,
    tooltip,
    ...others
  } = props;
  const buttonJsx = (
    <Button className={c(s.root, className)} {...others}>
      {showText ? children : null}
    </Button>
  );

  if (showTooltip) {
    return <Tooltip title={tooltip || children}>{buttonJsx}</Tooltip>;
  }

  return buttonJsx;
}
