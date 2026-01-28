import { config } from '@/config-hoc';
import { PageContent } from '@ts-max/antd';
import s from './index.module.less';

export default config({
  auth: false,
  layout: true,
  title: '首页',
  menu: false,
})(Home);

// 必须单独定义，否则会影响 hot updated
function Home() {
  return (
    <PageContent className={s.root}>
      <h1>首页</h1>
    </PageContent>
  );
}
