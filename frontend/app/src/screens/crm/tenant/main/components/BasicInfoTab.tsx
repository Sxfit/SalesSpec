/**
 * 基础信息Tab组件
 * 显示租户的基础信息，支持编辑模式
 * 优化后的UI设计，适配移动端
 */
import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Icon } from '@rneui/themed';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import type { CorporationDetail } from '../../../../../api/tenant';
import { formatDateTime } from '../../../../../utils/date';
import { colors } from '../../../../../theme';
import TenantTopSection from './TenantTopSection';

interface BasicInfoTabProps {
  corporationDetail: CorporationDetail | null;
  loading?: boolean;
  editable?: boolean;
  onEdit?: () => void;
  onTrialConversion?: () => void;
}

/**
 * 解析地址 JSON 字符串
 */
const parseAddress = (addressStr?: string): string => {
  if (!addressStr) return '';
  try {
    const address = JSON.parse(addressStr) as Record<string, string>;
    const parts: string[] = [];
    if (address.l1Label) parts.push(address.l1Label);
    else if (address.adminDivL1) parts.push(address.adminDivL1);
    if (address.l2Label) parts.push(address.l2Label);
    else if (address.adminDivL2) parts.push(address.adminDivL2);
    if (address.l3Label) parts.push(address.l3Label);
    else if (address.adminDivL3) parts.push(address.adminDivL3);
    if (address.street) parts.push(address.street);
    return parts.length > 0 ? parts.join(' · ') : addressStr;
  } catch {
    return addressStr;
  }
};

/**
 * 销售渠道映射
 */
const saleChannelMap: Record<string, string> = {
  'menu.channel.pos': 'POS',
  'menu.channel.handheld': '手持设备',
  'menu.channel.kiosk': '自助点餐',
  'menu.channel.emenu': '电子菜单',
  'menu.channel.website': '网站',
  'menu.channel.third_party': '第三方',
};

/**
 * 格式化销售渠道
 */
const formatSaleChannel = (channels?: string[]): string => {
  if (!channels || channels.length === 0) return '';
  return channels.map((ch) => saleChannelMap[ch] || ch).join('、');
};

/**
 * 字段行组件 - 优化样式
 */
const FieldRow = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number | boolean | null | undefined;
  icon?: string;
}) => {
  const displayValue = value === null || value === undefined || value === '' ? '—' : String(value);
  const isEmpty = displayValue === '—';

  return (
    <View className="flex-row items-center justify-between py-2.5 border-b border-gray-50">
      <View className="flex-row items-center flex-1 mr-4">
        {icon && (
          <Icon
            name={icon}
            type="material-community"
            size={wp(4)}
            color={isEmpty ? colors.textLight : colors.textLight}
            containerStyle={{ marginRight: wp(2) }}
          />
        )}
        <Text className={`text-sm ${isEmpty ? 'text-textLight/60' : 'text-textLight'}`}>{label}</Text>
      </View>
      <Text
        className={`text-sm flex-1 text-right ${isEmpty ? 'text-textLight/40' : 'text-text font-medium'}`}
        numberOfLines={2}
      >
        {displayValue}
      </Text>
    </View>
  );
};

/**
 * Section容器组件
 */
const SectionContainer = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) => (
  <View className="bg-white rounded-2xl mb-4 shadow-sm border border-gray-50 overflow-hidden">
    {/* Section头部 */}
    <View className="flex-row items-center px-4 py-3 bg-gray-50 border-b border-gray-100">
      <View className="w-1 h-5 bg-primary mr-3 rounded-full" />
      <Icon name={icon} type="material-community" size={wp(5)} color={colors.primary} />
      <Text className="text-lg font-semibold text-text ml-2">{title}</Text>
    </View>
    {/* Section内容 */}
    <View className="px-4">{children}</View>
  </View>
);

/**
 * 布尔值显示
 */
const BooleanDisplay = ({
  label,
  value,
  icon = 'check-circle',
}: {
  label: string;
  value?: boolean | null;
  icon?: string;
}) => (
  <FieldRow
    label={label}
    value={value === true ? '是' : value === false ? '否' : ''}
    icon={icon}
  />
);

/**
 * 基础信息Tab组件
 */
