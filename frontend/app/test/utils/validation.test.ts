/**
 * 验证工具单元测试
 */

import {
  validate,
  createRequiredValidator,
  createEmailValidator,
  createPhoneValidator,
  createMinLengthValidator,
  createMaxLengthValidator,
  createRangeValidator,
  createEnumValidator,
  validateEmail,
  validatePhone,
  validateId,
  DataSanitizer,
  FormValidator,
} from '../../src/utils/validation';

describe('validate', () => {
  test('should return success for valid data', () => {
    const result = validate('test', [createRequiredValidator('Field')]);
    expect(result.success).toBe(true);
    expect(result.data).toBe('test');
  });

  test('should return error for invalid data', () => {
    const result = validate('', [createRequiredValidator('Field')]);
    expect(result.success).toBe(false);
    expect(result.errors).toContain('Field is required');
  });

  test('should apply transform function', () => {
    const result = validate('  test  ', [createRequiredValidator('Field')], (value) =>
      String(value).trim(),
    );
    expect(result.success).toBe(true);
    expect(result.data).toBe('test');
  });

  test('should collect multiple errors', () => {
    const result = validate('abc', [
      createMinLengthValidator(10, 'Password'),
    ]);
    expect(result.success).toBe(false);
    expect(result.errors?.length).toBeGreaterThan(0);
  });
});

describe('Validators', () => {
  describe('createRequiredValidator', () => {
    test('should pass for non-empty value', () => {
      const validator = createRequiredValidator('Field');
      expect(validator('test')).toBeNull();
    });

    test('should fail for empty string', () => {
      const validator = createRequiredValidator('Field');
      expect(validator('')).toBe('Field is required');
    });

    test('should fail for null', () => {
      const validator = createRequiredValidator('Field');
      expect(validator(null)).toBe('Field is required');
    });

    test('should fail for undefined', () => {
      const validator = createRequiredValidator('Field');
      expect(validator(undefined)).toBe('Field is required');
    });
  });

  describe('createEmailValidator', () => {
    test('should pass for valid email', () => {
      const validator = createEmailValidator();
      expect(validator('test@example.com')).toBeNull();
    });

    test('should fail for invalid email', () => {
      const validator = createEmailValidator();
      expect(validator('invalid-email')).toBe('Invalid email address');
    });
  });

  describe('createPhoneValidator', () => {
    test('should pass for valid Chinese phone number', () => {
      const validator = createPhoneValidator();
      expect(validator('13812345678')).toBeNull();
    });

    test('should fail for invalid phone number', () => {
      const validator = createPhoneValidator();
      expect(validator('123')).toBe('Invalid Chinese mobile phone number');
    });
  });

  describe('createMinLengthValidator', () => {
    test('should pass for string longer than min length', () => {
      const validator = createMinLengthValidator(5, 'Field');
      expect(validator('hello')).toBeNull();
    });

    test('should fail for string shorter than min length', () => {
      const validator = createMinLengthValidator(5, 'Field');
      expect(validator('hi')).toBe('Field must be at least 5 characters');
    });
  });

  describe('createMaxLengthValidator', () => {
    test('should pass for string shorter than max length', () => {
      const validator = createMaxLengthValidator(10, 'Field');
      expect(validator('hello')).toBeNull();
    });

    test('should fail for string longer than max length', () => {
      const validator = createMaxLengthValidator(5, 'Field');
      expect(validator('hello world')).toBe('Field must be at most 5 characters');
    });
  });

  describe('createRangeValidator', () => {
    test('should pass for value in range', () => {
      const validator = createRangeValidator(1, 10, 'Field');
      expect(validator(5)).toBeNull();
    });

    test('should fail for value below range', () => {
      const validator = createRangeValidator(1, 10, 'Field');
      expect(validator(0)).toBe('Field must be between 1 and 10');
    });

    test('should fail for value above range', () => {
      const validator = createRangeValidator(1, 10, 'Field');
      expect(validator(15)).toBe('Field must be between 1 and 10');
    });
  });

  describe('createEnumValidator', () => {
    test('should pass for valid enum value', () => {
      const validator = createEnumValidator(['a', 'b', 'c'], 'Field');
      expect(validator('b')).toBeNull();
    });

    test('should fail for invalid enum value', () => {
      const validator = createEnumValidator(['a', 'b', 'c'], 'Field');
      expect(validator('d')).toBe('Field must be one of: a, b, c');
    });
  });
});

