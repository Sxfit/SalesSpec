import { config } from '@/config-hoc';
import { PageContent } from '@ts-max/antd';
import { useState } from 'react';
import s from './index.module.less';

export default config({
  title: '页面模版',
})(Menus);

function Menus() {
  const [loading, setLoading] = useState(false);
  console.log(setLoading);
  return (
    <PageContent className={s.root} loading={loading}>
      页面内容
    </PageContent>
  );
}
