import { commonPagination } from '@/commons';
import {
    AddButton,
    DeleteButton,
    ResetButton,
    SearchButton,
} from '@/components';
import { config } from '@/config-hoc';
import type { UserEntity } from '@/pages/users/types.ts';
import {
    DeleteOutlined,
    FileSearchOutlined,
    FormOutlined,
} from '@ant-design/icons';
import { AutoGrid, FormItem, Operator, PageContent, Table } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Form, Space, type TableProps } from 'antd';
import { type Key, useEffect, useState } from 'react';
import { detailModal, editModal } from './components';

export default config({
  title: '用户管理',
  order: 1000,
})(Users);

// 必须单独定义，否则会影响 hot updated
function Users() {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [dataSource, setDataSource] = useState<UserEntity[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [form] = Form.useForm();

  const searchFields = {
    name: '姓名',
    mobile: '手机号',
    email: '邮箱',
  };

  const columns: TableProps<UserEntity>['columns'] = [
    {
      title: '姓名',
      dataIndex: 'name',
      render: (value) => {
        return value;
        // return <a onClick={() => detailModal({ record })}>{value}</a>;
      },
    },
    { title: '联系电话', dataIndex: 'mobile' },
    { title: '联系邮箱', dataIndex: 'email' },
    {
      title: '操作',
      dataIndex: 'operator',
      width: 120,
      render: (_value, record) => {
        const { id, name } = record;
        const items = [
          {
            label: '详情',
            icon: <FileSearchOutlined />,
            onClick: () => detailModal({ record }),
          },
          {
            label: '修改',
            icon: <FormOutlined />,
            onClick: () =>
              editModal({
                record,
                onOk: () => handleSearch(),
              }),
          },
          {
            label: '删除',
            color: 'red',
            icon: <DeleteOutlined />,
            confirm: {
              title: `您确定删除「${name}」吗？`,
              onConfirm: () => handleDelete(id),
            },
          },
        ];
        return <Operator items={items} />;
      },
    },
  ];

  // 查询
  const handleSearch = useFunction(
    async (options: { pageNum?: number; pageSize?: number } = {}) => {
      if (loading) return;
      const values = form.getFieldsValue();
      const params = {
        ...values,
        fields: Object.keys(searchFields),
        pageNum: options.pageNum || pageNum,
        pageSize: options.pageSize || pageSize,
      };
      // TODO 查询
      // const res = await apiSdk.users.findMany(params, {
      //   setLoading,
      // });
      console.log(setLoading);
      const res = {
        data: {
          rows: [],
          count: 1000,
        },
      };
      const dataSource = res.data.rows || [];
      const total = res.data.count;

      setDataSource(dataSource);
      setTotal(total);
      setPageNum(params.pageNum);
      setPageSize(params.pageSize);
    },
  );

  // 删除
  const handleDelete = useFunction(async (id) => {
    console.log(id);
    // TODO 删除
    // await apiSdk.users.remove(id, {
    //   setDeleting,
    //   successTip: '删除成功！',
    // });
    console.log(setDeleting);
    await handleSearch();
  });

  // 批量删除
  const handleBatchDelete = useFunction(async () => {
    // await apiSdk.users.removeMany(selectedRowKeys as number[], {
    //   setDeleting,
    //   successTip: '删除成功！',
    // });
    // TODO 批量删除
    await handleSearch();
  });

  // 初始化查询
  useEffect(() => {
    (async () => {
      await handleSearch();
    })();
  }, []);

  return (
    <PageContent loading={loading || deleting}>
      <Form
        layout="inline"
        form={form}
        labelCol={{ style: { width: 80 } }}
        onFinish={() => handleSearch({ pageNum: 1 })}
      >
        <AutoGrid
          className="use-height-trigger"
          gap={8}
          itemMiniWidth={380}
          style={{ marginBottom: 16 }}
        >
          <FormItem type="input" label="姓名" name="name" />
          <FormItem type="number" label="年龄" name="age" />
          <FormItem
            label="创建时间"
            type="date-range"
            placeholder={['创建时间开始', '创建时间结束']}
            name="createAt"
          />
          <FormItem
            label="更新时间"
            type="date-range"
            placeholder={['更新时间开始', '更新时间结束']}
            name="updateAt"
          />
          <Space>
            <SearchButton />
            <ResetButton />
            <AddButton
              onClick={() => {
                editModal({ onOk: () => handleSearch({ pageNum: 1 }) });
              }}
            />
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
        rowSelection={{
          selectedRowKeys,
          onChange: (selectedRowKeys) => setSelectedRowKeys(selectedRowKeys),
        }}
        dataSource={dataSource}
        columns={columns}
        pagination={{
          ...commonPagination,
          current: pageNum,
          pageSize,
          total,
          onChange: (pageNum, pageSize) => handleSearch({ pageNum, pageSize }),
        }}
        scroll={{ y: 500 }}
      />
    </PageContent>
  );
}
