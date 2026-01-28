import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from '@ts-max/eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist',
      'build',
      'node_modules',
      'src/api/sdk',
      'deploy',
      '.eslintcache',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  // TypeScript/TSX 文件配置（浏览器环境）
  {
    files: ['**/*.{ts,tsx}'],

    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },

    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.browser,
    },

    rules: {
      // ========== React Hooks 推荐规则 ==========
      // 自动应用 React Hooks 的最佳实践规则，包括：
      // - rules-of-hooks: 确保 Hooks 只在函数组件顶层调用
      // - exhaustive-deps: 确保 useEffect、useMemo 等依赖项完整
      ...reactHooks.configs.recommended.rules,

      // ========== React Refresh (HMR) 规则 ==========
      // 关闭：允许文件导出非组件的内容
      // 原因：项目中存在工具函数、类型定义等非组件的导出
      // 例如：export function useQueryState() { ... }
      'react-refresh/only-export-components': 0,

      // ========== TypeScript 类型规则 ==========
      // 关闭：允许使用 any 类型
      // 原因：在迁移期或与第三方库集成时，any 有时是必要的
      // 策略：使用警告级别，逐步减少 any 的使用，提升代码质量
      '@typescript-eslint/no-explicit-any': 0,

      // 部分允许：允许 @ts-expect-error（需说明原因），禁止 @ts-ignore
      // 原因：@ts-expect-error 更安全，会在错误修复后自动报错
      // 使用方式：// @ts-expect-error - 说明为什么需要忽略此错误
      '@typescript-eslint/ban-ts-comment': [
        'warn',
        {
          'ts-expect-error': 'allow-with-description', // 允许，但需要说明原因
          'ts-ignore': true, // 禁止使用 @ts-ignore
          'ts-nocheck': true, // 禁止使用 @ts-nocheck
          'ts-check': false, // 允许使用 @ts-check
        },
      ],

      // 关闭：允许使用空对象类型 {}
      // 原因：项目中存在使用 {} 作为占位类型的场景
      // 例如：Record<string, any> 或 object 在某些场景下不如 {} 灵活
      '@typescript-eslint/no-empty-object-type': 0,

      // ========== 自定义 React Hooks 规则 ==========
      // 关闭：允许组件不标记为静态（不使用 React.memo）
      // 原因：性能优化应该基于实际测量，不是所有组件都需要 memo
      // 过度使用 memo 可能导致代码复杂度增加，且不一定带来性能提升
      'react-hooks/static-components': 0,

      // 关闭：允许在 useEffect 中直接调用 setState
      // 原因：某些场景下在 effect 中设置状态是合理的
      // 例如：初始化状态、响应外部事件、清理副作用等
      // ⚠️ 重要提醒：虽然关闭了检查，但必须注意以下几点：
      // 1. 确保 setState 不会导致无限循环（检查依赖项）
      // 2. 考虑使用 useCallback/useMemo 优化依赖项
      // 3. 如果状态更新依赖于 props/state，确保正确设置依赖数组
      'react-hooks/set-state-in-effect': 0,
    },
  },

  // JavaScript 配置文件（Node.js 环境）
  {
    files: ['*.config.{js,ts}', '*.config.*.{js,ts}', 'scripts/**/*.{js,ts}'],

    languageOptions: {
      ecmaVersion: 'latest',
      globals: globals.node,
    },

    rules: {
      // ========== Node.js 配置文件规则 ==========
      // 关闭：允许使用 require() 导入模块
      // 原因：配置文件（如 webpack.config.js、vite.config.ts）中
      // 有时需要使用 CommonJS 的 require，特别是动态导入场景
      '@typescript-eslint/no-require-imports': 0,

      // 关闭：允许使用 var require = ... 的方式
      // 原因：某些构建工具或插件需要这种写法
      // 例如：const webpack = require('webpack')
      '@typescript-eslint/no-var-requires': 0,
    },
  },

  prettier,
);
