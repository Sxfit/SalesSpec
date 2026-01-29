import { ajax } from '@/api';
import { commonPagination } from '@/commons';
import {
    AddButton,
    DeleteButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { config } from '@/config-hoc';
import { t } from '@/i18n';
import {
    CheckCircleTwoTone,
    CloseCircleTwoTone,
    FileSearchOutlined,
    FormOutlined,
} from '@ant-design/icons';
import { AutoGrid, FormItem, Operator, PageContent, Table } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import type { TableProps } from 'antd';
import { Form, Space, Switch, Tag, message } from 'antd';
import type { Key } from 'react';
import { useEffect, useState } from 'react';
import { leadSourceDetailModal, leadSourceEditModal } from './components';
import s from './index.module.less';
import type { LeadSourceEntity } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: '线索来源管理',
})(LeadSources);

function LeadSources() {
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<LeadSourceEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [form] = Form.useForm();

  const columns: TableProps<LeadSourceEntity>['columns'] = [
    {
      title: '来源ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '来源名称',
      dataIndex: 'sourceNameKey',
      render: (value: string) => {
        if (!value) return '-';
        const translated = t(value);
        // 当未配置多语言文案时,回退展示Key本身,避免出现空白
        return translated && translated !== value ? translated : value;
      },
    },
    {
      title: '业务线',
      dataIndex: 'businessLine',
    },
    {
      title: '来源类型',
      dataIndex: 'sourceType',
    },
    {
      title: '数据域',
      dataIndex: 'dataDomain',
    },
    {
      title: '启用状态',
      dataIndex: 'enabled',
      width: 120,
      render: (value: number) =>
        value === 1 ? (
          <Tag color="green">
            <CheckCircleTwoTone twoToneColor="#52c41a" /> 启用
          </Tag>
        ) : (
          <Tag color="default">
            <CloseCircleTwoTone twoToneColor="#bfbfbf" /> 停用
          </Tag>
        ),
    },
    {
      title: '外部可见',
      dataIndex: 'externalVisible',
      width: 120,
      render: (value: number) =>
        value === 1 ? (
          <Tag color="blue">是</Tag>
        ) : (
          <Tag color="default">否</Tag>
        ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'operator',
      width: 160,
      fixed: 'right',
      render: (_value, record) => {
        const { id, sourceNameKey, enabled } = record;
        const items = [
          {
            label: '详情',
            icon: <FileSearchOutlined />,
            onClick: () => handleView(record),
          },
          {
            label: '修改',
            icon: <FormOutlined />,
            onClick: () => handleEdit(record),
          },
          {
            label: enabled === 1 ? '停用' : '启用',
            color: enabled === 1 ? 'red' : 'green',
            icon:
              enabled === 1 ? (
                <CloseCircleTwoTone twoToneColor="#ff4d4f" />
              ) : (
                <CheckCircleTwoTone twoToneColor="#52c41a" />
              ),
            onClick: () => handleToggleEnabled(id, enabled !== 1),
          },
        ];
        return (
          <Space size={8}>
            <Switch
              checked={enabled === 1}
              size="small"
              onChange={(checked) => handleToggleEnabled(id, checked)}
            />
            <Operator items={items} />
          </Space>
        );
      },
    },
  ];

  const handleView = (record: LeadSourceEntity) => {
    leadSourceDetailModal({ record });
  };

  const handleEdit = (record?: LeadSourceEntity) => {
    leadSourceEditModal({
      record,
      onOk: () => handleSearch({ pageNum: 1 }),
    });
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();
      const [updateTimeStart, updateTimeEnd] = values.updateTimeRange || [];

      const params: Record<string, any> = {
        keyword: values.keyword || undefined,
        businessLines: values.businessLines || undefined,
        enabled: values.enabled,
        updateTimeStart: updateTimeStart
          ? updateTimeStart.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        updateTimeEnd: updateTimeEnd
          ? updateTimeEnd.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        current: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<LeadSourceEntity>>(
        '/lead-sources/page',
        {
          params,
          setLoading,
        },
      );

      const pageData = res.data || ({} as PageResult<LeadSourceEntity>);
      const records = pageData.records || [];
      const total = pageData.total || 0;

      setDataSource(records);
      setTotal(total);
      setPageNum(params.current as number);
      setPageSize(params.size as number);
    },
  );

  const handleDelete = useFunction(async (id: number) => {
    await ajax.delete(`/lead-sources/${id}`, {
      setLoading,
      successTip: '删除成功！',
    });
    await handleSearch();
  });

  const handleBatchDelete = useFunction(async () => {
    if (!selectedRowKeys.length) return;
    await Promise.all(
      selectedRowKeys.map((id) =>
        ajax.delete(`/lead-sources/${id}`, { setLoading }),
      ),
    );
    message.success('批量删除成功！');
    setSelectedRowKeys([]);
    await handleSearch();
  });

  const handleToggleEnabled = useFunction(async (id: number, enabled: boolean) => {
    if (updating) return;
    await ajax.patch(`/lead-sources/${id}/enabled`, undefined, {
      params: { enabled },
      setLoading: setUpdating,
      successTip: enabled ? '已启用' : '已停用',
    });
    await handleSearch();
  });

  useEffect(() => {
    (async () => {
      await handleSearch();
    })();
  }, []);

  return (
    <PageContent className={s.root} loading={loading || updating}>
      <Form
        className={s.searchBar}
        layout="inline"
        form={form}
        labelCol={{ style: { width: 80 } }}
        onFinish={() => handleSearch({ pageNum: 1 })}
      >
        <AutoGrid gap={8} itemMiniWidth={380} style={{ marginBottom: 16 }}>
          <FormItem
            type="input"
            label="来源名称"
            name="keyword"
            placeholder="支持Key模糊匹配"
          />
          <FormItem
            type="select"
            label="业务线"
            name="businessLines"
            mode="multiple"
            options={[
              { label: '渠道', value: 'CHANNEL' },
              { label: '直营', value: 'DIRECT' },
              { label: '通用', value: 'ALL' },
            ]}
          />
          <FormItem
            type="select"
            label="启用状态"
            name="enabled"
            options={[
              { label: '全部', value: undefined },
              { label: '启用', value: 1 },
              { label: '停用', value: 0 },
            ]}
          />
          <FormItem
            label="更新时间"
            type="date-range"
            placeholder={['更新时间开始', '更新时间结束']}
            name="updateTimeRange"
          />
          <Space>
            <SearchButton />
            <ResetButton />
            <AddButton onClick={() => handleEdit()} />
            <DeleteButton
              disabled={!selectedRowKeys?.length}
              onClick={() => handleBatchDelete()}
            />
          </Space>
        </AutoGrid>
      </Form>
      <Table
        fitHeight
        index
        rowKey="id"
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        dataSource={dataSource}
        columns={columns}
        pagination={{
          ...commonPagination,
          current: pageNum,
          pageSize,
          total,
          onChange: (page, size) => handleSearch({ pageNum: page, pageSize: size }),
          pageSizeOptions: [20, 50, 100, 200, 1000],
        }}
        scroll={{ x: 1200 }}
      />
    </PageContent>
  );
}

