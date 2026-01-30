import { ajax } from '@/api';
import { getCurrentUserForApi } from '@/commons';
import { config } from '@/config-hoc';
import type { TodoEntity } from '@/pages/todos/types';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, Modal, type ModalProps, Row } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import s from './index.module.less';

export interface TodoEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: TodoEntity;
  close?: () => void;
  onOk?: () => void;
}

export const todoEditModal = config<TodoEditModalProps>({
  modalFunction: true,
})(TodoEditModal);

function TodoEditModal(props: TodoEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const contentRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    const currentUser = getCurrentUserForApi();
    const payload: Partial<TodoEntity> = {
      todoContent: values.todoContent,
      brandName: values.brandName,
      brandCountry: values.brandCountry,
      contactName: values.contactName,
      companyName: values.companyName,
      contactPhone: values.contactPhone,
      startTime: values.startTime
        ? dayjs(values.startTime).format('YYYY-MM-DD HH:mm:ss')
        : undefined,
      endTime: values.endTime
        ? dayjs(values.endTime).format('YYYY-MM-DD HH:mm:ss')
        : undefined,
      visitMethod: values.visitMethod,
      leadId: values.leadId,
      customerId: values.customerId,
      participants: values.participants
        ? values.participants.join(',')
        : undefined,
      participantNames: values.participantNames
        ? values.participantNames.join(',')
        : undefined,
      belongEmployeeId: isEdit ? values.belongEmployeeId : currentUser.userId,
      belongEmployeeName: isEdit ? values.belongEmployeeName : currentUser.userName,
    };

    if (isEdit) {
      await ajax.put(`/todo/${record?.id}`, payload, {
        setLoading,
        successTip: '修改成功！',
      });
    } else {
      await ajax.post('/todo', payload, {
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
      const res = await ajax.get<TodoEntity>(`/todo/${record?.id}`, undefined, {
        setLoading,
      });
      const data = res.data || ({} as TodoEntity);
      const formValues: any = {
        ...data,
        startTime: data.startTime ? dayjs(data.startTime) : undefined,
        endTime: data.endTime ? dayjs(data.endTime) : undefined,
        participants: data.participants
          ? data.participants.split(',').map((id) => Number(id))
          : [],
        participantNames: data.participantNames
          ? data.participantNames.split(',')
          : [],
      };
      form.setFieldsValue(formValues);
    })();
  }, [form, isEdit, record?.id]);

  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  return (
    <Modal
      width="70%"
      title={record ? '修改待办' : '新增待办'}
      style={{ top: 50 }}
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="todoEdit"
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
            <Col span={24}>
              <FormItem
                ref={contentRef}
                type="textarea"
                label="待办内容"
                name="todoContent"
                rows={3}
                maxLength={500}
                required
                rules={[
                  { required: true, message: '待办内容不能为空' },
                  { max: 500, message: '待办内容长度不能超过500个字符' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="品牌名称"
                name="brandName"
                maxLength={200}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="品牌国家/地区"
                name="brandCountry"
                maxLength={50}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="联系人"
                name="contactName"
                maxLength={100}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="联系方式"
                name="contactPhone"
                maxLength={20}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="公司名称"
                name="companyName"
                maxLength={200}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="拜访形式"
                name="visitMethod"
                options={[
                  { label: '电话沟通', value: '1' },
                  { label: '发邮件', value: '2' },
                  { label: '实地拜访', value: '3' },
                  { label: '微信沟通', value: '4' },
                  { label: '其他', value: '99' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="date-time"
                label="开始时间"
                name="startTime"
                required
                rules={[{ required: true, message: '请选择开始时间' }]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="date-time"
                label="结束时间"
                name="endTime"
                required
                rules={[{ required: true, message: '请选择结束时间' }]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input-number"
                label="关联线索ID"
                name="leadId"
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input-number"
                label="关联客户ID"
                name="customerId"
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="参与人ID"
                name="participants"
                mode="multiple"
                placeholder="请选择参与人"
                // TODO: 从接口获取员工列表
                options={[]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="参与人姓名"
                name="participantNames"
                placeholder="多个姓名用逗号分隔"
              />
            </Col>
          </Row>
        </Content>
      </Form>
    </Modal>
  );
}
