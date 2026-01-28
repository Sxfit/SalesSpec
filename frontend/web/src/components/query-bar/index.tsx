import { ResetButton, SearchButton } from '@/components';
import { IconButton } from '@/components/icon-button/icon-button.tsx';
import { DoubleRightOutlined } from '@ant-design/icons';
import { AutoGrid } from '@ts-max/antd';
import { Form, Space } from 'antd';
import c from 'classnames';
import { type ReactNode, useState } from 'react';
import s from './index.module.less';

export type QueryBarProps = {
  className?: string;
  tools?: ReactNode;
  query?: ReactNode;
  more?: ReactNode;
  countExcludeFields?: string[];
};

export function QueryBar(props: QueryBarProps) {
  const { tools, query, more, className, countExcludeFields, ...others } =
    props;
  const [collapsed, setCollapsed] = useState(true);

  return (
    <div className={c(s.root, className, 'use-height-trigger')} {...others}>
      <div className={s.top}>
        {tools && <Space className={s.tools}>{tools}</Space>}
        {query && (
          <div className={s.query}>
            <Space.Compact className={s.query}>
              {query}
              <SearchButton type="default" showTooltip showText={false} />
              <ResetButton showTooltip showText={false} />
              {more && (
                <>
                  <IconButton
                    tooltip="高级筛选"
                    showTooltip
                    style={{ width: 60 }}
                    icon={
                      <div>
                        <DoubleRightOutlined
                          className={c(s.icon, collapsed && s.collapsed)}
                        />
                        <Form.Item noStyle shouldUpdate>
                          {(form) => {
                            const values = form.getFieldsValue();
                            const count = Object.entries(values).filter(
                              ([key, value]) => {
                                if (countExcludeFields?.includes(key))
                                  return false;
                                if (
                                  ['', undefined, null].includes(value as any)
                                )
                                  return false;
                                return !(Array.isArray(value) && !value.length);
                              },
                            ).length;

                            return <span className={s.count}>{count} 项</span>;
                          }}
                        </Form.Item>
                      </div>
                    }
                    onClick={() => {
                      setCollapsed(!collapsed);
                    }}
                  />
                </>
              )}
            </Space.Compact>
          </div>
        )}
      </div>
      {more && (
        <div className={c(s.more, collapsed && s.collapsed)}>
          <AutoGrid gap={8} itemMiniWidth={260}>
            {more}
          </AutoGrid>
        </div>
      )}
    </div>
  );
}
