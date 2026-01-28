import c from 'classnames';
import { useNavigate } from 'react-router-dom';
import pkg from '../../../package.json';
import s from './style.module.less';

interface Props {
  collapsed?: boolean;
  className?: string;
}

const APP_NAME = pkg.title;

export function Logo(props: Props) {
  const { className, collapsed, ...others } = props;
  const navigate = useNavigate();

  return (
    <h1
      className={c(s.root, collapsed && s.collapsed, className)}
      onClick={() => navigate('/')}
      {...others}
    >
      <img src="/logo.svg" alt="Logo" className={s.logo} />
      {collapsed ? null : APP_NAME}
    </h1>
  );
}
