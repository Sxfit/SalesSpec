/**
 * 发票审核模态框组件
 * 提供发票申请的审核功能
 */
import { BottomSheet, Button, Divider, Icon, Input } from '@rneui/themed';
import { useMemoizedFn } from 'ahooks';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { invoiceApi, type Invoice } from '../../../../../api/invoice';
import { colors } from '../../../../../theme';
import { logger } from '../../../../../utils/logger';
import { showToast } from '../../../../../utils/toast';

/**
 * 审核模态框属性
 */
interface ApprovalModalProps {
  visible: boolean;
  invoice: Invoice | null;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * 发票审核模态框组件
 */
export default function ApprovalModal({
  visible,
  invoice,
  onClose,
  onSuccess,
}: ApprovalModalProps) {
  const [approvalResult, setApprovalResult] = useState<'00' | '01'>('01'); // 00-拒绝, 01-通过
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * 提交审核
   */
  const handleSubmit = useMemoizedFn(async () => {
    if (!invoice) {
      showToast('发票数据不存在');
      return;
    }

    try {
      setLoading(true);

      const approvalData = {
        taskId: (invoice as any).taskId || invoice.id,
        invoiceApplicationNo: invoice.invoiceApplicationNo || invoice.id,
        approvalResult,
        remark: remark.trim() || undefined,
      };

      await invoiceApi.invoiceApproval(approvalData);
      showToast('审核成功');
      onSuccess();
      // 重置表单
      setApprovalResult('01');
      setRemark('');
    } catch (error) {
      logger.error('审核失败', error);
      showToast('审核失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  });

  /**
   * 关闭模态框
   */
  const handleClose = useMemoizedFn(() => {
    setApprovalResult('01');
    setRemark('');
    onClose();
  });

  if (!invoice) {
    return null;
  }

  const invoiceApplicationNo = invoice.invoiceApplicationNo || invoice.id || '未知申请单号';

  return (
    <BottomSheet isVisible={visible} onBackdropPress={handleClose}>
      <View className="bg-white rounded-t-3xl" style={{ maxHeight: wp(120) }}>
        {/* 头部 */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-200">
          <Text className="text-lg font-semibold text-text">审核发票申请</Text>
          <TouchableOpacity onPress={handleClose}>
            <Icon name="close" type="material" size={wp(6)} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: wp(4) }}
          showsVerticalScrollIndicator={false}
        >
          {/* 申请信息 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">申请信息</Text>
            <View className="bg-gray-50 rounded-xl p-3 space-y-2">
              <View className="flex-row">
                <Text className="text-sm text-textLight w-24 flex-shrink-0">申请单号：</Text>
                <Text className="text-sm text-text flex-1">{invoiceApplicationNo}</Text>
              </View>
              {invoice.applicant && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">申请人：</Text>
                  <Text className="text-sm text-text flex-1">{invoice.applicant}</Text>
                </View>
              )}
              {invoice.relatedGroup && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">相关客户：</Text>
                  <Text className="text-sm text-text flex-1">{invoice.relatedGroup}</Text>
                </View>
              )}
              {invoice.associatedSalesOrders && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">关联订单：</Text>
                  <Text className="text-sm text-text flex-1" numberOfLines={2}>
                    {invoice.associatedSalesOrders}
                  </Text>
                </View>
              )}
              {(invoice as any).invoiceType && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">发票类型：</Text>
                  <Text className="text-sm text-text flex-1">{(invoice as any).invoiceType}</Text>
                </View>
              )}
              {invoice.invoiceAmount && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">开票金额：</Text>
                  <Text className="text-sm text-text flex-1">
                    ¥ {invoice.invoiceAmount.toFixed(2)}
                  </Text>
                </View>
              )}
              {invoice.applyDate && (
                <View className="flex-row">
                  <Text className="text-sm text-textLight w-24 flex-shrink-0">申请日期：</Text>
                  <Text className="text-sm text-text flex-1">
                    {invoice.applyDate
                      ? new Date(invoice.applyDate).toLocaleString('zh-CN')
                      : '—'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Divider style={{ marginVertical: wp(2) }} />

          {/* 审核结果 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">
              审批结果 <Text style={{ color: colors.error }}>*</Text>
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setApprovalResult('01')}
                className="flex-1 px-4 py-3 rounded-xl border-2"
                style={{
                  borderColor: approvalResult === '01' ? colors.primary : colors.border,
                  backgroundColor: approvalResult === '01' ? colors.primary + '10' : 'transparent',
                }}
              >
                <Text
                  className="text-center font-medium"
                  style={{ color: approvalResult === '01' ? colors.primary : colors.text }}
                >
                  通过
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setApprovalResult('00')}
                className="flex-1 px-4 py-3 rounded-xl border-2"
                style={{
                  borderColor: approvalResult === '00' ? colors.error : colors.border,
                  backgroundColor: approvalResult === '00' ? colors.error + '10' : 'transparent',
                }}
              >
                <Text
                  className="text-center font-medium"
                  style={{ color: approvalResult === '00' ? colors.error : colors.text }}
                >
                  拒绝
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 备注 */}
          <View className="mb-4">
            <Text className="text-base font-semibold text-text mb-3">备注</Text>
            <Input
              placeholder="请输入备注信息（可选）"
              value={remark}
              onChangeText={setRemark}
              multiline
              numberOfLines={4}
              containerStyle={{ paddingHorizontal: 0 }}
              inputContainerStyle={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: wp(2),
                paddingHorizontal: wp(2),
                paddingVertical: wp(2),
              }}
              inputStyle={{ textAlignVertical: 'top', minHeight: wp(20) }}
            />
          </View>
        </ScrollView>

        {/* 底部按钮 */}
        <View className="flex-row gap-3 px-4 py-4 border-t border-gray-200">
          <View className="flex-1">
            <Button
              title="取消"
              onPress={handleClose}
              buttonStyle={{
                backgroundColor: colors.backgroundLight,
                borderRadius: wp(2),
                paddingVertical: wp(3),
              }}
              titleStyle={{ color: colors.text }}
            />
          </View>
          <View className="flex-1">
            <Button
              title="确认"
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
              buttonStyle={{
                backgroundColor: colors.primary,
                borderRadius: wp(2),
                paddingVertical: wp(3),
              }}
              titleStyle={{ color: colors.white }}
            />
          </View>
        </View>
      </View>
    </BottomSheet>
  );
}
