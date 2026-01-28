/**
 * Jest setup for React Native environment.
 *
 * Keep this file JS (not TS) to avoid any ts-jest dependency.
 */

/* global jest */

import 'react-native-gesture-handler/jestSetup';

// 为 TS/组件代码提供轻量的“测试环境”标记（避免依赖 Node.js 的 process 类型）
global.__TEST__ = true;

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    BUNDLE_ENV: 'staging',
  },
}));

jest.mock('@rneui/themed', () => ({
  __esModule: true,
  // 让 ThemeProvider 成为纯透传，避免引入 RN/Esm 依赖链
  ThemeProvider: ({ children }) => children,
  // 组件与 hooks 的最小实现，供单测渲染使用
  Icon: () => null,
  useTheme: () => ({ theme: {} }),
  createTheme: jest.fn((theme) => theme || ({})),
  Colors: {},
}));

jest.mock('react-native-reanimated', () =>
   
  require('react-native-reanimated/mock'),
);

jest.mock('react-native-bootsplash', () => ({
  __esModule: true,
  default: {
    hide: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('react-native-mmkv', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const React = require('react');
  const store = new Map();

  class MMKV {
    constructor() {}
    set(key, value) {
      store.set(String(key), String(value));
    }
    getString(key) {
      const value = store.get(String(key));
      return value === undefined ? undefined : value;
    }
    delete(key) {
      store.delete(String(key));
    }
    remove(key) {
      store.delete(String(key));
    }
    clearAll() {
      store.clear();
    }
    getAllKeys() {
      return Array.from(store.keys());
    }
  }

  const createMMKV = (_config) => new MMKV();

  return {
    __esModule: true,
    MMKV,
    createMMKV,
    useMMKVBoolean: () => {
      const [value, setValue] = React.useState(false);
      return [value, setValue];
    },
  };
});

// RN 0.82+ moved the file under src/private
jest.mock('react-native/src/private/animated/NativeAnimatedHelper');

