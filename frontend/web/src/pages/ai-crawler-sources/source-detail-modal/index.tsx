import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { AiCrawlerSourceEntity } from '@/pages/ai-crawler-sources/types';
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

export interface SourceDetailModalProps extends Omit<ModalProps, 'onOk'> {
  record?: AiCrawlerSourceEntity;
  close?: () => void;
}

export const sourceDetailModal = config<SourceDetailModalProps>({
  modalFunction: true,
})(SourceDetailModal);

function SourceDetailModal(props: SourceDetailModalProps) {
  const { record, close, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AiCrawlerSourceEntity | null>(null);

  useEffect(() => {
    (async () => {
      if (!record?.id) return;
      const res = await ajax.get<AiCrawlerSourceEntity>(
        `/ai-crawler-sources/${record.id}`,
        { setLoading },
      );
      setData(res.data || null);
    })();
  }, [record?.id]);

  const items: DescriptionsProps['items'] = [
    { label: '来源ID', children: data?.id ?? '-' },
    { label: '来源名称', children: data?.sourceName ?? '-' },
    { label: '来源编码', children: data?.sourceCode ?? '-' },
    {
      label: '来源类型',
      children: data?.sourceType === 'OVERSEAS' ? '海外' : '国内',
    },
    { label: '区域/国家代码', children: data?.regionCode ?? '-' },
    { label: '爬取目标URL', children: data?.targetUrl ?? '-' },
    { label: 'API基础URL', children: data?.apiBaseUrl ?? '-' },
    { label: '认证类型', children: data?.authType ?? '-' },
    { label: '爬取间隔(分钟)', children: data?.crawlInterval ?? '-' },
    { label: '每次爬取数量', children: data?.batchSize ?? '-' },
    { label: '请求间隔(毫秒)', children: data?.requestDelay ?? '-' },
    { label: '超时时间(毫秒)', children: data?.timeout ?? '-' },
    { label: '失败重试次数', children: data?.retryCount ?? '-' },
    {
      label: '状态',
      children: (
        <Tag color={data?.status === 'ENABLED' ? 'green' : 'default'}>
          {data?.status === 'ENABLED' ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      label: 'AI结构化',
      children: data?.aiEnabled ? (
        <Tag color="blue">已启用</Tag>
      ) : (
        <Tag color="default">未启用</Tag>
      ),
    },
    { label: '最后爬取时间', children: data?.lastCrawlTime ?? '-' },
    { label: '最后爬取结果', children: data?.lastCrawlResult ?? '-' },
    { label: '最后爬取消息', children: data?.lastCrawlMessage ?? '-' },
    { label: '累计爬取数量', children: data?.totalCrawledCount ?? '-' },
    {
      label: '备注',
      span: 2,
      children: data?.remark ?? '-',
    },
    {
      label: '创建人',
      children: data?.createByName ?? '-',
    },
    {
      label: '更新人',
      children: data?.updateByName ?? '-',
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
      title="AI爬虫来源详情"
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

