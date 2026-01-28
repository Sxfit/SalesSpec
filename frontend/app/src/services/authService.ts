/**
 * 认证服务
 * 提供用户登录、验证等认证相关功能
 */

import axios, { AxiosError } from 'axios';
import Config from 'react-native-config';
import { setHttpHeader } from '../api/client';
import { HEADER_KEYS } from '../constants/config';
import { logger } from '../utils';
import { STORAGE_KEYS, userMmkvStorage } from '../utils/mmkv';
import { getLoginHeaders, saveAuthToken, saveCorporationId, setUserInfoHeaders } from '../utils/requestHeaders';

/**
 * 认证服务常量
 */
const AUTH_CONSTANTS = {
  SUCCESS_CODE: '000',
  ERROR_CODE_UNAUTHORIZED: '401',
  ERROR_CODE_SERVER: '500',
} as const;

/**
 * 验证响应是否成功
 */
function isSuccessResponse(code: string): boolean {
  return code === AUTH_CONSTANTS.SUCCESS_CODE;
}

/**
 * 员工信息接口
 */
export interface Employee {
  id: string;
  code: string;
  name?: string;
  nickName?: string;
  email?: string;
  organizationId: string;
  corporationId: string;
  accountId?: string;
  createTime?: string;
  modifyTime?: string;
  isDeleted?: number;
  isArchived?: boolean;
  modifiedBy?: string;
  createdBy?: string;
  organizationPath?: string;
  type?: number;
  phone?: string;
  entryDate?: string;
  language?: string;
  status?: number;
  avatar?: string;
  allowPinCode?: number;
  pinCode?: string;
  password?: string;
  loginIp?: string;
  loginDate?: string;
  phoneAreaCode?: string;
  corporationName?: string;
  adminAutoAdd?: boolean;
  description?: string;
}

/**
 * 验证响应接口
 */
interface ValidateResponse {
  code: string;
  msg?: string;
  data?: {
    employeeList?: Employee[];
    verifyCode?: string;
    accountId?: string;
  };
}

/**
 * 登录响应接口
 */
interface LoginResponse {
  code: string;
  msg?: string;
  data?: {
    token?: string;
    accessToken?: string;
    access_token?: string;
  };
}

/**
 * 验证数据接口
 */
interface ValidateData {
  employeeList: Employee[];
  verifyCode: string;
  accountId?: string;
}

/**
 * 获取登录服务 URL
 */
function getLoginUrl(): string {
  const baseUrl = Config.BASE_SERVER || '';
  if (!baseUrl) {
    throw new AuthError('服务器地址未配置');
  }
  return `${baseUrl}/vulcan`;
}

/**
 * 认证错误类
 */
class AuthError extends Error {
  public readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    
    // 确保正确的原型链
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

/**
 * 处理 Axios 错误并转换为 AuthError
 */
function handleAxiosError(error: unknown, defaultMessage: string): AuthError {
  if (error instanceof AuthError) {
    return error;
  }
  
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (axiosError.response) {
      return new AuthError(
        `${defaultMessage} (${axiosError.response.status})`,
        String(axiosError.response.status),
      );
    }
    
    if (axiosError.request) {
      return new AuthError('网络连接失败，请检查网络设置');
    }
  }
  
  return new AuthError(
    error instanceof Error ? error.message : defaultMessage,
  );
}

/**
 * 验证邮箱和密码
 * @param email - 用户邮箱
 * @param password - 用户密码
 * @returns 验证数据（包含员工列表、验证码等）
 * @throws {AuthError} 验证失败时抛出错误
 */
async function validateEmailAndPassword(
  email: string,
  password: string,
): Promise<ValidateData> {
  try {
    const loginUrl = getLoginUrl();
    const headers = getLoginHeaders();

    const response = await axios.post<ValidateResponse>(
      `${loginUrl}/login/validEmailAndPassword`,
      { email, password },
      { headers },
    );

    const responseData = response.data;
    
    // 检查响应状态
    if (!responseData || !isSuccessResponse(responseData.code)) {
      throw new AuthError(
        responseData?.msg || '登录失败，请检查账号密码',
        responseData?.code,
      );
    }

    // 检查响应数据
    if (!responseData.data) {
      throw new AuthError('验证返回数据为空');
    }

    const { employeeList, verifyCode, accountId } = responseData.data;

    // 验证员工列表
    if (!employeeList || !Array.isArray(employeeList) || employeeList.length === 0) {
      throw new AuthError('未找到员工信息，请重试');
    }

    // 验证必要字段
    if (!verifyCode) {
      throw new AuthError('验证码缺失，请重试');
    }

    return { 
      employeeList, 
      verifyCode, 
      accountId, 
    };
  } catch (error) {
    throw handleAxiosError(error, '验证失败，请稍后重试');
  }
}

