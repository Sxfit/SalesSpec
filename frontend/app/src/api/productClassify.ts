/**
 * 商品分类相关 API
 * 提供产品分类管理和枚举查询功能
 * 基础路径: /sales-backend-shop/productClassify
 */
import { get, post } from './client';

/**
 * 商品分类查询参数
 */
export interface ProductClassifyPageQuery {
  pageNo: number;
  limit: number;
  classifyName?: string;              // 分类名称（可选）
  status?: string;                    // 状态（可选）
  [key: string]: unknown;
}

/**
 * 商品分类数据
 */
export interface ProductClassifyData {
  id?: string;                        // 更新时必填
  classifyName: string;               // 分类名称
  classifyCode: string;               // 分类编码
  deliveryType: string;               // 交付方式
  billingMethod: string;              // 计费方式
  billingEntity: string;              // 计费主体
  sellingUnit: string;                // 售卖单位
  status: string;                     // 状态
  [key: string]: unknown;
}

/**
 * 商品分类信息
 */
export interface ProductClassify {
  id: string | number;
  corporationId?: string | null;
  zoneCode?: string | null;
  productTypeId?: number;
  productTypeCode?: string;
  productClassifyCode?: string;
  productClassifyName?: string;
  productClassifyAlias?: string;
  billingMethod?: string[];
  billingEntity?: string[];
  deliveryMethod?: string;
  sellingUnit?: string[];
  sellingRegion?: string[];
  onShelf?: string;              // YES/NO
  moduleCode?: string[];
  controlAuth?: string;          // YES/NO
  productClassifyIcon?: string;
  aloneSale?: string;            // YES/NO
  mnemonicCode?: string;
  barCode?: string;
  productLine?: string;
  functionDesc?: string;
  supportInvoice?: string;       // YES/NO
  status?: string;               // EFFECTIVE/INVALID
  ruleVersion?: string;
  deductionUnitQuantity?: number;
  modify?: string;
  createTime?: string;
  updateTime?: string;
  sort?: number;
  ext?: string;
  supplier?: string;
  settlementRuleList?: unknown[] | null;
  pageNo?: number | null;
  limit?: number | null;
  countryCode?: string | null;
  extObject?: unknown | null;
  productTypeName?: string | null;
  // 兼容字段
  classifyName?: string;
  classifyCode?: string;
  [key: string]: unknown;
}

/**
 * 枚举项（根据 API 文档）
 * 枚举接口返回的数据结构：{ code: string, value: string }
 */
export interface EnumItem {
  code: string;  // 枚举代码（如 "GROUP_YEAR"）
  value: string; // 枚举值（如 "集团/年"）
  [key: string]: unknown;
}

/**
 * 商品分类 API
 * 模块基础路径: /sales-backend-shop/productClassify
 */
