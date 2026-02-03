import { ajax } from '@/api';
import { setLoginUser, setToken, toHome } from '@/commons';
import { config } from '@/config-hoc';
import {
  ApiOutlined,
  GlobalOutlined,
  LockOutlined,
  RocketOutlined,
  UserOutlined,
} from '@ant-design/icons';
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

const APP_NAME = pck.title ?? '云帆CRM';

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
      <div className={styles.container}>
        <section className={styles.brand} aria-label="品牌与使命">
          <div className={styles.brandBg} aria-hidden />
          <div className={styles.brandMesh} aria-hidden />
          <div className={styles.brandOverlay} aria-hidden />
          <div className={styles.brandInner}>
            <div className={styles.logoWrap}>
              <img src="/logo.svg" alt="" className={styles.logo} />
              <h1 className={styles.title}>{APP_NAME}</h1>
            </div>
            <p className={styles.tagline}>智能线索 · 销售自动化 · 全球化 CRM</p>
            <ul className={styles.mission} aria-hidden>
              <li>
                <RocketOutlined className={styles.missionIcon} aria-hidden />
                <span>AI 智能线索获取与分配</span>
              </li>
              <li>
                <ApiOutlined className={styles.missionIcon} aria-hidden />
                <span>多语言、多时区、多国家</span>
              </li>
              <li>
                <GlobalOutlined className={styles.missionIcon} aria-hidden />
                <span>餐饮 SaaS 销售流程管理</span>
              </li>
            </ul>
          </div>
        </section>

        <section className={styles.formSection} aria-label="登录">
          <Card className={styles.card} bordered={false}>
            <h2 className={styles.cardTitle}>登录</h2>
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              autoComplete="off"
              size="large"
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  prefix={<UserOutlined className={styles.inputIcon} />}
                  placeholder="请输入用户名"
                />
              </Form.Item>
              <Form.Item
                name="password"
                label="密码"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  prefix={<LockOutlined className={styles.inputIcon} />}
                  placeholder="请输入密码"
                />
              </Form.Item>
              <Form.Item className={styles.submitItem}>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={loading}
                  className={styles.submitBtn}
                >
                  登录
                </Button>
              </Form.Item>
            </Form>
            <nav className={styles.links} aria-label="相关链接">
              <a
                href="http://localhost:8080/api/v1/doc.html"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                接口文档
              </a>
              <span className={styles.linkDivider} aria-hidden>|</span>
              <a
                href="http://localhost:8082/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                MySQL
              </a>
              <span className={styles.linkDivider} aria-hidden>|</span>
              <a
                href="https://ic0ding.netlify.app/app/index.html"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                App 下载
              </a>
            </nav>
          </Card>
        </section>
      </div>
    </div>
  );
}
