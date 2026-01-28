/* eslint-disable @typescript-eslint/no-var-requires */
const js = require('@eslint/js');

/**
 * ESLint 9.x + TypeScript + React Native 配置
 * 优化了 ESLint 和 TypeScript 的配合，避免重复检查
 */

module.exports = [
  // 忽略的文件和目录
  {
    ignores: [
      '.eslintrc.recommended.js',
      'node_modules/**',
      'android/**',
      'ios/**',
      '.bundle/**',
      'coverage/**',
      'build/**',
      'dist/**',
      '*.log',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parser: require('@typescript-eslint/parser'),
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        // React Native 核心 API
        __DEV__: 'readonly',
        alert: 'readonly',
        confirm: 'readonly',
        prompt: 'readonly',

        // Detox E2E 测试全局变量
        device: 'readonly',
        element: 'readonly',
        waitFor: 'readonly',
        by: 'readonly',
        expect: 'readonly',

        // React Native 组件
        View: 'readonly',
        Text: 'readonly',
        Image: 'readonly',
        ScrollView: 'readonly',
        FlatList: 'readonly',
        SectionList: 'readonly',
        TextInput: 'readonly',
        TouchableOpacity: 'readonly',
        TouchableHighlight: 'readonly',
        Button: 'readonly',
        Switch: 'readonly',
        Modal: 'readonly',
        ActivityIndicator: 'readonly',
        RefreshControl: 'readonly',
        StatusBar: 'readonly',
        SafeAreaView: 'readonly',
        WebView: 'readonly',
        Picker: 'readonly',
        Slider: 'readonly',
        ProgressBarAndroid: 'readonly',
        ProgressViewIOS: 'readonly',
        ToolbarAndroid: 'readonly',
        TouchableNativeFeedback: 'readonly',
        TouchableWithoutFeedback: 'readonly',
        VirtualizedList: 'readonly',
        VirtualizedSectionList: 'readonly',

        // React Native API
        Animated: 'readonly',
        AppState: 'readonly',
        AsyncStorage: 'readonly',
        BackHandler: 'readonly',
        Clipboard: 'readonly',
        Dimensions: 'readonly',
        Geolocation: 'readonly',
        Keyboard: 'readonly',
        Linking: 'readonly',
        NetInfo: 'readonly',
        Platform: 'readonly',
        StyleSheet: 'readonly',
        ToastAndroid: 'readonly',
        Vibration: 'readonly',

        // 网络和事件
        fetch: 'readonly',
        XMLHttpRequest: 'readonly',
        FormData: 'readonly',
        Blob: 'readonly',
        File: 'readonly',
        FileReader: 'readonly',
        WebSocket: 'readonly',
        Event: 'readonly',
        EventTarget: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        AbortController: 'readonly',
        AbortSignal: 'readonly',

        // 流和异步
        ReadableStream: 'readonly',
        TransformStream: 'readonly',
        WritableStream: 'readonly',
        queueMicrotask: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        requestIdleCallback: 'readonly',
        cancelIdleCallback: 'readonly',

        // 性能和国际化
        performance: 'readonly',
        Intl: 'readonly',

        // 集合类型
        Map: 'readonly',
        Set: 'readonly',
        WeakMap: 'readonly',
        WeakSet: 'readonly',

        // 异步编程
        Promise: 'readonly',
        Symbol: 'readonly',
        Proxy: 'readonly',
        Reflect: 'readonly',

        // 观察者
        IntersectionObserver: 'readonly',
        MutationObserver: 'readonly',
        ResizeObserver: 'readonly',
        reportError: 'readonly',

        // 定时器
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',

        // Node.js 兼容
        require: 'readonly',
        module: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        exports: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
        console: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': require('@typescript-eslint/eslint-plugin'),
      'react': require('eslint-plugin-react'),
      'react-hooks': require('eslint-plugin-react-hooks'),
    },
    rules: {
      // ===== 禁用基础规则，让 TypeScript 处理 =====
      'no-unused-vars': 'off', // 使用 @typescript-eslint/no-unused-vars
      'no-undef': 'off', // TypeScript 会检查未定义变量
      'no-use-before-define': 'off', // TypeScript 处理函数提升
      'no-redeclare': 'off', // TypeScript 处理重声明
      'prefer-const': 'off', // TypeScript 推荐 const
      'no-unused-expressions': 'off', // TypeScript 检查

      // ===== TypeScript 特定规则 =====
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/explicit-function-return-type': 'off', // 太严格
      '@typescript-eslint/explicit-module-boundary-types': 'off', // 太严格
      '@typescript-eslint/no-explicit-any': 'warn', // 建议使用而非禁止
      '@typescript-eslint/no-non-null-assertion': 'error', // 禁止非空断言
      '@typescript-eslint/no-var-requires': 'error',
      '@typescript-eslint/no-redeclare': 'off', // 允许函数重载

      // ===== React 规则 =====
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/no-children-prop': 'error',
      'react/no-danger': 'warn',
      'react/no-deprecated': 'error',
      'react/no-direct-mutation-state': 'error',
      'react/react-in-jsx-scope': 'off', // React 17+ 自动导入
      'react/display-name': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // ===== React Native 特定规则 =====
      'no-restricted-imports': ['warn', {
        paths: [
          {
            name: 'react-native',
            importNames: ['View', 'Text', 'Modal', 'TouchableHighlight'], // 允许但建议替换
            message: '建议从具体模块导入，或使用原生导入：\n' +
                     '✅ 推荐：import { View } from "react-native";\n' +
                     '✅ 也可：import View from "react-native/Libraries/Components/View/View";\n' +
                     'ℹ️ 注意：此规则仅作提示，可根据需要调整',
          },
        ],
      }],

      // ===== 代码质量规则 =====
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-alert': 'warn',
      'no-useless-escape': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-eval': 'error',
      'no-throw-literal': 'error',

      // ===== 代码风格规则 =====
      'prefer-arrow-callback': 'error',
      'arrow-spacing': 'error',
      'comma-dangle': ['error', 'always-multiline'],
      'comma-spacing': ['error', { before: false, after: true }],
      'key-spacing': ['error', { beforeColon: false, afterColon: true }],
      'keyword-spacing': 'error',
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'space-before-blocks': 'error',
      'space-in-parens': ['error', 'never'],
      'space-infix-ops': 'error',
      'spaced-comment': ['error', 'always'],
      'quotes': ['error', 'single', { avoidEscape: true }],
      'semi': ['error', 'always'],

      // ===== 性能和安全规则 =====
      'no-loop-func': 'error',
      'no-extend-native': 'error',
      'no-extra-bind': 'error',
      'no-lone-blocks': 'error',
      'no-multi-str': 'error',
      'no-native-reassign': 'error',
      'no-new-wrappers': 'error',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },

  // JavaScript 文件特定配置
  {
    files: ['**/*.js'],
    languageOptions: {
      parser: undefined, // 默认解析器
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        // Node.js 全局变量
        module: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        exports: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
        console: 'readonly',
      },
    },
    rules: {
      // JS 文件需要检查未定义变量
      'no-undef': 'error',
    },
  },

  // 测试文件配置
  {
    files: ['**/*.test.{js,ts,tsx}', '**/*.spec.{js,ts,tsx}', '**/__tests__/**/*.{js,ts,tsx}'],
    languageOptions: {
      globals: {
        // Jest 测试框架
        describe: 'readonly',
        test: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        jest: 'readonly',
        vi: 'readonly', // Vitest 兼容性
        vitest: 'readonly',
      },
    },
    rules: {
      // 测试文件中放宽规则
      'no-console': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/exhaustive-deps': 'off',
    },
  },

  // 配置文件
  {
    files: ['metro.config.{js,mjs,cjs}', 'jest.config.{js,mjs,cjs}', 'babel.config.{js,mjs,cjs}'],
    rules: {
      '@typescript-eslint/no-var-requires': 'off',
      'no-console': 'off',
    },
  },

  // 类型定义文件
  {
    files: ['**/*.d.{ts,tsx}'],
    rules: {
      'no-unused-vars': 'off',
      'no-console': 'off',
    },
  },
];
