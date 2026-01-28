import { toHome } from '@/commons';
import { Button, Result } from 'antd';

export function Error404() {
  return (
    <Result
      status="404"
      title="404"
      subTitle="抱歉，您访问的页面不存在。"
      extra={
        <Button type="primary" onClick={() => toHome()}>
          返回首页
        </Button>
      }
    />
  );
}
