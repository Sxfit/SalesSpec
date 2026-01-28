/**
 * 数据验证工具
 * 提供运行时类型验证和数据清洗功能
 * 注意：此文件使用原生实现，未依赖 Zod 库
 */

/**
 * 验证结果接口
 */
interface ValidationResult<T> {
  success: boolean;
  data?: T;
  errors?: string[];
}

/**
 * 验证器函数类型
 */
type ValidatorFn = (value: unknown) => string | null;

/**
 * 通用验证函数
 * @template T - 验证后的数据类型
 * @param value - 要验证的值
 * @param validators - 验证器函数数组
 * @param transform - 转换函数（可选）
 * @returns 验证结果
 */
export function validate<T>(
  value: unknown,
  validators: ValidatorFn[],
  transform?: (value: unknown) => T,
): ValidationResult<T> {
  const errors: string[] = [];

  // 运行所有验证器
  for (const validator of validators) {
    const error = validator(value);
    if (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    return {
      success: false,
      errors,
    };
  }

  // 应用转换函数
  const transformedValue = transform ? transform(value) : (value as T);

  return {
    success: true,
    data: transformedValue,
  };
}

/**
 * 安全解析 JSON
 * @param jsonString - JSON 字符串
 * @returns 解析结果
 */
export function safeJsonParse<T>(jsonString: string): ValidationResult<T> {
  try {
    const data = JSON.parse(jsonString);
    return {
      success: true,
      data: data as T,
    };
  } catch {
    return {
      success: false,
      errors: ['Invalid JSON string'],
    };
  }
}

/**
 * 创建必填验证器
 */
export function createRequiredValidator(fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    if (value === null || value === undefined || value === '') {
      return `${fieldName} is required`;
    }
    return null;
  };
}

/**
 * 创建邮箱验证器
 */
export function createEmailValidator(): ValidatorFn {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return (value: unknown) => {
    if (typeof value === 'string' && !emailRegex.test(value)) {
      return 'Invalid email address';
    }
    return null;
  };
}

/**
 * 创建手机号验证器（中国大陆）
 */
export function createPhoneValidator(): ValidatorFn {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return (value: unknown) => {
    if (typeof value === 'string' && !phoneRegex.test(value)) {
      return 'Invalid Chinese mobile phone number';
    }
    return null;
  };
}

/**
 * 创建最小长度验证器
 */
export function createMinLengthValidator(minLength: number, fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    if (typeof value === 'string' && value.length < minLength) {
      return `${fieldName} must be at least ${minLength} characters`;
    }
    return null;
  };
}

/**
 * 创建最大长度验证器
 */
export function createMaxLengthValidator(maxLength: number, fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    if (typeof value === 'string' && value.length > maxLength) {
      return `${fieldName} must be at most ${maxLength} characters`;
    }
    return null;
  };
}

/**
 * 创建数值范围验证器
 */
export function createRangeValidator(min: number, max: number, fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    if (isNaN(num) || num < min || num > max) {
      return `${fieldName} must be between ${min} and ${max}`;
    }
    return null;
  };
}

/**
 * 创建枚举验证器
 */
export function createEnumValidator<T>(allowedValues: T[], fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    if (!allowedValues.includes(value as T)) {
      return `${fieldName} must be one of: ${allowedValues.join(', ')}`;
    }
    return null;
  };
}

/**
 * 创建 URL 验证器
 */
export function createUrlValidator(fieldName = 'URL'): ValidatorFn {
  return (value: unknown) => {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    try {
      new URL(value);
      return null;
    } catch {
      return `${fieldName} must be a valid URL`;
    }
  };
}

/**
 * 创建数字验证器
 */
export function createNumberValidator(fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    if (isNaN(num)) {
      return `${fieldName} must be a valid number`;
    }
    return null;
  };
}

/**
 * 创建整数验证器
 */
export function createIntegerValidator(fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    if (isNaN(num) || !Number.isInteger(num)) {
      return `${fieldName} must be an integer`;
    }
    return null;
  };
}

/**
 * 创建正数验证器
 */
