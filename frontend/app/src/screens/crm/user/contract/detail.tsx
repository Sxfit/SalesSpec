/**
 * 合同管理详情页面
 */
import { useRoute } from '@react-navigation/native';
import { Badge, Divider, Icon } from '@rneui/themed';
import { useMount } from 'ahooks';
import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { contractApi, type ContractDetail, type ContractProduct } from '../../../../api/contract';
import GradientScreenContainer from '../../../../components/GradientScreenContainer';
import { useLoading } from '../../../../components/loading';
import { goBack, useAppNavigation } from '../../../../navigation';
import { colors } from '../../../../theme';
import { logger } from '../../../../utils/logger';
import { showToast } from '../../../../utils/toast';

interface ContractManagementDetailRouteParams {
  contractId?: string;
  id?: string;
}

/**
 * 合同状态映射
 */
const contractStatusMap: Record<string, string> = {
  '0': '草稿',
  '1': '待审核',
  '2': '已审核',
  DRAFT: '草稿',
  SUBMITTED: '已提交',
  APPROVED: '已审核',
  REJECTED: '已拒绝',
  EFFECTIVE: '已生效',
  EXPIRED: '已过期',
  CANCELLED: '已取消',
};

/**
 * 合同介质映射
 */
const contractMediumMap: Record<string, string> = {
  '0': '纸质合同',
  '1': '电子合同',
  '2': '外部电子签合同',
};

/**
 * 商品类型映射
 */
const productTypeMap: Record<string, string> = {
  '1': 'SaaS软件',
  '2': '实物硬件',
  '3': '服务',
};

/**
 * 解析 customJson
 */
const parseCustomJson = (customJson?: string): Record<string, any> | null => {
  if (!customJson) return null;
  try {
    return JSON.parse(customJson);
  } catch (error) {
    logger.warn('解析 customJson 失败:', error);
    return null;
  }
};

const ContractManagementDetailHeaderLeft = React.memo(() => (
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
    <Text className="text-xl font-semibold text-text ml-2">合同详情</Text>
  </View>
));

