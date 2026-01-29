import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { LeadEntity } from '@/pages/lead-pool/types';
import { Content } from '@ts-max/antd';
import {
    Button,
    Descriptions,
    type DescriptionsProps,
    Empty,
    Modal,
    type ModalProps,
    Tabs,
    type TabsProps,
    Timeline,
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
  const [statusHistory, setStatusHistory] = useState<any[]>([]);
  const [followUps, setFollowUps] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<LeadEntity>(`/lead-pool/${record.id}`, {
        setLoading,
      });
      setData(res.data || null);

      // 查询状态变更历史
      const statusRes = await ajax.get<any[]>(`/lead-pool/${record.id}/status-history`);
      setStatusHistory(statusRes.data || []);

      // 查询跟进记录
      const followRes = await ajax.get<any[]>(`/lead-pool/${record.id}/follow-ups`);
      setFollowUps(followRes.data || []);
    })();
  }, [record?.id]);

  const items: DescriptionsProps['items'] = [
    { label: '线索ID', children: data?.id ?? '-' },
    { label: '线索编号', children: data?.leadNo ?? '-' },
    { label: '客户/品牌名称', children: data?.customerName ?? '-' },
    { label: '品牌国家/地区', children: data?.brandCountry ?? '-' },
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

  const tabs: TabsProps['items'] = [
    {
      key: 'info',
      label: '线索信息',
      children: (
        <Descriptions bordered size="small" column={2} items={items} />
      ),
    },
    {
      key: 'history',
      label: '修改记录',
      children: statusHistory.length ? (
        <Timeline
          items={statusHistory.map((item) => ({
            children: `${item.createTime || ''} ${item.operatorName || ''} ${
              item.oldStatus || '-'
            } → ${item.newStatus || '-'}${item.changeReason ? `（${item.changeReason}）` : ''}`,
          }))}
        />
      ) : (
        <Empty description="暂无修改记录" />
      ),
    },
    {
      key: 'follow',
      label: '跟进记录',
      children: followUps.length ? (
        <Timeline
          items={followUps.map((item) => ({
            children: `${item.followDate || ''} ${item.followerName || ''} ${
              item.followType || ''
            } - ${item.followResult || ''}`,
          }))}
        />
      ) : (
        <Empty description="暂无跟进记录" />
      ),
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
        <Tabs items={tabs} />
      </Content>
    </Modal>
  );
}

