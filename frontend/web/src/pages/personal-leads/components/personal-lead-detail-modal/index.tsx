import { ajax } from '@/api';
import { config } from '@/config-hoc';
import { useCurrentUser } from '@/hooks';
import type { PersonalLeadEntity } from '@/pages/personal-leads/types';
import { Content } from '@ts-max/antd';
import {
    Button,
    Descriptions,
    type DescriptionsProps,
    Modal,
    type ModalProps,
    Tag,
} from 'antd';
import { useEffect, useState } from 'react';

export interface PersonalLeadDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: PersonalLeadEntity;
  close?: () => void;
}

export const personalLeadDetailModal = config<PersonalLeadDetailModalProps>({
  modalFunction: true,
})(PersonalLeadDetailModal);

function PersonalLeadDetailModal(props: PersonalLeadDetailModalProps) {
  const { record, close, ...others } = props;
  const { userId, deptId, isManager } = useCurrentUser();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PersonalLeadEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<PersonalLeadEntity>(
        `/personal-leads/${record.id}`,
        {
          params: { userId, deptId, isManager },
          setLoading,
        },
      );
      setData(res.data || null);
    })();
  }, [record?.id, userId, deptId, isManager]);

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

  const items: DescriptionsProps['items'] = [
    { label: '线索ID', children: data?.id ?? '-' },
    { label: '线索编号', children: data?.leadNo ?? '-' },
    { label: '客户/品牌名称', children: data?.customerName ?? '-' },
    { label: '品牌国家/地区', children: data?.brandCountry ?? '-' },
    { label: '联系人', children: data?.contactName ?? '-' },
    { label: '联系电话', children: data?.contactPhone ?? '-' },
    { label: '邮箱', children: data?.contactEmail ?? '-' },
    { label: '线索来源', children: data?.leadSource ?? '-' },
    {
      label: '线索状态',
      children: (
        <Tag color={getStatusColor(data?.leadStatus)}>
          {getStatusLabel(data?.leadStatus)}
        </Tag>
      ),
    },
    { label: '归属人', children: data?.ownerName ?? '-' },
    { label: '介绍人', children: data?.referrer ?? '-' },
    { label: '活动名称', children: data?.activityName ?? '-' },
    { label: '需求描述', span: 2, children: data?.requirementDesc ?? '-' },
    { label: '备注', span: 2, children: data?.remark ?? '-' },
    { label: '创建时间', children: data?.createTime ?? '-' },
    { label: '更新时间', children: data?.updateTime ?? '-' },
  ];

  return (
    <Modal
      width={800}
      title="个人线索详情"
      footer={<Button onClick={close}>关闭</Button>}
      onCancel={close}
      destroyOnClose
      {...others}
    >
      <Content loading={loading}>
        <Descriptions bordered size="small" column={2} items={items} />
      </Content>
    </Modal>
  );
}