export default function BasicInfoTab({
  corporationDetail,
  loading = false,
  editable = false,
  onEdit,
  onTrialConversion,
}: BasicInfoTabProps) {
  // 格式化销售配置
  const saleChannelText = useMemo(
    () => corporationDetail ? formatSaleChannel(corporationDetail.saleChannel) : '',
    [corporationDetail?.saleChannel],
  );

  // 格式化客户人员列表
  const customerPersonnelText = useMemo(
    () => corporationDetail ? (corporationDetail.customerPersonnelListName as string[] | undefined)?.join('、') || '' : '',
    [corporationDetail?.customerPersonnelListName],
  );

  // 格式化支持的国家、货币、语言
  const supportedCountryText = useMemo(
    () => corporationDetail?.supportedCountry?.join('、') || '',
    [corporationDetail?.supportedCountry],
  );

  const supportedCurrencyText = useMemo(
    () => corporationDetail?.supportedCurrency?.join('、') || '',
    [corporationDetail?.supportedCurrency],
  );

  const supportedLanguagesText = useMemo(
    () => corporationDetail?.supportedLanguages?.join('、') || '',
    [corporationDetail?.supportedLanguages],
  );

  if (loading || !corporationDetail) {
    return (
      <View className="flex-1 items-center justify-center py-8">
        <Icon name="loading" type="material-community" size={wp(10)} color={colors.textLight} />
        <Text className="text-textLight mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
    >
      {/* 顶部信息区域 */}
      <TenantTopSection
        corporationDetail={corporationDetail}
        editable={editable}
        onEdit={onEdit}
        onTrialConversion={onTrialConversion}
      />

      {/* 基础信息 */}
      <SectionContainer title="基础信息" icon="information-outline">
        <FieldRow label="租户编码" value={corporationDetail.corporationCode} icon="identifier" />
        <FieldRow label="租户标识" value={corporationDetail.identifying} icon="tag-outline" />
        <FieldRow label="租户标签" value={corporationDetail.corporationLabel || ''} icon="label-outline" />
        <FieldRow label="大区" value={corporationDetail.region} icon="earth" />
        <FieldRow label="邮政编码" value={corporationDetail.postalCode || ''} icon="mail-outline" />
        <FieldRow label="开户时间" value={formatDateTime(corporationDetail.accountOpeningTime)} icon="calendar-clock" />
        <FieldRow label="到期时间" value={formatDateTime(corporationDetail.expirationTime)} icon="calendar-alert" />
        <FieldRow label="时区" value={corporationDetail.timeZone || ''} icon="clock-outline" />
      </SectionContainer>

      {/* 联系信息 */}
      <SectionContainer title="联系信息" icon="account-outline">
        <FieldRow label="联系人" value={corporationDetail.contacts || ''} icon="account" />
        <FieldRow label="联系邮箱" value={corporationDetail.contactsEmail || ''} icon="email-outline" />
        <FieldRow
          label="联系电话"
          value={
            corporationDetail.contactsPhone
              ? `${corporationDetail.contactsPhoneAreaCode || ''} ${corporationDetail.contactsPhone || ''}`.trim()
              : ''
          }
          icon="phone-outline"
        />
        <FieldRow label="电话区号" value={corporationDetail.contactsPhoneAreaCode || ''} icon="dialpad" />
        <FieldRow label="电话区域" value={corporationDetail.contactsPhoneRegion || ''} icon="map-marker" />
        <FieldRow label="管理员登录电话" value={corporationDetail.adminLoginPhone || ''} icon="cellphone" />
        <FieldRow label="管理员登录邮箱" value={corporationDetail.adminLoginEmail || ''} icon="email" />
        <FieldRow
          label="管理员电话区号"
          value={corporationDetail.adminLoginPhoneAreaCode || ''}
          icon="dialpad"
        />
        <FieldRow
          label="管理员电话区域"
          value={corporationDetail.adminLoginPhoneRegion || ''}
          icon="map-marker"
        />
      </SectionContainer>

      {/* 地址信息 */}
      <SectionContainer title="地址信息" icon="map-marker-outline">
        <FieldRow label="地址" value={parseAddress(corporationDetail.address)} icon="home-outline" />
      </SectionContainer>

      {/* 国际化配置 */}
      <SectionContainer title="国际化配置" icon="translate">
        <FieldRow label="支持国家" value={supportedCountryText} icon="earth" />
        <FieldRow label="支持货币" value={supportedCurrencyText} icon="currency-usd" />
        <FieldRow label="支持语言" value={supportedLanguagesText} icon="translate" />
        <FieldRow label="平台语言" value={corporationDetail.platformLanguage || ''} icon="web" />
        <FieldRow label="语言代码" value={corporationDetail.languageCode || ''} icon="code-tags" />
        <FieldRow label="国际单位制" value={corporationDetail.internationalSystemOfUnits || ''} icon="ruler" />
        <FieldRow label="显示单位" value={corporationDetail.displayUnit || ''} icon="ruler-square" />
        <FieldRow label="日期格式" value={corporationDetail.dateFormat || ''} icon="calendar" />
        <FieldRow label="日期格式（公司）" value={corporationDetail.dateFormatCo || ''} icon="calendar-range" />
        <FieldRow label="时间格式" value={corporationDetail.timeFormat || ''} icon="clock" />
        <FieldRow label="时间格式（公司）" value={corporationDetail.timeFormatCo || ''} icon="clock-outline" />
        <FieldRow label="数字格式" value={corporationDetail.numberFormat || ''} icon="numeric" />
        <FieldRow label="数字格式（公司）" value={corporationDetail.numberFormatCo || ''} icon="numeric-box" />
        <FieldRow label="PIN码格式" value={corporationDetail.pinCodeFormat || ''} icon="lock-outline" />
      </SectionContainer>

      {/* 销售配置 */}
      <SectionContainer title="销售配置" icon="chart-line">
        <FieldRow label="销售渠道" value={saleChannelText} icon="cart-outline" />
        <FieldRow label="销售公司" value={corporationDetail.saleCompany || ''} icon="domain" />
        <FieldRow label="销售实体" value={corporationDetail.salesEntity || ''} icon="office-building" />
        <FieldRow label="销售人员列表" value={corporationDetail.salesPersonList || ''} icon="account-multiple" />
        <FieldRow label="合作伙伴" value={corporationDetail.partner || ''} icon="handshake" />
        <FieldRow label="合作伙伴列表" value={corporationDetail.partnerList || ''} icon="handshake-outline" />
        <FieldRow label="创建途径" value={corporationDetail.creationPathway || ''} icon="source-branch" />
        <FieldRow label="来源方式" value={corporationDetail.sourceMethod || ''} icon="source-commit" />
        <FieldRow label="设备来源" value={corporationDetail.equipmentSource || ''} icon="devices" />
      </SectionContainer>

      {/* 财务配置 */}
      <SectionContainer title="财务配置" icon="cash-multiple">
        <FieldRow label="货币" value={corporationDetail.currency || ''} icon="currency-usd" />
        <FieldRow label="货币符号" value={corporationDetail.currencySymbol || ''} icon="currency-sign" />
        <FieldRow label="税率状态" value={corporationDetail.taxRateSts || ''} icon="percent" />
        <FieldRow label="发票开具方" value={corporationDetail.invoiceIssuer || ''} icon="file-document-outline" />
        <FieldRow label="收款方" value={corporationDetail.payee || ''} icon="cash-check" />
        <FieldRow label="余额开票方式" value={corporationDetail.balanceInvoicingMethod || ''} icon="bank-transfer" />
      </SectionContainer>

      {/* 其他配置 */}
      <SectionContainer title="其他配置" icon="cog-outline">
        <FieldRow label="业务范围类型" value={corporationDetail.businessScopeType || ''} icon="briefcase-outline" />
        <FieldRow label="店铺类型" value={corporationDetail.shopType || ''} icon="storefront" />
        <FieldRow label="租户方案" value={corporationDetail.teantScheme || ''} icon="package-variant" />
        <FieldRow label="登录账号类型" value={corporationDetail.loginAccountType || ''} icon="login" />
        <FieldRow label="客户部门" value={corporationDetail.customerDepartmentName || ''} icon="account-group" />
        <FieldRow label="客户人员列表" value={customerPersonnelText} icon="account-multiple-outline" />
        <BooleanDisplay label="授权标记" value={corporationDetail.authorizationMark} icon="shield-check" />
        <BooleanDisplay label="卡片账户拆分" value={corporationDetail.cardAccountSplitting} icon="credit-card-split" />
        <BooleanDisplay label="单张预付卡" value={corporationDetail.singlePrepaidCard} icon="credit-card" />
        <BooleanDisplay label="Fiskaly" value={corporationDetail.fiskaly} icon="file-document" />
        <BooleanDisplay label="启用AI" value={corporationDetail.enableAi} icon="robot" />
        <FieldRow label="启用位置用户" value={corporationDetail.enableLocationUser || ''} icon="map-marker-radius" />
        <BooleanDisplay label="已归档" value={corporationDetail.isArchived} icon="archive" />
        <BooleanDisplay label="状态" value={corporationDetail.status} icon="power" />
        <FieldRow label="备注" value={corporationDetail.note || ''} icon="note-text" />
        <FieldRow label="资质" value={corporationDetail.qualifications || ''} icon="certificate" />
        <FieldRow
          label="每日生成图片最大数量"
          value={corporationDetail.dailyGenerateImageMaxCount || ''}
          icon="image-area"
        />
        <FieldRow
          label="每日生成文本最大数量"
          value={corporationDetail.dailyGenerateTextMaxCount || ''}
          icon="text-box-outline"
        />
        <FieldRow
          label="同步状态"
          value={corporationDetail.syncStatus === 1 ? '已同步' : corporationDetail.syncStatus === 2 ? '同步失败' : '待同步'}
          icon="sync"
        />
        <FieldRow label="同步消息" value={corporationDetail.syncMsg || ''} icon="message-text-outline" />
        <FieldRow
          label="审批状态"
          value={corporationDetail.approvalStatus === 1 ? '已审批' : corporationDetail.approvalStatus === 2 ? '已拒绝' : '待审批'}
          icon="clipboard-check-outline"
        />
      </SectionContainer>
    </ScrollView>
  );
}