export const productClassifyApi = {
  /**
   * 分页查询商品分类
   * POST /sales-backend-shop/productClassify/searchProductClassifyPage
   * @param query - 查询参数
   * @returns 商品分类分页列表
   * 响应格式：{ code: "000", msg: "ok", data: { page: { pageNo, pageSize, total, pageCount }, list: ProductClassify[] } }
   * 注意：API 客户端已处理最外层的 code/msg/data，这里直接返回 data 部分
   */
  searchProductClassifyPage: (query: ProductClassifyPageQuery): Promise<{
    page: {
      pageNo: number;
      pageSize: number;
      total: number;
      pageCount?: number;
    };
    list: ProductClassify[];
  }> => post('/sales-backend-shop/productClassify/searchProductClassifyPage', query),

  /**
   * 查询单个商品分类
   * GET /sales-backend-shop/productClassify/searchProductClassifyById
   * @param id - 分类ID
   * @returns 商品分类详情
   */
  searchProductClassifyById: (id: string): Promise<ProductClassify> =>
    get('/sales-backend-shop/productClassify/searchProductClassifyById', { params: { id } }),

  /**
   * 新增商品分类
   * POST /sales-backend-shop/productClassify/addProductClassify
   * @param data - 商品分类数据
   * @returns 分类ID
   */
  addProductClassify: (data: ProductClassifyData): Promise<{ id: string }> =>
    post('/sales-backend-shop/productClassify/addProductClassify', data),

  /**
   * 更新商品分类
   * POST /sales-backend-shop/productClassify/updateProductClassifyById
   * @param data - 商品分类数据
   * @returns 操作结果
   */
  updateProductClassifyById: (data: ProductClassifyData): Promise<void> =>
    post('/sales-backend-shop/productClassify/updateProductClassifyById', data),

  /**
   * 删除商品分类
   * GET /sales-backend-shop/productClassify/deleteProductClassifyById
   * @param id - 分类ID
   * @returns 操作结果
   */
  deleteProductClassifyById: (id: string): Promise<void> =>
    get('/sales-backend-shop/productClassify/deleteProductClassifyById', { params: { id } }),

  /**
   * 获取交付方式枚举
   * GET /sales-backend-shop/productClassify/searchDeliveryEnum
   * @returns 交付方式枚举列表
   */
  searchDeliveryEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchDeliveryEnum'),

  /**
   * 获取计费方式枚举
   * GET /sales-backend-shop/productClassify/searchBillingMethodEnum
   * @returns 计费方式枚举列表
   */
  searchBillingMethodEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchBillingMethodEnum'),

  /**
   * 获取计费主体枚举
   * GET /sales-backend-shop/productClassify/searchBillingEntityEnum
   * @returns 计费主体枚举列表
   */
  searchBillingEntityEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchBillingEntityEnum'),

  /**
   * 获取售卖单位枚举
   * GET /sales-backend-shop/productClassify/searchSellingUnitEnum
   * @returns 售卖单位枚举列表
   */
  searchSellingUnitEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchSellingUnitEnum'),

  /**
   * 获取是否类枚举（是否上架、是否权限控制等）
   * GET /sales-backend-shop/productClassify/searchXOREnum
   * @returns 是否类枚举列表
   */
  searchXOREnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchXOREnum'),

  /**
   * 获取规则级别枚举
   * GET /sales-backend-shop/productClassify/searchRuleTypeEnum
   * @returns 规则级别枚举列表
   */
  searchRuleTypeEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchRuleTypeEnum'),

  /**
   * 获取结算计费项枚举
   * GET /sales-backend-shop/productClassify/searchBillingItemEnum
   * @returns 结算计费项枚举列表
   */
  searchBillingItemEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchBillingItemEnum'),

  /**
   * 获取计费方式枚举
   * GET /sales-backend-shop/productClassify/searchComputeMethodEnum
   * @returns 计费方式枚举列表
   */
  searchComputeMethodEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchComputeMethodEnum'),

  /**
   * 获取取整方式枚举
   * GET /sales-backend-shop/productClassify/searchRoundingMethodEnum
   * @returns 取整方式枚举列表
   */
  searchRoundingMethodEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchRoundingMethodEnum'),

  /**
   * 获取币种枚举
   * GET /sales-backend-shop/productClassify/searchCurrencyEnum
   * @returns 币种枚举列表
   */
  searchCurrencyEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchCurrencyEnum'),

  /**
   * 获取结算方式枚举
   * GET /sales-backend-shop/productClassify/searchSettlementTypeEnum
   * @returns 结算方式枚举列表
   */
  searchSettlementTypeEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchSettlementTypeEnum'),

  /**
   * 获取时间单位枚举
   * GET /sales-backend-shop/productClassify/searchTimeUnitEnum
   * @returns 时间单位枚举列表
   */
  searchTimeUnitEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchTimeUnitEnum'),

  /**
   * 获取监控项目枚举
   * GET /sales-backend-shop/productClassify/searchMonitorItemEnum
   * @returns 监控项目枚举列表
   */
  searchMonitorItemEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchMonitorItemEnum'),

  /**
   * 获取条件枚举
   * GET /sales-backend-shop/productClassify/searchDataConditionEnum
   * @returns 条件枚举列表
   */
  searchDataConditionEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchDataConditionEnum'),

  /**
   * 获取监控动作枚举
   * GET /sales-backend-shop/productClassify/searchMonitorActionEnum
   * @returns 监控动作枚举列表
   */
  searchMonitorActionEnum: (): Promise<EnumItem[]> =>
    get('/sales-backend-shop/productClassify/searchMonitorActionEnum'),
};
