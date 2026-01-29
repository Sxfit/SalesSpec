import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { AssignmentRuleEntity } from '@/pages/assignment-rules/types';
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

export interface AssignmentRuleDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: AssignmentRuleEntity;
  close?: () => void;
}

export const assignmentRuleDetailModal = config<AssignmentRuleDetailModalProps>({
  modalFunction: true,
})(AssignmentRuleDetailModal);

function AssignmentRuleDetailModal(props: AssignmentRuleDetailModalProps) {
  const { record, close, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AssignmentRuleEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<AssignmentRuleEntity>(
        `/assignment-rules/${record.id}`,
        { setLoading },
      );
      setData(res.data || null);
    })();
  }, [record?.id]);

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

  const items: DescriptionsProps['items'] = [
    { label: '规则ID', children: data?.id ?? '-' },
    { label: '规则名称', children: data?.ruleName ?? '-' },
    { label: '业务线', children: data?.businessLine ?? '-' },
    {
      label: '分配方式',
      children: (
        <Tag color="blue">{getAssignStrategyLabel(data?.assignStrategy)}</Tag>
      ),
    },
    {
      label: '适用线索来源',
      span: 2,
      children: data?.leadSourceCodes
        ? data.leadSourceCodes.split(',').map((code, idx) => (
            <Tag key={idx} style={{ marginBottom: 4 }}>
              {code}
            </Tag>
          ))
        : '-',
    },
    {
      label: '目标员工',
      span: 2,
      children: data?.targetOwnerNames
        ? data.targetOwnerNames.split(',').map((name, idx) => (
            <Tag key={idx} color="green" style={{ marginBottom: 4 }}>
              {name}
            </Tag>
          ))
        : '-',
    },
    {
      label: '权重配置',
      span: 2,
      children:
        data?.assignStrategy === 'WEIGHTED' && data?.targetWeights
          ? data.targetWeights.split(',').join(', ')
          : '-',
    },
    {
      label: '回收规则',
      children: (
        <Tag color={data?.recycleMode === 'NONE' ? 'default' : 'orange'}>
          {getRecycleModeLabel(data?.recycleMode)}
        </Tag>
      ),
    },
    {
      label: '回收超时时间',
      children: data?.recycleTimeoutHours
        ? `${data.recycleTimeoutHours} 小时`
        : '-',
    },
    {
      label: '规则启用状态',
      children: (
        <Tag color={data?.enabled === 1 ? 'green' : 'default'}>
          {data?.enabled === 1 ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      label: '回收规则启用状态',
      children: (
        <Tag color={data?.recycleEnabled === 1 ? 'green' : 'default'}>
          {data?.recycleEnabled === 1 ? '启用' : '停用'}
        </Tag>
      ),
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
      title="分配规则详情"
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
