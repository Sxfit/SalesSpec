import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { LeadEntity } from '@/pages/lead-pool/types';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, Modal, type ModalProps, Row } from 'antd';
import { useEffect, useRef, useState } from 'react';
import s from './index.module.less';

export interface LeadEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: LeadEntity;
  close?: () => void;
  onOk?: () => void;
}

export const leadEditModal = config<LeadEditModalProps>({
  modalFunction: true,
})(LeadEditModal);

function LeadEditModal(props: LeadEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const nameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    const payload = {
      leadNo: values.leadNo,
      customerName: values.customerName,
      brandCountry: values.brandCountry,
      contactName: values.contactName,
      contactPhone: values.contactPhone,
      contactEmail: values.contactEmail,
      contactWechat: values.contactWechat,
      companyAddress: values.companyAddress,
      industry: values.industry,
      companySize: values.companySize,
      leadSource: values.leadSource,
      leadStatus: values.leadStatus,
      tags: values.tags,
      requirementDesc: values.requirementDesc,
      remark: values.remark,
    };

    if (isEdit) {
      await ajax.put(`/lead-pool/${record?.id}`, payload, {
        setLoading,
        successTip: '修改成功！',
      });
    } else {
      await ajax.post('/lead-pool', payload, {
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
      const res = await ajax.get<LeadEntity>(`/lead-pool/${record?.id}`, {
        setLoading,
      });
      const data = res.data || ({} as LeadEntity);
      form.setFieldsValue(data);
    })();
  }, [form, isEdit, record?.id]);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <Modal
      width="70%"
      title={record ? '编辑线索' : '新增线索'}
      style={{ top: 50 }}
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="leadEdit"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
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
                label="线索编号"
                name="leadNo"
                maxLength={50}
                required
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="客户/品牌名称"
                name="customerName"
                maxLength={200}
                required
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="品牌国家/地区"
                name="brandCountry"
                maxLength={50}
                required
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="联系人姓名"
                name="contactName"
                maxLength={100}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="手机号"
                name="contactPhone"
                maxLength={20}
                required
                rules={[
                  {
                    pattern: /^\+?[1-9]\d{5,19}$/,
                    message: '电话格式错误',
                  },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="邮箱"
                name="contactEmail"
                maxLength={100}
                rules={[
                  {
                    type: 'email',
                    message: '邮箱格式错误',
                  },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="微信号"
                name="contactWechat"
                maxLength={100}
              />
            </Col>
            <Col span={24}>
              <FormItem
                type="input"
                label="公司地址"
                name="companyAddress"
                maxLength={500}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="所属行业"
                name="industry"
                maxLength={100}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="公司规模"
                name="companySize"
                maxLength={50}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="线索来源"
                name="leadSource"
                maxLength={50}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="线索状态"
                name="leadStatus"
                maxLength={50}
              />
            </Col>
            <Col span={24}>
              <FormItem
                type="input"
                label="标签"
                name="tags"
                maxLength={500}
                placeholder="多个标签用逗号分隔"
              />
            </Col>
            <Col span={24}>
              <FormItem
                type="textarea"
                label="需求描述"
                name="requirementDesc"
                rows={3}
              />
            </Col>
            <Col span={24}>
              <FormItem
                type="textarea"
                label="备注"
                name="remark"
                rows={3}
                maxLength={1000}
              />
            </Col>
          </Row>
        </Content>
      </Form>
    </Modal>
  );
}