/**
 * 使用验证码登录获取 token
 * @param code - 员工编码
 * @param id - 员工ID
 * @param corporationId - 企业ID
 * @param verifyCode - 验证码
 * @param email - 邮箱
 * @returns 登录 token
 * @throws {AuthError} 登录失败时抛出错误
 */
async function loginWithEmail(
  code: string,
  id: string,
  corporationId: string,
  verifyCode: string,
  email: string,
): Promise<string> {
  try {
    const loginUrl = getLoginUrl();
    const headers = getLoginHeaders();

    const response = await axios.post<LoginResponse>(
      `${loginUrl}/login/email`,
      { code, id, corporationId, verifyCode, email },
      { headers },
    );

    //  获取登录凭证,根据返回的信息，缓存值，设置请求头
//     {
//     "code": "000",
//     "msg": "ok",
//     "data": {
//         "employeeId": "300083",
//         "employeeCode": "pengqiang",
//         "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJsb2dpblR5cGUiOiJsb2dpbiIsImxvZ2luSWQiOiJwZW5ncWlhbmciLCJyblN0ciI6IjR3VFpkbkNPWmRIVG5MaEVnWmxkVTNOTmhMMm15SjF4IiwidXNlck5hbWUiOiLlva3lvLoifQ.lH30weBNioua5ue_4EkPgmlZ-NcsH6vtRWDBsrfb6FI",
//         "employeeName": "彭强",
//         "corporationId": "60000851",
//         "employeeSwitchView": {
//             "corporationId": "60000851",
//             "orgId": "1910636243561173001",
//             "orgType": 0,
//             "businessId": "1910636243561173001"
//         },
//         "accountId": "300080",
//         "corporationInfo": {
//             "corporationId": "60000851",
//             "id": "60000851",
//             "isDeleted": 0,
//             "isArchived": false,
//             "name": "RESTO-test-0411",
//             "code": "RESTO-test-0411",
//             "identifying": "",
//             "contacts": "RESTO-test-0411",
//             "contactsEmail": "199893211@qq.com",
//             "contactsPhone": "13426414320",
//             "locationType": 1,
//             "serviceType": "1",
//             "industry": "0",
//             "qualifications": "qualifications",
//             "currency": "CNY",
//             "loginAccountType": 1,
//             "contactsPhoneAreaCode": "86",
//             "contactsPhoneRegion": "CN",
//             "supportedLanguages": [
//                 "zh_CN",
//                 "en_US"
//             ],
//             "address": "{\"countryOrRegion\":\"CN\"}",
//             "currencySymbol": "¥",
//             "timeZone": "PRC",
//             "languageCode": "zh_CN",
//             "dateFormat": "YYYY/MM/DD",
//             "timeFormat": "HH:mm:ss",
//             "thousandSeparator": "####.##",
//             "taxRateSts": "1",
//             "teantScheme": 0,
//             "fiskaly": false,
//             "storeIdList": [],
//             "supportedCurrencyList": [
//                 "CNY,¥,2,2"
//             ],
//             "internationalSystemOfUnits": "2",
//             "displayUnit": "2",
//             "supportedCountryList": [
//                 "CN",
//                 "US"
//             ],
//             "contactsPhoneInfo": {
//                 "phone": "13426414320",
//                 "phoneAreaCode": "86"
//             },
//             "balanceInvoicingMethod": "",
//             "numberFormat": "####.##",
//             "employeeMode": 3,
//             "pinCodeFormat": "6",
//             "accountPhone": "",
//             "accountPhoneAreaCode": "",
//             "accountPhoneRegion": "",
//             "accountEmail": "199893211@qq.com"
//         }
//     }
// }

    const responseData = response.data;
    
    // 检查响应状态
    if (!responseData || !isSuccessResponse(responseData.code)) {
      throw new AuthError(
        responseData?.msg || '获取登录凭证失败',
        responseData?.code,
      );
    }

    // 提取 token（支持多种字段名）
    const loginData = responseData.data || responseData;
    const token =
      (loginData as LoginResponse['data'])?.token || 
      (loginData as LoginResponse['data'])?.accessToken || 
      (loginData as LoginResponse['data'])?.access_token;

    if (!token || typeof token !== 'string') {
      throw new AuthError('未获取到有效的登录凭证');
    }

    // 保存 employeeSwitchView 信息（用于设置请求头）
    const employeeSwitchView = (loginData as any)?.employeeSwitchView;
    if (employeeSwitchView) {
      // 保存 orgType（可能是数字或字符串）
      const orgType = employeeSwitchView.orgType;
      if (orgType !== undefined && orgType !== null) {
        userMmkvStorage.setString(STORAGE_KEYS.ORGANIZATION_TYPE, String(orgType));
      }
      
      // 保存其他字段
      if (employeeSwitchView.brandId) {
        userMmkvStorage.setString(STORAGE_KEYS.BRAND_ID, String(employeeSwitchView.brandId));
      }
      if (employeeSwitchView.businessId) {
        userMmkvStorage.setString(STORAGE_KEYS.DISTRIBUTION_ID, String(employeeSwitchView.businessId));
      }
      if (employeeSwitchView.shopId) {
        userMmkvStorage.setString(STORAGE_KEYS.SHOP_ID, String(employeeSwitchView.shopId));
      }
      if (employeeSwitchView.orgId) {
        userMmkvStorage.setString(STORAGE_KEYS.ORGANIZATION_ID, String(employeeSwitchView.orgId));
      }
      if (employeeSwitchView.corporationId) {
        userMmkvStorage.setString(STORAGE_KEYS.CORPORATION_ID, String(employeeSwitchView.corporationId));
      }

      if (employeeSwitchView.orgId) {
        // setHttpHeader(HEADER_KEYS.ORGANIZATION_ID, String(employeeSwitchView.orgId));
        userMmkvStorage.setString(STORAGE_KEYS.ORGANIZATION_ID, String(employeeSwitchView.orgId));
      }
      
      if (__DEV__) {
        logger.debug('Saved employeeSwitchView:', employeeSwitchView);
      }
    }

    return token;
  } catch (error) {
    throw handleAxiosError(error, '登录失败，请稍后重试');
  }
}

