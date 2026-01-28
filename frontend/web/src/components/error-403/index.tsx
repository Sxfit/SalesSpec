import { toHome } from '@/commons';
import { Button, Result } from 'antd';

export function Error403() {
  return (
    <Result
      status="403"
      title="403"
      subTitle="抱歉，您无权访问此功能。"
      extra={
        <Button type="primary" onClick={() => toHome()}>
          返回首页
        </Button>
      }
    />
  );
}
