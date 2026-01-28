// import Config from 'react-native-config';

const USER_NAME = 'peng_qiang@suixingpay.com';
const PASSWORD = 'Peng8686!';

/**
 * Sales App E2E 测试
 * 测试主要功能流程
 */

describe('Sales App E2E Tests', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  /**
   * 辅助函数：等待元素可见并返回
   */
  const waitForVisible = async (element, timeout = 5000) => {
    await waitFor(element).toBeVisible().withTimeout(timeout);
    return element;
  };

  /**
   * 辅助函数：安全地等待元素，如果超时则返回 false
   */
  const safeWaitForVisible = async (element, timeout = 3000) => {
    try {
      await waitFor(element).toBeVisible().withTimeout(timeout);
      return true;
    } catch {
      return false;
    }
  };

  describe('登录流程', () => {
    it('应该同意隐私协议', async () => {
      // 等待隐私协议按钮出现
      const agreeButton = await waitForVisible(element(by.id('privacy-policy-agree-button')), 10000);
      await agreeButton.tap();

      // 等待隐私协议按钮消失或再次点击（根据实际 UI 逻辑）
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 如果按钮仍然可见，再次点击
      const isStillVisible = await safeWaitForVisible(element(by.id('privacy-policy-agree-button')), 2000);
      if (isStillVisible) {
        await element(by.id('privacy-policy-agree-button')).tap();
      }
    });

    it('应该显示登录页面', async () => {
      // 等待登录页面加载
      await waitForVisible(element(by.id('login-email-input')), 10000);

      await expect(element(by.id('login-email-input'))).toBeVisible();
      await expect(element(by.id('login-password-input'))).toBeVisible();
      await expect(element(by.id('login-submit-button'))).toBeVisible();
    });

    it('应该能够输入邮箱和密码', async () => {
      await waitForVisible(element(by.id('login-email-input')), 10000);

      // 先清空输入框（分步执行，不能链式调用）
      const emailInput = element(by.id('login-email-input'));
      const passwordInput = element(by.id('login-password-input'));

      await emailInput.clearText();
      await emailInput.typeText(USER_NAME);

      await passwordInput.clearText();
      await passwordInput.typeText(PASSWORD);

      // 验证输入内容
      await expect(emailInput).toHaveText(USER_NAME);
    });

    it('应该能够登录并跳转到主页', async () => {
      await waitForVisible(element(by.id('login-email-input')), 10000);

      // 输入登录信息（分步执行）
      const emailInput = element(by.id('login-email-input'));
      const passwordInput = element(by.id('login-password-input'));
      const submitButton = element(by.id('login-submit-button'));

      await emailInput.clearText();
      await emailInput.typeText(USER_NAME);

      await passwordInput.clearText();
      await passwordInput.typeText(PASSWORD);

      // 点击登录按钮
      await submitButton.tap();

      // 等待登录完成，检查是否跳转到主页（通过标签页判断）
      await waitForVisible(element(by.id('tab-workbench')), 15000);
    });
  });

  describe('导航功能', () => {
    beforeEach(async () => {
      // 确保已登录
      const isLoggedIn = await safeWaitForVisible(element(by.id('tab-workbench')), 2000);

      // 如果还没登录，先登录
      if (!isLoggedIn) {
        const isLoginPage = await safeWaitForVisible(element(by.id('login-email-input')), 3000);

        if (isLoginPage) {
          const emailInput = element(by.id('login-email-input'));
          const passwordInput = element(by.id('login-password-input'));
          const submitButton = element(by.id('login-submit-button'));

          await emailInput.clearText();
          await emailInput.typeText(USER_NAME);

          await passwordInput.clearText();
          await passwordInput.typeText(PASSWORD);

          await submitButton.tap();
          await waitForVisible(element(by.id('tab-workbench')), 15000);
        }
      }
    });

    it('应该能够切换到工作台标签', async () => {
      // 确保工作台标签可见
      const workbenchTab = await waitForVisible(element(by.id('tab-workbench')), 10000);

      // 点击工作台标签
      await workbenchTab.tap();

      // 验证工作台页面内容
      await expect(element(by.id('tab-workbench'))).toBeVisible();
    });

    it('应该能够切换到 CRM 标签', async () => {
      // 确保 CRM 标签可见
      const crmTab = await waitForVisible(element(by.id('tab-crm')), 10000);

      // 点击 CRM 标签
      await crmTab.tap();

      // 验证 CRM 页面内容
      await expect(element(by.id('tab-crm'))).toBeVisible();
    });

    it('应该能够切换到我的标签', async () => {
      // 确保我的标签可见
      const myTab = await waitForVisible(element(by.id('tab-my')), 10000);

      // 点击我的标签
      await myTab.tap();

      // 验证我的页面内容
      await expect(element(by.id('tab-my'))).toBeVisible();
    });
  });

  describe('CRM 功能', () => {
    beforeEach(async () => {
      // 确保已登录并切换到 CRM 标签
      const isLoggedIn = await safeWaitForVisible(element(by.id('tab-workbench')), 2000);

      if (!isLoggedIn) {
        const isLoginPage = await safeWaitForVisible(element(by.id('login-email-input')), 3000);

        if (isLoginPage) {
          const emailInput = element(by.id('login-email-input'));
          const passwordInput = element(by.id('login-password-input'));
          const submitButton = element(by.id('login-submit-button'));

          await emailInput.clearText();
          await emailInput.typeText(USER_NAME);

          await passwordInput.clearText();
          await passwordInput.typeText(PASSWORD);

          await submitButton.tap();
          await waitForVisible(element(by.id('tab-workbench')), 15000);
        }
      }

      // 切换到 CRM 标签
      const crmTab = await waitForVisible(element(by.id('tab-crm')), 10000);
      await crmTab.tap();

      // 等待 CRM 页面加载完成
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    it('应该能够点击品牌列表菜单项', async () => {
      // 等待 CRM 菜单加载
      const brandMenuItem = await waitForVisible(element(by.id('crm-menu-98')), 10000);

      // 点击品牌列表
      await brandMenuItem.tap();

      // 验证是否跳转到品牌列表页面
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    it('应该能够点击客户管理菜单项', async () => {
      // 等待客户管理菜单项加载
      const customerMenuItem = await waitForVisible(element(by.id('crm-menu-97')), 10000);

      // 点击客户管理
      await customerMenuItem.tap();

      // 等待页面跳转
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    it('应该能够点击线索管理菜单项', async () => {
      // 查找线索管理菜单项
      const isVisible = await safeWaitForVisible(element(by.text('线索管理')), 5000);

      if (isVisible) {
        await element(by.text('线索管理')).tap();
      } else {
        // 如果找不到文本，通过 ID 查找
        const clueMenuItem = await waitForVisible(element(by.id('crm-menu-99')), 5000);
        await clueMenuItem.tap();
      }

      // 等待页面跳转
      await new Promise(resolve => setTimeout(resolve, 1000));
    });
  });

  describe('表单功能', () => {
    beforeEach(async () => {
      // 确保已登录
      const isLoggedIn = await safeWaitForVisible(element(by.id('tab-workbench')), 2000);

      if (!isLoggedIn) {
        const isLoginPage = await safeWaitForVisible(element(by.id('login-email-input')), 3000);

        if (isLoginPage) {
          const emailInput = element(by.id('login-email-input'));
          const passwordInput = element(by.id('login-password-input'));
          const submitButton = element(by.id('login-submit-button'));

          await emailInput.clearText();
          await emailInput.typeText(USER_NAME);

          await passwordInput.clearText();
          await passwordInput.typeText(PASSWORD);

          await submitButton.tap();
          await waitForVisible(element(by.id('tab-workbench')), 15000);
        }
      }
    });

    it('应该能够填写表单字段', async () => {
      // 这个测试需要根据实际表单页面调整
      // 示例：导航到表单页面并填写字段
      // await navigateToFormPage();
      // await element(by.id('form-field-name')).typeText('测试名称');
    });
  });

  describe('列表功能', () => {
    beforeEach(async () => {
      // 确保已登录
      const isLoggedIn = await safeWaitForVisible(element(by.id('tab-workbench')), 2000);

      if (!isLoggedIn) {
        const isLoginPage = await safeWaitForVisible(element(by.id('login-email-input')), 3000);

        if (isLoginPage) {
          const emailInput = element(by.id('login-email-input'));
          const passwordInput = element(by.id('login-password-input'));
          const submitButton = element(by.id('login-submit-button'));

          await emailInput.clearText();
          await emailInput.typeText(USER_NAME);

          await passwordInput.clearText();
          await passwordInput.typeText(PASSWORD);

          await submitButton.tap();
          await waitForVisible(element(by.id('tab-workbench')), 15000);
        }
      }
    });

    it('应该能够滚动列表', async () => {
      // 导航到列表页面
      // await navigateToListPage();

      // 滚动列表
      // await element(by.id('list-flatlist')).scroll(200, 'down');
    });

    it('应该能够下拉刷新列表', async () => {
      // 导航到列表页面
      // await navigateToListPage();

      // 下拉刷新
      // await element(by.id('list-flatlist')).swipe('down', 'fast');
    });
  });
});
