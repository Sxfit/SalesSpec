/**
 * 发票信息卡片组件
 * 对齐PC端：InvoiceInfo组件，根据发票类型渲染国内或海外发票信息
 */

import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { InvoiceDetailExtended } from '../types';

interface InvoiceInfoCardProps {
  invoice: InvoiceDetailExtended;
}

/**
 * 渲染信息行
 */
function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;

  return (
    <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
      <Text className="text-sm text-textLight w-32">{label}</Text>
      <Text className="text-sm text-text font-medium flex-1 text-right" numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

/**
 * 发票信息卡片组件
 * 根据发票类型（国内/海外）展示不同的发票信息
 */
export default function InvoiceInfoCard({ invoice }: InvoiceInfoCardProps) {
  const isOverseas = invoice.invoiceType === 'overseas';

  return (
    <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
      {/* 标题 */}
      <View className="flex-row items-center mb-4">
        <View className="w-1 h-5 bg-primary mr-2 rounded" />
        <Text className="text-lg font-semibold text-text">
          {isOverseas ? '海外发票信息' : '发票信息'}
        </Text>
      </View>

      {/* 开票主体（仅国内发票显示） */}
      {!isOverseas && invoice.invoicingEntity && (
        <View className="bg-gray-50 rounded-lg px-3 py-2 mb-4">
          <Text className="text-sm text-textLight">开票主体：{invoice.invoicingEntity}</Text>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        {isOverseas ? (
          // 海外发票信息
          <>
            <InfoRow label="发送方名称" value={invoice.senderName || invoice.salesName} />
            <InfoRow label="发送方地址" value={invoice.senderAddress || invoice.salesAddress} />
            <InfoRow label="发送方UEN" value={invoice.senderUen || invoice.salesTaxCode} />
            <InfoRow label="发送方税率" value={invoice.senderTaxRate} />
            <InfoRow label="销售信息" value={invoice.salesInfo} />
          </>
        ) : (
          // 国内发票信息
          <>
            <InfoRow label="抬头名称" value={invoice.buyerTitle} />
            <InfoRow label="单位税号" value={invoice.buyerTaxCode} />
            <InfoRow label="注册电话" value={invoice.registrationPhone || invoice.salesPhone} />
            <InfoRow label="开户行" value={invoice.openingBank} />
            <InfoRow label="银行账号" value={invoice.bankAccount} />
            <InfoRow label="销售信息" value={invoice.salesInfo} />
          </>
        )}
      </ScrollView>
    </View>
  );
}
