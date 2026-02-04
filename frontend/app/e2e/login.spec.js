/**
 * Login E2E Tests
 */
const { ensureLoginScreenReady } = require('./setup');
const { by, device, element, expect } = require('detox');

describe('Login', () => {
  beforeEach(async () => {
    await device.reloadReactNative();
    await ensureLoginScreenReady();
  });

  it('should login successfully with valid credentials', async () => {
    await element(by.id('login-username-input')).typeText('test@example.com');
    await element(by.id('login-password-input')).typeText('password123');
    await element(by.id('login-submit-button')).tap();
    await expect(element(by.id('home-screen'))).toBeVisible();
  });

  it('should show error with invalid credentials', async () => {
    await element(by.id('login-username-input')).typeText('invalid@test.com');
    await element(by.id('login-password-input')).typeText('wrongpassword');
    await element(by.id('login-submit-button')).tap();
    await expect(element(by.text('用户名或密码错误'))).toBeVisible();
  });
});
