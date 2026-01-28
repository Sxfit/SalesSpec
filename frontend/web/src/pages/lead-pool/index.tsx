import { ajax } from '@/api';
import { commonPagination } from '@/commons';
import {
    AddButton,
    DeleteButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { CONFIG } from '@/config';
import { config } from '@/config-hoc';
import {
    DownloadOutlined,
    FileSearchOutlined,
    FormOutlined,
    UploadOutlined,
} from '@ant-design/icons';
import {
    AutoGrid,
    FormItem,
    Operator,
    PageContent,
    Table,
} from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import type { TableProps, UploadProps } from 'antd';
import { Button, Card, Form, Space, Tag, Upload, message } from 'antd';
import type { Key } from 'react';
import { useEffect, useState } from 'react';
import { leadDetailModal, leadEditModal } from './components';
import s from './index.module.less';
import type { LeadEntity } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: '公海池管理',
})(LeadPool);

function LeadPool() {
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<LeadEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [form] = Form.useForm();

  // 简单统计卡片数据（先用当前页数据近似，后续可改为后端聚合接口）
  const todayNewCount = 0;
  const totalCount = total;
  const unassignedCount = 0;

  const columns: TableProps<LeadEntity>['columns'] = [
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
      title: '联系人姓名',
      dataIndex: 'contactName',
      width: 140,
    },
    {
      title: '手机号',
      dataIndex: 'contactPhone',
      width: 140,
    },
    {
      title: '邮箱',
      dataIndex: 'contactEmail',
      width: 200,
    },
    {
      title: '线索来源',
      dataIndex: 'leadSource',
      width: 140,
    },
    {
      title: '线索状态',
      dataIndex: 'leadStatus',
      width: 140,
      render: (value?: string) => {
        let color: string = 'default';
        if (value === 'NEW') color = 'blue';
        else if (value === 'FOLLOWING') color = 'gold';
        else if (value === 'CONVERTED') color = 'green';
        else if (value === 'CLOSED') color = 'default';
        else if (value === 'INVALID') color = 'red';
        return <Tag color={color}>{value || '-'}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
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

  const handleView = (record: LeadEntity) => {
    leadDetailModal({ record });
  };

  const handleEdit = (record?: LeadEntity) => {
    leadEditModal({
      record,
      onOk: () => handleSearch({ pageNum: 1 }),
    });
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();
      const [createTimeStart, createTimeEnd] = values.createTimeRange || [];

      const params: Record<string, any> = {
        customerName: values.customerName || undefined,
        contactPhone: values.contactPhone || undefined,
        leadSource: values.leadSource || undefined,
        leadStatus: values.leadStatus || undefined,
        createTimeStart: createTimeStart
          ? createTimeStart.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        createTimeEnd: createTimeEnd
          ? createTimeEnd.format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        current: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<LeadEntity>>('/lead-pool/page', {
        params,
        setLoading,
      });

      const pageData = res.data || ({} as PageResult<LeadEntity>);
      const records = pageData.records || [];
      const total = pageData.total || 0;

      setDataSource(records);
      setTotal(total);
      setPageNum(params.current as number);
      setPageSize(params.size as number);
    },
  );

  const handleBatchDelete = useFunction(async () => {
    if (!selectedRowKeys.length) return;
    // 简化版本：当前仅模拟删除行为，后续可扩展批量删除接口或回收逻辑
    await Promise.all(
      selectedRowKeys.map((id) =>
        ajax.delete(`/lead-pool/${id}`, { setLoading }),
      ),
    );
    setSelectedRowKeys([]);
    await handleSearch();
  });

  const handleImportBeforeUpload: UploadProps['beforeUpload'] = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      await ajax.post('/lead-pool/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        setLoading: setImporting,
        successTip: '导入请求已提交（示例占位）',
      });
      await handleSearch({ pageNum: 1 });
    } catch (e) {
      console.error(e);
    }
    // 阻止 antd Upload 自带的上传行为
    return false;
  };

  const handleExport = useFunction(() => {
    const values = form.getFieldsValue();
    const [createTimeStart, createTimeEnd] = values.createTimeRange || [];

    const params = new URLSearchParams();
    if (values.customerName) params.append('customerName', values.customerName);
    if (values.contactPhone) params.append('contactPhone', values.contactPhone);
    if (values.leadSource) params.append('leadSource', values.leadSource);
    if (values.leadStatus) params.append('leadStatus', values.leadStatus);
    if (createTimeStart) {
      params.append(
        'createTimeStart',
        createTimeStart.format('YYYY-MM-DD HH:mm:ss'),
      );
    }
    if (createTimeEnd) {
      params.append(
        'createTimeEnd',
        createTimeEnd.format('YYYY-MM-DD HH:mm:ss'),
      );
    }

    const url = `${CONFIG.baseUrl}/lead-pool/export${
      params.toString() ? `?${params.toString()}` : ''
    }`;
    window.open(url, '_blank');
    message.info('导出请求已发起（示例占位）');
  });

  useEffect(() => {
    (async () => {
      await handleSearch();
    })();
  }, []);

  return (
    <PageContent className={s.root} loading={loading || importing}>
      <div className={s.statCards}>
        <Space size={16}>
          <Card title="今日新增线索" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{todayNewCount}</span>
          </Card>
          <Card title="累计线索数" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{totalCount}</span>
          </Card>
          <Card title="未分配线索数" bordered={false}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{unassignedCount}</span>
          </Card>
        </Space>
      </div>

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
            label="品牌/客户名称"
            name="customerName"
            placeholder="支持模糊匹配"
          />
          <FormItem
            type="input"
            label="手机号"
            name="contactPhone"
            placeholder="完整手机号(含区号时可自定义规则)"
          />
          <FormItem
            type="input"
            label="线索来源"
            name="leadSource"
            placeholder="来源编码或名称"
          />
          <FormItem
            type="select"
            label="线索状态"
            name="leadStatus"
            options={[
              { label: '新线索', value: 'NEW' },
              { label: '跟进中', value: 'FOLLOWING' },
              { label: '已转换', value: 'CONVERTED' },
              { label: '已关闭', value: 'CLOSED' },
              { label: '无效', value: 'INVALID' },
            ]}
          />
          <FormItem
            label="创建时间"
            type="date-range"
            placeholder={['开始时间', '结束时间']}
            name="createTimeRange"
          />
          <Space>
            <SearchButton />
            <ResetButton />
            <Upload
              showUploadList={false}
              beforeUpload={handleImportBeforeUpload}
              accept=".xlsx,.xls"
            >
              <Button icon={<UploadOutlined />}>导入</Button>
            </Upload>
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出
            </Button>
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
        scroll={{ x: 1300 }}
      />
    </PageContent>
  );
}

