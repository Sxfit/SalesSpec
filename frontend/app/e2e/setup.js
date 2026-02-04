/**
 * Detox E2E Setup
 */
const { by, element, waitFor } = require('detox');

beforeAll(async () => {
  await device.launchApp();
});

afterAll(async () => {
  await device.reloadReactNative();
});

/**
 * 若出现协议弹窗则点击「同意并继续」，然后等待登录页出现。
 * 在需要登录页的用例的 beforeEach 里、在 device.reloadReactNative() 之后调用。
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function ensureLoginScreenReady() {
  try {
    await waitFor(element(by.id('privacy-policy-agree-button')))
      .toBeVisible()
      .withTimeout(8000);
    await element(by.id('privacy-policy-agree-button')).tap();
    // 给应用时间：协议关闭 → App 挂载 → Splash 执行 → reset(Login) → 登录页渲染
    await sleep(3000);
  } catch {
    // 未出现协议弹窗（已同意或非首次启动）
  }
  await waitFor(element(by.id('login-username-input')))
    .toBeVisible()
    .withTimeout(25000);
}

module.exports = { ensureLoginScreenReady };