export default function ContractManagementDetailScreen() {
  const route = useRoute();
  const navigation = useAppNavigation();
  const params = route.params as ContractManagementDetailRouteParams | undefined;
  const contractId = params?.contractId || params?.id;

  // 合同详情数据
  const [contractDetail, setContractDetail] = useState<ContractDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const { show: showLoading, hide: hideLoading } = useLoading();

  // 获取合同详情
  const fetchContractDetail = useCallback(async () => {
    if (!contractId) {
      showToast('合同ID不存在');
      goBack();
      return;
    }

    try {
      setLoading(true);
      setDetailError(false);
      const res = await contractApi.getContractDetail({ id: contractId });
      setContractDetail(res);
    } catch (error) {
      logger.error('获取合同详情失败:', error);
      showToast('获取合同详情失败');
      setDetailError(true);
      setContractDetail(null);
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => <ContractManagementDetailHeaderLeft />,
      headerTitle: '',
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            logger.debug('编辑合同');
            navigation.navigate('ContractManagementForm', {
              contractId: contractId,
              id: contractId,
              onSuccess: () => {
                fetchContractDetail();
              },
            } as any);
          }}
        >
          <Icon name="lead-pencil" type="material-community" size={wp(5.5)} color={colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, contractId, fetchContractDetail]);

  useMount(() => {
    fetchContractDetail();
  });

  // 解析数据（在 hooks 之前，避免 hooks 顺序问题）
  const detail = contractDetail as any;
  const contractProducts = (detail?.contractProducts || detail?.products || []) as ContractProduct[];
  const customJsonData = parseCustomJson(detail?.customJson);

  // 计算总金额（必须在条件返回之前调用）
  const totalAmount = useMemo(() => {
    if (!contractDetail) return 0;
    if (customJsonData?.totalAmount) {
      return parseFloat(String(customJsonData.totalAmount)) || 0;
    }
    if (contractProducts.length > 0) {
      return contractProducts.reduce((sum, product) => {
        const subtotal = product.subtotal || product.taxTotal || product.amount || 0;
        return sum + (typeof subtotal === 'number' ? subtotal : parseFloat(String(subtotal)) || 0);
      }, 0);
    }
    return 0;
  }, [contractDetail, customJsonData, contractProducts]);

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

  if (!contractDetail && !loading) {
    return (
      <GradientScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          {detailError ? (
            <>
              <Text className="text-textLight text-center mb-4">加载失败，请重试</Text>
              <TouchableOpacity
                onPress={fetchContractDetail}
                className="px-6 py-3 rounded-lg"
                style={{ backgroundColor: colors.primary }}
                activeOpacity={0.8}
              >
                <Text className="text-white font-medium">重试</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text className="text-textLight">暂无数据</Text>
          )}
        </View>
      </GradientScreenContainer>
    );
  }
  // item.contractType || item.contractName;

  // 提取详情数据（在条件返回之后，确保 contractDetail 存在）
  const contractName = detail.contractType || detail.contractName || '未知合同';
  const contractCode = detail.contractCode || detail.contractNo || '';
  const customerName = detail.customerName || '';
  const customerId = detail.customerId || '';
  const status = detail.status || '';
  const contractType = detail.contractType || detail.contractTypeValue || '';
  const contractMedium = detail.contractMedium || '';
  // const salesOrgId = detail.salesOrgId || '';
  const salesOrgName = detail.salesOrgName || '';
  const ownerName = detail.ownerName || '';
  const ownerEmail = detail.ownerEmail || '';
  const ownerId = detail.ownerId || '';
  const eSignStatus = detail.eSignStatus || '0';
  const eSignPlatform = detail.eSignPlatform || '0';
  const esignTemplateId = detail.esignTemplateId || '';
  const signDetails = (detail.signDetails || []) as Array<{
    firstName?: string;
    lastName?: string;
    name?: string;
    signTime?: string;
    signOrder?: number;
    role?: string;
    status?: string;
    signdocument?: string;
    resultDocument?: string;
  }>;
  const contractDocument = detail.contractDocument || '';
  const contractFileName = detail.contractFileName || '';
  const previewDocument = detail.previewDocument || '';

  const statusText = status ? contractStatusMap[status] || status : '—';
  const mediumText = contractMedium ? contractMediumMap[contractMedium] || contractMedium : '—';

  return (
    <GradientScreenContainer>
      <View className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: wp(16), paddingHorizontal: wp(4) }}
        >
          {/* 标题 */}
          <Text className="text-xl font-bold text-text mb-4 mt-4">
            {contractName || contractCode || '合同详情'}
          </Text>

          {/* 基本信息卡片 */}
          <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-5 bg-primary mr-2 rounded" />
              <Text className="text-lg font-semibold text-text">基本信息</Text>
            </View>

            {contractCode && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">合同编号</Text>
                <Text className="text-sm text-text font-medium">{contractCode}</Text>
              </View>
            )}

            {contractType && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">合同类型</Text>
                <Text className="text-sm text-text font-medium">{contractType}</Text>
              </View>
            )}

            {contractMedium && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">合同介质</Text>
                <Text className="text-sm text-text font-medium">{mediumText}</Text>
              </View>
            )}

            {customerName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">客户名称</Text>
                <Text className="text-sm text-text font-medium">{customerName}</Text>
              </View>
            )}

            {customerId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">客户ID</Text>
                <Text className="text-sm text-text font-medium">{customerId}</Text>
              </View>
            )}

            {salesOrgName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">归属销售组织</Text>
                <Text className="text-sm text-text font-medium">{salesOrgName}</Text>
              </View>
            )}

            {ownerName && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">负责人</Text>
                <Text className="text-sm text-text font-medium">{ownerName}</Text>
              </View>
            )}

            {ownerEmail && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">负责人邮箱</Text>
                <Text className="text-sm text-text font-medium">{ownerEmail}</Text>
              </View>
            )}

            {ownerId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">负责人ID</Text>
                <Text className="text-sm text-text font-medium">{ownerId}</Text>
              </View>
            )}

            {esignTemplateId && (
              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">电子签模板ID</Text>
                <Text className="text-sm text-text font-medium">{esignTemplateId}</Text>
              </View>
            )}

            {status && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-textLight">合同状态</Text>
                <Badge
                  value={statusText}
                  badgeStyle={{
                    backgroundColor: status === '2' ? colors.success : status === '1' ? colors.warning : colors.textLight,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: colors.white,
                  }}
                />
              </View>
            )}
          </View>

          {/* 合同信息卡片（customJson） */}
          {customJsonData && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">合同信息</Text>
              </View>

              {customJsonData.buyer && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">购买方（甲方）</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right" numberOfLines={2}>
                    {String(customJsonData.buyer)}
                  </Text>
                </View>
              )}

              {customJsonData.buyerContact && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">购买方联系人</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.buyerContact)}</Text>
                </View>
              )}

              {customJsonData.buyerPhone && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">购买方电话</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.buyerPhone)}</Text>
                </View>
              )}

              {customJsonData.buyerEmail && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">购买方邮箱</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.buyerEmail)}</Text>
                </View>
              )}

              {customJsonData.buyerAddress && (
                <View className="flex-row items-start justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight w-24">购买方地址</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right" numberOfLines={3}>
                    {String(customJsonData.buyerAddress)}
                  </Text>
                </View>
              )}

              {customJsonData.sellerContact && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">销售方联系人</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.sellerContact)}</Text>
                </View>
              )}

              {customJsonData.sellerPhone && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">销售方电话</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.sellerPhone)}</Text>
                </View>
              )}

              {customJsonData.sellerEmail && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">销售方邮箱</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.sellerEmail)}</Text>
                </View>
              )}

              {customJsonData.paymentTerms && (
                <View className="flex-row items-start justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight w-24">付款条件</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right" numberOfLines={3}>
                    {String(customJsonData.paymentTerms)}
                  </Text>
                </View>
              )}

              {customJsonData.quotationValidityPeriod && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">报价有效期</Text>
                  <Text className="text-sm text-text font-medium">
                    {String(customJsonData.quotationValidityPeriod)} 天
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* 金额信息卡片 */}
          {totalAmount > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">金额信息</Text>
              </View>

              <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <Text className="text-sm text-textLight">合同金额</Text>
                <Text className="text-lg font-semibold text-primary">¥ {totalAmount.toFixed(2)}</Text>
              </View>

              {customJsonData?.totalAmountInWords && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-textLight">金额大写</Text>
                  <Text className="text-sm text-text font-medium">{String(customJsonData.totalAmountInWords)}</Text>
                </View>
              )}
            </View>
          )}

          {/* 合同文档卡片 */}
          {(contractDocument || contractFileName || previewDocument) && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">合同文档</Text>
              </View>

              {contractFileName && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">合同文件名</Text>
                  <Text className="text-sm text-text font-medium flex-1 text-right" numberOfLines={1}>
                    {contractFileName}
                  </Text>
                </View>
              )}

              {contractDocument && (
                <TouchableOpacity
                  onPress={() => {
                    // TODO: 打开合同文档
                    logger.debug('打开合同文档:', contractDocument);
                  }}
                  className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100"
                >
                  <Text className="text-sm text-textLight">合同文档</Text>
                  <View className="flex-row items-center flex-1 justify-end">
                    <Text className="text-sm text-primary font-medium mr-2" numberOfLines={1}>
                      查看文档
                    </Text>
                    <Icon name="external-link" type="material-community" size={wp(4)} color={colors.primary} />
                  </View>
                </TouchableOpacity>
              )}

              {previewDocument && (
                <TouchableOpacity
                  onPress={() => {
                    // TODO: 打开预览文档
                    logger.debug('打开预览文档:', previewDocument);
                  }}
                  className="flex-row items-center justify-between"
                >
                  <Text className="text-sm text-textLight">预览文档</Text>
                  <View className="flex-row items-center flex-1 justify-end">
                    <Text className="text-sm text-primary font-medium mr-2" numberOfLines={1}>
                      查看预览
                    </Text>
                    <Icon name="external-link" type="material-community" size={wp(4)} color={colors.primary} />
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* 商品清单卡片 */}
          {contractProducts.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">商品清单</Text>
                <Text className="text-sm text-textLight ml-2">({contractProducts.length} 项)</Text>
              </View>

              <FlatList
                data={contractProducts}
                keyExtractor={(item, index) => String(item.id || index)}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const productTypeName = productTypeMap[String(item.productType || '')] || String(item.productType || '—');
                  const quantity = item.quantity || 0;
                  const period = item.period || '';
                  const unit = item.unit || '';
                  const unitName = (item as any).unitName || unit;
                  const subtotal = item.subtotal || item.taxTotal || item.amount || 0;
                  const taxUnitPrice = item.taxUnitPrice || item.discountedUnitPrice || 0;
                  const authorizationType = (item as any).authorizationType || '';
                  const paymentMethod = (item as any).paymentMethod || '';
                  const contractTypeName = (item as any).contractType || '';
                  const applyArea = (item as any).applyArea || '';
                  const currency = (item as any).currency || '';
                  const discount = (item as any).discount || 0;
                  const renewalTime = (item as any).renewalTime || '';
                  const specification = item.specification || '';

                  return (
                    <View className="mb-4 pb-4 border-b border-gray-100 last:border-b-0 last:mb-0 last:pb-0">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-base font-semibold text-text flex-1" numberOfLines={2}>
                          {item.productName || '—'}
                        </Text>
                        {(() => {
                          const subtotalNum = typeof subtotal === 'number' ? subtotal : parseFloat(String(subtotal || 0));
                          return subtotalNum > 0 ? (
                            <Text className="text-sm font-semibold text-primary ml-2">
                              ¥ {subtotalNum.toFixed(2)}
                            </Text>
                          ) : null;
                        })()}
                      </View>

                      <View className="space-y-1">
                        {item.instanceCode && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">商品编号：</Text>
                            <Text className="text-xs text-text flex-1">{String(item.instanceCode)}</Text>
                          </View>
                        )}

                        {productTypeName && productTypeName !== '—' && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">商品类型：</Text>
                            <Text className="text-xs text-text flex-1">{productTypeName}</Text>
                          </View>
                        )}

                        {applyArea && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">应用区域：</Text>
                            <Text className="text-xs text-text flex-1">{applyArea}</Text>
                          </View>
                        )}

                        {specification && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">规格：</Text>
                            <Text className="text-xs text-text flex-1">{String(specification)}</Text>
                          </View>
                        )}

                        {currency && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">货币：</Text>
                            <Text className="text-xs text-text flex-1">{currency}</Text>
                          </View>
                        )}

                        {quantity > 0 && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">数量：</Text>
                            <Text className="text-xs text-text flex-1">
                              {quantity} {unitName ? `(${unitName})` : ''}
                            </Text>
                          </View>
                        )}

                        {period && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">周期：</Text>
                            <Text className="text-xs text-text flex-1">{period}</Text>
                          </View>
                        )}

                        {(() => {
                          const taxUnitPriceNum = typeof taxUnitPrice === 'number' ? taxUnitPrice : parseFloat(String(taxUnitPrice || 0));
                          return taxUnitPriceNum > 0 ? (
                            <View className="flex-row items-center">
                              <Text className="text-xs text-textLight w-20">单价：</Text>
                              <Text className="text-xs text-text flex-1">
                                {currency || '¥'} {taxUnitPriceNum.toFixed(2)}
                              </Text>
                            </View>
                          ) : null;
                        })()}

                        {discount > 0 && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">折扣：</Text>
                            <Text className="text-xs text-text flex-1">
                              {typeof discount === 'number' ? (discount * 100).toFixed(2) : String(discount)}%
                            </Text>
                          </View>
                        )}

                        {renewalTime && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">续约时间：</Text>
                            <Text className="text-xs text-text flex-1">{renewalTime}</Text>
                          </View>
                        )}

                        {authorizationType && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">授权类型：</Text>
                            <Text className="text-xs text-text flex-1">{authorizationType}</Text>
                          </View>
                        )}

                        {paymentMethod && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">付费方式：</Text>
                            <Text className="text-xs text-text flex-1">{paymentMethod}</Text>
                          </View>
                        )}

                        {contractTypeName && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">合同类型：</Text>
                            <Text className="text-xs text-text flex-1">{contractTypeName}</Text>
                          </View>
                        )}

                        {item.productDescription && (
                          <View className="flex-row items-start">
                            <Text className="text-xs text-textLight w-20">商品描述：</Text>
                            <Text className="text-xs text-text flex-1" numberOfLines={3}>
                              {String(item.productDescription)}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                }}
                ItemSeparatorComponent={() => <Divider style={{ marginVertical: wp(2) }} />}
              />
            </View>
          )}

          {/* 签署详情卡片 */}
          {signDetails.length > 0 && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">签署详情</Text>
                <Text className="text-sm text-textLight ml-2">({signDetails.length} 人)</Text>
              </View>

              <FlatList
                data={signDetails}
                keyExtractor={(item, index) => String(item.signOrder || index)}
                scrollEnabled={false}
                renderItem={({ item }) => {
                  const signerName = item.name || `${item.firstName || ''} ${item.lastName || ''}`.trim() || '—';
                  const signStatusText = item.status === '2' ? '已签署' : item.status === '1' ? '签署中' : '未签署';
                  const signStatusColor = item.status === '2' ? colors.success : item.status === '1' ? colors.warning : colors.textLight;

                  return (
                    <View className="mb-3 pb-3 border-b border-gray-100 last:border-b-0 last:mb-0 last:pb-0">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-sm font-semibold text-text">{signerName}</Text>
                        <Badge
                          value={signStatusText}
                          badgeStyle={{
                            backgroundColor: signStatusColor,
                            paddingHorizontal: 6,
                            paddingVertical: 3,
                          }}
                          textStyle={{
                            fontSize: 10,
                            fontWeight: '600',
                            color: colors.white,
                          }}
                        />
                      </View>

                      <View className="space-y-1">
                        {item.signOrder !== undefined && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">签署顺序：</Text>
                            <Text className="text-xs text-text flex-1">{item.signOrder}</Text>
                          </View>
                        )}

                        {item.role && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">签署角色：</Text>
                            <Text className="text-xs text-text flex-1">{item.role}</Text>
                          </View>
                        )}

                        {item.signTime && item.status === '2' && (
                          <View className="flex-row items-center">
                            <Text className="text-xs text-textLight w-20">签署时间：</Text>
                            <Text className="text-xs text-text flex-1">{item.signTime}</Text>
                          </View>
                        )}

                        {item.signdocument && (
                          <TouchableOpacity
                            onPress={() => {
                              // TODO: 打开签署文档
                              logger.debug('打开签署文档:', item.signdocument);
                            }}
                            className="flex-row items-center"
                          >
                            <Text className="text-xs text-textLight w-20">签署文档：</Text>
                            <View className="flex-row items-center flex-1">
                              <Text className="text-xs text-primary font-medium mr-1" numberOfLines={1}>
                                查看文档
                              </Text>
                              <Icon name="external-link" type="material-community" size={wp(3.5)} color={colors.primary} />
                            </View>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                }}
                ItemSeparatorComponent={() => <Divider style={{ marginVertical: wp(2) }} />}
              />
            </View>
          )}

          {/* 电子签章状态卡片 */}
          {detail.eSignStatus !== undefined && (
            <View className="bg-white rounded-2xl px-4 py-4 mb-4 shadow-sm">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-5 bg-primary mr-2 rounded" />
                <Text className="text-lg font-semibold text-text">电子签章</Text>
              </View>

              {eSignPlatform && (
                <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100">
                  <Text className="text-sm text-textLight">电子签平台</Text>
                  <Text className="text-sm text-text font-medium">
                    {eSignPlatform === '0' ? 'e签宝' : eSignPlatform === '1' ? 'PandaDoc' : '—'}
                  </Text>
                </View>
              )}

              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-textLight">签署状态</Text>
                <Badge
                  value={
                    eSignStatus === '0'
                      ? '未签署'
                      : eSignStatus === '1'
                        ? '签署中'
                        : eSignStatus === '2'
                          ? '已签署'
                          : '—'
                  }
                  badgeStyle={{
                    backgroundColor:
                      eSignStatus === '2'
                        ? colors.success
                        : eSignStatus === '1'
                          ? colors.warning
                          : colors.textLight,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: colors.white,
                  }}
                />
              </View>

              {(eSignStatus === '1' || eSignStatus === '2') && (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('ContractSigningDetail', {
                      contractId,
                      signingStatus: eSignStatus,
                    } as any);
                  }}
                  className="flex-row items-center justify-center py-2 mt-2 rounded-lg"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <Text className="text-sm text-primary font-medium">查看签署详情</Text>
                  <Icon
                    name="right"
                    type="antdesign"
                    size={wp(4)}
                    color={colors.primary}
                    style={{ marginLeft: wp(1) }}
                  />
                </TouchableOpacity>
              )}

              {eSignStatus === '0' && (
                <TouchableOpacity
                  onPress={async () => {
                    if (!contractId) {
                      showToast('合同ID不存在');
                      return;
                    }
                    try {
                      showLoading();
                      const res = await contractApi.sendContract(contractId);
                      if (res.code === '000') {
                        showToast('发起成功');
                        await fetchContractDetail();
                      } else {
                        showToast(res.msg || '发起失败');
                      }
                    } catch (error) {
                      logger.error('发起电子签失败:', error);
                      showToast('发起电子签失败');
                    } finally {
                      hideLoading();
                    }
                  }}
                  className="flex-row items-center justify-center py-2 mt-2 rounded-lg"
                  style={{ backgroundColor: colors.primary }}
                >
                  <Text className="text-sm text-white font-medium">发起电子签</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GradientScreenContainer>
  );
}
