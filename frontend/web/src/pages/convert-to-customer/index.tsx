import { ajax } from '@/api';
import { config } from '@/config-hoc';
import { useCurrentUser } from '@/hooks';
import type {
    ConvertLeadToCustomerRequest,
    CustomerEntity,
} from '@/pages/convert-to-customer/types';
import type { PersonalLeadEntity } from '@/pages/personal-leads/types';
import { FormItem, PageContent } from '@ts-max/antd';
import { useFunction } from '@ts-max/hooks';
import { Alert, Button, Card, Col, Form, Row, Space, Tag, message } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import s from './index.module.less';

export default config({
  title: '线索转客户',
})(ConvertToCustomer);

function ConvertToCustomer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { userId, userName, deptId, isManager } = useCurrentUser();
  const [loading, setLoading] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadIds, setLeadIds] = useState<number[]>([]);
  const [leads, setLeads] = useState<PersonalLeadEntity[]>([]);
  const [form] = Form.useForm();
  const [convertedCustomer, setConvertedCustomer] = useState<CustomerEntity | null>(null);

  // 从 URL 读取 leadIds
  useEffect(() => {
    const idsParam = searchParams.get('leadIds');
    if (idsParam) {
      const ids = idsParam
        .split(',')
        .map((s) => parseInt(s, 10))
        .filter((n) => !Number.isNaN(n));
      setLeadIds(ids);
    }
  }, [searchParams]);

  // 根据 leadIds 拉取线索详情（用于信息核实展示）
  useEffect(() => {
    (async () => {
      if (!leadIds.length) return;
      setLoadingLeads(true);
      try {
        const results = await Promise.all(
          leadIds.map((id) =>
            ajax.get<PersonalLeadEntity>(`/personal-leads/${id}`, {
              params: { userId, deptId, isManager },
            }),
          ),
        );
        const list = results
          .map((r) => r.data)
          .filter((d): d is PersonalLeadEntity => !!d);
        setLeads(list);
        // 单条时预填客户名称
        if (list.length === 1 && list[0].customerName) {
          form.setFieldsValue({
            customerName: list[0].customerName,
            ownerId: list[0].ownerId,
            ownerName: list[0].ownerName,
          });
        } else if (list.length > 1) {
          // 批量：取第一条的品牌名作为默认客户名，用户可修改
          const first = list[0];
          if (first?.customerName) {
            form.setFieldsValue({
              customerName: first.customerName,
              ownerId: first.ownerId,
              ownerName: first.ownerName,
            });
          }
        }
      } catch (e) {
        message.error('加载线索详情失败');
      } finally {
        setLoadingLeads(false);
      }
    })();
  }, [leadIds, userId, deptId, isManager, form]);

  const handleSubmit = useFunction(async (values: any) => {
    if (loading || !leadIds.length) return;

    const payload: ConvertLeadToCustomerRequest = {
      leadIds,
      customerName: values.customerName,
      customerType: values.customerType,
      enterpriseIdType: values.enterpriseIdType,
      enterpriseIdNumber: values.enterpriseIdNumber,
      ownerId: values.ownerId,
      ownerName: values.ownerName,
      departmentId: values.departmentId,
      remark: values.remark,
    };

    try {
      const res = await ajax.post<CustomerEntity>(
        '/customer/convert-from-leads',
        payload,
        {
          params: { userId, userName, deptId, isManager },
          setLoading,
          successTip: '转化成功！',
        },
      );
      setConvertedCustomer(res.data || null);
      message.success('线索已转化为客户');
    } catch (e) {
      // 错误由 ajax 统一处理
    }
  });

  if (convertedCustomer) {
    return (
      <PageContent className={s.root}>
        <Alert
          type="success"
          showIcon
          message="转化成功"
          description={
            <Space direction="vertical">
              <span>客户名称：{convertedCustomer.customerName}</span>
              <span>客户ID：{convertedCustomer.id}</span>
              <Button type="link" onClick={() => navigate('/system/personal-leads')}>
                返回个人线索
              </Button>
            </Space>
          }
        />
      </PageContent>
    );
  }

  return (
    <PageContent className={s.root} loading={loadingLeads}>
      {leadIds.length === 0 ? (
        <Alert
          type="info"
          message="请从「个人线索管理」选择要转化的线索，点击「转为客户」进入本页"
          showIcon
        />
      ) : (
        <>
          <div className={s.leadList}>
            <Card title="待转化线索" size="small">
              <Space wrap>
                {leads.map((lead) => (
                  <Tag key={lead.id} color="blue">
                    {lead.leadNo} - {lead.customerName} ({lead.brandCountry})
                  </Tag>
                ))}
              </Space>
              <div style={{ marginTop: 8, color: '#666', fontSize: 12 }}>
                共 {leadIds.length} 条线索
                {leadIds.length > 1 &&
                  '（批量合并时，介绍人、线索来源、活动名称需一致）'}
              </div>
            </Card>
          </div>

          <Card title="客户信息核实与确认" className={s.formCard}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                ownerId: 1,
                ownerName: '当前用户',
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <FormItem
                    type="input"
                    label="客户名称"
                    name="customerName"
                    maxLength={200}
                    required
                    rules={[
                      { required: true, message: '客户名称不能为空' },
                      { max: 200, message: '不能超过200个字符' },
                    ]}
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="select"
                    label="客户类型"
                    name="customerType"
                    options={[
                      { label: '国内客户', value: '国内客户' },
                      { label: '中餐出海客户', value: '中餐出海客户' },
                      { label: '海外客户', value: '海外客户' },
                      { label: '渠道客户', value: '渠道客户' },
                    ]}
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="select"
                    label="企业识别码类型"
                    name="enterpriseIdType"
                    options={[
                      { label: '统一社会信用代码', value: 'CN_CREDIT_CODE' },
                      { label: '美国EIN', value: 'US_EIN' },
                      { label: '香港BR', value: 'HK_BR' },
                      { label: '新加坡UEN', value: 'SG_UEN' },
                    ]}
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="input"
                    label="企业识别号码"
                    name="enterpriseIdNumber"
                    maxLength={100}
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="input-number"
                    label="负责人ID"
                    name="ownerId"
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="input"
                    label="负责人姓名"
                    name="ownerName"
                    maxLength={50}
                  />
                </Col>
                <Col span={12}>
                  <FormItem
                    type="input-number"
                    label="所属部门ID"
                    name="departmentId"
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
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    确认提交
                  </Button>
                  <Button onClick={() => navigate('/system/personal-leads')}>
                    取消
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </>
      )}
    </PageContent>
  );
}
