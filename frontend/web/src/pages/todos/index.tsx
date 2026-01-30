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
    CheckCircleOutlined,
    ClockCircleOutlined,
    CloseCircleOutlined,
    FileSearchOutlined,
    FormOutlined,
    PlayCircleOutlined,
} from '@ant-design/icons';
import { AutoGrid, FormItem, Operator, PageContent, Table } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import type { TableProps } from 'antd';
import { Card, Form, Space, Tag, message } from 'antd';
import dayjs from 'dayjs';
import type { Key } from 'react';
import { useEffect, useState } from 'react';
import {
    todoCompleteModal,
    todoDetailModal,
    todoEditModal,
} from './components';
import s from './index.module.less';
import type { TodoEntity, TodoStatistics } from './types';

interface PageResult<T> {
  records: T[];
  total: number;
}

export default config({
  title: '待办管理',
})(Todos);

function Todos() {
  const [loading, setLoading] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<TodoEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [statistics, setStatistics] = useState<TodoStatistics>({
    total: 0,
    upcoming: 0,
    inProgress: 0,
    expired: 0,
    completed: 0,
  });
  const [form] = Form.useForm();

  const getVisitMethodLabel = (method?: string) => {
    const map: Record<string, string> = {
      '1': '电话沟通',
      '2': '发邮件',
      '3': '实地拜访',
      '4': '微信沟通',
      '99': '其他',
    };
    return map[method || ''] || method || '-';
  };

  const getTodoStatusLabel = (status: number, startTime?: string, endTime?: string) => {
    if (status === 1) {
      return <Tag color="green">已完成</Tag>;
    }
    const now = dayjs();
    const start = startTime ? dayjs(startTime) : null;
    const end = endTime ? dayjs(endTime) : null;

    if (start && now.isBefore(start)) {
      return <Tag color="blue" icon={<ClockCircleOutlined />}>即将开始</Tag>;
    }
    if (start && end && now.isAfter(start) && now.isBefore(end)) {
      return <Tag color="orange" icon={<PlayCircleOutlined />}>进行中</Tag>;
    }
    if (end && now.isAfter(end)) {
      return <Tag color="red" icon={<CloseCircleOutlined />}>已过期</Tag>;
    }
    return <Tag color="default">未完成</Tag>;
  };

  const columns: TableProps<TodoEntity>['columns'] = [
    {
      title: '待办编号',
      dataIndex: 'todoNo',
      width: 150,
    },
    {
      title: '待办内容',
      dataIndex: 'todoContent',
      width: 200,
      ellipsis: true,
    },
    {
      title: '品牌名称',
      dataIndex: 'brandName',
      width: 150,
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      width: 120,
    },
    {
      title: '联系方式',
      dataIndex: 'contactPhone',
      width: 120,
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      width: 180,
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      width: 180,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (_value, record) =>
        getTodoStatusLabel(
          record.todoStatus,
          record.startTime,
          record.endTime,
        ),
    },
    {
      title: '拜访形式',
      dataIndex: 'visitMethod',
      width: 120,
      render: (value: string) => (
        <Tag color="blue">{getVisitMethodLabel(value)}</Tag>
      ),
    },
    {
      title: '归属人',
      dataIndex: 'belongEmployeeName',
      width: 120,
    },
    {
      title: '操作',
      dataIndex: 'operator',
      width: 200,
      fixed: 'right',
      render: (_value, record) => {
        const { id, todoStatus } = record;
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
            disabled: todoStatus === 1,
          },
          {
            label: '完成',
            icon: <CheckCircleOutlined />,
            onClick: () => handleComplete(id),
            disabled: todoStatus === 1,
          },
        ];
        return <Operator items={items} />;
      },
    },
  ];

  const handleView = (record: TodoEntity) => {
    todoDetailModal({ record });
  };

  const handleEdit = (record?: TodoEntity) => {
    todoEditModal({
      record,
      onOk: () => handleSearch({ pageNum: 1 }),
    });
  };

  const handleComplete = (todoId: number) => {
    todoCompleteModal({
      todoId,
      onOk: () => {
        handleSearch();
        loadStatistics();
      },
    });
  };

  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();
      const [startTimeRange, createTimeRange] = [
        values.startTimeRange || [],
        values.createTimeRange || [],
      ];

      const params: Record<string, any> = {
        brandName: values.brandName || undefined,
        brandCountry: values.brandCountry || undefined,
        todoStatus: values.todoStatus,
        visitMethod: values.visitMethod || undefined,
        belongEmployeeId: values.belongEmployeeId || undefined,
        startTimeStart: startTimeRange[0]
          ? dayjs(startTimeRange[0]).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        startTimeEnd: startTimeRange[1]
          ? dayjs(startTimeRange[1]).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        createTimeStart: createTimeRange[0]
          ? dayjs(createTimeRange[0]).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        createTimeEnd: createTimeRange[1]
          ? dayjs(createTimeRange[1]).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        current: options.pageNum || pageNum,
        size: options.pageSize || pageSize,
      };

      const res = await ajax.get<PageResult<TodoEntity>>('/todo/page', params, {
        setLoading,
      });

      const pageData = res.data || ({} as PageResult<TodoEntity>);
      const records = pageData.records || [];
      const total = pageData.total || 0;

      setDataSource(records);
      setTotal(total);
      setPageNum(params.current as number);
      setPageSize(params.size as number);
    },
  );

  const loadStatistics = useFunction(async () => {
    const res = await ajax.get<TodoStatistics>('/todo/statistics', undefined, {
      setLoading,
    });
    setStatistics(res.data || statistics);
  });

  const handleDelete = useFunction(async (id: number) => {
    await ajax.delete(`/todo/${id}`, undefined, {
      setLoading,
      successTip: '删除成功！',
    });
    await handleSearch();
    await loadStatistics();
  });

  const handleBatchDelete = useFunction(async () => {
    if (!selectedRowKeys.length) return;
    await Promise.all(
        selectedRowKeys.map((id) =>
        ajax.delete(`/todo/${id}`, undefined, { setLoading }),
      ),
    );
    message.success('批量删除成功！');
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
      <div className={s.statistics}>
        <Card className={s.statCard}>
          <div className={s.statValue}>{statistics.total}</div>
          <div className={s.statLabel}>全部待办</div>
        </Card>
        <Card className={s.statCard}>
          <div className={s.statValue} style={{ color: '#1890ff' }}>
            {statistics.upcoming}
          </div>
          <div className={s.statLabel}>即将开始</div>
        </Card>
        <Card className={s.statCard}>
          <div className={s.statValue} style={{ color: '#fa8c16' }}>
            {statistics.inProgress}
          </div>
          <div className={s.statLabel}>进行中</div>
        </Card>
        <Card className={s.statCard}>
          <div className={s.statValue} style={{ color: '#ff4d4f' }}>
            {statistics.expired}
          </div>
          <div className={s.statLabel}>已过期</div>
        </Card>
        <Card className={s.statCard}>
          <div className={s.statValue} style={{ color: '#52c41a' }}>
            {statistics.completed}
          </div>
          <div className={s.statLabel}>已完成</div>
        </Card>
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
            label="品牌名称"
            name="brandName"
            placeholder="支持模糊匹配"
          />
          <FormItem
            type="input"
            label="品牌国家/地区"
            name="brandCountry"
          />
          <FormItem
            type="select"
            label="待办状态"
            name="todoStatus"
            options={[
              { label: '全部', value: undefined },
              { label: '未完成', value: 0 },
              { label: '已完成', value: 1 },
            ]}
          />
          <FormItem
            type="select"
            label="拜访形式"
            name="visitMethod"
            options={[
              { label: '全部', value: undefined },
              { label: '电话沟通', value: '1' },
              { label: '发邮件', value: '2' },
              { label: '实地拜访', value: '3' },
              { label: '微信沟通', value: '4' },
              { label: '其他', value: '99' },
            ]}
          />
          <FormItem
            label="开始时间"
            type="date-range"
            placeholder={['开始时间开始', '开始时间结束']}
            name="startTimeRange"
          />
          <FormItem
            label="创建时间"
            type="date-range"
            placeholder={['创建时间开始', '创建时间结束']}
            name="createTimeRange"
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
