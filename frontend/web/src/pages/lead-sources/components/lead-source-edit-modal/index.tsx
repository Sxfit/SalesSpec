import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { LeadSourceEntity } from '@/pages/lead-sources/types';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, Modal, type ModalProps, Row } from 'antd';
import { useEffect, useRef, useState } from 'react';
import s from './index.module.less';

export interface LeadSourceEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: LeadSourceEntity;
  close?: () => void;
  onOk?: () => void;
}

export const leadSourceEditModal = config<LeadSourceEditModalProps>({
  modalFunction: true,
})(LeadSourceEditModal);

function LeadSourceEditModal(props: LeadSourceEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const nameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    const payload = {
      sourceNameKey: values.sourceNameKey,
      businessLine: values.businessLine,
      sourceType: values.sourceType,
      dataDomain: values.dataDomain,
      enabled: values.enabled ? 1 : 0,
      externalVisible: values.externalVisible ? 1 : 0,
      description: values.description,
    };

    if (isEdit) {
      await ajax.put(`/lead-sources/${record?.id}`, payload, {
        setLoading,
        successTip: '修改成功！',
      });
    } else {
      await ajax.post('/lead-sources', payload, {
        setLoading,
        successTip: '添加成功！',
      });
    }
    onOk?.();
    close?.();
  });

  // 初始化编辑数据
  useEffect(() => {
    (async () => {
      if (!isEdit) return;
      const res = await ajax.get<LeadSourceEntity>(`/lead-sources/${record?.id}`, {
        setLoading,
      });
      const data = res.data || ({} as LeadSourceEntity);
      form.setFieldsValue({
        ...data,
        enabled: data.enabled === 1,
        externalVisible: data.externalVisible === 1,
      });
    })();
  }, [form, isEdit, record?.id]);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <Modal
      width="60%"
      title={record ? '修改线索来源' : '新增线索来源'}
      style={{ top: 50 }}
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="leadSourceEdit"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          enabled: true,
          externalVisible: false,
        }}
      >
        <input type="submit" style={{ display: 'none' }} />
        <Content
          className={s.root}
          fitHeight
          otherHeight={150}
          loading={loading}
        >
          {isEdit ? <FormItem hidden type="input" name="id" /> : null}
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                ref={nameRef}
                type="input"
                label="来源名称Key"
                name="sourceNameKey"
                maxLength={50}
                required
                rules={[
                  { required: true, message: '来源名称不能为空' },
                  { max: 50, message: '来源名称长度不能超过50个字符' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="业务线"
                name="businessLine"
                required
                options={[
                  { label: '渠道', value: 'CHANNEL' },
                  { label: '直营', value: 'DIRECT' },
                  { label: '通用', value: 'ALL' },
                ]}
                rules={[{ required: true, message: '请选择业务线' }]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="来源类型"
                name="sourceType"
                maxLength={50}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="数据域"
                name="dataDomain"
                maxLength={50}
              />
            </Col>
            <Col span={12}>
              <FormItem type="switch" label="启用" name="enabled" />
            </Col>
            <Col span={12}>
              <FormItem type="switch" label="外部可见" name="externalVisible" />
            </Col>
          </Row>
          <FormItem
            type="textarea"
            label="描述"
            name="description"
            rows={3}
            maxLength={200}
            rules={[
              {
                max: 200,
                message: '描述长度不能超过200个字符',
              },
            ]}
          />
        </Content>
      </Form>
    </Modal>
  );
}

