/**
 * 合同相关 API
 * 提供合同解析和管理功能
 */
import type { PaginationResponse } from '../types/api';
import { get, post } from './client';

/**
 * AI解析合同数据
 */
export interface AIParseData {
  contractContent?: string;
  [key: string]: unknown;
}

/**
 * FXK合同解析数据
 */
export interface FXKParseData {
  [key: string]: unknown;
}

/**
 * FXK合同列表查询参数
 */
export interface FXKContractListQuery {
  pageNum?: number;
  pageSize?: number;
  [key: string]: unknown;
}

/**
 * 合同解析结果
 */
export interface ContractParseResult {
  contractId?: string;
  contractName?: string;
  content?: string;
  [key: string]: unknown;
}

/**
 * FXK合同信息
 */
export interface FXKContract {
  contractId: string;
  contractName: string;
  status?: string;
  [key: string]: unknown;
}

/**
 * 合同列表查询参数
 */
export interface ContractListQuery {
  pageNum?: number;
  pageSize?: number;
  contractName?: string;                  // 合同名称
  contractType?: string;                  // 合同类型
  status?: string;                        // 合同状态
  customerId?: string;                    // 客户ID
  [key: string]: unknown;
}

/**
 * 合同信息
 */
export interface Contract {
  id: string;                             // 合同ID
  contractPlatform?: string | null;        // 合同平台
  contractType?: string;                   // 合同类型（如："北美商户协议 - v1.0"）
  contractName?: string;                   // 合同名称
  contractCode?: string;                   // 合同编号（如："20251228-000001"）
  contractMedium?: string;                 // 合同介质（"0"-纸质合同，"1"-电子合同，"2"-外部电子签合同）
  salesOrgId?: string | null;             // 销售组织ID
  salesOrgName?: string;                  // 销售组织名称
  signer?: string | null;                 // 签约人
  status?: string;                         // 合同状态（"0"-草稿，"1"-待审核，"2"-已审核）
  salesBuyer?: string;                    // 采购方
  createdTime?: string;                    // 创建时间（ISO格式）
  firstPartyContactCompany?: string;       // 甲方
  secondPartyContactCompany?: string;      // 乙方
  dataSource?: number;                     // 合同来源（1-纷享销客，2-Hubspot，3-合同导入，4-本平台）
  ownerEmail?: string;                     // 负责人邮箱
  ownerId?: string;                        // 负责人ID
  ownerName?: string;                      // 负责人名称
  eSignStatus?: string;                    // 电子签状态（"0"-未签署，"1"-签署中，"2"-已签署）
  contractProducts?: ContractProduct[];     // 商品清单
  products?: ContractProduct[];            // 商品清单（兼容字段）
  // 兼容字段
  contractNo?: string;                     // 合同编号（兼容字段，映射自 contractCode）
  contractTypeValue?: string;              // 合同类型值（兼容字段）
  customerId?: string;                     // 客户ID（兼容字段）
  customerName?: string;                   // 客户名称（兼容字段）
  signDate?: string;                       // 签约日期（兼容字段）
  effectiveDate?: string;                  // 生效日期（兼容字段）
  expiryDate?: string;                     // 到期日期（兼容字段）
  amount?: number;                         // 合同金额（兼容字段）
  createTime?: string;                     // 创建时间（兼容字段）
  updateTime?: string;                     // 更新时间（兼容字段）
  [key: string]: unknown;
}

/**
 * 合同详情
 */
export interface ContractDetail extends Contract {
  [key: string]: unknown;
}

/**
 * 合同产品项
 */
export interface ContractProduct {
  id?: string;
  type?: string;
  productName?: string;
  specification?: string;
  period?: number;
  quantity?: number;
  taxUnitPrice?: number;
  amount?: number;
  renewalTime?: string;
  [key: string]: unknown;
}

/**
 * 创建/更新合同数据
 */
export interface ContractData {
  id?: string;                            // 合同ID（更新时必填）
  contractName?: string;                   // 合同名称
  contractType?: string;                   // 合同类型
  status?: string;                         // 合同状态（DRAFT-草稿，SUBMITTED-已提交）
  customerId?: string;                     // 客户ID
  contractProducts?: ContractProduct[];     // 商品清单
  contractMedium?: string;                 // 合同介质（0-纸质合同，1-电子合同，2-外部电子签合同）
  eSignPlatform?: string;                  // 电子签平台（0-e签宝，1-PandaDoc）
  salesOrgId?: string;                     // 归属销售组织ID
  ownerId?: string;                        // 负责人ID
  contractDocument?: string;               // 合同文件链接
  contractFileName?: string;                // 合同文件名称
  [key: string]: unknown;
}

