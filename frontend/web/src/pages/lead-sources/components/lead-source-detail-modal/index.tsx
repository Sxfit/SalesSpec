import { ajax } from '@/api';
import { config } from '@/config-hoc';
import { t } from '@/i18n';
import type { LeadSourceEntity } from '@/pages/lead-sources/types';
import { Content } from '@ts-max/antd';
import {
    Button,
    Descriptions,
    type DescriptionsProps,
    Modal,
    type ModalProps,
} from 'antd';
import { useEffect, useState } from 'react';

export interface LeadSourceDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: LeadSourceEntity;
  close?: () => void;
}

export const leadSourceDetailModal = config<LeadSourceDetailModalProps>({
  modalFunction: true,
})(LeadSourceDetailModal);

function LeadSourceDetailModal(props: LeadSourceDetailModalProps) {
  const { record, close, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LeadSourceEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<LeadSourceEntity>(
        `/lead-sources/${record.id}`,
        { setLoading },
      );
      setData(res.data || null);
    })();
  }, [record?.id]);

  const items: DescriptionsProps['items'] = [
    { label: '来源ID', children: data?.id ?? '-' },
    {
      label: '来源名称',
      children: data?.sourceNameKey ? t(data.sourceNameKey) : '-',
    },
    { label: '来源名称Key', children: data?.sourceNameKey ?? '-' },
    { label: '业务线', children: data?.businessLine ?? '-' },
    { label: '来源类型', children: data?.sourceType ?? '-' },
    { label: '数据域', children: data?.dataDomain ?? '-' },
    {
      label: '启用状态',
      children: data?.enabled === 1 ? '启用' : '停用',
    },
    {
      label: '外部可见',
      children: data?.externalVisible === 1 ? '是' : '否',
    },
    {
      label: '描述',
      span: 2,
      children: data?.description ?? '-',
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
      width={800}
      title="线索来源详情"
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

