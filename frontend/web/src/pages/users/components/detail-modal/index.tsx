import { config } from '@/config-hoc';
import type { UserEntity } from '@/pages/users/types.ts';
import { Content } from '@ts-max/antd';
import {
  Button,
  Descriptions,
  type DescriptionsProps,
  Modal,
  type ModalProps,
} from 'antd';
import { useEffect, useState } from 'react';

export interface UserDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: UserEntity;
  close?: () => void;
}

export const detailModal = config<UserDetailModalProps>({
  modalFunction: true,
})(UserDetailModal);

function UserDetailModal(props: UserDetailModalProps) {
  const { record, onCancel, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<UserEntity | null>(null);

  // 初始化，查询详情数据
  useEffect(() => {
    (async () => {
      // TODO 查询详情
      // const res = await apiSdk.users.findOne(record?.id, { setLoading });
      console.log(setLoading);
      const res = {
        data: {} as UserEntity,
      };
      setData(res.data || null);
    })();
  }, [record?.id]);

  const items: DescriptionsProps['items'] = [
    {
      label: '姓名',
      children: data?.name ?? '-',
    },
    {
      label: '联系电话',
      children: data?.mobile ?? '-',
    },
    {
      label: '联系邮箱',
      span: 2,
      children: data?.email ?? '-',
    },
    {
      label: '备注',
      span: 'filled',
      children: data?.remark ?? '-',
    },
  ];

  return (
    <Modal
      width={800}
      title="用户详情"
      footer={<Button onClick={onCancel}>关闭</Button>}
      onCancel={onCancel}
      {...others}
    >
      <Content loading={loading}>
        <Descriptions bordered size="small" column={2} items={items} />
      </Content>
    </Modal>
  );
}