/**
 * 合同详情查询参数
 */
export interface ContractDetailQuery {
  id: string;
  [key: string]: unknown;
}

/**
 * 合同相关 API
 */
export const contractApi = {
  /**
   * AI解析合同
   * @param data - 合同数据
   * @returns 解析结果
   */
  aiParse: (data: AIParseData): Promise<ContractParseResult> =>
    post('/sales-bridge/api/contract/aiParse', data),

  /**
   * 上传合同文件AI解析
   * @param formData - 文件表单数据
   * @returns 解析结果
   */
  uploadContractFile: (formData: FormData): Promise<ContractParseResult> =>
    post('/sales-bridge/api/contract/uploadContractFile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  /**
   * 解析FXK合同
   * @param data - 合同数据
   * @returns 解析结果
   */
  fxkParse: (data: FXKParseData): Promise<ContractParseResult> =>
    post('/sales-bridge/api/contract/fxkParse', data),

  /**
   * 查询FXK合同列表
   * @param query - 查询参数
   * @returns 分页合同列表
   */
  fxkContractList: (query: FXKContractListQuery): Promise<PaginationResponse<FXKContract>> =>
    post('/sales-bridge/api/contract/fxkContractList', query),

  /**
   * 解析订单
   * @param orderId - 订单ID
   * @returns 解析结果
   */
  parseOrder: (orderId: string): Promise<ContractParseResult> =>
    get('/sales-bridge/api/contract/parseOrder', { params: { orderId } }),

  /**
   * 获取合同列表
   * POST /sales-order/contract/list
   * @param query - 查询参数
   * @returns 分页合同列表
   * 响应格式：{ code: string, msg: string, data: { page: { pageNo, pageSize, total }, list: Contract[] } }
   */
  getContractList: (
    query: ContractListQuery,
  ): Promise<{
    code: string;
    msg: string;
    data: {
      page: {
        pageNo: number;
        pageSize: number;
        total: number;
      };
      list: Contract[];
    };
  }> => post('/sales-order/contract/list', query),

  /**
   * 获取合同详情
   * GET /sales-order/contract/detail
   * sales-order/contract/detail/188
   * @param query - 查询参数（包含 id）
   * @returns 合同详情
   */
  getContractDetail: (query: ContractDetailQuery): Promise<ContractDetail> =>
    get(`/sales-order/contract/detail/${query.id}`),

  /**
   * 创建/更新合同
   * POST /sales-order/contract/saveOrUpdate
   * @param data - 合同数据
   * @returns 合同ID
   */
  createContract: (data: ContractData): Promise<{ id: string }> =>
    post('/sales-order/contract/saveOrUpdate', data),

  /**
   * 发送合同（发起电子签）
   * GET /sales-order/contract/send/{contractId}
   * @param contractId - 合同ID
   * @returns 操作结果
   */
  sendContract: (contractId: string): Promise<{ code: string; msg: string }> =>
    get(`/sales-order/contract/send/${contractId}`),

  /**
   * 获取合同模板列表
   * GET /sales-order/contract/contractTemplateList
   * @returns 合同模板列表
   */
  getContractTemplateList: (): Promise<ContractTemplate[]> =>
    get('/sales-order/contract/contractTemplateList'),
};

/**
 * 合同模板信息
 */
export interface ContractTemplate {
  templateId: string;                  // 模板ID
  templateName: string;                // 模板名称
  templateType: string;                // 模板类型
  category: string;                    // 分类
  status: number;                      // 状态：1-启用
  templateVersion: string;             // 模板版本
  language: string;                    // 语言
  responsibleUser: string;             // 负责人
  templateRegions?: Array<{            // 模板区域列表
    region: string;
    [key: string]: unknown;
  }>;
  templateSalesOrgs?: Array<{          // 模板销售组织列表
    orgId: string;
    orgName: string;
    [key: string]: unknown;
  }>;
  templateVendors?: Array<{            // 模板供应商列表
    vendorId: string;
    vendorName: string;
    [key: string]: unknown;
  }>;
  templateFiles?: Array<{              // 模板文件列表
    fileId: string;
    fileName: string;
    fileUrl: string;
    [key: string]: unknown;
  }>;
  showRegions?: string | null;         // 显示区域（字符串）
  showSalesOrgs?: string | null;      // 显示销售组织（字符串）
  [key: string]: unknown;
}

