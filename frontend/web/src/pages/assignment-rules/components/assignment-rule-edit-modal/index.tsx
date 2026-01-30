import { ajax } from '@/api';
import { config } from '@/config-hoc';
import type { AssignmentRuleEntity } from '@/pages/assignment-rules/types';
import { Content, FormItem } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Col, Form, InputNumber, Modal, type ModalProps, Row, Space } from 'antd';
import { useEffect, useRef, useState } from 'react';
import s from './index.module.less';

export interface AssignmentRuleEditModalProps extends Omit<ModalProps, 'onOk'> {
  record?: AssignmentRuleEntity;
  close?: () => void;
  onOk?: () => void;
}

export const assignmentRuleEditModal = config<AssignmentRuleEditModalProps>({
  modalFunction: true,
})(AssignmentRuleEditModal);

function AssignmentRuleEditModal(props: AssignmentRuleEditModalProps) {
  const { record, close, onOk, ...others } = props;
  const isEdit = !!record;
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const nameRef = useRef<HTMLInputElement>(null);
  const [assignStrategy, setAssignStrategy] = useState<string>('RANDOM');

  const handleSubmit = useFunction(async (values: any) => {
    if (loading) return;

    const payload: Partial<AssignmentRuleEntity> = {
      ruleName: values.ruleName,
      businessLine: values.businessLine,
      assignStrategy: values.assignStrategy,
      leadSourceCodes: values.leadSourceCodes
        ? values.leadSourceCodes.join(',')
        : undefined,
      targetOwnerIds: values.targetOwnerIds
        ? values.targetOwnerIds.join(',')
        : undefined,
      targetOwnerNames: values.targetOwnerNames
        ? values.targetOwnerNames.join(',')
        : undefined,
      targetWeights:
        values.assignStrategy === 'WEIGHTED' && values.targetWeights
          ? values.targetWeights.join(',')
          : undefined,
      recycleMode: values.recycleMode,
      recycleTimeoutHours: values.recycleTimeoutHours,
      enabled: values.enabled ? 1 : 0,
      recycleEnabled: values.recycleEnabled ? 1 : 0,
      remark: values.remark,
    };

    if (isEdit) {
      await ajax.put(`/assignment-rules/${record?.id}`, payload, {
        setLoading,
        successTip: '修改成功！',
      });
    } else {
      await ajax.post('/assignment-rules', payload, {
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
      const res = await ajax.get<AssignmentRuleEntity>(
        `/assignment-rules/${record?.id}`,
        undefined,
        {
          setLoading,
        }
      );
      const data = res.data || ({} as AssignmentRuleEntity);
      const formValues: any = {
        ...data,
        enabled: data.enabled === 1,
        recycleEnabled: data.recycleEnabled === 1,
        leadSourceCodes: data.leadSourceCodes
          ? data.leadSourceCodes.split(',')
          : [],
        targetOwnerIds: data.targetOwnerIds
          ? data.targetOwnerIds.split(',').map((id) => Number(id))
          : [],
        targetOwnerNames: data.targetOwnerNames
          ? data.targetOwnerNames.split(',')
          : [],
        targetWeights: data.targetWeights
          ? data.targetWeights.split(',').map((w) => Number(w))
          : [],
      };
      form.setFieldsValue(formValues);
      setAssignStrategy(data.assignStrategy || 'RANDOM');
    })();
  }, [form, isEdit, record?.id]);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  return (
    <Modal
      width="70%"
      title={record ? '修改分配规则' : '新增分配规则'}
      style={{ top: 50 }}
      onOk={() => form.submit()}
      destroyOnClose
      {...others}
    >
      <Form
        name="assignmentRuleEdit"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          assignStrategy: 'RANDOM',
          recycleMode: 'NONE',
          enabled: true,
          recycleEnabled: false,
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
                label="规则名称"
                name="ruleName"
                maxLength={80}
                required
                rules={[
                  { required: true, message: '规则名称不能为空' },
                  { max: 80, message: '规则名称不能超过80个字符' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="业务线"
                name="businessLine"
                options={[
                  { label: '渠道', value: 'CHANNEL' },
                  { label: '直营', value: 'DIRECT' },
                  { label: '通用', value: 'ALL' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="分配方式"
                name="assignStrategy"
                required
                options={[
                  { label: '随机平均', value: 'RANDOM' },
                  { label: '顺序平均', value: 'SEQUENCE' },
                  { label: '自定义比例', value: 'WEIGHTED' },
                ]}
                rules={[{ required: true, message: '请选择分配方式' }]}
                onChange={(value) => setAssignStrategy(value)}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="适用线索来源"
                name="leadSourceCodes"
                mode="multiple"
                placeholder="请选择线索来源"
                // TODO: 从接口获取线索来源列表
                options={[]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="select"
                label="目标员工ID"
                name="targetOwnerIds"
                mode="multiple"
                placeholder="请选择目标员工"
                // TODO: 从接口获取员工列表
                options={[]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input"
                label="目标员工姓名"
                name="targetOwnerNames"
                placeholder="多个姓名用逗号分隔"
              />
            </Col>
            {assignStrategy === 'WEIGHTED' && (
              <Col span={24}>
                <FormItem
                  label="权重配置"
                  name="targetWeights"
                  tooltip="权重范围1-9999，多个权重用逗号分隔，与目标员工顺序对应"
                >
                  <Space wrap>
                    <Form.Item noStyle shouldUpdate>
                      {({ getFieldValue }) => {
                        const ownerIds = getFieldValue('targetOwnerIds') || [];
                        return ownerIds.map((_id: number, idx: number) => (
                          <InputNumber
                            key={idx}
                            min={1}
                            max={9999}
                            placeholder={`员工${idx + 1}权重`}
                            style={{ width: 150 }}
                          />
                        ));
                      }}
                    </Form.Item>
                  </Space>
                </FormItem>
              </Col>
            )}
            <Col span={12}>
              <FormItem
                type="select"
                label="回收规则"
                name="recycleMode"
                options={[
                  { label: '不回收', value: 'NONE' },
                  { label: '单次回收', value: 'SINGLE' },
                ]}
              />
            </Col>
            <Col span={12}>
              <FormItem
                type="input-number"
                label="回收超时时间(小时)"
                name="recycleTimeoutHours"
                min={1}
                placeholder="如7天=168小时"
              />
            </Col>
            <Col span={12}>
              <FormItem type="switch" label="规则启用" name="enabled" />
            </Col>
            <Col span={12}>
              <FormItem
                type="switch"
                label="回收规则启用"
                name="recycleEnabled"
              />
            </Col>
          </Row>
          <FormItem
            type="textarea"
            label="备注"
            name="remark"
            rows={3}
            maxLength={500}
            rules={[
              {
                max: 500,
                message: '备注长度不能超过500个字符',
              },
            ]}
          />
        </Content>
      </Form>
    </Modal>
  );
}
