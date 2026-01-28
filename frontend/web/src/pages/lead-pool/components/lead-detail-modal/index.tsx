import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { LeadEntity } from '@/pages/lead-pool/types';
import { Content } from '@ts-max/antd';
import {
    Button,
    Descriptions,
    type DescriptionsProps,
    Modal,
    type ModalProps,
} from 'antd';
import { useEffect, useState } from 'react';

export interface LeadDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: LeadEntity;
  close?: () => void;
}

export const leadDetailModal = config<LeadDetailModalProps>({
  modalFunction: true,
})(LeadDetailModal);

function LeadDetailModal(props: LeadDetailModalProps) {
  const { record, close, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LeadEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<LeadEntity>(`/lead-pool/${record.id}`, {
        setLoading,
      });
      setData(res.data || null);
    })();
  }, [record?.id]);

  const items: DescriptionsProps['items'] = [
    { label: '线索ID', children: data?.id ?? '-' },
    { label: '线索编号', children: data?.leadNo ?? '-' },
    { label: '客户/品牌名称', children: data?.customerName ?? '-' },
    { label: '联系人姓名', children: data?.contactName ?? '-' },
    { label: '手机号', children: data?.contactPhone ?? '-' },
    { label: '邮箱', children: data?.contactEmail ?? '-' },
    { label: '微信号', children: data?.contactWechat ?? '-' },
    { label: '线索来源', children: data?.leadSource ?? '-' },
    { label: '线索状态', children: data?.leadStatus ?? '-' },
    { label: '所属行业', children: data?.industry ?? '-' },
    { label: '公司规模', children: data?.companySize ?? '-' },
    {
      label: '公司地址',
      span: 2,
      children: data?.companyAddress ?? '-',
    },
    {
      label: '标签',
      span: 2,
      children: data?.tags ?? '-',
    },
    {
      label: '需求描述',
      span: 2,
      children: data?.requirementDesc ?? '-',
    },
    {
      label: '备注',
      span: 2,
      children: data?.remark ?? '-',
    },
    {
      label: '创建时间',
      children: data?.createTime ?? '-',
    },
    {
      label: '更新时间',
      children: data?.updateTime ?? '-',
    },
  ];

  return (
    <Modal
      width={900}
      title="线索详情"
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