/**
 * 保存用户认证信息
 * @param token - 登录 token
 * @param employee - 员工信息
 * @throws {AuthError} 保存失败时抛出错误
 */
async function saveAuthInfo(token: string, employee: Employee): Promise<void> {
  try {
    // 保存 token 到 Keychain（安全存储）
    const isSaved = await saveAuthToken(token);
    if (!isSaved) {
      throw new AuthError('保存登录凭证失败');
    }
    
    // 设置基础 HTTP 请求头
    setHttpHeader(HEADER_KEYS.VULCAN_TOKEN, token);
    // setHttpHeader(HEADER_KEYS.ORGANIZATION_ID, employee.organizationId);
    setHttpHeader(HEADER_KEYS.CORPORATION_ID, employee.corporationId);
    
    // 根据用户信息设置条件请求头（根据 orgType 设置 Brand-Id, Distribution-Id, Shop-Id 等）
    setUserInfoHeaders();
    
    // 保存组织信息到 MMKV（快速访问）
    // saveOrganizationId(employee.organizationId);
    saveCorporationId(employee.corporationId);

    userMmkvStorage.setString(STORAGE_KEYS.USER_NAME, employee.name || '');
    userMmkvStorage.setString(STORAGE_KEYS.USER_CODE, employee.code || '');
    userMmkvStorage.setString(
      STORAGE_KEYS.USER_CORPORATION_NAME,
      employee.corporationName || '',
    );
  } catch (error) {
    throw new AuthError(
      error instanceof Error ? error.message : '保存认证信息失败',
    );
  }
}

/**
 * 登录服务
 * 完整的登录流程：验证 -> 获取 token -> 保存信息
 * @param email - 用户邮箱
 * @param password - 用户密码
 * @throws {AuthError} 登录过程中的错误
 */
export async function login(email: string, password: string): Promise<void> {
  // 参数验证
  if (!email || !email.trim()) {
    throw new AuthError('请输入邮箱地址');
  }
  
  if (!password || !password.trim()) {
    throw new AuthError('请输入密码');
  }

  try {
    // 第一步：验证邮箱和密码
    const validateData = await validateEmailAndPassword(email.trim(), password);

    const { employeeList, verifyCode } = validateData;

    // 获取第一个员工信息（通常只有一个）
    const employee = employeeList[0];

    // 检查必要字段
    if (!employee.code || !employee.id || !employee.corporationId) {
      throw new AuthError('员工信息不完整，请重试');
    }

    // 第二步：获取 token
    const token = await loginWithEmail(
      employee.code,
      employee.id,
      employee.corporationId,
      verifyCode,
      email.trim(),
    );

    // 第三步：保存认证信息
    await saveAuthInfo(token, employee);
    
    if (__DEV__) {
      logger.debug('Login successful:', {
        employeeId: employee.id,
        organizationId: employee.organizationId,
        corporationId: employee.corporationId,
      });
    }
  } catch (error) {
    throw handleAxiosError(error, '登录失败，请稍后重试');
  }
}

/**
 * 导出认证服务
 */
export const authService = {
  login,
  validateEmailAndPassword,
  loginWithEmail,
};

/**
 * 导出类型
 */
export type { LoginResponse, ValidateData, ValidateResponse };

