import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { TodoEntity } from '@/pages/todos/types';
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

export interface TodoDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: TodoEntity;
  close?: () => void;
}

export const todoDetailModal = config<TodoDetailModalProps>({
  modalFunction: true,
})(TodoDetailModal);

function TodoDetailModal(props: TodoDetailModalProps) {
  const { record, close, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TodoEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<TodoEntity>(`/todo/${record.id}`, {
        setLoading,
      });
      setData(res.data || null);
    })();
  }, [record?.id]);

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

  const getCooperationIntentLabel = (intent?: string) => {
    const map: Record<string, string> = {
      '1': '有意向',
      '0': '无意向',
    };
    return map[intent || ''] || '-';
  };

  const getSalesStageLabel = (stage?: string) => {
    const map: Record<string, string> = {
      '1': '初步接触',
      '2': '确定合作',
      '3': '客户流失',
      '4': '已注册',
    };
    return map[stage || ''] || stage || '-';
  };

  const items: DescriptionsProps['items'] = [
    { label: '待办编号', children: data?.todoNo ?? '-' },
    { label: '待办内容', span: 2, children: data?.todoContent ?? '-' },
    { label: '品牌名称', children: data?.brandName ?? '-' },
    { label: '品牌国家/地区', children: data?.brandCountry ?? '-' },
    { label: '联系人', children: data?.contactName ?? '-' },
    { label: '联系方式', children: data?.contactPhone ?? '-' },
    { label: '公司名称', span: 2, children: data?.companyName ?? '-' },
    {
      label: '开始时间',
      children: data?.startTime ?? '-',
    },
    {
      label: '结束时间',
      children: data?.endTime ?? '-',
    },
    {
      label: '待办状态',
      children: (
        <Tag color={data?.todoStatus === 1 ? 'green' : 'orange'}>
          {data?.todoStatus === 1 ? '已完成' : '未完成'}
        </Tag>
      ),
    },
    {
      label: '拜访形式',
      children: (
        <Tag color="blue">{getVisitMethodLabel(data?.visitMethod)}</Tag>
      ),
    },
    { label: '关联线索ID', children: data?.leadId ?? '-' },
    { label: '关联客户ID', children: data?.customerId ?? '-' },
    {
      label: '参与人',
      span: 2,
      children: data?.participantNames ?? '-',
    },
    {
      label: '归属人',
      children: data?.belongEmployeeName ?? '-',
    },
    {
      label: '归属人ID',
      children: data?.belongEmployeeId ?? '-',
    },
    {
      label: '合作意向',
      children: (
        <Tag color={data?.cooperationIntent === '1' ? 'green' : 'default'}>
          {getCooperationIntentLabel(data?.cooperationIntent)}
        </Tag>
      ),
    },
    {
      label: '销售阶段',
      children: (
        <Tag color="purple">{getSalesStageLabel(data?.salesStage)}</Tag>
      ),
    },
    {
      label: '访问时间',
      children: data?.visitTime ?? '-',
    },
    {
      label: '访问详情',
      span: 2,
      children: data?.visitDetails ?? '-',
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
      title="待办详情"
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