describe('validateEmail', () => {
  test('should validate email correctly', () => {
    const result = validateEmail('test@example.com');
    expect(result).toBeNull();
  });

  test('should fail for invalid email', () => {
    const result = validateEmail('invalid-email');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });
});

describe('validatePhone', () => {
  test('should validate phone correctly', () => {
    const result = validatePhone('13812345678');
    expect(result).toBeNull();
  });

  test('should fail for invalid phone', () => {
    const result = validatePhone('123');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });
});

describe('validateId', () => {
  test('should validate ID correctly', () => {
    const result = validateId('12345');
    expect(result.success).toBe(true);
  });

  test('should fail for empty ID', () => {
    const result = validateId('');
    expect(result.success).toBe(false);
  });
});

describe('DataSanitizer', () => {
  describe('sanitizeString', () => {
    test('should trim string', () => {
      expect(DataSanitizer.sanitizeString('  test  ')).toBe('test');
    });

    test('should convert non-string to string', () => {
      expect(DataSanitizer.sanitizeString(123)).toBe('123');
    });
  });

  describe('sanitizeNumber', () => {
    test('should return number as-is', () => {
      expect(DataSanitizer.sanitizeNumber(123)).toBe(123);
    });

    test('should parse string number', () => {
      expect(DataSanitizer.sanitizeNumber('123')).toBe(123);
    });

    test('should return 0 for invalid string', () => {
      expect(DataSanitizer.sanitizeNumber('abc')).toBe(0);
    });
  });

  describe('sanitizeBoolean', () => {
    test('should return boolean as-is', () => {
      expect(DataSanitizer.sanitizeBoolean(true)).toBe(true);
    });

    test('should convert string to boolean', () => {
      expect(DataSanitizer.sanitizeBoolean('true')).toBe(true);
      expect(DataSanitizer.sanitizeBoolean('false')).toBe(false);
    });

    test('should convert number to boolean', () => {
      expect(DataSanitizer.sanitizeBoolean(1)).toBe(true);
      expect(DataSanitizer.sanitizeBoolean(0)).toBe(false);
    });
  });

  describe('sanitizeArray', () => {
    test('should return array as-is', () => {
      expect(DataSanitizer.sanitizeArray([1, 2, 3])).toEqual([1, 2, 3]);
    });

    test('should return empty array for non-array', () => {
      expect(DataSanitizer.sanitizeArray('test')).toEqual([]);
    });
  });

  describe('sanitizeObject', () => {
    test('should return object as-is', () => {
      const obj = { a: 1 };
      expect(DataSanitizer.sanitizeObject(obj)).toEqual(obj);
    });

    test('should return empty object for non-object', () => {
      expect(DataSanitizer.sanitizeObject('test')).toEqual({});
    });
  });
});

describe('FormValidator', () => {
  let validator: FormValidator;

  beforeEach(() => {
    validator = new FormValidator();
  });

  test('should add errors', () => {
    validator.addError('field1', 'Error 1');
    validator.addError('field1', 'Error 2');
    const errors = validator.getErrors('field1');
    expect(errors).toContain('Error 1');
    expect(errors).toContain('Error 2');
  });

  test('should validate field', () => {
    const result = validator.validateField('email', 'invalid', [createEmailValidator()]);
    expect(result).toBe(false);
    expect(validator.hasErrors('email')).toBe(true);
  });

  test('should get all errors', () => {
    validator.addError('field1', 'Error 1');
    validator.addError('field2', 'Error 2');
    const errors = validator.getErrors();
    expect(errors).toHaveProperty('field1');
    expect(errors).toHaveProperty('field2');
  });

  test('should clear errors', () => {
    validator.addError('field1', 'Error 1');
    validator.clearErrors();
    expect(validator.hasErrors()).toBe(false);
  });
});
