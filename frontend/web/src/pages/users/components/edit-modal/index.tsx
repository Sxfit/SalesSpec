import { config } from '@/config-hoc';
import type { UserEntity } from '@/pages/users/types.ts';
import * as validateRules from '@/validate-rules';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, Modal, type ModalProps, Row } from 'antd';
import { useEffect, useRef, useState } from 'react';
import s from './index.module.less';

export interface UserEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: UserEntity;
  close?: () => void;
  onOk?: () => void;
}

export const editModal = config<UserEditModalProps>({
  modalFunction: true,
})(UserEditModal);

function UserEditModal(props: UserEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const nameRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useFunction(async (values) => {
    if (loading) return;

    console.log(setLoading, values);

    // 保存用户基本信息
    if (isEdit) {
      // TODO
      // await apiSdk.users.update(userId, userData, {
      //   setLoading,
      //   successTip: '修改成功！',
      // });
    } else {
      // TODO
      // const res = await apiSdk.users.create(userData, {
      //   setLoading,
      //   successTip: '添加成功！',
      // });
    }
    onOk?.();
    close?.();
  });

  // 初始化，查询详情数据
  useEffect(() => {
    (async () => {
      if (!isEdit) return;
      // TODO
      // const res = await apiSdk.users.findOne(record?.id, { setLoading });
      const res = {
        data: {},
      };
      form.setFieldsValue(res.data || {});
    })();
  }, [isEdit, form, record?.id]);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <Modal
      width="60%"
      title={record ? '修改用户' : '添加用户'}
      style={{ top: 50 }}
      onOk={() => form.submit()}
      {...others}
    >
      <Form
        name="userEdit"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        {/* 为了输入框回车触发表单提交 */}
        <input type="submit" style={{ display: 'none' }} />
        <Content
          className={s.root}
          fitHeight
          otherHeight={150}
          loading={loading}
        >
          {isEdit ? <FormItem hidden name="id" /> : null}
          <Row gutter={16}>
            <Col span={12}>
              <FormItem
                ref={nameRef}
                type="input"
                label="姓名"
                name="name"
                maxLength={50}
                required
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="联系电话"
                name="mobile"
                maxLength={20}
                required
                rules={[validateRules.mobile()]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="联系邮箱"
                name="email"
                maxLength={100}
                rules={[validateRules.email()]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="switch"
                label="是否可用"
                name="isActive"
                initialValue={true}
              />
            </Col>
          </Row>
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
