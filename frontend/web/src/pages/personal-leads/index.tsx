import { ajax } from '@/api';
import { commonPagination } from '@/commons';
import {
    AddButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { config } from '@/config-hoc';
import { useCurrentUser } from '@/hooks';
import {
    FileSearchOutlined,
    FormOutlined,
    RollbackOutlined,
    UserOutlined,
} from '@ant-design/icons';
import {
    AutoGrid,
    FormItem,
    Operator,
    PageContent,
    Table,
} from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import type { TableProps } from 'antd';
import { Button, Card, Form, Space, Tag, message } from 'antd';
import type { Key } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    personalLeadDetailModal,
    personalLeadEditModal,
} from './components';
import s from './index.module.less';
import type { PersonalLeadEntity, PersonalLeadStatistics } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: '个人线索管理',
})(PersonalLeads);

function PersonalLeads() {
  const navigate = useNavigate();
  const { userId, deptId, isManager } = useCurrentUser();
  const [loading, setLoading] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<PersonalLeadEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [statistics, setStatistics] = useState<PersonalLeadStatistics>({
    total: 0,
    pending: 0,
    following: 0,
    converted: 0,
  });
  const [form] = Form.useForm();

  const getStatusLabel = (status?: string) => {
    const map: Record<string, string> = {
      PENDING: '待处理',
      FOLLOWING: '跟进中',
      CONVERTED: '已转化',
    };
    return map[status || ''] || status || '-';
  };

  const getStatusColor = (status?: string) => {
    const map: Record<string, string> = {
      PENDING: 'orange',
      FOLLOWING: 'blue',
      CONVERTED: 'green',
    };
    return map[status || ''] || 'default';
  };

  const columns: TableProps<PersonalLeadEntity>['columns'] = [
    {
      title: '线索编号',
      dataIndex: 'leadNo',
      width: 140,
    },
    {
      title: '客户/品牌名称',
      dataIndex: 'customerName',
      width: 200,
    },
    {
      title: '品牌国家/地区',
      dataIndex: 'brandCountry',
      width: 120,
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      width: 120,
    },
    {
      title: '手机号',
      dataIndex: 'contactPhone',
      width: 140,
    },
    {
      title: '线索来源',
      dataIndex: 'leadSource',
      width: 120,
    },
    {
      title: '线索状态',
      dataIndex: 'leadStatus',
      width: 120,
      render: (value: string) => (
        <Tag color={getStatusColor(value)}>{getStatusLabel(value)}</Tag>
      ),
    },
    {
      title: '归属人',
      dataIndex: 'ownerName',
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      dataIndex: 'operator',
      width: 220,
      fixed: 'right',
      render: (_value, record) => {
        const { id, leadStatus } = record;
        const isConverted = leadStatus === 'CONVERTED';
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
            disabled: isConverted,
          },
          {
            label: '转为客户',
            icon: <UserOutlined />,
            onClick: () => handleConvert([id]),
            disabled: isConverted,
          },
        ];
        return <Operator items={items} />;
      },
    },
  ];

  const handleView = (record: PersonalLeadEntity) => {
    personalLeadDetailModal({ record });
  };

  const handleEdit = (record?: PersonalLeadEntity) => {
    personalLeadEditModal({
      record,
      onOk: () => {
        handleSearch({ pageNum: 1 });
        loadStatistics();
      },
    });
  };

  const handleConvert = (ids: number[]) => {
    const params = new URLSearchParams();
    params.set('leadIds', ids.join(','));
    navigate(`/system/convert-to-customer?${params.toString()}`);
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();
      const [createTimeStart, createTimeEnd] = values.createTimeRange || [];

      const params: Record<string, any> = {
        customerName: values.customerName || undefined,
        brandCountry: values.brandCountry || undefined,
        contactPhone: values.contactPhone || undefined,
        leadSource: values.leadSource || undefined,
        leadStatus: values.leadStatus || undefined,
        createTimeStart: createTimeStart
          ? createTimeStart.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        createTimeEnd: createTimeEnd
          ? createTimeEnd.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        userId,
        deptId,
        isManager,
        current: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<PersonalLeadEntity>>(
        '/personal-leads/page',
        {
          params,
          setLoading,
        },
      );

      const pageData = res.data || ({} as PageResult<PersonalLeadEntity>);
      const records = pageData.records || [];
      const totalCount = pageData.total || 0;

      setDataSource(records);
      setTotal(totalCount);
      setPageNum(params.current as number);
      setPageSize(params.size as number);
    },
  );

  const loadStatistics = useFunction(async () => {
    const res = await ajax.get<PersonalLeadStatistics>(
      '/personal-leads/statistics',
      {
        params: { userId, deptId, isManager },
        setLoading,
      },
    );
    setStatistics(res.data || statistics);
  });

  const handleRelease = useFunction(async () => {
    if (!selectedRowKeys.length) {
      message.warning('请先选择要释放的线索');
      return;
    }
    const ids = selectedRowKeys as number[];
    await ajax.post(
      '/personal-leads/release',
      ids,
      {
        params: { userId, deptId, isManager },
        setLoading,
        successTip: '已释放回公海池',
      },
    );
    setSelectedRowKeys([]);
    await handleSearch();
    await loadStatistics();
  });

  useEffect(() => {
    (async () => {
      await handleSearch();
      await loadStatistics();
    })();
  }, []);

  return (
    <PageContent className={s.root} loading={loading}>
      <div className={s.statCards}>
        <Space size={16}>
          <Card title="全部线索" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{statistics.total}</span>
          </Card>
          <Card title="待处理" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600, color: '#fa8c16' }}>
              {statistics.pending}
            </span>
          </Card>
          <Card title="跟进中" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}>
              {statistics.following}
            </span>
          </Card>
          <Card title="已转化" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>
              {statistics.converted}
            </span>
          </Card>
        </Space>
      </div>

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
            label="品牌/客户名称"
            name="customerName"
            placeholder="支持模糊匹配"
          />
          <FormItem
            type="input"
            label="品牌国家/地区"
            name="brandCountry"
          />
          <FormItem
            type="input"
            label="手机号"
            name="contactPhone"
          />
          <FormItem
            type="input"
            label="线索来源"
            name="leadSource"
          />
          <FormItem
            type="select"
            label="线索状态"
            name="leadStatus"
            options={[
              { label: '全部', value: undefined },
              { label: '待处理', value: 'PENDING' },
              { label: '跟进中', value: 'FOLLOWING' },
              { label: '已转化', value: 'CONVERTED' },
            ]}
          />
          <FormItem
            label="创建时间"
            type="date-range"
            placeholder={['开始', '结束']}
            name="createTimeRange"
          />
          <Space>
            <SearchButton />
            <ResetButton />
            <AddButton onClick={() => handleEdit()} />
            <Button
              type="default"
              icon={<RollbackOutlined />}
              disabled={!selectedRowKeys?.length}
              onClick={handleRelease}
            >
              释放回公海池
            </Button>
            <Button
              type="primary"
              icon={<UserOutlined />}
              disabled={!selectedRowKeys?.length}
              onClick={() => handleConvert(selectedRowKeys as number[])}
            >
              转为客户
            </Button>
          </Space>
        </AutoGrid>
      </Form>
      <Table
        fitHeight
        index
        rowKey="id"
        rowSelection={{
          selectedRowKeys,
          getCheckboxProps: (record) => ({
            disabled: record.leadStatus === 'CONVERTED',
          }),
          onChange: (keys) => setSelectedRowKeys(keys),
        }}
        dataSource={dataSource}
        columns={columns}
        pagination={{
          ...commonPagination,
          current: pageNum,
          pageSize,
          total,
          onChange: (page, size) =>
            handleSearch({ pageNum: page, pageSize: size }),
          pageSizeOptions: [20, 50, 100, 200, 1000],
        }}
        scroll={{ x: 1400, y: 500 }}
      />
    </PageContent>
  );
}
