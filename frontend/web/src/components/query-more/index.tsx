import { DoubleRightOutlined } from '@ant-design/icons';
import { AutoGrid } from '@ts-max/antd';
import { Form } from 'antd';
import c from 'classnames';
import { type ReactNode, useEffect, useState } from 'react';
import s from './index.module.less';

export type QueryMoreProps = {
  children?: ReactNode;
  excludeFields?: string[];
};

export function QueryMore(props: QueryMoreProps) {
  const { children, excludeFields } = props;
  const [collapsed, setCollapsed] = useState(true);

  useEffect(() => {
    // 触发表格高度计算
    window.dispatchEvent(new Event('resize'));
  }, [collapsed]);

  return (
    <div className={s.root}>
      <div
        className={s.items}
        style={{ display: collapsed ? 'none' : 'block' }}
      >
        <AutoGrid gap={8} itemMiniWidth={260}>
          {children}
        </AutoGrid>
      </div>
      <div
        className={c(s.more, collapsed && s.collapsed)}
        onClick={() => {
          setCollapsed(!collapsed);
        }}
      >
        <DoubleRightOutlined className={s.icon} />
        <Form.Item noStyle shouldUpdate>
          {(form) => {
            const values = form.getFieldsValue();
            const count = Object.entries(values).filter(([key, value]) => {
              if (excludeFields?.includes(key)) return false;
              if (['', undefined, null].includes(value as any)) return false;
              if (Array.isArray(value) && !value.length) return false;
              return true;
            }).length;

            if (count) {
              return <span className={s.count}>{count} 项</span>;
            }
          }}
        </Form.Item>
      </div>
    </div>
  );
}
