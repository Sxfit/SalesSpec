import { ajax } from '@/api';
import { commonPagination } from '@/commons';
import {
    AddButton,
    DeleteButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { config } from '@/config-hoc';
import { FileSearchOutlined, FormOutlined } from '@ant-design/icons';
import {
    AutoGrid,
    FormItem,
    Operator,
    PageContent,
    Table,
} from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import type { TableProps } from 'antd';
import { Form, Space, Tag, message } from 'antd';
import type { Key } from 'react';
import { useEffect, useState } from 'react';
import { sourceDetailModal, sourceEditModal } from './components';
import s from './index.module.less';
import type { AiCrawlerSourceEntity } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: 'AI爬虫来源配置',
})(AiCrawlerSources);

function AiCrawlerSources() {
  const [loading, setLoading] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<AiCrawlerSourceEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [form] = Form.useForm();

  const columns: TableProps<AiCrawlerSourceEntity>['columns'] = [
    {
      title: '来源ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '来源名称',
      dataIndex: 'sourceName',
      width: 160,
    },
    {
      title: '来源编码',
      dataIndex: 'sourceCode',
      width: 140,
    },
    {
      title: '来源类型',
      dataIndex: 'sourceType',
      width: 100,
      render: (value: string) =>
        value === 'OVERSEAS' ? <Tag color="blue">海外</Tag> : <Tag color="green">国内</Tag>,
    },
    {
      title: '区域/国家代码',
      dataIndex: 'regionCode',
      width: 120,
    },
    {
      title: '爬取间隔(分钟)',
      dataIndex: 'crawlInterval',
      width: 140,
    },
    {
      title: '每次爬取数量',
      dataIndex: 'batchSize',
      width: 140,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (value: string) =>
        value === 'ENABLED' ? (
          <Tag color="green">启用</Tag>
        ) : (
          <Tag color="default">停用</Tag>
        ),
    },
    {
      title: 'AI结构化',
      dataIndex: 'aiEnabled',
      width: 110,
      render: (value?: boolean) =>
        value ? <Tag color="blue">已启用</Tag> : <Tag color="default">未启用</Tag>,
    },
    {
      title: '最后爬取时间',
      dataIndex: 'lastCrawlTime',
      width: 180,
    },
    {
      title: '最后爬取结果',
      dataIndex: 'lastCrawlResult',
      width: 120,
      render: (value?: string) => {
        if (!value) return '-';
        const color = value === 'SUCCESS' ? 'green' : 'red';
        const text = value === 'SUCCESS' ? '成功' : '失败';
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '累计爬取数量',
      dataIndex: 'totalCrawledCount',
      width: 140,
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
        const items = [
          {
            label: '详情',
            icon: <FileSearchOutlined />,
            onClick: () => handleView(record),
          },
          {
            label: '编辑',
            icon: <FormOutlined />,
            onClick: () => handleEdit(record),
          },
        ];
        return <Operator items={items} />;
      },
    },
  ];

  const handleView = (record: AiCrawlerSourceEntity) => {
    sourceDetailModal({ record });
  };

  const handleEdit = (record?: AiCrawlerSourceEntity) => {
    sourceEditModal({
      record,
      onOk: () => handleSearch({ pageNum: 1 }),
    });
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();

      const params: Record<string, any> = {
        sourceName: values.sourceName || undefined,
        sourceCode: values.sourceCode || undefined,
        sourceType: values.sourceType || undefined,
        regionCode: values.regionCode || undefined,
        status: values.status || undefined,
        aiEnabled: values.aiEnabled,
        page: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<AiCrawlerSourceEntity>>(
        '/ai-crawler-sources/page',
        {
          params,
          setLoading,
        },
      );

      const pageData = res.data || ({} as PageResult<AiCrawlerSourceEntity>);
      const records = pageData.records || [];
      const total = pageData.total || 0;

      setDataSource(records);
      setTotal(total);
      setPageNum(params.page as number);
      setPageSize(params.size as number);
    },
  );

  const handleDelete = useFunction(async (id: number) => {
    await ajax.delete(`/ai-crawler-sources/${id}`, {
      setLoading,
      successTip: '删除成功！',
    });
    await handleSearch();
  });

  const handleBatchDelete = useFunction(async () => {
    if (!selectedRowKeys.length) return;
    await Promise.all(
      selectedRowKeys.map((id) =>
        ajax.delete(`/ai-crawler-sources/${id}`, { setLoading }),
      ),
    );
    message.success('批量删除成功！');
    setSelectedRowKeys([]);
    await handleSearch();
  });

  useEffect(() => {
    (async () => {
      await handleSearch();
    })();
  }, []);

  return (
    <PageContent className={s.root} loading={loading}>
      <Form
        className={s.searchBar}
        layout="inline"
        form={form}
        labelCol={{ style: { width: 100 } }}
        onFinish={() => handleSearch({ pageNum: 1 })}
      >
        <AutoGrid gap={8} itemMiniWidth={380} style={{ marginBottom: 16 }}>
          <FormItem
            type="input"
            label="来源名称"
            name="sourceName"
            placeholder="支持模糊查询"
          />
          <FormItem
            type="input"
            label="来源编码"
            name="sourceCode"
            placeholder="精确匹配"
          />
          <FormItem
            type="select"
            label="来源类型"
            name="sourceType"
            options={[
              { label: '全部', value: undefined },
              { label: '国内', value: 'DOMESTIC' },
              { label: '海外', value: 'OVERSEAS' },
            ]}
          />
          <FormItem
            type="input"
            label="区域/国家代码"
            name="regionCode"
            placeholder="如 CN/US/SG"
          />
          <FormItem
            type="select"
            label="状态"
            name="status"
            options={[
              { label: '全部', value: undefined },
              { label: '启用', value: 'ENABLED' },
              { label: '停用', value: 'DISABLED' },
            ]}
          />
          <FormItem
            type="select"
            label="AI结构化"
            name="aiEnabled"
            options={[
              { label: '全部', value: undefined },
              { label: '已启用', value: true },
              { label: '未启用', value: false },
            ]}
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
        scroll={{ x: 1300, y: 500 }}
      />
    </PageContent>
  );
}

