/**
 * 线索相关 API
 * 提供线索信息的查询、管理等功能
 * 基础路径: /sales-bridge
 */
import type { PaginationResponse } from '../types/api';
import { processDateTimeFields } from '../utils/date';
import { get, post } from './client';

/**
 * 线索来源查询参数
 */
export interface ClueOriginQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  [key: string]: unknown;
}

/**
 * 线索来源信息
 */
export interface ClueOrigin {
  id: string;                         // 线索来源ID
  sourceNo?: string;                  // 线索来源编号
  sourceName?: string;                // 线索来源名称
  channel?: string;                   // 渠道
  status?: number;                     // 状态（1-有效等）
  createdUser?: string;                // 创建人
  createdTime?: string;                // 创建时间
  updatedUser?: string;                // 更新人
  updatedTime?: string;                // 更新时间
  [key: string]: unknown;
}

/**
 * 线索来源创建/更新请求参数
 */
export interface ClueOriginFormData {
  id?: string;                        // 线索来源ID（更新时必填）
  sourceName: string;                 // 线索来源名称（必填）
  sourceNo?: string;                   // 线索来源编号
  channel?: string;                    // 渠道
  status?: number;                     // 状态
  [key: string]: unknown;
}

/**
 * 线索公海查询参数
 */
export interface ClueOceanQuery {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;                      // 关键词搜索（公司名称、联系人等）
  brandName?: string;                    // 品牌名称
  contactName?: string;                  // 联系人名称
  companyName?: string;                  // 公司名称
  belongEmployeeCode?: string;           // 归属人员工编号
  status?: string;                       // 线索状态
  [key: string]: unknown;
}

/**
 * 线索公海信息（根据实际 API 响应定义）
 */
export interface ClueOcean {
  id: string;                            // 线索ID
  sourceId?: string;                     // 来源ID
  brandName?: string;                    // 品牌名称
  activityCode?: string;                 // 活动编码
  activityName?: string;                 // 活动名称
  brandNationCode?: string;              // 品牌国家编码
  referrerCode?: string;                 // 介绍人编码
  referrer?: string | null;              // 介绍人
  companyName?: string;                  // 公司名称
  deptName?: string;                     // 部门名称
  positionName?: string;                 // 职位名称
  contact?: string;                      // 联系人
  phoneRegionCode?: string;              // 电话区号
  phoneAreaCode?: string;                // 电话区域编码
  phone?: string;                        // 电话
  telphone?: string;                     // 座机
  email?: string;                        // 邮箱
  wechat?: string;                       // 微信
  nationCode?: string;                   // 国家编码
  provinceCode?: string;                 // 省份编码
  cityCode?: string;                     // 城市编码
  address?: string;                       // 地址
  website?: string;                      // 网站
  pioneeringTime?: string;               // 开拓时间（ISO 8601）
  distributeTime?: string;               // 分配时间（ISO 8601）
  belongEmployeeCode?: string;           // 归属人员工编号
  belongEmployeeName?: string | null;     // 归属人姓名
  belongEmployeeDept?: string | null;     // 归属人部门
  status?: number;                        // 线索状态（数字：1-有效等）
  remark?: string;                       // 备注
  createdUser?: string;                  // 创建人
  createdTime?: string;                  // 创建时间（ISO 8601）
  updatedUser?: string;                  // 更新人
  updatedTime?: string;                   // 更新时间（ISO 8601）
  lastBelongEmployeeCode?: string;       // 最后归属人员工编号
  lastBelongEmployeeName?: string | null; // 最后归属人姓名
  lastBelongEmployeeDeptName?: string | null; // 最后归属部门名称
  cardFiles?: unknown[];                 // 名片文件列表
  [key: string]: unknown;
}

/**
 * 个人线索查询参数
 */
export interface CluePersonalQuery {
  pageNum?: number;
  pageSize?: number;
  [key: string]: unknown;
}

/**
 * 个人线索信息（根据实际 API 响应定义）
 */
