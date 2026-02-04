/**
 * App E2E Tests
 * 应用启动后可能先出现协议弹窗，点击「同意并继续」后经 Splash 进入登录页。
 */
const { ensureLoginScreenReady } = require('./setup');
const { by, device, element, expect } = require('detox');

describe('App', () => {
  beforeEach(async () => {
    await device.reloadReactNative();
    await ensureLoginScreenReady();
  });

  it('should show login screen after launch', async () => {
    await expect(element(by.id('login-username-input'))).toBeVisible();
  });

  it('should have login form elements', async () => {
    await expect(element(by.id('login-username-input'))).toBeVisible();
    await expect(element(by.id('login-password-input'))).toBeVisible();
    await expect(element(by.id('login-submit-button'))).toBeVisible();
  });
});