export function createPositiveValidator(fieldName = 'Field'): ValidatorFn {
  return (value: unknown) => {
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    if (isNaN(num) || num <= 0) {
      return `${fieldName} must be a positive number`;
    }
    return null;
  };
}

/**
 * 创建日期验证器
 */
export function createDateValidator(fieldName = 'Date'): ValidatorFn {
  return (value: unknown) => {
    const date = value instanceof Date ? value : new Date(String(value));
    if (isNaN(date.getTime())) {
      return `${fieldName} must be a valid date`;
    }
    return null;
  };
}

/**
 * 创建日期范围验证器
 */
export function createDateRangeValidator(
  minDate: Date,
  maxDate: Date,
  fieldName = 'Date',
): ValidatorFn {
  return (value: unknown) => {
    const date = value instanceof Date ? value : new Date(String(value));
    if (isNaN(date.getTime())) {
      return `${fieldName} must be a valid date`;
    }
    if (date < minDate || date > maxDate) {
      return `${fieldName} must be between ${minDate.toLocaleDateString()} and ${maxDate.toLocaleDateString()}`;
    }
    return null;
  };
}

/**
 * 分页参数验证
 * @param params - 分页参数
 * @returns 验证结果
 */
interface PaginationInput {
  pageNum?: number;
  pageSize?: number;
}

export function validatePagination(params: unknown): ValidationResult<{ pageNum: number; pageSize: number }> {
  const typedParams = params as PaginationInput;
  const pageNum = typeof params === 'object' && params !== null ? typedParams.pageNum : 1;
  const pageSize = typeof params === 'object' && params !== null ? typedParams.pageSize : 20;

  return validate(
    { pageNum, pageSize },
    [
      createRangeValidator(1, 1000000, 'Page number'),
      createRangeValidator(1, 100, 'Page size'),
    ],
    (value) => {
      const typedValue = value as PaginationInput;
      return {
        pageNum: Math.max(1, Number(typedValue.pageNum)),
        pageSize: Math.min(100, Math.max(1, Number(typedValue.pageSize))),
      };
    },
  );
}

/**
 * 验证 ID
 * @param id - ID 值
 * @returns 验证结果
 */
export function validateId(id: unknown): ValidationResult<string> {
  return validate(id, [createRequiredValidator('ID')], (value) => String(value));
}

/**
 * 验证邮箱
 * @param email - 邮箱地址
 * @returns 错误信息（验证失败时）或 null（验证成功时）
 */
export function validateEmail(email: unknown): string | null {
  const validation = validate(email, [createEmailValidator()]);
  if (!validation.success && validation.errors && validation.errors.length > 0) {
    return validation.errors[0];
  }
  return null;
}

/**
 * 验证手机号
 * @param phone - 手机号
 * @returns 错误信息（验证失败时）或 null（验证成功时）
 */
export function validatePhone(phone: unknown): string | null {
  const validation = validate(phone, [createPhoneValidator()]);
  if (!validation.success && validation.errors && validation.errors.length > 0) {
    return validation.errors[0];
  }
  return null;
}

/**
 * 数据清洗工具
 */
export class DataSanitizer {
  /**
   * 清洗字符串
   */
  static sanitizeString(value: unknown): string {
    if (typeof value === 'string') {
      return value.trim();
    }
    return String(value);
  }

  /**
   * 清洗数字
   */
  static sanitizeNumber(value: unknown): number {
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  /**
   * 清洗布尔值
   */
  static sanitizeBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    if (typeof value === 'number') {
      return value !== 0;
    }
    return false;
  }

  /**
   * 清洗数组
   */
  static sanitizeArray<T>(value: unknown): T[] {
    if (Array.isArray(value)) {
      return value as T[];
    }
    return [];
  }

  /**
   * 清洗对象
   */
  static sanitizeObject<T extends Record<string, unknown>>(value: unknown): T {
    if (typeof value === 'object' && value !== null) {
      return value as T;
    }
    return {} as T;
  }
}

/**
 * 验证器构建器（支持链式调用）
 */
export class ValidatorBuilder {
  private validators: ValidatorFn[] = [];

  /**
   * 添加必填验证
   */
  required(fieldName = 'Field'): this {
    this.validators.push(createRequiredValidator(fieldName));
    return this;
  }