export interface CluePersonal {
  id: string;                            // 线索ID
  sourceId?: string;                     // 来源ID
  brandName?: string;                    // 品牌名称
  activityCode?: string;                 // 活动编码
  activityName?: string;                 // 活动名称
  brandNationCode?: string;              // 品牌国家编码
  referrerCode?: string;                 // 介绍人编码
  referrer?: string | null;              // 介绍人
  companyName?: string;                  // 公司名称
  deptName?: string;                     // 部门名称
  positionName?: string;                 // 职位名称
  contact?: string;                      // 联系人
  phoneRegionCode?: string;               // 电话区号
  phoneAreaCode?: string;                // 电话区域编码
  phone?: string;                        // 电话
  telphone?: string;                     // 座机
  email?: string;                        // 邮箱
  wechat?: string;                       // 微信
  nationCode?: string;                   // 国家编码
  provinceCode?: string;                 // 省份编码
  cityCode?: string;                     // 城市编码
  address?: string;                      // 地址
  website?: string;                      // 网站
  pioneeringTime?: string;               // 开拓时间（ISO 8601）
  distributeTime?: string;               // 分配时间（ISO 8601）
  belongEmployeeCode?: string;           // 归属人员工编号
  belongEmployeeName?: string;           // 归属人姓名
  belongEmployeeDept?: string;           // 归属人部门
  status?: number;                       // 线索状态（数字）
  remark?: string;                       // 备注
  createdUser?: string;                  // 创建人
  createdTime?: string;                  // 创建时间（ISO 8601）
  updatedUser?: string;                  // 更新人
  updatedTime?: string;                  // 更新时间（ISO 8601）
  lastBelongEmployeeCode?: string;       // 最后归属人员工编号
  lastBelongEmployeeName?: string | null; // 最后归属人姓名
  lastBelongEmployeeDeptName?: string | null; // 最后归属部门名称
  cardFiles?: unknown[];                 // 名片文件列表
  [key: string]: unknown;
}

/**
 * 联系人信息
 */
export interface Contact {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  [key: string]: unknown;
}

/**
 * 归属人信息
 */
export interface BelongEmployee {
  id: string;
  code: string; // 员工编号
  name: string; // 员工姓名
  organizationId?: string; // 组织ID
  organizationName?: string; // 组织名称
  organizationPath?: string; // 组织路径
  email?: string; // 邮箱
  phone?: string; // 电话
  phoneAreaCode?: string | null; // 电话区号
  status?: number | null; // 状态
  [key: string]: unknown;
}

/**
 * 国家选项（扩展 common.ts 中的 CountryOption）
 */
export interface CountryOptionDetail {
  id: string;
  countryCode: string;                    // 国家代码
  alpha3Code?: string;                    // 三位字母代码
  numericCode?: string;                   // 数字代码
  telephoneAreaCode?: string;             // 电话区号
  text: string;                           // 国家名称
  fullName?: string;                      // 全名
  currency?: string;                      // 币种
  createTime?: string;
  updateTime?: string;
  createdBy?: string;
  modifiedBy?: string;
  isArchived?: boolean;
  isDeleted?: string;
  mapManufacturers?: string;
  localLanguage?: string;
  businessScenarioList?: string[];
  [key: string]: unknown;
}

/**
 * 线索公海创建/更新请求参数
 */
export interface ClueOceanFormData {
  id?: string; // 线索ID（更新时必填）
  sourceId?: string; // 来源ID
  brandName?: string; // 品牌名称
  activityCode?: string; // 活动编码
  activityName?: string; // 活动名称
  brandNationCode?: string; // 品牌国家编码
  referrerCode?: string; // 介绍人编码
  referrer?: string | null; // 介绍人
  companyName?: string; // 公司名称
  deptName?: string; // 部门名称
  positionName?: string; // 职位名称
  contact?: string; // 联系人
  contactId?: string; // 联系人ID
  phoneRegionCode?: string; // 电话区号
  phoneAreaCode?: string; // 电话区域编码
  phone?: string; // 电话
  telphone?: string; // 座机
  email?: string; // 邮箱
  wechat?: string; // 微信
  nationCode?: string; // 国家编码
  provinceCode?: string; // 省份编码
  cityCode?: string; // 城市编码
  address?: string; // 地址
  website?: string; // 网站
  pioneeringTime?: string; // 开拓时间（ISO 8601）
  belongEmployeeCode?: string; // 归属人员工编号
  belongEmployeeDept?: string; // 归属人部门
  status?: number; // 线索状态（数字类型：1-有效等）
  remark?: string; // 备注
  cardFiles?: unknown[]; // 名片文件列表
  [key: string]: unknown;
}

