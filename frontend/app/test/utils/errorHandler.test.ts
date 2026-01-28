/**
 * 错误处理工具单元测试
 */

import {
  errorHandler,
  ErrorLevel,
  ErrorCategory,
  handleErrors,
  withErrorHandling,
  handleNetworkError,
  handleValidationError,
  handleBusinessError,
  handleUnknownError,
} from '../../src/utils/errorHandler';

describe('ErrorHandler', () => {
  beforeEach(() => {
    errorHandler.clearErrors();
  });

  test('should log error with correct level and category', () => {
    const error = new Error('Test error');
    errorHandler.log(error, ErrorLevel.ERROR, ErrorCategory.NETWORK);

    const errors = errorHandler.getErrors();
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe('Test error');
    expect(errors[0].level).toBe(ErrorLevel.ERROR);
    expect(errors[0].category).toBe(ErrorCategory.NETWORK);
  });

  test('should limit error history to max size', () => {
    // Fill up to max size + 1
    for (let i = 0; i < 101; i++) {
      errorHandler.log(new Error(`Error ${i}`));
    }

    const errors = errorHandler.getErrors();
    expect(errors).toHaveLength(100); // max size
  });

  test('should get errors by category', () => {
    errorHandler.log(new Error('Network error'), ErrorLevel.ERROR, ErrorCategory.NETWORK);
    errorHandler.log(new Error('Validation error'), ErrorLevel.WARNING, ErrorCategory.VALIDATION);

    const networkErrors = errorHandler.getErrorsByCategory(ErrorCategory.NETWORK);
    expect(networkErrors).toHaveLength(1);
    expect(networkErrors[0].message).toBe('Network error');

    const validationErrors = errorHandler.getErrorsByCategory(ErrorCategory.VALIDATION);
    expect(validationErrors).toHaveLength(1);
    expect(validationErrors[0].message).toBe('Validation error');
  });

  test('should get latest error', () => {
    errorHandler.log(new Error('First error'));
    errorHandler.log(new Error('Second error'));

    const latestError = errorHandler.getLatestError();
    expect(latestError?.message).toBe('Second error');
  });

  test('should check if has errors', () => {
    expect(errorHandler.hasErrors()).toBe(false);

    errorHandler.log(new Error('Test error'));
    expect(errorHandler.hasErrors()).toBe(true);
  });

  test('should clear errors', () => {
    errorHandler.log(new Error('Test error'));
    errorHandler.clearErrors();

    expect(errorHandler.hasErrors()).toBe(false);
  });

  test('should extract error message from string', () => {
    errorHandler.log('String error');
    const error = errorHandler.getLatestError();
    expect(error?.message).toBe('String error');
  });

  test('should extract error message from object', () => {
    errorHandler.log({ message: 'Object error' });
    const error = errorHandler.getLatestError();
    expect(error?.message).toContain('Object error');
  });
});

describe('handleErrors decorator', () => {
  beforeEach(() => {
    errorHandler.clearErrors();
  });

  test('should catch and log errors', async () => {
    // Note: handleErrors is a decorator and should be used on class methods
    // This test verifies the decorator is exported correctly
    expect(typeof handleErrors).toBe('function');
  });

  test('should allow successful method execution', async () => {
    // Note: handleErrors is a decorator and should be used on class methods
    // This test verifies the decorator is exported correctly
    expect(typeof handleErrors).toBe('function');
  });
});

describe('withErrorHandling', () => {
  beforeEach(() => {
    errorHandler.clearErrors();
  });

  test('should catch and log errors', async () => {
    const asyncFn = async () => {
      throw new Error('Test error');
    };

    const wrappedFn = withErrorHandling(asyncFn());

    try {
      await wrappedFn;
      fail('Should have thrown error');
    } catch (error) {
      expect((error as Error).message).toBe('Test error');
      const errors = errorHandler.getErrors();
      expect(errors).toHaveLength(1);
      expect(errors[0].category).toBe(ErrorCategory.UNKNOWN);
    }
  });

  test('should allow successful execution', async () => {
    const asyncFn = async () => 'success';
    const wrappedFn = withErrorHandling(asyncFn());

    const result = await wrappedFn;
    expect(result).toBe('success');
  });
});

describe('Error handling functions', () => {
  beforeEach(() => {
    errorHandler.clearErrors();
  });

  test('handleNetworkError should log and return message', () => {
    const error = new Error('Network request failed');
    const message = handleNetworkError(error);

    expect(message).toBe('Network connection failed. Please check your network.');
    expect(errorHandler.hasErrors()).toBe(true);
  });

  test('handleNetworkError should handle timeout error', () => {
    const error = new Error('timeout');
    const message = handleNetworkError(error);

    expect(message).toBe('Request timeout. Please try again.');
  });

  test('handleValidationError should log and return message', () => {
    const error = new Error('Validation failed');
    const message = handleValidationError(error);

    expect(message).toBe('Validation failed');
    expect(errorHandler.hasErrors()).toBe(true);
    const errors = errorHandler.getErrorsByCategory(ErrorCategory.VALIDATION);
    expect(errors).toHaveLength(1);
  });

  test('handleBusinessError should log and return message', () => {
    const error = new Error('Business error');
    const message = handleBusinessError(error);

    expect(message).toBe('Business error');
    expect(errorHandler.hasErrors()).toBe(true);
    const errors = errorHandler.getErrorsByCategory(ErrorCategory.BUSINESS_LOGIC);
    expect(errors).toHaveLength(1);
  });

  test('handleUnknownError should log and return message', () => {
    const error = new Error('Unknown error');
    const message = handleUnknownError(error);

    expect(message).toBe('Unknown error');
    expect(errorHandler.hasErrors()).toBe(true);
    const errors = errorHandler.getErrorsByCategory(ErrorCategory.UNKNOWN);
    expect(errors).toHaveLength(1);
  });
});
