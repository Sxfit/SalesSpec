/**
 * 发票详情页面
 * 对齐PC端：pc/sales-shop-manager/src/pages/user/orderManagement/orderInvoicing/detail/index.tsx
 */
import { invoiceApi, type Invoice } from '@/api/invoice';
import GradientScreenContainer from '@/components/GradientScreenContainer';
import { UnifiedButton } from '@/components/unified';
import { goBack, useAppNavigation } from '@/navigation';
import { colors } from '@/theme';
import { logger } from '@/utils/logger';
import { showToast } from '@/utils/toast';
import { useRoute } from '@react-navigation/native';
import { Divider, Icon } from '@rneui/themed';
import { useMemoizedFn, useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import ApprovalModal from './components/ApprovalModal';
import InvoiceDetailList from './components/InvoiceDetailList';
import InvoiceFileList from './components/InvoiceFileList';
import InvoiceInfoCard from './components/InvoiceInfoCard';
import RecordModal from './components/RecordModal';
import { INVOICE_TYPE_OPTIONS } from './constants';
import { useCountryMap } from './hooks/useCountryMap';
import type { InvoiceDetailExtended, InvoiceDetailItem } from './types';
import { formatDateTime, getApprovalStatusText, getInvoiceStatusText, mapProductsToDetails, parseTaxDocUrl } from './utils/dataTransform';

interface InvoiceDetailRouteParams {
  invoiceId?: string;
  id?: string;
  invoice?: Invoice; // 从列表传递过来的详情数据（可选，优先使用）
}

const InvoiceDetailHeaderLeft = React.memo(() => (
  <View className="flex-row items-center">
    <TouchableOpacity
      onPress={goBack}
      style={{ marginLeft: wp(-1) }}
      accessibilityRole="button"
      accessibilityLabel="返回"
    >
      <Icon name="left" type="antdesign" size={wp(6)} color={colors.text} />
    </TouchableOpacity>
    <Divider
      width={1}
      style={{ marginHorizontal: wp(2), marginVertical: wp(1) }}
      color="#999999"
      orientation="vertical"
    />
    <Text className="text-xl font-semibold text-text ml-2">发票详情</Text>
  </View>
));

export default function InvoiceDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as InvoiceDetailRouteParams | undefined;
  const invoiceId = params?.invoiceId || params?.id;
  const invoiceFromParams = params?.invoice;

  // 发票详情数据（使用扩展类型）
  const [invoice, setInvoice] = useState<InvoiceDetailExtended | null>(
    invoiceFromParams ? invoiceFromParams as InvoiceDetailExtended : null,
  );
  const [loading, setLoading] = useState(false);
  const [approvalModalVisible, setApprovalModalVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);

  // 发票明细列表
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetailItem[]>([]);

  // 发票文件列表
  const [taxDocFiles, setTaxDocFiles] = useState<Array<{ name: string; url: string }>>([]);

  // 国家代码映射
  const { countryMap, fetchCountryList } = useCountryMap();

  /**
   * 获取发票详情
   * 对齐PC端：fetchDetail 函数（第203-289行）
   */
  const fetchInvoiceDetail = useCallback(async () => {
    // 如果已经有详情数据，不需要重新获取
    if (invoiceFromParams) {
      // 处理已有数据
      const products = (invoiceFromParams.invoiceDetails || invoiceFromParams.products) as any[] | undefined;
      const details = mapProductsToDetails(products || []);
      setInvoiceDetails(details);

      const files = parseTaxDocUrl(invoiceFromParams.taxDocUrl);
      setTaxDocFiles(files);

      return;
    }

    if (!invoiceId) {
      showToast('发票ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      const res = await invoiceApi.getInvoiceDetail({ id: invoiceId });
      const invoiceData = res as InvoiceDetailExtended;

      // 格式化时间
      if (invoiceData.createdTime) {
        invoiceData.createdTime = formatDateTime(invoiceData.createdTime);
      }

      setInvoice(invoiceData);

      // 处理发票明细
      const details = mapProductsToDetails(invoiceData.invoiceDetails || invoiceData.products || []);
      setInvoiceDetails(details);

      // 解析发票文件列表
      const files = parseTaxDocUrl(invoiceData.taxDocUrl);
      setTaxDocFiles(files);

      // 加载国家代码（如果有明细数据）
      if (details.length > 0) {
        fetchCountryList();
      }
    } catch (error) {
      logger.error('获取发票详情失败:', error);
      showToast('获取发票详情失败');
    } finally {
      setLoading(false);
    }
  }, [invoiceId, invoiceFromParams, fetchCountryList]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <InvoiceDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => null,
    });
  }, [navigation]);

  useMount(() => {
    fetchInvoiceDetail();
  });

  // 加载状态
  if (loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-4">加载中...</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  if (!invoice) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      </GradientScreenContainer>
    );
  }

  // 计算显示值（对齐PC端）
  const invoiceNo = invoice.invoiceNo || (invoice as any).invoiceApplicationNo || invoice.id || '未知';
  const orderNo = invoice.orderNo || '';
  const invoiceMethod = invoice.invoiceMethod || (invoice as any).invoicingMethod || '';
  const invoiceMethodText = invoiceMethod === 'system' ? '系统开具' : invoiceMethod === 'external' ? '外部开具' : invoiceMethod || '';
  const invoiceType = invoice.invoiceType || invoice.type || 'domestic';
  const invoiceTypeText = INVOICE_TYPE_OPTIONS[invoiceType] || invoiceType;
  const currency = invoice.currency || '';
  const invoiceAmount = invoice.invoiceAmount || (invoice as any).amount || 0;
  const status = invoice.status || (invoice as any).invoiceStatus || '';
  const statusText = getInvoiceStatusText(status);
  const approvalStatus = invoice.approvalStatus || (invoice as any).reviewStatus || '';
  const approvalStatusText = getApprovalStatusText(approvalStatus);
  const isOverseas = invoiceType === 'overseas';

  // 审核权限（对齐现有逻辑）
  const canApprove = approvalStatus === '0' || approvalStatus === '00';

  /**
   * 处理审核
   */
  const handleApproval = useCallback(() => {
    if (!invoice) {
      showToast('发票数据不存在');
      return;
    }
    if (!canApprove) {
      showToast('只有待审核状态的申请才能审核');
      return;
    }
    setApprovalModalVisible(true);
  }, [invoice, canApprove]);

  /**
   * 处理查看记录
   */
  const handleViewRecord = useCallback(() => {
    if (!invoice) {
      showToast('发票数据不存在');
      return;
    }
    setRecordModalVisible(true);
  }, [invoice]);

  /**
   * 审核成功回调
   */
  const handleApprovalSuccess = useCallback(() => {
    setApprovalModalVisible(false);
    // 刷新详情数据
    fetchInvoiceDetail();
    showToast('审核成功');
  }, [fetchInvoiceDetail]);

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">
            开票编号：{invoiceNo}
          </Text>

          {/* 基本信息卡片（对齐PC端字段顺序） */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {/* 订单编号 */}
            {orderNo && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">订单编号</Text>
                <Text className="text-sm text-text font-medium">{orderNo}</Text>
              </View>
            )}

            {/* 开票编号 */}
            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">开票编号</Text>
              <Text className="text-sm text-text font-medium">{invoiceNo}</Text>
            </View>

            {/* 开票方式 */}
            {invoiceMethodText && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">开票方式</Text>
                <Text className="text-sm text-text font-medium">{invoiceMethodText}</Text>
              </View>
            )}

            {/* 币种 */}
            {currency && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">币种</Text>
                <Text className="text-sm text-text font-medium">{currency}</Text>
              </View>
            )}

            {/* 开票金额 */}
            {invoiceAmount > 0 && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">开票金额</Text>
                <Text className="text-sm font-semibold text-primary">
                  {currency} {invoiceAmount.toFixed(2)}
                </Text>
              </View>
            )}

            {/* 开票类型 */}
            <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
              <Text className="text-sm text-textLight">开票类型</Text>
              <Text className="text-sm text-text font-medium">{invoiceTypeText}</Text>
            </View>

            {/* 开票状态 */}
            {status && statusText && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">开票状态</Text>
                <View
                  className={`px-2 py-1 rounded ${
                    status === '5' ? 'bg-error/20' : status === '3' ? 'bg-success/20' : 'bg-warning/20'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      status === '5' ? 'text-error' : status === '3' ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {status === '5' ? '开票失败' : status === '3' ? '开票完成' : statusText}
                  </Text>
                </View>
              </View>
            )}

            {/* 申请人 */}
            {invoice.createdUser && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">申请人</Text>
                <Text className="text-sm text-text font-medium">{invoice.createdUser}</Text>
              </View>
            )}

            {/* 申请时间 */}
            {invoice.createdTime && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">申请时间</Text>
                <Text className="text-sm text-text font-medium">{invoice.createdTime}</Text>
              </View>
            )}

            {/* 审批状态 */}
            {approvalStatusText && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">审批状态</Text>
                <View
                  className={`px-2 py-1 rounded ${
                    approvalStatus === '2' ? 'bg-success/20' : approvalStatus === '3' ? 'bg-error/20' : 'bg-warning/20'
                  }`}
                >
                  <Text
                    className={`text-sm font-medium ${
                      approvalStatus === '2' ? 'text-success' : approvalStatus === '3' ? 'text-error' : 'text-warning'
                    }`}
                  >
                    {approvalStatus === '2' ? '通过' : approvalStatus === '3' ? '拒绝' : approvalStatusText}
                  </Text>
                </View>
              </View>
            )}

            {/* 开票失败原因（仅当status=5时显示） */}
            {status === '5' && invoice.failureMessage && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">开票失败原因</Text>
                <Text className="text-sm text-error font-medium flex-1 text-right" numberOfLines={2}>
                  {invoice.failureMessage}
                </Text>
              </View>
            )}

            {/* 模板名称（仅海外发票时显示） */}
            {isOverseas && invoice.templateName && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">模板名称</Text>
                <Text className="text-sm text-text font-medium">{invoice.templateName}</Text>
              </View>
            )}
          </View>

          {/* 发票信息卡片（新增） */}
          <InvoiceInfoCard invoice={invoice} />

          {/* 发票明细列表（新增） */}
          {invoiceDetails.length > 0 && (
            <InvoiceDetailList details={invoiceDetails} countryMap={countryMap} />
          )}

          {/* 发票文件列表（增强为多文件） */}
          {taxDocFiles.length > 0 && <InvoiceFileList files={taxDocFiles} invoiceMethod={invoiceMethod} />}

          {/* 兼容旧的单文件下载（当taxDocFiles为空但有invoiceApplicationUrl时） */}
          {!taxDocFiles.length && (invoice as any).invoiceApplicationUrl && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">发票文件</Text>
              </View>

              <TouchableOpacity
                onPress={useMemoizedFn(async () => {
                  const url = (invoice as any).invoiceApplicationUrl;
                  if (url) {
                    // try {
                    //   const { Linking } = await import('react-native');
                    //   const canOpen = await Linking.canOpenURL(url);
                    //   if (canOpen) {
                    //     await Linking.openURL(url);
                    //   } else {
                    //     showToast('无法打开该链接');
                    //   }
                    // } catch (error) {
                    //   logger.error('打开链接失败', error);
                    //   showToast('打开链接失败');
                    // }

                    console.log('url', url);
                    ReactNativeBlobUtil.config({
                      // add this option that makes response data to be stored as a file,
                      // this is much more performant.
                      fileCache: true,
                    })
                      .fetch('GET', url, {
                        // some headers ..
                      })
                      .then(res => {
                        // the temp file path
                        console.log('The file saved to ', res.path());
                      }).catch(error => {
                        console.log('error', error);
                      });
                  }
                })}
                className="flex-row items-center justify-between py-2"
              >
                <Text className="text-sm text-textLight">发票文件</Text>
                <View className="flex-row items-center">
                  <Icon name="download" type="material-community" size={wp(5)} color={colors.primary} />
                  <Text className="text-sm text-primary ml-2">下载发票</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* 操作按钮 */}
          <View className="flex-row gap-3 mt-4 mb-4">
            {canApprove && (
              <View className="flex-1">
                <UnifiedButton
                  title="审核"
                  onPress={handleApproval}
                  variant="solid"
                  color="primary"
                />
              </View>
            )}
            <View className="flex-1">
              <UnifiedButton
                title="记录"
                onPress={handleViewRecord}
                variant="outlined"
              />
            </View>
          </View>
        </ScrollView>
      </View>

      {/* 审核模态框 */}
      <ApprovalModal
        visible={approvalModalVisible}
        invoice={invoice}
        onClose={() => setApprovalModalVisible(false)}
        onSuccess={handleApprovalSuccess}
      />

      {/* 记录模态框 */}
      <RecordModal
        visible={recordModalVisible}
        invoice={invoice}
        onClose={() => setRecordModalVisible(false)}
      />
    </GradientScreenContainer>
  );
}
