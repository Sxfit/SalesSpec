import { setLoginUser, setToken, toHome } from '@/commons';
import { ajax } from '@/api';
import { config } from '@/config-hoc';
import { Button, Card, Form, Input } from 'antd';
import { useState } from 'react';
import pck from '../../../package.json';
import styles from './index.module.less';

export default config({
  auth: false,
  layout: false,
})(Login);

interface LoginFormValues {
  username: string;
  password: string;
}

interface LoginResponseData {
  token: string;
  userId: number;
  username: string;
  nickname?: string;
}

function Login() {
  const [form] = Form.useForm<LoginFormValues>();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await ajax.post(
        '/auth/login',
        { username: values.username, password: values.password },
        { setLoading, successTip: false, errorTip: true }
      ) as { data?: LoginResponseData | { data: LoginResponseData } };
      const raw = res?.data;
      let payload: LoginResponseData | null = null;
      if (raw && typeof raw === 'object') {
        if ('token' in raw) payload = raw as LoginResponseData;
        else if ('data' in raw) payload = (raw as { data: LoginResponseData }).data ?? null;
      }
      if (!payload?.token) {
        return;
      }
      setLoginUser({
        id: payload.userId,
        name: payload.nickname || payload.username,
      });
      setToken(payload.token);
      toHome();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.root}>
      <Card className={styles.card} title={`${pck.title ?? '云帆CRM'} - 登录`}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="请输入密码" size="large" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={loading}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

