import { drawerDestroyAll, modalDestroyAll } from '@ts-max/antd';
import { Modal } from 'antd';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AppRouter from './AppRouter';

export default function App() {
  const location = useLocation();

  // 路由改变，关闭所有弹框
  useEffect(() => {
    Modal.destroyAll();
    modalDestroyAll();
    drawerDestroyAll();
  }, [location]);

  return <AppRouter />;
}
