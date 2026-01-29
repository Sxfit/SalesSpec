import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { AiCrawlerSourceEntity } from '@/pages/ai-crawler-sources/types';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, Modal, type ModalProps, Row } from 'antd';
import { useEffect, useState } from 'react';
import s from './index.module.less';

export interface SourceEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: AiCrawlerSourceEntity;
  close?: () => void;
  onOk?: () => void;
}

export const sourceEditModal = config<SourceEditModalProps>({
  modalFunction: true,
})(SourceEditModal);

function SourceEditModal(props: SourceEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    const payload = {
      sourceName: values.sourceName,
      sourceCode: values.sourceCode,
      sourceType: values.sourceType,
      regionCode: values.regionCode,
      targetUrl: values.targetUrl,
      apiBaseUrl: values.apiBaseUrl,
      authType: values.authType,
      authConfig: values.authConfig,
      crawlInterval: values.crawlInterval,
      batchSize: values.batchSize,
      headersConfig: values.headersConfig,
      requestDelay: values.requestDelay,
      timeout: values.timeout,
      retryCount: values.retryCount,
      status: values.status,
      aiEnabled: values.aiEnabled,
      aiModelConfig: values.aiModelConfig,
      remark: values.remark,
    };

    if (isEdit) {
      await ajax.put(`/ai-crawler-sources/${record?.id}`, payload, {
        setLoading,
        successTip: '修改成功！',
      });
    } else {
      await ajax.post('/ai-crawler-sources', payload, {
        setLoading,
        successTip: '添加成功！',
      });
    }
    onOk?.();
    close?.();
  });

  useEffect(() => {
    (async () => {
      if (!isEdit || !record?.id) return;
      const res = await ajax.get<AiCrawlerSourceEntity>(
        `/ai-crawler-sources/${record.id}`,
        { setLoading },
      );
      const data = res.data || ({} as AiCrawlerSourceEntity);
      form.setFieldsValue({
        ...data,
      });
    })();
  }, [form, isEdit, record?.id]);

  return (
    <Modal
      width="70%"
      title={record ? '编辑爬虫来源' : '新增爬虫来源'}
      style={{ top: 40 }}
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="aiCrawlerSourceEdit"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          sourceType: 'DOMESTIC',
          status: 'ENABLED',
          aiEnabled: true,
          crawlInterval: 1440,
          batchSize: 100,
          requestDelay: 1000,
          timeout: 30000,
          retryCount: 3,
        }}
      >
        <input type="submit" style={{ display: 'none' }} />
        <Content
          className={s.root}
          fitHeight
          otherHeight={150}
          loading={loading}
        >
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                type="input"
                label="来源名称"
                name="sourceName"
                maxLength={100}
                required
                rules={[
                  { required: true, message: '请输入来源名称' },
                  { max: 100, message: '来源名称长度不能超过100个字符' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="来源编码"
                name="sourceCode"
                maxLength={50}
                required
                rules={[
                  { required: true, message: '请输入来源编码' },
                  { max: 50, message: '来源编码长度不能超过50个字符' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="来源类型"
                name="sourceType"
                required
                options={[
                  { label: '国内', value: 'DOMESTIC' },
                  { label: '海外', value: 'OVERSEAS' },
                ]}
                rules={[{ required: true, message: '请选择来源类型' }]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="区域/国家代码"
                name="regionCode"
                maxLength={10}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="爬取目标URL"
                name="targetUrl"
                maxLength={500}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="API基础URL"
                name="apiBaseUrl"
                maxLength={500}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="认证类型"
                name="authType"
                options={[
                  { label: '无需认证', value: 'NONE' },
                  { label: 'Basic', value: 'BASIC' },
                  { label: 'API Key', value: 'API_KEY' },
                  { label: 'OAuth2', value: 'OAUTH2' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="textarea"
                label="认证配置(JSON)"
                name="authConfig"
                rows={3}
                maxLength={2000}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="number"
                label="爬取间隔(分钟)"
                name="crawlInterval"
                min={1}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="number"
                label="每次爬取数量"
                name="batchSize"
                min={1}
                max={5000}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="number"
                label="请求间隔(毫秒)"
                name="requestDelay"
                min={0}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="number"
                label="超时时间(毫秒)"
                name="timeout"
                min={1000}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="number"
                label="失败重试次数"
                name="retryCount"
                min={0}
                max={10}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="状态"
                name="status"
                options={[
                  { label: '启用', value: 'ENABLED' },
                  { label: '停用', value: 'DISABLED' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="switch"
                label="启用AI结构化"
                name="aiEnabled"
              />
            </Col>
          </Row>
          <FormItem
            type="textarea"
            label="AI模型配置(JSON)"
            name="aiModelConfig"
            rows={3}
          />
          <FormItem
            type="textarea"
            label="备注"
            name="remark"
            rows={3}
            maxLength={500}
          />
        </Content>
      </Form>
    </Modal>
  );
}