  /**
   * 添加邮箱验证
   */
  email(): this {
    this.validators.push(createEmailValidator());
    return this;
  }

  /**
   * 添加手机号验证
   */
  phone(): this {
    this.validators.push(createPhoneValidator());
    return this;
  }

  /**
   * 添加最小长度验证
   */
  minLength(min: number, fieldName = 'Field'): this {
    this.validators.push(createMinLengthValidator(min, fieldName));
    return this;
  }

  /**
   * 添加最大长度验证
   */
  maxLength(max: number, fieldName = 'Field'): this {
    this.validators.push(createMaxLengthValidator(max, fieldName));
    return this;
  }

  /**
   * 添加数值范围验证
   */
  range(min: number, max: number, fieldName = 'Field'): this {
    this.validators.push(createRangeValidator(min, max, fieldName));
    return this;
  }

  /**
   * 添加枚举验证
   */
  enum<T>(allowedValues: T[], fieldName = 'Field'): this {
    this.validators.push(createEnumValidator(allowedValues, fieldName));
    return this;
  }

  /**
   * 添加自定义验证器
   */
  custom(validator: ValidatorFn): this {
    this.validators.push(validator);
    return this;
  }

  /**
   * 添加正则表达式验证
   */
  pattern(regex: RegExp, errorMessage = 'Invalid format'): this {
    this.validators.push((value: unknown) => {
      if (typeof value === 'string' && !regex.test(value)) {
        return errorMessage;
      }
      return null;
    });
    return this;
  }

  /**
   * 执行验证
   */
  validate<T>(value: unknown, transform?: (value: unknown) => T): ValidationResult<T> {
    return validate(value, this.validators, transform);
  }

  /**
   * 获取验证器数组
   */
  getValidators(): ValidatorFn[] {
    return [...this.validators];
  }
}

/**
 * 创建验证器构建器
 */
export function createValidator(): ValidatorBuilder {
  return new ValidatorBuilder();
}

/**
 * 表单验证工具
 */
export class FormValidator {
  private errors: Record<string, string[]> = {};

  /**
   * 添加验证错误
   */
  addError(field: string, message: string): void {
    if (!this.errors[field]) {
      this.errors[field] = [];
    }
    this.errors[field].push(message);
  }

  /**
   * 验证字段
   */
  validateField(field: string, value: unknown, validators: ValidatorFn[] | ValidatorBuilder): boolean {
    const validatorFns = Array.isArray(validators) 
      ? validators 
      : validators.getValidators();

    for (const validator of validatorFns) {
      const error = validator(value);
      if (error) {
        this.addError(field, error);
      }
    }
    return !this.hasErrors(field);
  }

  /**
   * 批量验证多个字段
   */
  validateFields(fields: Record<string, { value: unknown; validators: ValidatorFn[] | ValidatorBuilder }>): boolean {
    Object.entries(fields).forEach(([field, { value, validators }]) => {
      this.validateField(field, value, validators);
    });
    return !this.hasErrors();
  }

  /**
   * 获取错误
   */
  getErrors(field?: string): string[] | Record<string, string[]> {
    if (field) {
      return this.errors[field] || [];
    }
    return this.errors;
  }

  /**
   * 获取第一个错误消息
   */
  getFirstError(field?: string): string | null {
    if (field) {
      const fieldErrors = this.errors[field];
      return fieldErrors && fieldErrors.length > 0 ? fieldErrors[0] : null;
    }
    
    // 获取所有字段的第一个错误
    const allFields = Object.keys(this.errors);
    if (allFields.length === 0) {
      return null;
    }
    const firstField = allFields[0];
    return this.errors[firstField][0] || null;
  }

  /**
   * 是否有错误
   */
  hasErrors(field?: string): boolean {
    if (field) {
      return !!(this.errors[field] && this.errors[field].length > 0);
    }
    return Object.keys(this.errors).length > 0;
  }

  /**
   * 清空错误
   */
  clearErrors(field?: string): void {
    if (field) {
      delete this.errors[field];
    } else {
      this.errors = {};
    }
  }
}

/**
 * 导出类型
 */
export type { ValidationResult };