/**
 * 线索相关 API
 */
export const clueApi = {
  /**
   * 查询线索来源列表
   * POST /sales-bridge/web/source/clue/pageList
   * @param query - 查询参数
   * @returns 线索来源分页列表
   */
  queryClueOriginList: async (query: ClueOriginQuery): Promise<PaginationResponse<ClueOrigin>> => {
    const response = (await post('/sales-bridge/web/source/clue/pageList', query)) as {
      pageNum: number;
      pageSize: number;
      total: number | string;
      pageCount: number;
      data: ClueOrigin[];
    };

    // 处理日期时间字段
    const processedData = (response.data || []).map(item =>
      processDateTimeFields(item, ['createdTime', 'updatedTime']),
    );

    return {
      list: processedData,
      total:
        typeof response.total === 'string' ? parseInt(response.total, 10) : response.total || 0,
      pageNum: response.pageNum || query.pageNum || 1,
      pageSize: response.pageSize || query.pageSize || 10,
      pages: response.pageCount,
    };
  },

  /**
   * 查询线索公海列表
   * POST /sales-bridge/web/public/clue/listPage
   * @param query - 查询参数
   * @returns 线索公海分页列表
   */
  queryClueOceanList: async (query: ClueOceanQuery): Promise<PaginationResponse<ClueOcean>> => {
    const response = (await post('/sales-bridge/web/public/clue/listPage', query)) as {
      pageNum: number;
      pageSize: number;
      total: number | string;
      pageCount: number;
      data: ClueOcean[];
    };

    // 处理日期字段：标准化 estimatedStartDate 和 estimatedEndDate
    const processedData = (response.data || []).map(item =>
      processDateTimeFields(item, [
        'pioneeringTime',
        'distributeTime',
        'createdTime',
        'updatedTime',
      ]),
    );

    return {
      list: processedData,
      total:
        typeof response.total === 'string' ? parseInt(response.total, 10) : response.total || 0,
      pageNum: response.pageNum || query.pageNum || 1,
      pageSize: response.pageSize || query.pageSize || 20,
      pages: response.pageCount,
    };

    // // 处理响应格式：{ code: "000", msg: "ok", data: { pageNum, pageSize, total, pageCount, data: [] } }
    // if (response && 'data' in response && response.data) {
    //   const pageData = response.data;
    //   const list = pageData.data || [];

    //   // 处理日期时间字段：标准化 pioneeringTime, distributeTime, createdTime, updatedTime
    //   const processedList = list.map(item =>
    //     processDateTimeFields(item, [
    //       'pioneeringTime',
    //       'distributeTime',
    //       'createdTime',
    //       'updatedTime',
    //     ]),
    //   );

    //   return {
    //     list: processedList,
    //     total:
    //       typeof pageData.total === 'string' ? parseInt(pageData.total, 10) : pageData.total || 0,
    //     pageNum: pageData.pageNum || query.pageNum || 1,
    //     pageSize: pageData.pageSize || query.pageSize || 10,
    //     pages: pageData.pageCount,
    //   };
    // }

    // // 默认返回空数据
    // return {
    //   list: [],
    //   total: 0,
    //   pageNum: query.pageNum || 1,
    //   pageSize: query.pageSize || 10,
    // };

    // // 处理日期字段：标准化 estimatedStartDate 和 estimatedEndDate
    // const processedData = (response.data || []).map(item =>
    //   processDateFields(item, ['estimatedStartDate', 'estimatedEndDate']),
    // );

    // return {
    //   data: processedData,
    //   total: response.total || 0,
    //   pageNum: response.pageNum || query.pageNum || 1,
    //   pageSize: response.pageSize || query.pageSize || 20,
    //   pageCount: response.pageCount,
    // };
  },

  /**
   * 查询个人线索列表（线索池）
   * POST /sales-bridge/web/personal/clue/listPage
   * @param query - 查询参数
   * @returns 个人线索分页列表
   */
  queryCluePersonalList: async (
    query: CluePersonalQuery,
  ): Promise<PaginationResponse<CluePersonal>> => {
    const response = (await post('/sales-bridge/web/personal/clue/listPage', query)) as
      | PaginationResponse<CluePersonal>
      | {
          data: CluePersonal[];
          total: number | string;
          pageNum: number;
          pageSize: number;
          pageCount?: number;
        };

    // 如果后端返回的是 data 字段而不是 list，进行转换
    if (response && 'data' in response && !('list' in response)) {
      return {
        list: response.data,
        total: typeof response.total === 'string' ? parseInt(response.total, 10) : response.total,
        pageNum: response.pageNum,
        pageSize: response.pageSize,
        pages: response.pageCount,
      };
    }

    return response as PaginationResponse<CluePersonal>;
  },

  /**
   * 获取线索公海详情
   * GET /sales-bridge/web/public/clue/detail
   * @param id - 线索ID
   * @returns 线索公海详情
   */
  getClueOceanDetail: (
    id: string,
  ): Promise<{
    code: string;
    msg: string;
    data: ClueOcean;
  }> => get('/sales-bridge/web/public/clue/detail', { params: { id } }),

  /**
   * 获取个人线索详情
   * GET /sales-bridge/web/personal/clue/detail
   * @param id - 线索ID
   * @returns 个人线索详情
   */
  getCluePersonalDetail: (clueId: string): Promise<CluePersonal> =>
    get('/sales-bridge/web/personal/clue/getDetail', { params: { clueId } }),

  /**
   * 创建线索公海
   * POST /sales-bridge/web/public/clue/create
   * @param data - 线索公海数据
   * @returns 创建结果
   */
  createClueOcean: (
    data: ClueOceanFormData,
  ): Promise<{
    code: string;
    msg: string;
    data?: { id: string };
  }> => post('/sales-bridge/web/public/clue/create', data),

  /**
   * 更新线索公海
   * POST /sales-bridge/web/public/clue/update
   * @param data - 线索公海数据（必须包含 id）
   * @returns 更新结果
   */
  updateClueOcean: (
    data: ClueOceanFormData & { id: string },
  ): Promise<{
    code: string;
    msg: string;
  }> => post('/sales-bridge/web/public/clue/update', data),

  /**
   * 创建线索来源
   * POST /sales-bridge/web/clue/origin/create
   * @param data - 线索来源数据
   * @returns 创建结果
   */
  createClueOrigin: (data: ClueOriginFormData): Promise<any> =>
    post('/sales-bridge/web/source/clue/insert', data),

  /**
   * 更新线索来源
   * POST /sales-bridge/web/clue/origin/update
   * @param data - 线索来源数据（必须包含 id）
   * @returns 更新结果
   */
  updateClueOrigin: (
    data: ClueOriginFormData & { id: string },
  ): Promise<{
    code: string;
    msg: string;
  }> => post('/sales-bridge/web/source/clue/update', data),

  /**
   * 创建个人线索
   * POST /sales-bridge/web/personal/clue/addClue
   * @param data - 个人线索数据
   * @returns 创建结果
   */
  createCluePersonal: (data: ClueOceanFormData): Promise<any> =>
    post('/sales-bridge/web/personal/clue/addClue', data),

  /**
   * 更新个人线索
   * POST /sales-bridge/web/personal/clue/updateClue
   * @param data - 个人线索数据（必须包含 id）
   * @returns 更新结果
   */
  updateCluePersonal: (
    data: ClueOceanFormData & { id: string },
  ): Promise<{
    code: string;
    msg: string;
  }> => post('/sales-bridge/web/personal/clue/updateClue', data),

  /**
   * 获取联系人列表
   * GET /sales-bridge/web/personal/clue/listContact
   * @returns 联系人列表
   */
  listContact: (): Promise<{
    code: string;
    msg: string;
    data: Contact[];
  }> => get('/sales-bridge/web/personal/clue/listContact'),

  /**
   * 获取归属人列表
   * GET /sales-bridge/web/personal/clue/listBelongEmployee
   * @returns 归属人列表
   */
  listBelongEmployee: (): Promise<BelongEmployee[]> =>
    get('/sales-bridge/web/personal/clue/listBelongEmployee'),

  /**
   * 获取线索来源列表（用于下拉选择）
   * POST /sales-bridge/web/source/clue/list
   * @param data - 查询参数（传 {"status":1} 获取有效线索来源）
   * @returns 线索来源列表
   */
  listClueSource: (data?: { status?: number }): Promise<ClueOrigin[]> =>
    post('/sales-bridge/web/source/clue/list', data || { status: 1 }),
};
