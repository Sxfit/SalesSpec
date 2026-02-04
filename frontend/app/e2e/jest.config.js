/** @type {import('@jest/types').Config.InitialOptions} */
module.exports = {
  rootDir: '..',
  testRunner: 'jest-circus/runner',
  testEnvironment: 'detox/runners/jest/testEnvironment',
  globalSetup: 'detox/runners/jest/globalSetup',
  globalTeardown: 'detox/runners/jest/globalTeardown',
  reporters: ['detox/runners/jest/reporter'],
  setupFilesAfterEnv: ['./e2e/setup.js'],
  testTimeout: 120000,
  verbose: true,
  maxWorkers: 1,
  testMatch: ['<rootDir>/e2e/**/*.spec.js'],
};
