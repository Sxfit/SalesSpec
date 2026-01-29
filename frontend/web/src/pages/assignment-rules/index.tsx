import { ajax } from '@/api';
import { commonPagination } from '@/commons';
import {
    AddButton,
    DeleteButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { config } from '@/config-hoc';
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
import { assignmentRuleDetailModal, assignmentRuleEditModal } from './components';
import s from './index.module.less';
import type { AssignmentRuleEntity } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: '自动分配规则管理',
})(AssignmentRules);

function AssignmentRules() {
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<AssignmentRuleEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [form] = Form.useForm();

  const getAssignStrategyLabel = (strategy?: string) => {
    const map: Record<string, string> = {
      RANDOM: '随机平均',
      SEQUENCE: '顺序平均',
      WEIGHTED: '自定义比例',
    };
    return map[strategy || ''] || strategy || '-';
  };

  const getRecycleModeLabel = (mode?: string) => {
    const map: Record<string, string> = {
      NONE: '不回收',
      SINGLE: '单次回收',
    };
    return map[mode || ''] || mode || '-';
  };

  const columns: TableProps<AssignmentRuleEntity>['columns'] = [
    {
      title: '规则ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '规则名称',
      dataIndex: 'ruleName',
      width: 200,
    },
    {
      title: '业务线',
      dataIndex: 'businessLine',
      width: 120,
    },
    {
      title: '分配方式',
      dataIndex: 'assignStrategy',
      width: 120,
      render: (value: string) => (
        <Tag color="blue">{getAssignStrategyLabel(value)}</Tag>
      ),
    },
    {
      title: '适用线索来源',
      dataIndex: 'leadSourceCodes',
      width: 200,
      ellipsis: true,
      render: (value: string) =>
        value ? (
          <Space wrap size={4}>
            {value.split(',').slice(0, 2).map((code, idx) => (
              <Tag key={idx} size="small">
                {code}
              </Tag>
            ))}
            {value.split(',').length > 2 && (
              <Tag size="small">+{value.split(',').length - 2}</Tag>
            )}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: '目标员工',
      dataIndex: 'targetOwnerNames',
      width: 200,
      ellipsis: true,
      render: (value: string) =>
        value ? (
          <Space wrap size={4}>
            {value.split(',').slice(0, 2).map((name, idx) => (
              <Tag key={idx} color="green" size="small">
                {name}
              </Tag>
            ))}
            {value.split(',').length > 2 && (
              <Tag size="small">+{value.split(',').length - 2}</Tag>
            )}
          </Space>
        ) : (
          '-'
        ),
    },
    {
      title: '回收规则',
      dataIndex: 'recycleMode',
      width: 120,
      render: (value: string) => (
        <Tag color={value === 'NONE' ? 'default' : 'orange'}>
          {getRecycleModeLabel(value)}
        </Tag>
      ),
    },
    {
      title: '回收超时',
      dataIndex: 'recycleTimeoutHours',
      width: 120,
      render: (value: number) => (value ? `${value}小时` : '-'),
    },
    {
      title: '规则启用',
      dataIndex: 'enabled',
      width: 100,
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
        const { id, enabled } = record;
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

  const handleView = (record: AssignmentRuleEntity) => {
    assignmentRuleDetailModal({ record });
  };

  const handleEdit = (record?: AssignmentRuleEntity) => {
    assignmentRuleEditModal({
      record,
      onOk: () => handleSearch({ pageNum: 1 }),
    });
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();

      const params: Record<string, any> = {
        ruleName: values.ruleName || undefined,
        businessLine: values.businessLine || undefined,
        enabled: values.enabled,
        current: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<AssignmentRuleEntity>>(
        '/assignment-rules/page',
        {
          params,
          setLoading,
        },
      );

      const pageData = res.data || ({} as PageResult<AssignmentRuleEntity>);
      const records = pageData.records || [];
      const total = pageData.total || 0;

      setDataSource(records);
      setTotal(total);
      setPageNum(params.current as number);
      setPageSize(params.size as number);
    },
  );

  const handleDelete = useFunction(async (id: number) => {
    await ajax.delete(`/assignment-rules/${id}`, {
      setLoading,
      successTip: '删除成功！',
    });
    await handleSearch();
  });

  const handleBatchDelete = useFunction(async () => {
    if (!selectedRowKeys.length) return;
    await Promise.all(
      selectedRowKeys.map((id) =>
        ajax.delete(`/assignment-rules/${id}`, { setLoading }),
      ),
    );
    message.success('批量删除成功！');
    setSelectedRowKeys([]);
    await handleSearch();
  });

  const handleToggleEnabled = useFunction(
    async (id: number, enabled: boolean) => {
      if (updating) return;
      // 注意：后端可能需要单独的启用/停用接口，这里先使用更新接口
      await ajax.put(
        `/assignment-rules/${id}`,
        { enabled: enabled ? 1 : 0 },
        {
          setLoading: setUpdating,
          successTip: enabled ? '已启用' : '已停用',
        },
      );
      await handleSearch();
    },
  );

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
            label="规则名称"
            name="ruleName"
            placeholder="支持模糊匹配"
          />
          <FormItem
            type="select"
            label="业务线"
            name="businessLine"
            options={[
              { label: '全部', value: undefined },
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
        scroll={{ x: 1500, y: 500 }}
      />
    </PageContent>
  );
}
