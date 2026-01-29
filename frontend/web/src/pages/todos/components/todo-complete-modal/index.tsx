import { ajax } from '@/api';
import { config } from '@/config-hoc';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Form, Modal, type ModalProps } from 'antd';
import { useState } from 'react';

export interface TodoCompleteModalProps extends Omit<ModalProps, 'onOk'> {
  todoId: number;
  close?: () => void;
  onOk?: () => void;
}

export const todoCompleteModal = config<TodoCompleteModalProps>({
  modalFunction: true,
})(TodoCompleteModal);

function TodoCompleteModal(props: TodoCompleteModalProps) {
  const { todoId, close, onOk, ...others } = props;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    await ajax.post(
      `/todo/${todoId}/complete`,
      {},
      {
        params: {
          cooperationIntent: values.cooperationIntent,
          salesStage: values.salesStage,
          visitDetails: values.visitDetails,
        },
        setLoading,
        successTip: '待办已完成！',
      },
    );
    onOk?.();
    close?.();
  });

  return (
    <Modal
      width={600}
      title="完成待办"
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="todoComplete"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <input type="submit" style={{ display: 'none' }} />
        <Content loading={loading}>
          <FormItem
            type="select"
            label="合作意向"
            name="cooperationIntent"
            options={[
              { label: '有意向', value: '1' },
              { label: '无意向', value: '0' },
            ]}
          />
          <FormItem
            type="select"
            label="销售阶段"
            name="salesStage"
            options={[
              { label: '初步接触', value: '1' },
              { label: '确定合作', value: '2' },
              { label: '客户流失', value: '3' },
              { label: '已注册', value: '4' },
            ]}
          />
          <FormItem
            type="textarea"
            label="访问详情"
            name="visitDetails"
            rows={4}
            placeholder="请填写访问详情"
          />
        </Content>
      </Form>
    </Modal>
  );
}
