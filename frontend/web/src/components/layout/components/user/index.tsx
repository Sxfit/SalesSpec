import { getLoginUser, setLoginUser, toLogin } from '@/commons';
import {
  DownOutlined,
  LoginOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { confirm } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Avatar, Button, Dropdown, Space } from 'antd';
import type { ItemType } from 'antd/es/menu/interface';
import { useNavigate } from 'react-router-dom';

export function User() {
  const loginUser = getLoginUser();

  const navigate = useNavigate();

  const handleLogout = useFunction(async () => {
    await confirm('您确定要退出登录？');
    try {
      // await apiSdk.auth.logout();
      // TODO
    } finally {
      setLoginUser(null);
      toLogin();
    }
  });

  const items: ItemType[] = [
    {
      key: 'user-center',
      label: '个人中心',
      icon: <UserOutlined />,
      onClick: () => navigate('/system/user-center'),
    },
    { key: 'divider', type: 'divider' },
    {
      key: 'logout',
      label: '退出登录',
      danger: true,
      icon: <LogoutOutlined />,
      onClick: async () => await handleLogout(),
    },
  ];

  if (!loginUser) {
    return (
      <Button icon={<LoginOutlined />} type={'link'} onClick={() => toLogin()}>
        请登录
      </Button>
    );
  }

  return (
    <Dropdown menu={{ items: items }}>
      <Space style={{ cursor: 'pointer' }}>
        {loginUser?.avatar ? (
          <Avatar src={loginUser.avatar} size="small" />
        ) : (
          <UserOutlined />
        )}
        {loginUser.name}
        <DownOutlined />
      </Space>
    </Dropdown>
  );
}
